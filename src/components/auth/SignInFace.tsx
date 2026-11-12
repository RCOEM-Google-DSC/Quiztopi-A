"use client";

import React, { useState, useTransition } from "react";
import { FlipChip } from "./FlipChip";
import { UnderlineField } from "./UnderlineField";
import { PasswordField } from "./PasswordField";
import { SubmitButton } from "./SubmitButton";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { signInSchema } from "@/lib/auth/schemas";
import {
  signInAction,
  demoSignInAction,
  googleSignInAction,
  resendConfirmationAction,
} from "@/app/(auth)/actions";

interface SignInFaceProps {
  onFlip: () => void;
  onSelectFace?: (face: "signin" | "signup") => void;
  nextDestination: string;
  isDemoConfigured: boolean;
  onFocusChange?: (focused: boolean) => void;
  onError?: () => void;
  onSuccess?: (destination: string) => void;
  isActive: boolean;
  emailInputRef?: React.Ref<HTMLInputElement>;
}

export function SignInFace({
  onFlip,
  onSelectFace,
  nextDestination,
  isDemoConfigured,
  onFocusChange,
  onError,
  onSuccess,
  isActive,
  emailInputRef,
}: SignInFaceProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [resendSent, setResendSent] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleFieldFocus = () => onFocusChange?.(true);
  const handleFieldBlur = () => onFocusChange?.(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending || isSuccess) return;

    setFieldErrors({});
    setGeneralError(null);
    setUnconfirmedEmail(null);
    setResendSent(false);

    const clientValidation = signInSchema.safeParse({ email, password });
    if (!clientValidation.success) {
      const errors: Record<string, string> = {};
      for (const issue of clientValidation.error.issues) {
        const field = String(issue.path[0]);
        if (!errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      onError?.();
      return;
    }

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    startTransition(async () => {
      const res = await signInAction(null, formData);
      if (res.success) {
        setIsSuccess(true);
        onSuccess?.(nextDestination);
      } else {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        if (res.error) {
          setGeneralError(res.error);
        }
        if (res.emailUnconfirmed && res.email) {
          setUnconfirmedEmail(res.email);
        }
        onError?.();
      }
    });
  };

  const handleDemoSignIn = () => {
    if (isPending || isSuccess) return;

    setFieldErrors({});
    setGeneralError(null);
    setUnconfirmedEmail(null);

    startTransition(async () => {
      const res = await demoSignInAction();
      if (res.success) {
        setIsSuccess(true);
        onSuccess?.(nextDestination);
      } else {
        setGeneralError(res.error || "Demo sign in failed.");
        onError?.();
      }
    });
  };

  const handleGoogleSignIn = () => {
    if (isPending || isSuccess) return;

    setFieldErrors({});
    setGeneralError(null);
    setUnconfirmedEmail(null);

    startTransition(async () => {
      const res = await googleSignInAction(nextDestination);
      if (res.url) {
        window.location.href = res.url;
      } else if (res.success) {
        setIsSuccess(true);
        onSuccess?.(nextDestination);
      } else {
        setGeneralError(res.error || "Google sign in failed.");
        onError?.();
      }
    });
  };

  const handleResendConfirmation = () => {
    if (!unconfirmedEmail || isPending) return;

    startTransition(async () => {
      const res = await resendConfirmationAction(unconfirmedEmail);
      if (res.success) {
        setResendSent(true);
      } else {
        setGeneralError(res.error || "Failed to resend confirmation.");
      }
    });
  };

  return (
    <div
      inert={!isActive ? true : undefined}
      aria-hidden={!isActive}
      className="flex flex-col h-full"
    >
      <div className="flex items-center justify-between pb-6 border-b border-white/10">
        <span className="font-mono text-xs uppercase tracking-widest text-white/60 font-semibold">
          MEMBER CARD
        </span>

        <div className="flex items-center rounded-full border border-white/15 bg-white/5 p-0.5">
          <button
            type="button"
            onClick={() => (onSelectFace ? onSelectFace("signin") : undefined)}
            tabIndex={isActive ? 0 : -1}
            className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider rounded-full bg-white text-black font-semibold transition-all select-none"
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => (onSelectFace ? onSelectFace("signup") : onFlip())}
            tabIndex={isActive ? 0 : -1}
            className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider rounded-full text-white/50 hover:text-white transition-all select-none"
          >
            SIGN UP
          </button>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col pt-7 pb-2 space-y-6">
        <UnderlineField
          inputRef={emailInputRef}
          id="signin-email"
          name="email"
          label="EMAIL"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: "" }));
            }
          }}
          placeholder="developer@acme.corp"
          autoComplete="email"
          error={fieldErrors.email}
          disabled={isPending || isSuccess}
          onFocus={handleFieldFocus}
          onBlur={handleFieldBlur}
        />

        <div>
          <PasswordField
            id="signin-password"
            name="password"
            label="PASSWORD"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            placeholder="••••••••"
            autoComplete="current-password"
            error={fieldErrors.password}
            disabled={isPending || isSuccess}
            onFocus={handleFieldFocus}
            onBlur={handleFieldBlur}
          />

          <div className="flex justify-end mt-2">
            <a
              href="/forgot-password"
              tabIndex={isActive ? 0 : -1}
              className="font-mono text-[10px] uppercase tracking-wider text-white/40 hover:text-white transition-colors"
            >
              FORGOT KEY?
            </a>
          </div>
        </div>

        {generalError && (
          <div
            role="alert"
            className="font-mono text-xs text-[#c46b6b] p-2.5 rounded bg-[#c46b6b]/10 border border-[#c46b6b]/30"
          >
            {generalError}
            {unconfirmedEmail && !resendSent && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                className="block mt-2 font-mono text-[11px] underline uppercase tracking-wider text-white/70 hover:text-white"
              >
                Resend confirmation email
              </button>
            )}
            {resendSent && (
              <span className="block mt-2 font-mono text-[11px] text-[#4FB3D4]">
                Confirmation link sent. Check your inbox.
              </span>
            )}
          </div>
        )}

        <div className="pt-2 space-y-3">
          <SubmitButton
            label="SIGN IN"
            pendingLabel="CHECKING..."
            isPending={isPending}
            isSuccess={isSuccess}
          />

          <div className="relative flex items-center justify-center py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <span className="relative bg-[#18181b] px-3 font-mono text-[10px] tracking-widest text-white/40 uppercase">
              OR
            </span>
          </div>

          <GoogleSignInButton
            onClick={handleGoogleSignIn}
            disabled={isPending || isSuccess}
            isPending={isPending}
            tabIndex={isActive ? 0 : -1}
          />

          {isDemoConfigured && (
            <button
              type="button"
              onClick={handleDemoSignIn}
              disabled={isPending || isSuccess}
              tabIndex={isActive ? 0 : -1}
              className="mt-2 w-full py-1.5 font-mono text-[11px] tracking-wider text-white/40 hover:text-[#4FB3D4] uppercase transition-colors text-center disabled:opacity-50"
            >
              USE THE DEMO ACCOUNT
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
