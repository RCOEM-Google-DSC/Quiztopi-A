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
        quiz_name,
        score,
        xp,
        total_questions,
        correct_count,
        time_taken_seconds,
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

    const formatted = (attendees ?? []).map((row: any) => {
      const profileRel = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      const quizRel = Array.isArray(row.quizzes) ? row.quizzes[0] : row.quizzes;
      return {
        attemptId: row.id,
        quizId: row.quiz_id,
        quizTitle: row.quiz_name || quizRel?.title || row.quiz_id || "Quiz",
        userId: row.user_id,
        displayName: profileRel?.display_name || "Unknown Player",
        gameId: profileRel?.game_id || "N/A",
        score: row.score,
        xp: row.xp ?? row.score,
        totalQuestions: row.total_questions || 0,
        correctCount: row.correct_count || 0,
        timeTakenSeconds: row.time_taken_seconds ?? null,
        completedAt: row.completed_at || row.created_at,
      };
    });

    return NextResponse.json({ attendees: formatted }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching attendees." },
      { status: 500 }
    );
  }
}
