"use client";

import React, { useState, useTransition } from "react";
import { FlipChip } from "./FlipChip";
import { UnderlineField } from "./UnderlineField";
import { PasswordField } from "./PasswordField";
import { SubmitButton } from "./SubmitButton";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { signUpSchema } from "@/lib/auth/schemas";
import { signUpAction, googleSignInAction } from "@/app/(auth)/actions";

interface SignUpFaceProps {
  onFlip: () => void;
  onSelectFace?: (face: "signin" | "signup") => void;
  nextDestination: string;
  onFocusChange?: (focused: boolean) => void;
  onError?: () => void;
  onSuccess?: (destination: string) => void;
  isActive: boolean;
  nameInputRef?: React.Ref<HTMLInputElement>;
}

export function SignUpFace({
  onFlip,
  onSelectFace,
  nextDestination,
  onFocusChange,
  onError,
  onSuccess,
  isActive,
  nameInputRef,
}: SignUpFaceProps) {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleFieldFocus = () => onFocusChange?.(true);
  const handleFieldBlur = () => onFocusChange?.(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending || isSuccess) return;

    setFieldErrors({});
    setGeneralError(null);

    const clientValidation = signUpSchema.safeParse({ displayName, email, password });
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
    formData.append("displayName", displayName);
    formData.append("email", email);
    formData.append("password", password);

    startTransition(async () => {
      const res = await signUpAction(null, formData);
      if (res.success) {
        if (res.needsConfirmation) {
          setConfirmationEmail(res.email || email);
        } else {
          setIsSuccess(true);
          onSuccess?.(nextDestination);
        }
      } else {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        if (res.error) {
          setGeneralError(res.error);
        }
        onError?.();
      }
    });
  };

  const handleGoogleSignIn = () => {
    if (isPending || isSuccess) return;

    setFieldErrors({});
    setGeneralError(null);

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
            onClick={() => (onSelectFace ? onSelectFace("signin") : onFlip())}
            tabIndex={isActive ? 0 : -1}
            className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider rounded-full text-white/50 hover:text-white transition-all select-none"
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => (onSelectFace ? onSelectFace("signup") : undefined)}
            tabIndex={isActive ? 0 : -1}
            className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider rounded-full bg-white text-black font-semibold transition-all select-none"
          >
            SIGN UP
          </button>
        </div>
      </div>

      {confirmationEmail ? (
        <div className="flex flex-col justify-center items-center py-12 text-center space-y-6">
          <div className="w-12 h-12 rounded-full border border-[#4FB3D4]/40 flex items-center justify-center text-[#4FB3D4] text-lg font-mono">
            ✓
          </div>
          <div className="space-y-2">
            <h3 className="font-mono text-sm uppercase tracking-wider text-white">
              CONFIRMATION SENT
            </h3>
            <p className="font-mono text-xs text-white/60 max-w-xs leading-relaxed">
              Check your inbox. We sent a link to{" "}
              <span className="text-[#4FB3D4]">{confirmationEmail}</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={onFlip}
            className="font-mono text-xs uppercase tracking-widest text-white/80 hover:text-white underline underline-offset-4 pt-4"
          >
            RETURN TO SIGN IN →
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="flex flex-col pt-7 pb-2 space-y-6">
          <UnderlineField
            inputRef={nameInputRef}
            id="signup-displayname"
            name="displayName"
            label="DISPLAY NAME"
            type="text"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              if (fieldErrors.displayName) {
                setFieldErrors((prev) => ({ ...prev, displayName: "" }));
              }
            }}
            placeholder="Ada Lovelace"
            autoComplete="name"
            error={fieldErrors.displayName}
            disabled={isPending || isSuccess}
            onFocus={handleFieldFocus}
            onBlur={handleFieldBlur}
          />

          <UnderlineField
            id="signup-email"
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

          <PasswordField
            id="signup-password"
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
            autoComplete="new-password"
            showGauge={true}
            error={fieldErrors.password}
            disabled={isPending || isSuccess}
            onFocus={handleFieldFocus}
            onBlur={handleFieldBlur}
          />

          {generalError && (
            <div
              role="alert"
              className="font-mono text-xs text-[#c46b6b] p-2.5 rounded bg-[#c46b6b]/10 border border-[#c46b6b]/30"
            >
              {generalError}
            </div>
          )}

          <div className="pt-2 space-y-3">
            <SubmitButton
              label="CREATE ACCOUNT"
              pendingLabel="CREATING..."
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
              label="SIGN UP WITH GOOGLE"
              onClick={handleGoogleSignIn}
              disabled={isPending || isSuccess}
              isPending={isPending}
              tabIndex={isActive ? 0 : -1}
            />
          </div>
        </form>
      )}
    </div>
  );
}
