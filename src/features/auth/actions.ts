"use server";

import { redirect } from "next/navigation";
import { DEFAULT_AFTER_LOGIN, routes } from "@/config/routes";
import { fail, fromZodError, ok, type ActionResult } from "@/lib/action-result";
import { publicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";
import { signInSchema, signUpSchema } from "./schemas";

export type AuthFormState = ActionResult<{ needsEmailConfirmation: boolean }> | null;

function formValue(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

/** Form action for the sign-up page (used with useActionState). */
export async function signUp(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    displayName: formValue(formData, "displayName"),
  });
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${publicEnv.siteUrl}/auth/confirm?next=${DEFAULT_AFTER_LOGIN}`,
    },
  });
  if (error) {
    return fail(
      error.code === "user_already_exists" ? "CONFLICT" : "VALIDATION",
      error.code === "user_already_exists"
        ? "An account with this email already exists. Try logging in."
        : error.message,
    );
  }

  // With email confirmation off there is a session straight away; otherwise the user must confirm first.
  if (data.session) redirect(DEFAULT_AFTER_LOGIN);
  return ok({ needsEmailConfirmation: true });
}

/** Form action for the login page. */
export async function signIn(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    next: formValue(formData, "next"),
  });
  if (!parsed.success) return fromZodError(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return fail(
      "UNAUTHENTICATED",
      error.code === "email_not_confirmed"
        ? "Please confirm your email first. Check your inbox."
        : "Wrong email or password.",
    );
  }
  redirect(safeRedirectPath(parsed.data.next, DEFAULT_AFTER_LOGIN));
}

/** Starts Google sign-in. The browser is sent to Google, then back to /auth/callback. */
export async function signInWithGoogle(formData: FormData): Promise<void> {
  const next = safeRedirectPath(formValue(formData, "next"), DEFAULT_AFTER_LOGIN);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${publicEnv.siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect(`${routes.login}?error=oauth`);
  redirect(data.url);
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(routes.home);
}
