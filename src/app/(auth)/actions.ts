"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  signInSchema,
  signUpSchema,
  AuthActionResult,
} from "@/lib/auth/schemas";
import {
  isSupabaseConfigured,
  setSessionCookie,
  clearSessionCookie,
} from "@/lib/auth/session";
import { sanitizeRedirect } from "@/lib/auth/safeRedirect";

export interface OAuthActionResult {
  success?: boolean;
  url?: string;
  error?: string;
}

export async function signInAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  const validation = signInSchema.safeParse({
    email: typeof rawEmail === "string" ? rawEmail : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
  });

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return {
      success: false,
      error: "Please check your inputs.",
      fieldErrors,
    };
  }

  const { email, password } = validation.data;

  if (!isSupabaseConfigured()) {
    await setSessionCookie({
      id: "00000000-0000-0000-0000-000000000004",
      email,
      displayName: email.split("@")[0],
      provider: "email",
    });
    return { success: true };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (
        msg.includes("invalid login credentials") ||
        msg.includes("invalid_grant") ||
        msg.includes("user not found")
      ) {
        return {
          success: false,
          error: "Email or password is incorrect.",
        };
      }

      if (msg.includes("email not confirmed")) {
        return {
          success: false,
          error: "Confirm your email first.",
          emailUnconfirmed: true,
          email,
        };
      }

      if (msg.includes("rate limit") || msg.includes("too many requests")) {
        return {
          success: false,
          error: "Too many attempts. Please try again shortly.",
        };
      }

      return {
        success: false,
        error: "Email or password is incorrect.",
      };
    }

    if (data?.user) {
      await setSessionCookie({
        id: data.user.id,
        email: data.user.email || email,
        displayName: data.user.user_metadata?.display_name || email.split("@")[0],
        avatarUrl: data.user.user_metadata?.avatar_url || null,
        provider: "email",
      });
    }

    return { success: true };
  } catch (err) {
    console.error("signInAction error:", err);
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to connect to Supabase. Please try again.",
    };
  }
}

export async function signUpAction(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawDisplayName = formData.get("displayName");
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  const validation = signUpSchema.safeParse({
    displayName: typeof rawDisplayName === "string" ? rawDisplayName : "",
    email: typeof rawEmail === "string" ? rawEmail : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
  });

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return {
      success: false,
      error: "Please check your inputs.",
      fieldErrors,
    };
  }

  const { displayName, email, password } = validation.data;

  if (!isSupabaseConfigured()) {
    await setSessionCookie({
      id: "00000000-0000-0000-0000-000000000004",
      email,
      displayName,
      provider: "email",
    });
    return {
      success: true,
      needsConfirmation: false,
      email,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already registered") || msg.includes("user already")) {
        return {
          success: false,
          error: "An account with this email already exists.",
        };
      }

      if (msg.includes("rate limit") || msg.includes("too many requests")) {
        return {
          success: false,
          error: "Too many attempts. Please try again shortly.",
        };
      }

      return {
        success: false,
        error: error.message || "Failed to create account. Try again.",
      };
    }

    if (data.user && !data.session) {
      return {
        success: true,
        needsConfirmation: true,
        email,
      };
    }

    if (data.user) {
      await setSessionCookie({
        id: data.user.id,
        email: data.user.email || email,
        displayName,
        avatarUrl: data.user.user_metadata?.avatar_url || null,
        provider: "email",
      });
    }

    return {
      success: true,
      needsConfirmation: false,
      email,
    };
  } catch (err) {
    console.error("signUpAction error:", err);
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to connect to Supabase. Please try again.",
    };
  }
}

export async function resendConfirmationAction(
  email: string
): Promise<AuthActionResult> {
  const trimmed = email.trim();
  if (!trimmed) {
    return { success: false, error: "Email is required." };
  }

  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: trimmed,
    });

    if (error) {
      return {
        success: false,
        error: error.message || "Unable to resend confirmation email.",
      };
    }

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Couldn't reach the server. Try again.",
    };
  }
}

export async function isDemoConfiguredAction(): Promise<boolean> {
  return true;
}

export async function demoSignInAction(): Promise<AuthActionResult> {
  const email = process.env.DEMO_EMAIL?.trim() || "demo@quizcraft.dev";
  const password = process.env.DEMO_PASSWORD?.trim() || "demoPassword123";

  await setSessionCookie({
    id: "00000000-0000-0000-0000-000000000004",
    email,
    displayName: "Demo Developer",
    avatarUrl: null,
    provider: "demo",
  });

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (
          msg.includes("invalid login credentials") ||
          msg.includes("user not found")
        ) {
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                display_name: "Demo Developer",
              },
            },
          });
        }
      }
    } catch {
    }
  }

  return { success: true };
}

export async function googleSignInAction(
  nextDestination = "/dashboard"
): Promise<OAuthActionResult> {
  const safeNext = sanitizeRedirect(nextDestination, "/dashboard");
  if (!isSupabaseConfigured()) {
    await setSessionCookie({
      id: "00000000-0000-0000-0000-000000000005",
      email: "developer@google.com",
      displayName: "Google Developer",
      avatarUrl: null,
      provider: "google",
    });
    return { success: true };
  }

  try {
    const supabase = await createClient();
    const headerList = await headers();
    const reqOrigin = headerList.get("origin");
    const host = headerList.get("x-forwarded-host") || headerList.get("host");
    const proto = headerList.get("x-forwarded-proto") || "http";
    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
      reqOrigin ||
      (host ? `${proto}://${host}` : "");

    if (!origin) {
      return {
        success: false,
        error: "Could not determine site URL for Google OAuth callback.",
      };
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      },
    });

    if (error || !data?.url) {
      return {
        success: false,
        error: error?.message || "Could not start Google OAuth sign-in.",
      };
    }

    return { success: true, url: data.url };
  } catch (err) {
    console.error("googleSignInAction error:", err);
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Google sign-in failed. Please try again.",
    };
  }
}

export async function signOutAction(): Promise<{ success: boolean }> {
  await clearSessionCookie();
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
    }
  }
  return { success: true };
}
