"use client";

import { PixelButton } from "./PixelButton";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

/** Error panel with an optional retry button. */
export function ErrorState({
  title = "Something broke",
  message = "Please try again. If it keeps happening, tell the team.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 px-6 py-10 text-center">
      <div aria-hidden className="size-10 bg-redstone outline outline-2 outline-black" />
      <p className="font-pixel text-xs leading-relaxed text-redstone sm:text-sm">{title}</p>
      <p className="max-w-md font-body text-sm opacity-90">{message}</p>
      {onRetry ? (
        <PixelButton variant="gold" onClick={onRetry}>
          Try again
        </PixelButton>
      ) : null}
    </div>
  );
}
