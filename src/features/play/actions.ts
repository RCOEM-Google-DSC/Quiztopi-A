"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { routes } from "@/config/routes";
import { fail, fromZodError, type ActionResult } from "@/lib/action-result";
import { getOptionalUser } from "@/lib/auth/guards";
import { OPTION_IDS } from "@/lib/content/quiz-file-schema";
import { abandonAttemptForUser, gradeAndApply, startAttemptForUser } from "@/lib/game/engine";
import type { AnswerResult } from "@/types/domain";

const startSchema = z.object({ quizId: z.uuid(), mode: z.string().min(1).max(40) });
const submitSchema = z.object({
  attemptId: z.uuid(),
  questionId: z.uuid(),
  optionId: z.enum(OPTION_IDS).nullable(),
});
const abandonSchema = z.object({ attemptId: z.uuid() });

export type StartAttemptState = ActionResult<never> | null;

/** Form action (mode picker, "Respawn"): creates an attempt, then opens the play screen. */
export async function startAttempt(
  _previous: StartAttemptState,
  formData: FormData,
): Promise<StartAttemptState> {
  const user = await getOptionalUser();
  if (!user) redirect(routes.login);

  const parsed = startSchema.safeParse({
    quizId: formData.get("quizId"),
    mode: formData.get("mode"),
  });
  if (!parsed.success) return fromZodError(parsed.error);

  const result = await startAttemptForUser(user.id, parsed.data.quizId, parsed.data.mode);
  if (!result.ok) return result;
  redirect(routes.play(result.data.attemptId)); // outside try/catch: redirect() throws on purpose
}

export async function submitAnswer(input: unknown): Promise<ActionResult<AnswerResult>> {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");
  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  return gradeAndApply(user.id, parsed.data);
}

export async function abandonAttempt(input: unknown): Promise<ActionResult<null>> {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");
  const parsed = abandonSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);
  return abandonAttemptForUser(user.id, parsed.data.attemptId);
}
