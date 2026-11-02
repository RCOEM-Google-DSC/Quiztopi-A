import "server-only";
import { createClient } from "@/lib/supabase/server";
import { fetchLeaderboardRows } from "@/lib/realtime/channels";
import type { LeaderboardRow, LeaderboardScope } from "@/types/domain";
import { rowsFromSnapshot } from "./merge";

export async function getLeaderboard(
  scope: LeaderboardScope,
  limit: number,
): Promise<LeaderboardRow[]> {
  const supabase = await createClient();
  const raw = await fetchLeaderboardRows(supabase, scope, limit);
  return rowsFromSnapshot(raw ?? [], scope, limit);
}

export function getGlobalLeaderboard(limit: number): Promise<LeaderboardRow[]> {
  return getLeaderboard({ kind: "global" }, limit);
}

export function getQuizLeaderboard(quizId: string, mode: string, limit: number) {
  return getLeaderboard({ kind: "quiz", quizId, mode }, limit);
}

/** The player's own rank on a board (even outside the top N), or null if they have no points there. */
export async function getMyRank(
  scope: LeaderboardScope,
  userId: string,
): Promise<{ rank: number; score: number } | null> {
  const supabase = await createClient();
  if (scope.kind === "global") {
    const { data: me } = await supabase
      .from("player_stats")
      .select("total_points")
      .eq("user_id", userId)
      .maybeSingle();
    if (!me || me.total_points <= 0) return null;
    const { count } = await supabase
      .from("player_stats")
      .select("user_id", { count: "exact", head: true })
      .gt("total_points", me.total_points);
    return { rank: (count ?? 0) + 1, score: me.total_points };
  }
  const { data: me } = await supabase
    .from("leaderboard_entries")
    .select("best_score")
    .eq("quiz_id", scope.quizId)
    .eq("mode", scope.mode)
    .eq("user_id", userId)
    .maybeSingle();
  if (!me || me.best_score <= 0) return null;
  const { count } = await supabase
    .from("leaderboard_entries")
    .select("user_id", { count: "exact", head: true })
    .eq("quiz_id", scope.quizId)
    .eq("mode", scope.mode)
    .gt("best_score", me.best_score);
  return { rank: (count ?? 0) + 1, score: me.best_score };
}
