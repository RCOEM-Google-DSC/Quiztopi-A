"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { routes } from "@/config/routes";
import { fail, fromPostgrestError, fromZodError, ok, type ActionResult } from "@/lib/action-result";
import { getOptionalUser, isAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { QuizStatus } from "@/types/domain";

const statusSchema = z.object({ quizId: z.uuid(), status: z.enum(["draft", "published"]) });
const officialSchema = z.object({ quizId: z.uuid(), isOfficial: z.boolean() });
const idSchema = z.object({ quizId: z.uuid() });

/** Every admin action re-checks the role: Server Actions can be called by direct POST. */
async function adminCheck() {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");
  if (!(await isAdmin(user.id))) return fail("FORBIDDEN", "Admins only.");
  return null;
}

function refresh() {
  revalidatePath(routes.adminQuizzes);
  revalidatePath(routes.quizzes);
}

export async function adminSetQuizStatus(
  input: unknown,
): Promise<ActionResult<{ status: QuizStatus }>> {
  const denied = await adminCheck();
  if (denied) return denied;
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient(); // RLS: "Admins update any quiz"
  const { data, error } = await supabase
    .from("quizzes")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.quizId)
    .select("status")
    .maybeSingle();
  if (error || !data) return fromPostgrestError(error, "Couldn't change the status.");
  refresh();
  return ok({ status: data.status as QuizStatus });
}

/** `is_official` isn't granted to any player role, so this one uses the secret-key client. */
export async function adminSetOfficial(
  input: unknown,
): Promise<ActionResult<{ isOfficial: boolean }>> {
  const denied = await adminCheck();
  if (denied) return denied;
  const parsed = officialSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  const { data, error } = await createAdminClient()
    .from("quizzes")
    .update({ is_official: parsed.data.isOfficial })
    .eq("id", parsed.data.quizId)
    .select("is_official")
    .maybeSingle();
  if (error || !data) return fromPostgrestError(error, "Couldn't update the quiz.");
  refresh();
  return ok({ isOfficial: data.is_official });
}

export async function adminDeleteQuiz(input: unknown): Promise<ActionResult<null>> {
  const denied = await adminCheck();
  if (denied) return denied;
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient(); // RLS: "Admins delete any quiz"
  const { error } = await supabase.from("quizzes").delete().eq("id", parsed.data.quizId);
  if (error) {
    if (error.code === "23503") {
      return fail(
        "CONFLICT",
        "This quiz has been played, so it can't be deleted. Unpublish it instead.",
      );
    }
    return fromPostgrestError(error);
  }
  refresh();
  return ok(null);
}
