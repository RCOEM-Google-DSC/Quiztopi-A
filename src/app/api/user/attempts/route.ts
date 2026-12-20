import { NextResponse } from "next/server";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { isSupabaseConfigured } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const user = await getCurrentAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ attempts: [] });
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("quiz_attempts")
      .select(
        "id, quiz_id, quiz_name, score, xp, correct_count, total_questions, completed_at, quizzes(title)"
      )
      .eq("user_id", user.id)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Could not load user quiz attempts:", error.message);
      return NextResponse.json(
        { error: `Unable to load quiz attempts: ${error.message}` },
        { status: 500 }
      );
    }

    const attempts = (data ?? []).map((attempt) => {
      const relation = attempt.quizzes as
        | { title?: string | null }
        | Array<{ title?: string | null }>
        | null;
      const relationTitle = Array.isArray(relation)
        ? relation[0]?.title ?? null
        : relation?.title ?? null;

      return {
        id: attempt.id,
        quiz_id: attempt.quiz_id,
        quiz_title: attempt.quiz_name ?? relationTitle ?? null,
        score: attempt.score,
        xp: attempt.xp,
        correct_count: attempt.correct_count,
        total_questions: attempt.total_questions,
        completed_at: attempt.completed_at,
      };
    });

    return NextResponse.json({ attempts });
  } catch (error) {
    console.error("Unexpected error while loading user quiz attempts:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching quiz attempts." },
      { status: 500 }
    );
  }
}
