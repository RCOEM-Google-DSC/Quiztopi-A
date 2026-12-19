import { createClient } from "@/lib/supabase/client";

export type LeaderboardRange = "today" | "week" | "all";

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  game_id?: string | null;
  avatar_url?: string | null;
  total_xp: number;
  accuracy: number;
  quizzes_taken: number;
  previous_rank?: number;
  best_category?: string;
  streak?: number;
  xp_delta?: number;
}

/**
 * Live-only leaderboard.
 *
 * The board reflects real players (rows in quiz_attempts aggregated by the
 * `leaderboard()` SQL function) and nothing else. There is deliberately NO
 * mock/demo fallback: if the RPC is unavailable or nobody has played yet, an
 * empty board is the honest state. (The old BASE_PLAYERS mock silently
 * replaced real data with 12 hardcoded fake players on any error.)
 */

export async function fetchLeaderboard(
  range: LeaderboardRange
): Promise<LeaderboardEntry[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const isConfigured =
    supabaseUrl &&
    !supabaseUrl.includes("placeholder") &&
    !supabaseUrl.includes("your-project");

  if (!isConfigured) {
    console.warn(
      "fetchLeaderboard: Supabase is not configured; returning empty leaderboard."
    );
    return [];
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("leaderboard", {
      range,
    });

    if (error) {
      console.warn("fetchLeaderboard: leaderboard RPC failed:", error.message);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    type RpcRow = {
      rank: number | string;
      user_id: string;
      username: string;
      game_id?: string | null;
      avatar_url: string | null;
      total_xp: number | string;
      accuracy: number | string;
      quizzes_taken: number | string;
      previous_rank?: number | string | null;
    };

    return (data as RpcRow[]).map((row) => ({
      rank: Number(row.rank),
      user_id: row.user_id,
      username: row.username,
      game_id: row.game_id ?? null,
      avatar_url: row.avatar_url,
      total_xp: Number(row.total_xp),
      accuracy: Number(row.accuracy),
      quizzes_taken: Number(row.quizzes_taken),
      previous_rank: row.previous_rank ? Number(row.previous_rank) : undefined,
    }));
  } catch (err) {
    console.warn("fetchLeaderboard: unexpected failure:", err);
    return [];
  }
}

export function getCategoryDotColor(category?: string): string {
  if (!category) return "#df9d76";
  const c = category.toLowerCase();
  if (c.includes("dsa") || c.includes("tree") || c.includes("graph")) return "#df9d76";
  if (c.includes("system") || c.includes("linux") || c.includes("kernel")) return "#6c829d";
  if (c.includes("c++") || c.includes("c / c++") || c.includes("memory")) return "#c27ba0";
  if (c.includes("web") || c.includes("script") || c.includes("react")) return "#b084cc";
  if (c.includes("lang") || c.includes("rust") || c.includes("go") || c.includes("java")) return "#85b79d";
  return "#df9d76";
}
