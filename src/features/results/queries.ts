import "server-only";
import { requireUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/features/quizzes/queries";
import type {
  AnswerReview,
  AttemptResult,
  AttemptStatus,
  Difficulty,
  OptionId,
  QuestionOption,
} from "@/types/domain";

/**
 * Result summary for one of the player's attempts. Uses the player's own session: RLS only returns the
 * graded answers (with the correct option) once the attempt has ended. Returns null while in progress.
 */
export async function getAttemptResult(attemptId: string): Promise<AttemptResult | null> {
  const user = await requireUser();
  if (!isUuid(attemptId)) return null;
  const supabase = await createClient();

  const { data: attempt } = await supabase
    .from("attempts")
    .select(
      "id, user_id, quiz_id, mode, status, score, correct_count, lives_remaining, question_ids, started_at, finished_at, quizzes(id, title, difficulty)",
    )
    .eq("id", attemptId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!attempt || attempt.status === "in_progress") return null;

  const [{ data: answers }, { data: best }] = await Promise.all([
    supabase
      .from("attempt_answers")
      .select(
        "question_id, question_index, selected_option_id, correct_option_id, explanation, is_correct, timed_out, points_awarded, time_taken_ms",
      )
      .eq("attempt_id", attemptId)
      .order("question_index"),
    supabase
      .from("leaderboard_entries")
      .select("best_attempt_id")
      .eq("quiz_id", attempt.quiz_id)
      .eq("mode", attempt.mode)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const questionIds = (answers ?? []).map((answer) => answer.question_id);
  const { data: questions } = questionIds.length
    ? await supabase.from("questions").select("id, prompt, options").in("id", questionIds)
    : { data: [] };
  const questionById = new Map((questions ?? []).map((question) => [question.id, question]));

  const reviews: AnswerReview[] = (answers ?? []).map((answer) => {
    const question = questionById.get(answer.question_id);
    return {
      questionId: answer.question_id,
      index: answer.question_index,
      prompt: question?.prompt ?? "(question removed)",
      options: (question?.options ?? []) as unknown as QuestionOption[],
      selectedOptionId: answer.selected_option_id as OptionId | null,
      correctOptionId: answer.correct_option_id as OptionId,
      isCorrect: answer.is_correct,
      timedOut: answer.timed_out,
      pointsAwarded: answer.points_awarded,
      timeTakenMs: answer.time_taken_ms,
      explanation: answer.explanation,
    };
  });

  return {
    attemptId: attempt.id,
    quiz: {
      id: attempt.quiz_id,
      title: attempt.quizzes?.title ?? "Quiz",
      difficulty: (attempt.quizzes?.difficulty ?? "easy") as Difficulty,
    },
    mode: attempt.mode,
    status: attempt.status as Exclude<AttemptStatus, "in_progress">,
    score: attempt.score,
    correctCount: attempt.correct_count,
    total: attempt.question_ids.length,
    livesRemaining: attempt.lives_remaining,
    isNewBest: best?.best_attempt_id === attempt.id,
    startedAt: attempt.started_at,
    finishedAt: attempt.finished_at,
    answers: reviews,
  };
}
