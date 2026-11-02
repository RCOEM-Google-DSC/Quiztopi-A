"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { fail, fromPostgrestError, fromZodError, ok, type ActionResult } from "@/lib/action-result";
import { getOptionalUser, requireUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database.types";
import type { QuizStatus } from "@/types/domain";
import {
  createQuizSchema,
  publishableQuizSchema,
  quizDraftSchema,
  quizIdSchema,
  setStatusSchema,
} from "./schemas";
import { getQuizForEdit } from "./queries";

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base || "quiz"}-${suffix}`;
}

/** Plain form action for /builder/new. Creates a draft and opens the editor. */
export async function createQuiz(formData: FormData): Promise<void> {
  await requireUser();
  const parsed = createQuizSchema.safeParse({
    title: formData.get("title"),
    categoryId: formData.get("categoryId"),
    difficulty: formData.get("difficulty"),
  });
  if (!parsed.success) {
    redirect(`${routes.builderNew}?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .insert({
      slug: slugify(parsed.data.title),
      title: parsed.data.title,
      category_id: parsed.data.categoryId,
      difficulty: parsed.data.difficulty,
    })
    .select("id")
    .single();
  if (error || !data) {
    redirect(`${routes.builderNew}?error=${encodeURIComponent("Could not create the quiz.")}`);
  }
  redirect(routes.builderEdit(data.id));
}

export async function saveQuiz(
  input: unknown,
): Promise<ActionResult<{ quizId: string; updatedAt: string }>> {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");
  const parsed = quizDraftSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  const draft = parsed.data;

  const payload = {
    title: draft.title,
    description: draft.description,
    category_id: draft.categoryId,
    difficulty: draft.difficulty,
    cover: draft.cover,
    default_time_limit_sec: draft.defaultTimeLimitSec,
    questions: draft.questions.map((question) => ({
      id: question.id ?? null,
      prompt: question.prompt,
      options: question.options,
      correct_option_id: question.correctOptionId,
      time_limit_sec: question.timeLimitSec,
      explanation: question.explanation,
    })),
  };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_quiz", {
    p_quiz_id: draft.quizId,
    p_payload: payload as unknown as Json,
  });
  if (error) {
    if (error.code === "23503") {
      return fail(
        "CONFLICT",
        "A question you removed has already been played, so it can't be deleted. Keep it or edit its text instead.",
      );
    }
    return fromPostgrestError(error, "Couldn't save the quiz.");
  }
  revalidatePath(routes.builder);
  return ok({ quizId: draft.quizId, updatedAt: data ?? new Date().toISOString() });
}

export async function setQuizStatus(input: unknown): Promise<ActionResult<{ status: QuizStatus }>> {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");
  const parsed = setStatusSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  if (parsed.data.status === "published") {
    const quiz = await getQuizForEdit(parsed.data.quizId);
    if (!quiz) return fail("NOT_FOUND", "We couldn't find that quiz.");
    const check = publishableQuizSchema.safeParse(quiz);
    if (!check.success) return fromZodError(check.error);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.quizId)
    .select("status")
    .maybeSingle();
  if (error) return fromPostgrestError(error, "Couldn't change the status.");
  if (!data) return fail("FORBIDDEN", "You can only change your own quizzes.");

  revalidatePath(routes.builder);
  revalidatePath(routes.quizzes);
  return ok({ status: data.status as QuizStatus });
}

export async function deleteQuiz(input: unknown): Promise<ActionResult<null>> {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");
  const parsed = quizIdSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quizzes")
    .delete()
    .eq("id", parsed.data.quizId)
    .select("id");
  if (error) {
    if (error.code === "23503") {
      return fail(
        "CONFLICT",
        "This quiz has been played, so it can't be deleted. Unpublish it instead.",
      );
    }
    return fromPostgrestError(error);
  }
  if (!data?.length)
    return fail("FORBIDDEN", "Only drafts can be deleted. Unpublish the quiz first.");
  revalidatePath(routes.builder);
  return ok(null);
}
