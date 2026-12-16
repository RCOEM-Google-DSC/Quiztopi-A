import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminApiUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const setRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["player", "admin"]),
});

/**
 * GET /api/admin/users - list all profiles (admin only).
 * Feeds the admin dashboard's user management screen.
 */
export async function GET() {
  const { admin, errorResponse } = await getAdminApiUser();
  if (!admin) return errorResponse;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, email, display_name, role, game_id, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Admin user list failed:", error.message);
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }

  return NextResponse.json({ users: data ?? [] });
}

/**
 * PATCH /api/admin/users - set a user's role via the admin_set_role RPC (admin only).
 * Body: { userId: string (uuid), role: 'player' | 'admin' }
 */
export async function PATCH(request: Request) {
  const { admin, errorResponse } = await getAdminApiUser();
  if (!admin) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = setRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Body must be { userId: uuid, role: 'player' | 'admin' }." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_role", {
    target_user_id: parsed.data.userId,
    new_role: parsed.data.role,
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("not allowed") || message.includes("cannot change own role")) {
      return NextResponse.json({ error: message }, { status: 403 });
    }
    if (message.includes("user not found")) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    console.error("admin_set_role failed:", message);
    return NextResponse.json({ error: "Failed to update role." }, { status: 500 });
  }

  return NextResponse.json({ userId: parsed.data.userId, role: parsed.data.role });
}
