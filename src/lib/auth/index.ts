import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  id: string;
  email: string | null;
  displayName: string;
  role: "player" | "admin";
  avatarUrl?: string | null;
  createdAt?: string | null;
}

/**
 * Unified Authentication & OAuth Service
 * Handles email/password signup, login, logout, Google OAuth, and session verification.
 */
export const authService = {
  /**
   * User Sign Up with Email and Password
   */
  async signUp(email: string, password: string, displayName?: string) {
    const supabase = await createClient();
    const cleanEmail = email.trim().toLowerCase();
    const name = displayName?.trim() || cleanEmail.split("@")[0];

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          display_name: name,
        },
      },
    });

    if (error) throw error;
    return {
      user: data.user,
      session: data.session,
    };
  },

  /**
   * User Sign In with Email and Password
   */
  async signIn(email: string, password: string) {
    const supabase = await createClient();
    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) throw error;
    return {
      user: data.user,
      session: data.session,
    };
  },

  /**
   * Initiate Google OAuth Sign-In
   * Generates the OAuth redirect URL to Google's consent screen.
   */
  async getOAuthUrl(provider: "google" = "google", redirectTo: string) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
      },
    });

    if (error) throw error;
    return data.url;
  },

  /**
   * Exchange OAuth temporary code for verified session cookies
   */
  async exchangeCodeForSession(code: string) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return data;
  },

  /**
   * Sign Out and clear session cookies
   */
  async signOut() {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  },

  /**
   * Get Current Authenticated User with Profile Details
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, role")
      .eq("id", user.id)
      .maybeSingle();

    return {
      id: user.id,
      email: user.email ?? null,
      displayName:
        profile?.display_name ||
        user.user_metadata?.display_name ||
        user.email?.split("@")[0] ||
        "Player",
      role: (profile?.role as "player" | "admin") || "player",
      avatarUrl:
        user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
      createdAt: user.created_at ?? null,
    };
  },
};
