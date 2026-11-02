import "server-only";
import { isAdmin, requireUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { isUuid, QUIZ_SUMMARY_SELECT, toQuizSummary } from "@/features/quizzes/queries";
import type {
  Difficulty,
  OptionId,
  QuestionOption,
  QuizForEdit,
  QuizStatus,
  QuizSummary,
} from "@/types/domain";

export async function getMyQuizzes(): Promise<(QuizSummary & { updatedAt: string })[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("quizzes")
    .select(`${QUIZ_SUMMARY_SELECT}, updated_at`)
    .eq("created_by", user.id)
    .order("updated_at", { ascending: false });
  return (data ?? []).map((row) => ({
    ...toQuizSummary(row as Parameters<typeof toQuizSummary>[0]),
    updatedAt: row.updated_at,
  }));
}

/** The full quiz including its answer keys. Only its author or an admin gets it. */
export async function getQuizForEdit(quizId: string): Promise<QuizForEdit | null> {
  const user = await requireUser();
  if (!isUuid(quizId)) return null;
  const supabase = await createClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select(
      "id, title, description, category_id, difficulty, cover, default_time_limit_sec, status, is_official, created_by, updated_at",
    )
    .eq("id", quizId)
    .maybeSingle();
  if (!quiz) return null;
  if (quiz.created_by !== user.id && !(await isAdmin(user.id))) return null;

  const { data: questions } = await supabase
    .from("questions")
    .select(
      "id, position, prompt, options, time_limit_sec, question_answers(correct_option_id, explanation)",
    )
    .eq("quiz_id", quizId)
    .order("position");

  return {
    quizId: quiz.id,
    title: quiz.title,
    description: quiz.description,
    categoryId: quiz.category_id,
    difficulty: quiz.difficulty as Difficulty,
    cover: quiz.cover,
    defaultTimeLimitSec: quiz.default_time_limit_sec,
    status: quiz.status as QuizStatus,
    isOfficial: quiz.is_official,
    updatedAt: quiz.updated_at,
    questions: (questions ?? []).map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options as unknown as QuestionOption[],
      correctOptionId: (question.question_answers?.correct_option_id ?? "a") as OptionId,
      timeLimitSec: question.time_limit_sec,
      explanation: question.question_answers?.explanation ?? null,
    })),
  };
}
