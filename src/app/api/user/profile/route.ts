import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // Fetch the user's profile details from PostgreSQL
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, game_id, display_name, role, created_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json(
        { error: profileError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          game_id: profile?.game_id ?? null,
          display_name:
            profile?.display_name ??
            user.user_metadata?.display_name ??
            user.email?.split("@")[0],
          role: profile?.role ?? "player",
          created_at: profile?.created_at ?? user.created_at,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching profile." },
      { status: 500 }
    );
  }
}
