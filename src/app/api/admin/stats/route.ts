import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    // 1. Verify user is logged in
    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Verify admin role in profiles table
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden: Admin privileges required." },
        { status: 403 }
      );
    }

    // 3. Fetch summary metrics for admin dashboard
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
