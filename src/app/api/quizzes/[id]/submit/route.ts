import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getQuizById } from "@/lib/quizzes";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quizId } = await params;
    const body = await request.json();
    const { answers, timeTakenSeconds } = body;

    // timeTakenSeconds is client-reported: store it for analytics only,
    // never for scoring (anti-cheat policy). Sanitize before the DB write.
    const timeTaken =
      typeof timeTakenSeconds === "number" &&
      Number.isFinite(timeTakenSeconds) &&
      timeTakenSeconds >= 0
        ? Math.min(Math.floor(timeTakenSeconds), 86400)
        : null;

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in to submit your quiz." },
        { status: 401 }
      );
    }

    // All grading reads and score writes go through the service-role client:
    // the browser (and the user JWT) can no longer read correct_option_id or
    // insert score rows directly -- only this server can.
    const admin = createAdminClient();

    // 1. Fetch questions from DB if present, or fallback to bookshelf catalog
    const { data: dbQuestions } = await admin
      .from("questions")
      .select("id, correct_option_id, points")
      .eq("quiz_id", quizId);

    const localQuiz = getQuizById(quizId);

    if ((!dbQuestions || dbQuestions.length === 0) && !localQuiz) {
      return NextResponse.json(
        { error: "Quiz questions not found" },
        { status: 404 }
      );
    }

    // 2. Ensure quiz row exists in PostgreSQL so foreign key constraint is satisfied.
    //    (Service role: the old user-client upsert silently failed the
    //    "creator_id = auth.uid()" RLS check for catalog quizzes, which then
    //    lost the attempt through a foreign key violation.)
    const { data: existingQuiz } = await admin
      .from("quizzes")
      .select("id, title")
      .eq("id", quizId)
      .maybeSingle();

    const quizName = existingQuiz?.title || localQuiz?.title || quizId;

    if (!existingQuiz && localQuiz) {
      const { error: quizUpsertError } = await admin.from("quizzes").upsert({
        id: localQuiz.id,
        title: localQuiz.title,
        description: localQuiz.description,
        time_per_question: Math.round((localQuiz.timeMinutes * 60) / Math.max(1, localQuiz.questions.length)),
        is_published: true,
      });

      if (quizUpsertError) {
        console.error("Quiz bootstrap upsert failed:", quizUpsertError.message);
      }
    }

    // 3. Calculate score and XP securely server-side
    let score = 0;
    let correctCount = 0;
    let totalQuestions = 0;
    let xp = 0;
    let breakdown: Array<{
      questionId: string;
      selectedOptionId: number | string | null;
      isCorrect: boolean;
    }> = [];

    const answerSubmissions: Array<{
      questionId: string;
      selectedOptionId: number | string;
    }> = Array.isArray(answers) ? answers : [];

    // Grade against the SAME question set the player saw:
    // - Bookshelf-catalog quizzes (localQuiz) are rendered with numeric
    //   question ids and option indexes, so they are graded from the catalog
    //   itself -- even when seeded DB `questions` rows exist for the same
    //   quiz id. (Grading those against UUID-keyed DB rows looked up "1" in a
    //   map of UUIDs and marked every answer wrong.)
    // - DB-authored quizzes (admin studio) are graded from the `questions`
    //   table via the raw ids the client sends.
    if (localQuiz) {
      totalQuestions = localQuiz.questions.length;
      const answerMap = new Map<string, number | string>();
      answerSubmissions.forEach((a) => answerMap.set(String(a.questionId), a.selectedOptionId));

      breakdown = localQuiz.questions.map((q) => {
        const userChoice = answerMap.get(String(q.id));
        const isCorrect =
          userChoice !== undefined &&
          userChoice !== null &&
          Number(userChoice) === Number(q.correctAnswer);
        if (isCorrect) {
          correctCount += 1;
        }
        return {
          questionId: String(q.id),
          selectedOptionId: userChoice ?? null,
          isCorrect,
        };
      });

      xp = Math.round((correctCount / Math.max(1, localQuiz.questions.length)) * localQuiz.xp);
      score = xp;
    } else if (dbQuestions && dbQuestions.length > 0) {
      totalQuestions = dbQuestions.length;
      const correctMap = new Map<string, { correctId: number | string; points: number }>();
      dbQuestions.forEach((q) => {
        correctMap.set(q.id, {
          correctId: q.correct_option_id,
          points: q.points || 100,
        });
      });

      breakdown = answerSubmissions.map((ans) => {
        const qData = correctMap.get(ans.questionId);
        const isCorrect = qData ? String(ans.selectedOptionId) === String(qData.correctId) : false;
        if (isCorrect) {
          score += qData?.points || 100;
          correctCount += 1;
        }
        return {
          questionId: ans.questionId,
          selectedOptionId: ans.selectedOptionId,
          isCorrect,
        };
      });
      xp = score;
    }

    const now = new Date().toISOString();

    // 4. Record attempt into quiz_attempts table (triggers realtime leaderboard).
    //    Service role only: direct client inserts are revoked at the RLS layer
    //    so no one can fake scores outside this route.
    let { data: attempt, error: attemptError } = await admin
      .from("quiz_attempts")
      .insert({
        quiz_id: quizId,
        quiz_name: quizName,
        user_id: user.id,
        score,
        xp,
        total_questions: totalQuestions,
        correct_count: correctCount,
        completed_at: now,
        time_taken_seconds: timeTaken,
      })
      .select("id, score, xp, created_at")
      .single();

    // If the user signed up before the auth->profiles trigger existed, the insert
    // fails with a foreign-key violation (23503). Bootstrap their profile and retry once.
    const isProfileForeignKeyError =
      attemptError?.code === "23503" &&
      (attemptError.message.includes("quiz_attempts_user_id_fkey") ||
        attemptError.details?.includes("Key (user_id)") === true);

    if (isProfileForeignKeyError) {
      const displayName =
        user.user_metadata?.display_name ||
        user.user_metadata?.name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Player";
      const gameId = `PLAYER-${user.id.replace(/-/g, "").slice(-8).toUpperCase()}`;
      const avatarUrl =
        user.user_metadata?.avatar_url || user.user_metadata?.picture || null;

      const { data: existingProfile, error: profileLookupError } = await admin
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (profileLookupError) {
        console.error("Profile bootstrap lookup failed:", profileLookupError.message);
      } else if (!existingProfile) {
        const { error: profileInsertError } = await admin.from("profiles").upsert(
          {
            id: user.id,
            display_name: displayName,
            game_id: gameId,
            avatar_url: avatarUrl,
            role: "player",
          },
          { onConflict: "id", ignoreDuplicates: true }
        );

        if (profileInsertError) {
          console.error("Profile bootstrap insert failed:", profileInsertError.message);
        } else {
          const retry = await admin
            .from("quiz_attempts")
            .insert({
              quiz_id: quizId,
              quiz_name: quizName,
              user_id: user.id,
              score,
              xp,
              total_questions: totalQuestions,
              correct_count: correctCount,
              completed_at: now,
              time_taken_seconds: timeTaken,
            })
            .select("id, score, xp, created_at")
            .single();
          attempt = retry.data;
          attemptError = retry.error;
        }
      }
    }

    const saved = Boolean(attempt?.id) && !attemptError;

    if (attemptError) {
      console.error("Attempt record failed:", attemptError.message);
    }

    // 5. Record individual question answers for DB-authored quizzes only
    //    (quiz_answers.question_id is a UUID FK to questions; catalog quiz
    //    answers live in the graded breakdown + attempt totals instead).
    if (attempt?.id && !localQuiz && dbQuestions && dbQuestions.length > 0 && breakdown.length > 0) {
      const answerRows = breakdown
        .filter((ans) => Boolean(ans.questionId))
        .map((ans) => ({
          attempt_id: attempt.id,
          question_id: ans.questionId,
          selected_option_id:
            ans.selectedOptionId !== null && ans.selectedOptionId !== undefined
              ? Number(ans.selectedOptionId)
              : null,
          is_correct: ans.isCorrect,
        }));

      if (answerRows.length > 0) {
        const { error: ansError } = await admin
          .from("quiz_answers")
          .insert(answerRows);

        if (ansError) {
          console.error("Quiz answers recording failed:", ansError.message);
        }
      }
    }

    return NextResponse.json(
      {
        message: saved
          ? "Quiz submitted successfully"
          : "Quiz graded, but score could not be saved to the database.",
        attemptId: attempt?.id ?? null,
        saved,
        saveError: attemptError?.message ?? null,
        score,
        xp,
        correctCount,
        totalQuestions,
        percentage: totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
        timeTakenSeconds: timeTaken ?? 0,
        breakdown,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while grading quiz." },
      { status: 500 }
    );
  }
}
