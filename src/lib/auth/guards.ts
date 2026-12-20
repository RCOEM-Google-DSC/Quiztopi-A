import { notFound, redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { cache } from "react";
import { authService, type AuthUser } from "./index";

/** Get current user session from verified JWT, or null if logged out. */
export const getOptionalUser = cache(async (): Promise<AuthUser | null> => {
  return await authService.getCurrentUser();
});

/** Protects player pages and actions: redirects to /login if unauthenticated. */
export async function requireUser(redirectTo?: string): Promise<AuthUser> {
  const user = await getOptionalUser();
  if (!user) {
    const target = redirectTo
      ? `/login?next=${encodeURIComponent(redirectTo)}`
      : "/login";
    redirect(target);
  }
  return user;
}

/** Protects admin pages/actions: throws 404 if not admin. */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}

/** Protects Admin API route handlers: returns a discriminated union so TypeScript knows errorResponse is never null when returned. */
export async function getAdminApiUser(): Promise<
  | { admin: AuthUser; errorResponse: null }
  | { admin: null; errorResponse: NextResponse }
> {
  const user = await authService.getCurrentUser();
  if (!user) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      ),
    };
  }
  if (user.role !== "admin") {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Forbidden: Admin privileges required." },
        { status: 403 }
      ),
    };
  }
  return { admin: user, errorResponse: null };
}
