import { NextResponse, type NextRequest } from "next/server";
import { authService } from "@/lib/auth";

/**
 * OAuth & PKCE Verification Callback
 * Google OAuth redirects back here with ?code=...
 * Exchanging code establishes verified session cookies.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/quizzes";

  if (code) {
    try {
      await authService.exchangeCodeForSession(code);
      return NextResponse.redirect(new URL(next, origin));
    } catch (err) {
      console.error("OAuth exchange failed:", err);
    }
  }

  return NextResponse.redirect(new URL("/login?error=oauth", origin));
}
