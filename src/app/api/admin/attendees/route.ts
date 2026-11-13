import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/attendees - Fetch attendee quiz submissions for admin analysis
 */
export async function GET() {
  try {
    const auth = await getAdminApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const supabase = await createClient();

    // Fetch attendee submissions with player profile & quiz info
    const { data: attendees, error } = await supabase
      .from("quiz_attempts")
      .select(`
        id,
        quiz_id,
        score,
        xp,
        total_questions,
        correct_count,
        completed_at,
        created_at,
        user_id,
        profiles (
          display_name,
          game_id
        ),
        quizzes (
          title
        )
      `)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const formatted = (attendees ?? []).map((row: any) => ({
      attemptId: row.id,
      quizId: row.quiz_id,
      quizTitle: row.quizzes?.title || "Quiz",
      userId: row.user_id,
      displayName: row.profiles?.display_name || "Unknown Player",
      gameId: row.profiles?.game_id || "N/A",
      score: row.score,
      xp: row.xp ?? row.score,
      totalQuestions: row.total_questions || 0,
      correctCount: row.correct_count || 0,
      completedAt: row.completed_at || row.created_at,
    }));

    return NextResponse.json({ attendees: formatted }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching attendees." },
      { status: 500 }
    );
  }
}
