import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_AFTER_LOGIN, routes } from "@/config/routes";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";

/** OAuth (Google) and PKCE email links land here with ?code=… and are exchanged for a session. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"), DEFAULT_AFTER_LOGIN);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL(`${routes.login}?error=oauth`, origin));
}
