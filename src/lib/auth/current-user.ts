import { authService, type AuthUser } from "@/lib/auth";
import { getSessionUser, isSupabaseConfigured } from "@/lib/auth/session";

export async function getCurrentAuthenticatedUser(): Promise<AuthUser | null> {
  if (isSupabaseConfigured()) {
    return authService.getCurrentUser();
  }

  const sessionUser = await getSessionUser();
  if (sessionUser) {
    return {
      id: sessionUser.id,
      email: sessionUser.email,
      displayName: sessionUser.displayName,
      role: "player",
      avatarUrl: sessionUser.avatarUrl ?? null,
    };
  }

  return null;
}
