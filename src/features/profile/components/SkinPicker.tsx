"use client";

import { useState, useTransition } from "react";
import { SkinAvatar } from "@/components/skin/SkinAvatar";
import { FormMessage } from "@/components/ui/FormMessage";
import type { ActionError } from "@/lib/action-result";
import { SKIN_PRESETS } from "@/lib/identity/skin";
import { cn } from "@/lib/utils";
import { updateProfile } from "../actions";

export function SkinPicker({ seed, current }: { seed: string; current: string }) {
  const [selected, setSelected] = useState(current);
  const [error, setError] = useState<ActionError | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(skinId: string) {
    if (skinId === selected || pending) return;
    const previous = selected;
    setSelected(skinId); // optimistic
    startTransition(async () => {
      const result = await updateProfile({ skinId });
      if (!result.ok) {
        setSelected(previous);
        setError(result.error);
      } else {
        setError(null);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {SKIN_PRESETS.map((preset) => (
          <li key={preset.id}>
            <button
              type="button"
              onClick={() => choose(preset.id)}
              aria-pressed={selected === preset.id}
              disabled={pending}
              className={cn(
                "flex w-full flex-col items-center gap-2 bg-ink/60 p-3 outline outline-3 transition-colors",
                selected === preset.id ? "outline-gold" : "outline-black hover:bg-ink",
              )}
            >
              <SkinAvatar seed={seed} skinId={preset.id} size={48} />
              <span className="text-[10px] uppercase">{preset.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <FormMessage error={error} />
    </div>
  );
}
