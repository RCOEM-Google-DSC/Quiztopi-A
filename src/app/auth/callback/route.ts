import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRedirect } from "@/lib/auth/safeRedirect";
import { setSessionCookie } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next");
  const next = sanitizeRedirect(rawNext, "/quizzes");

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error && data?.user) {
        await setSessionCookie({
          id: data.user.id,
          email: data.user.email || "",
          displayName:
            data.user.user_metadata?.full_name ||
            data.user.user_metadata?.name ||
            data.user.email?.split("@")[0] ||
            "Developer",
          avatarUrl: data.user.user_metadata?.avatar_url || null,
          provider: "google",
        });
        return NextResponse.redirect(new URL(next, origin));
      }
    } catch {
      return NextResponse.redirect(new URL("/login?error=oauth", origin));
    }
  }

  return NextResponse.redirect(new URL(next, origin));
}
