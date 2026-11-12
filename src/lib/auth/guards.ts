import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { authService, type AuthUser } from "./index";

/** Get current user session from verified JWT, or null if logged out. */
export const getOptionalUser = cache(async (): Promise<AuthUser | null> => {
  return await authService.getCurrentUser();
});

/** Protects player pages and actions: redirects to /login if unauthenticated. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getOptionalUser();
  if (!user) redirect("/login");
  return user;
}

/** Protects admin actions: throws 404 if not admin. */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}
