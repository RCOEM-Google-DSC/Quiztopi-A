import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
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

    // 1. Verify user session using SSR cookie client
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

    // 2. Use service-role client for DB mutations if key is available to avoid RLS lockouts
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const db =
      serviceKey && !serviceKey.includes("placeholder")
        ? createAdminClient(supabaseUrl, serviceKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          })
        : supabase;

    // 3. Fetch questions from DB if present, or fallback to bookshelf catalog
    const { data: dbQuestions } = await db
      .from("questions")
      .select("id, order_index, correct_option_id, points")
      .eq("quiz_id", quizId)
      .order("order_index", { ascending: true });

    const localQuiz = getQuizById(quizId);

    if ((!dbQuestions || dbQuestions.length === 0) && !localQuiz) {
      return NextResponse.json(
        { error: "Quiz questions not found" },
        { status: 404 }
      );
    }

    // 4. Ensure quiz row exists in PostgreSQL so foreign key constraint is satisfied
    const { data: existingQuiz } = await db
      .from("quizzes")
      .select("id")
      .eq("id", quizId)
      .maybeSingle();

    if (!existingQuiz && localQuiz) {
      await db.from("quizzes").upsert({
        id: localQuiz.id,
        title: localQuiz.title,
        description: localQuiz.description,
        time_per_question: Math.round(
          (localQuiz.timeMinutes * 60) / Math.max(1, localQuiz.questions.length)
        ),
        is_published: true,
      });
    }

    // 5. Calculate score and XP securely server-side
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
      questionId: string | number;
      selectedOptionId: number | string;
    }> = Array.isArray(answers) ? answers : [];

    if (dbQuestions && dbQuestions.length > 0) {
      totalQuestions = dbQuestions.length;

      // Index DB questions by both UUID and order_index (to fix the frontend "1", "2" id mismatch)
      const questionById = new Map<string, any>();
      const questionByOrder = new Map<string, any>();

      dbQuestions.forEach((q, idx) => {
        questionById.set(String(q.id), q);
        questionByOrder.set(String(q.order_index ?? idx + 1), q);
        questionByOrder.set(String(idx + 1), q);
      });

      breakdown = answerSubmissions.map((ans, idx) => {
        const qIdStr = String(ans.questionId);
        // Look up by UUID first, then order_index, then zero-based position
        const qData =
          questionById.get(qIdStr) ||
          questionByOrder.get(qIdStr) ||
          questionByOrder.get(String(idx + 1));

        const isCorrect = qData
          ? String(ans.selectedOptionId) === String(qData.correct_option_id)
          : false;

        const points = qData?.points || 100;
        if (isCorrect) {
          score += points;
          correctCount += 1;
        }

        return {
          questionId: qData?.id || qIdStr,
          selectedOptionId: ans.selectedOptionId,
          isCorrect,
        };
      });

      xp = score;
    } else if (localQuiz) {
      totalQuestions = localQuiz.questions.length;
      const answerMap = new Map<string, number | string>();
      answerSubmissions.forEach((a, idx) => {
        answerMap.set(String(a.questionId), a.selectedOptionId);
        answerMap.set(String(idx + 1), a.selectedOptionId);
      });

      breakdown = localQuiz.questions.map((q, idx) => {
        const userChoice =
          answerMap.get(String(q.id)) ?? answerMap.get(String(idx + 1));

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

      xp = Math.round(
        (correctCount / Math.max(1, localQuiz.questions.length)) * localQuiz.xp
      );
      score = xp;
    }

    const now = new Date().toISOString();

    // 6. Record attempt into quiz_attempts table (triggers realtime leaderboard)
    const { data: attempt, error: attemptError } = await db
      .from("quiz_attempts")
      .insert({
        quiz_id: quizId,
        user_id: user.id,
        score,
        xp,
        total_questions: totalQuestions,
        correct_count: correctCount,
        completed_at: now,
      })
      .select("id, score, xp, created_at")
      .single();

    if (attemptError) {
      console.warn("Attempt record warning:", attemptError.message);
    }

    // 7. Record individual question answers if attempt was saved
    if (attempt?.id && dbQuestions && dbQuestions.length > 0 && breakdown.length > 0) {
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
        const { error: ansError } = await db
          .from("quiz_answers")
          .insert(answerRows);

        if (ansError) {
          console.warn("Quiz answers recording warning:", ansError.message);
        }
      }
    }

    return NextResponse.json(
      {
        message: "Quiz submitted successfully",
        attemptId: attempt?.id ?? null,
        score,
        xp,
        correctCount,
        totalQuestions,
        percentage:
          totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
        timeTakenSeconds: timeTakenSeconds || 0,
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
