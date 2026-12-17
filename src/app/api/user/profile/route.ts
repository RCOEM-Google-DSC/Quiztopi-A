import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(60, "Display name must be at most 60 characters."),
});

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
      .select("id, game_id, display_name, avatar_url, role, created_at")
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
          avatar_url:
            profile?.avatar_url ??
            user.user_metadata?.avatar_url ??
            user.user_metadata?.picture ??
            null,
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

export async function PATCH(request: Request) {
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

    const body: unknown = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message || "Please provide a valid display name.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { displayName } = parsed.data;
    const admin = createAdminClient();

    const { data: updated, error: updateError } = await admin
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", user.id)
      .select("id, game_id, display_name, avatar_url, role, created_at")
      .maybeSingle();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    // Keep auth metadata in sync so fallbacks match the updated name.
    await supabase.auth.updateUser({
      data: { display_name: displayName },
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          game_id: updated?.game_id ?? null,
          avatar_url:
            updated?.avatar_url ??
            user.user_metadata?.avatar_url ??
            user.user_metadata?.picture ??
            null,
          display_name: updated?.display_name ?? displayName,
          role: updated?.role ?? "player",
          created_at: updated?.created_at ?? user.created_at,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while updating profile." },
      { status: 500 }
    );
  }
}
