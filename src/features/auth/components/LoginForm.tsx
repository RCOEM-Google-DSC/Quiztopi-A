"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelInput } from "@/components/ui/PixelInput";
import { routes } from "@/config/routes";
import { signIn, type AuthFormState } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(signIn, null);
  const fieldErrors = state && !state.ok ? state.error.fieldErrors : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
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
        autoComplete="current-password"
        required
        errors={fieldErrors?.password}
      />
      <FormMessage error={state && !state.ok && !fieldErrors ? state.error : null} />
      <PixelButton type="submit" variant="grass" size="lg" loading={pending}>
        {pending ? "Joining world" : "Log in"}
      </PixelButton>
      <p className="text-center font-body text-sm">
        New here?{" "}
        <Link href={routes.signup} className="text-gold underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
