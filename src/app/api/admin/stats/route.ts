import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAdminApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const supabase = await createClient();

    // Fetch summary metrics for admin dashboard
    const [usersCount, quizzesCount, attemptsCount] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("quizzes").select("*", { count: "exact", head: true }),
      supabase.from("quiz_attempts").select("*", { count: "exact", head: true }),
    ]);

    return NextResponse.json(
      {
        totalUsers: usersCount.count ?? 0,
        totalQuizzes: quizzesCount.count ?? 0,
        totalAttempts: attemptsCount.count ?? 0,
        systemStatus: "healthy",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching admin data." },
      { status: 500 }
    );
  }
}
