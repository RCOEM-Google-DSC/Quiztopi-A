import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/attendees - Fetch all attendee quiz submissions for admin analysis
 */
export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: attendees, error } = await supabase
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
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const formatted = (attendees ?? []).map((row: any) => ({
      attemptId: row.id,
      userId: row.user_id,
      displayName: row.profiles?.display_name || "Unknown Player",
      gameId: row.profiles?.game_id || "N/A",
      score: row.score,
      completedAt: row.completed_at || row.created_at,
    }));

    return NextResponse.json({ attendees: formatted }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Forbidden: Admin required" },
      { status: 403 }
    );
  }
}
