"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelInput } from "@/components/ui/PixelInput";
import { routes } from "@/config/routes";
import { signUp, type AuthFormState } from "../actions";

export function SignupForm() {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(signUp, null);

  if (state?.ok && state.data.needsEmailConfirmation) {
    return (
      <FormMessage success="Almost there! We sent you a confirmation link. Open it to finish creating your account." />
    );
  }

  const fieldErrors = state && !state.ok ? state.error.fieldErrors : undefined;
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <PixelInput
        id="displayName"
        name="displayName"
        label="Player name"
        hint="3–20 letters, numbers, spaces or _. You also get a unique Game ID."
        autoComplete="nickname"
        required
        errors={fieldErrors?.displayName}
      />
      <PixelInput
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        errors={fieldErrors?.email}
      />
      <PixelInput
        id="password"
        name="password"
        type="password"
        label="Password"
        hint="At least 8 characters."
        autoComplete="new-password"
        required
        errors={fieldErrors?.password}
      />
      <FormMessage error={state && !state.ok && !fieldErrors ? state.error : null} />
      <PixelButton type="submit" variant="grass" size="lg" loading={pending}>
        {pending ? "Spawning" : "Create account"}
      </PixelButton>
      <p className="text-center font-body text-sm">
        Already playing?{" "}
        <Link href={routes.login} className="text-gold underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
