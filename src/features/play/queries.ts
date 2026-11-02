import "server-only";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getPlayStateForUser } from "@/lib/game/engine";
import { isUuid } from "@/features/quizzes/queries";
import type { PlayState } from "@/types/domain";

/** Current play state for the logged-in player's attempt. 404 if it isn't theirs. */
export async function getPlayState(attemptId: string): Promise<PlayState> {
  const user = await requireUser();
  if (!isUuid(attemptId)) notFound();
  const state = await getPlayStateForUser(user.id, attemptId);
  if (!state) notFound();
  return state;
}
