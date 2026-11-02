import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_AFTER_LOGIN, isAuthPath, isPublicPath, routes } from "@/config/routes";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 Proxy (formerly middleware): refreshes the session cookie on every matched request,
 * sends logged-out users to /login and logged-in users away from /login and /signup.
 * This is layer 1 of auth; pages, actions and RLS check again.
 */
export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname, search } = request.nextUrl;

  const redirectTo = (target: URL) => {
    const redirect = NextResponse.redirect(target);
    // Keep any refreshed auth cookies on the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!claims && !isPublicPath(pathname)) {
    const url = new URL(routes.login, request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return redirectTo(url);
  }

  if (claims && isAuthPath(pathname)) {
    return redirectTo(new URL(DEFAULT_AFTER_LOGIN, request.url));
  }

  return response;
}

export const config = {
  // Skip static files, images, the favicon and the ALB health check.
  matcher: [
    "/((?!_next/static|_next/image|api/health|favicon.ico|icon.svg|textures/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
