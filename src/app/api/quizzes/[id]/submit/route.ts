import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

    // 1. Fetch questions with correct answers from DB to evaluate server-side
    const { data: questions, error: qError } = await supabase
      .from("questions")
      .select("id, correct_option_id, points")
      .eq("quiz_id", quizId);

    if (qError || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: "Quiz questions not found" },
        { status: 404 }
      );
    }

    // 2. Calculate score securely
    const correctMap = new Map<string, { correctId: number | string; points: number }>();
    questions.forEach((q) => {
      correctMap.set(q.id, {
        correctId: q.correct_option_id,
        points: q.points || 100,
      });
    });

    let score = 0;
    let correctCount = 0;
    const answerSubmissions: Array<{
      questionId: string;
      selectedOptionId: number | string;
    }> = Array.isArray(answers) ? answers : [];

    const breakdown = answerSubmissions.map((ans) => {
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

    const now = new Date().toISOString();
    const totalQuestions = questions.length;
    const xp = score;

    // 3. Record attempt into quiz_attempts table (triggers realtime leaderboard)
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

    // 4. Record individual question answers if attempt was saved
    if (attempt?.id && breakdown.length > 0) {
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
