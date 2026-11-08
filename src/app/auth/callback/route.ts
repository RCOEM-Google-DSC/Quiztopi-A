import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth Callback Route Handler
 * Google OAuth and PKCE links redirect here with ?code=...
 * Exchanging the code creates a verified session cookie.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/quizzes";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  // If error exchanging code, redirect to login with error
  return NextResponse.redirect(new URL("/login?error=oauth", origin));
}
