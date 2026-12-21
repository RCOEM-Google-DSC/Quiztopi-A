import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPublicOrigin } from "@/lib/auth/origin";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/forgot-password
 * Body: { email }
 *
 * Sends a password-reset email (GoTrue recovery flow). The reset link lands on
 * /auth/callback?next=/reset-password which exchanges the code for a recovery
 * session, and the reset page then calls POST /api/auth/reset-password.
 *
 * Always returns the same generic message so callers cannot probe which
 * emails have accounts.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const supabase = await createClient();
    const origin = getPublicOrigin(request);
    const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;

    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    if (error) {
      // Rate limit or SMTP trouble: surface a friendly hint, but never reveal
      // whether the account exists.
      if (error.message?.toLowerCase().includes("rate limit")) {
        return NextResponse.json(
          { error: "Too many reset requests. Please wait a minute and try again." },
          { status: 429 }
        );
      }
      console.error("forgot-password failed:", error.message);
    }

    return NextResponse.json(
      { message: "If that email exists, a password reset link has been sent." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
