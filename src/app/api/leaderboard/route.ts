import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const VALID_RANGES = ["today", "week", "all"] as const;
type LeaderboardRange = (typeof VALID_RANGES)[number];

/**
 * GET /api/leaderboard?range=today|week|all
 *
 * Ranked PLAYERS (best attempt per quiz -- retakes cannot farm points),
 * sourced from the same leaderboard(range) RPC the site uses, so the REST
 * contract and the live leaderboard can never disagree again.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rangeParam = searchParams.get("range") ?? "all";
    const range: LeaderboardRange = (VALID_RANGES as readonly string[]).includes(rangeParam)
      ? (rangeParam as LeaderboardRange)
      : "all";

    const supabase = await createClient();

    const { data, error } = await supabase.rpc("leaderboard", { range });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const leaderboard = (data ?? []).map((row: any) => ({
      rank: Number(row.rank),
      userId: row.user_id,
      displayName: row.username || "Anonymous Player",
      gameId: row.game_id || "PLAYER",
      avatarUrl: row.avatar_url ?? null,
      score: Number(row.total_xp),
      accuracy: Number(row.accuracy),
      quizzesTaken: Number(row.quizzes_taken),
      previousRank:
        row.previous_rank === null || row.previous_rank === undefined
          ? null
          : Number(row.previous_rank),
    }));

    return NextResponse.json({ range, leaderboard }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
