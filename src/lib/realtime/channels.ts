import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { LeaderboardScope } from "@/types/domain";

/** Columns every leaderboard read selects, so query rows and Realtime payloads have the same shape. */
export const PLAYER_COLUMNS = "user_id, game_id, display_name, skin_id, skin_seed";

export interface LeaderboardSource {
  table: "player_stats" | "leaderboard_entries";
  scoreColumn: "total_points" | "best_score";
  timeColumn: "updated_at" | "achieved_at";
  filter: string | undefined; // Realtime filter
}

export function leaderboardChannelName(scope: LeaderboardScope): string {
  return scope.kind === "global"
    ? "leaderboard:global"
    : `leaderboard:quiz:${scope.quizId}:${scope.mode}`;
}

export function leaderboardSource(scope: LeaderboardScope): LeaderboardSource {
  return scope.kind === "global"
    ? {
        table: "player_stats",
        scoreColumn: "total_points",
        timeColumn: "updated_at",
        filter: undefined,
      }
    : {
        table: "leaderboard_entries",
        scoreColumn: "best_score",
        timeColumn: "achieved_at",
        filter: `quiz_id=eq.${scope.quizId}`,
      };
}

/**
 * Loads the top-N raw rows for a scope. Used by the server for the first render AND by the browser hook to
 * resync after (re)connecting, so both paths produce identical rows.
 */
export async function fetchLeaderboardRows(
  supabase: SupabaseClient<Database>,
  scope: LeaderboardScope,
  limit: number,
): Promise<Record<string, unknown>[] | null> {
  if (scope.kind === "global") {
    const { data, error } = await supabase
      .from("player_stats")
      .select(`${PLAYER_COLUMNS}, total_points, updated_at`)
      .gt("total_points", 0)
      .order("total_points", { ascending: false })
      .order("updated_at", { ascending: true })
      .limit(limit);
    return error ? null : data;
  }
  const { data, error } = await supabase
    .from("leaderboard_entries")
    .select(`${PLAYER_COLUMNS}, mode, best_score, achieved_at`)
    .eq("quiz_id", scope.quizId)
    .eq("mode", scope.mode)
    .gt("best_score", 0)
    .order("best_score", { ascending: false })
    .order("achieved_at", { ascending: true })
    .limit(limit);
  return error ? null : data;
}
