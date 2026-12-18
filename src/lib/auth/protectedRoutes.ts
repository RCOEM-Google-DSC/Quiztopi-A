const PROTECTED_PREFIXES = ["/profile", "/admin"] as const;

/**
 * Routes that require an authenticated user.
 * Public `/quizzes` shelf remains browsable, while `/quizzes/<id>` and `/quizzes/<id>/result`
 * require sign-in so attempts can be saved and graded on the server.
 */
export function isProtectedRoute(pathname: string): boolean {
  if (!pathname) return false;

  if (pathname.startsWith("/quizzes/") && pathname !== "/quizzes/") {
    return true;
  }

  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
