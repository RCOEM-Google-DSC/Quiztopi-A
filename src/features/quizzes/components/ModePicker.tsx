"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { startAttempt, type StartAttemptState } from "@/features/play/actions";
import { listModes } from "@/lib/game/modes";
import { cn } from "@/lib/utils";

/** Pick Normal or Hard (read from the mode registry), then start an attempt. */
export function ModePicker({
  quizId,
  defaultMode = "normal",
}: {
  quizId: string;
  defaultMode?: string;
}) {
  const modes = listModes();
  const [mode, setMode] = useState(defaultMode);
  const [state, formAction, pending] = useActionState<StartAttemptState, FormData>(
    startAttempt,
    null,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="quizId" value={quizId} />
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-xs uppercase">Choose a mode</legend>
        {modes.map((option) => (
          <label
            key={option.id}
            className={cn(
              "flex cursor-pointer flex-col gap-2 p-4 pixel-bevel pixel-outline",
              mode === option.id
                ? option.rules.lives
                  ? "bg-redstone-dark texture-obsidian"
                  : "bg-grass-dark"
                : "bg-stone-dark hover:bg-stone",
            )}
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="mode"
                value={option.id}
                checked={mode === option.id}
                onChange={() => setMode(option.id)}
                className="accent-gold"
              />
              <span className="font-pixel text-xs">{option.label}</span>
            </span>
            <span className="font-body text-sm opacity-90">{option.description}</span>
          </label>
        ))}
      </fieldset>
      <FormMessage error={state && !state.ok ? state.error : null} />
      <PixelButton type="submit" variant="grass" size="lg" loading={pending}>
        {pending ? "Loading world" : "Play"}
      </PixelButton>
    </form>
  );
}
