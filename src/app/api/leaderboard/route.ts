import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();

    // Query top attempts ordered by score desc
    const { data: attempts, error } = await supabase
      .from("quiz_attempts")
      .select(`
        id,
        score,
        completed_at,
        created_at,
        user_id,
        profiles (
          display_name,
          game_id
        )
      `)
      .order("score", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Format rows with clean rank
    const leaderboard = (attempts ?? []).map((row: any, index: number) => ({
      rank: index + 1,
      attemptId: row.id,
      score: row.score,
      completedAt: row.completed_at || row.created_at,
      displayName: row.profiles?.display_name || "Anonymous Player",
      gameId: row.profiles?.game_id || "PLAYER",
    }));

    return NextResponse.json({ leaderboard }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
