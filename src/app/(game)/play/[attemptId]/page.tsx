import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { PlayScreen } from "@/features/play/components/PlayScreen";
import { getPlayState } from "@/features/play/queries";

export const metadata: Metadata = { title: "Playing" };

/** Safe to refresh: all game state lives on the server, and the question clock never resets. */
export default async function PlayPage({ params }: PageProps<"/play/[attemptId]">) {
  const { attemptId } = await params;
  const state = await getPlayState(attemptId);
  if (state.status !== "in_progress" || !state.question) redirect(routes.results(attemptId));
  return <PlayScreen state={state} />;
}
