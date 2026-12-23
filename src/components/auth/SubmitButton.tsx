"use client";

import React from "react";

interface SubmitButtonProps {
  label: string;
  pendingLabel?: string;
  isPending: boolean;
  isSuccess?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "submit" | "button";
}

export function SubmitButton({
  label,
  pendingLabel = "CHECKING...",
  isPending,
  isSuccess = false,
  disabled,
  onClick,
  type = "submit",
}: SubmitButtonProps) {
  const isDisabled = disabled || isPending || isSuccess;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className="relative w-full h-[56px] border border-[#f7dc84]/85 bg-metallic-gold text-[#0b1911] font-pixel text-xs uppercase tracking-widest font-bold overflow-hidden flex items-center justify-center shadow-[3px_3px_0_#7c1d2b] transition-all duration-200 hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-80 disabled:cursor-not-allowed group focus:outline-none focus:ring-2 focus:ring-[#f3cf68]"
    >
      {isSuccess ? (
        <span className="text-sm">✓</span>
      ) : isPending ? (
        <span className="tracking-widest">{pendingLabel}</span>
      ) : (
        <span className="inline-flex items-center gap-2">
          <span>{label}</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      )}

      {isPending && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[1.5px] bg-[#7c1d2b] w-full origin-left animate-pulse"
        />
      )}
    </button>
  );
}
