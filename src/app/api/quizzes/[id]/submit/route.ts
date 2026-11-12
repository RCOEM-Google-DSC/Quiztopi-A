import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

    // 3. Record attempt into quiz_attempts table (triggers realtime leaderboard)
    const { data: attempt, error: attemptError } = await supabase
      .from("quiz_attempts")
      .insert({
        user_id: user.id,
        score,
        completed_at: new Date().toISOString(),
      })
      .select("id, score, created_at")
      .single();

    if (attemptError) {
      // If table insertion has an issue, still return calculated result
      console.warn("Attempt record warning:", attemptError.message);
    }

    return NextResponse.json(
      {
        message: "Quiz submitted successfully",
        attemptId: attempt?.id ?? null,
        score,
        correctCount,
        totalQuestions: questions.length,
        percentage: Math.round((correctCount / questions.length) * 100),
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
