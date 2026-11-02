"use client";

import { useState, useTransition } from "react";
import { SkinAvatar } from "@/components/skin/SkinAvatar";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelInput } from "@/components/ui/PixelInput";
import { PixelPanel } from "@/components/ui/PixelPanel";
import type { ActionError } from "@/lib/action-result";
import { formatDate } from "@/lib/utils";
import type { PlayerIdentity } from "@/types/domain";
import { updateProfile } from "../actions";

interface ProfileCardProps {
  player: PlayerIdentity;
  memberSince?: string;
  editable?: boolean;
}

export function ProfileCard({ player, memberSince, editable = false }: ProfileCardProps) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<ActionError | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  function save(formData: FormData) {
    startTransition(async () => {
      const result = await updateProfile({ displayName: formData.get("displayName") });
      if (result.ok) {
        setEditing(false);
        setError(null);
      } else {
        setError(result.error);
      }
    });
  }

  async function copyGameId() {
    try {
      await navigator.clipboard.writeText(player.gameId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; the id is still visible to copy by hand.
    }
  }

  return (
    <PixelPanel
      variant="dark"
      className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left"
    >
      <SkinAvatar seed={player.skinSeed} skinId={player.skinId} size={96} label="Player skin" />
      <div className="flex flex-1 flex-col gap-2">
        {editing ? (
          <form action={save} className="flex flex-col gap-3">
            <PixelInput
              id="displayName"
              name="displayName"
              label="Player name"
              defaultValue={player.displayName}
              errors={error?.fieldErrors?.displayName}
              autoFocus
            />
            <div className="flex gap-2">
              <PixelButton type="submit" variant="grass" size="sm" loading={pending}>
                Save
              </PixelButton>
              <PixelButton type="button" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </PixelButton>
            </div>
            <FormMessage error={error && !error.fieldErrors ? error : null} />
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <h1 className="font-pixel text-base text-shadow-pixel sm:text-xl">
              {player.displayName}
            </h1>
            {editable ? (
              <PixelButton size="sm" onClick={() => setEditing(true)}>
                Rename
              </PixelButton>
            ) : null}
          </div>
        )}
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm sm:justify-start">
          <span className="opacity-70">Game ID</span>
          <span className="text-gold">{player.gameId}</span>
          {editable ? (
            <button type="button" onClick={copyGameId} className="text-[10px] underline">
              {copied ? "Copied!" : "Copy"}
            </button>
          ) : null}
        </p>
        {memberSince ? (
          <p className="text-[10px] uppercase opacity-60">
            Playing since {formatDate(memberSince)}
          </p>
        ) : null}
      </div>
    </PixelPanel>
  );
}
