import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { authService } from "@/lib/auth";
import { getPublicOrigin } from "@/lib/auth/origin";
import { sanitizeRedirect } from "@/lib/auth/safeRedirect";

/**
 * OAuth & PKCE Verification Callback
 * Google OAuth redirects back here with ?code=...
 * Exchanging code establishes verified session cookies.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = getPublicOrigin(request);
  const code = searchParams.get("code");
  // sanitizeRedirect blocks open redirects (?next=https://evil.com)
  const next = sanitizeRedirect(searchParams.get("next"), "/dashboard");

  if (code) {
    try {
      await authService.exchangeCodeForSession(code);

      const destination = new URL(next, origin);
      const callbackOrigin = new URL(origin).origin;
      const redirectUrl =
        destination.origin === callbackOrigin
          ? destination
          : new URL("/dashboard", callbackOrigin);
      const response = NextResponse.redirect(redirectUrl);

      // IMPORTANT: copy the session cookies onto the redirect response
      // explicitly. Cookie writes through the next/headers store can be lost
      // on redirect responses -- which logs the user out immediately after an
      // otherwise successful exchange (navbar keeps showing "Sign in").
      const store = await cookies();
      for (const cookie of store.getAll()) {
        response.cookies.set(cookie);
      }

      return response;
    } catch (err) {
      console.error("OAuth exchange failed:", err);
    }
  }

  return NextResponse.redirect(new URL("/login?error=oauth", origin));
}
