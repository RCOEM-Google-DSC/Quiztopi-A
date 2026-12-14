import { NextResponse, type NextRequest } from "next/server";
import { authService } from "@/lib/auth";
import { sanitizeRedirect } from "@/lib/auth/safeRedirect";

/**
 * OAuth & PKCE Verification Callback
 * Google OAuth redirects back here with ?code=...
 * Exchanging code establishes verified session cookies.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  // sanitizeRedirect blocks open redirects (?next=https://evil.com)
  const next = sanitizeRedirect(searchParams.get("next"), "/quizzes");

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
