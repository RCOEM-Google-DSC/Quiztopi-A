import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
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

    // 1. Fetch questions from DB if present, or fallback to bookshelf catalog
    const { data: dbQuestions } = await supabase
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

    // 2. Ensure quiz row exists in PostgreSQL so foreign key constraint is satisfied
    const { data: existingQuiz } = await supabase
      .from("quizzes")
      .select("id")
      .eq("id", quizId)
      .maybeSingle();

    if (!existingQuiz && localQuiz) {
      await supabase.from("quizzes").upsert({
        id: localQuiz.id,
        title: localQuiz.title,
        description: localQuiz.description,
        time_per_question: Math.round((localQuiz.timeMinutes * 60) / Math.max(1, localQuiz.questions.length)),
        is_published: true,
      });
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

    if (dbQuestions && dbQuestions.length > 0) {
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
    } else if (localQuiz) {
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
    }

    const now = new Date().toISOString();

    // 4. Record attempt into quiz_attempts table (triggers realtime leaderboard)
    const { data: attempt, error: attemptError } = await supabase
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

    // 5. Record individual question answers if attempt was saved and questions exist in DB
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
        const { error: ansError } = await supabase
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
        percentage: totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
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
