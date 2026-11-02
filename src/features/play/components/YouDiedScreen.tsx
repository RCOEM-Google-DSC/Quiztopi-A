"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";
import { formatScore } from "@/lib/utils";
import { startAttempt, type StartAttemptState } from "../actions";

interface YouDiedScreenProps {
  attemptId: string;
  quizId: string;
  mode: string;
  score: number;
}

/** Hard mode game over. "Respawn" starts a fresh attempt of the same quiz and mode. */
export function YouDiedScreen({ attemptId, quizId, mode, score }: YouDiedScreenProps) {
  const [state, formAction, pending] = useActionState<StartAttemptState, FormData>(
    startAttempt,
    null,
  );
  return (
    <div
      role="alertdialog"
      aria-labelledby="you-died-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-redstone-dark/85 p-6 text-center"
    >
      <h2
        id="you-died-title"
        className="font-pixel text-3xl text-white text-shadow-pixel sm:text-5xl"
      >
        You Died!
      </h2>
      <p className="text-sm text-shadow-pixel">Score: {formatScore(score)}</p>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <form action={formAction} className="flex flex-col">
          <input type="hidden" name="quizId" value={quizId} />
          <input type="hidden" name="mode" value={mode} />
          <PixelButton type="submit" size="lg" loading={pending}>
            Respawn
          </PixelButton>
        </form>
        <PixelButton href={routes.results(attemptId)} size="lg">
          See results
        </PixelButton>
        <FormMessage error={state && !state.ok ? state.error : null} />
      </div>
    </div>
  );
}
