import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { passwordError } from "@/lib/auth/password";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/reset-password
 * Body: { password }
 *
 * Sets a new password for the user holding a valid recovery session (the
 * session created when /auth/callback exchanged the reset-link code).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const password = body?.password;

    const problem = passwordError(password);
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 401 }
      );
    }

    const { error } = await supabase.auth.updateUser({ password: password as string });

    if (error) {
      console.error("reset-password failed:", error.message);
      return NextResponse.json(
        { error: "Could not update the password. Please request a new reset link." },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: "Password updated. You can now sign in." }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
