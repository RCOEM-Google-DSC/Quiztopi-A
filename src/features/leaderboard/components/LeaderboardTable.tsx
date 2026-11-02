import Link from "next/link";
import { SkinAvatar } from "@/components/skin/SkinAvatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { routes } from "@/config/routes";
import { cn, formatScore } from "@/lib/utils";
import type { LeaderboardRow } from "@/types/domain";

const medal = ["text-gold", "text-stone-light", "text-planks"];

interface LeaderboardTableProps {
  rows: LeaderboardRow[];
  currentUserId?: string | null;
  linkPlayers?: boolean;
  compact?: boolean;
}

export function LeaderboardTable({
  rows,
  currentUserId,
  linkPlayers = true,
  compact,
}: LeaderboardTableProps) {
  if (rows.length === 0) {
    return <EmptyState title="No scores yet" description="Be the first to get on the board!" />;
  }
  return (
    <ol className="flex flex-col gap-1.5">
      {rows.map((row, index) => {
        const isMe = row.userId === currentUserId;
        const name = (
          <>
            <span className="truncate font-body text-sm font-semibold">{row.displayName}</span>
            {!compact ? <span className="text-[10px] text-gold">{row.gameId}</span> : null}
          </>
        );
        return (
          // key = userId, so React moves a row when it changes place instead of re-creating it.
          <li
            key={row.userId}
            className={cn(
              "flex items-center gap-3 bg-ink/60 px-3 py-2 outline outline-2 outline-black",
              isMe && "outline-gold",
            )}
          >
            <span className={cn("w-7 text-right font-pixel text-xs", medal[index] ?? "opacity-70")}>
              {index + 1}
            </span>
            <SkinAvatar seed={row.skinSeed} skinId={row.skinId} size={compact ? 24 : 32} />
            {linkPlayers ? (
              <Link
                href={routes.player(row.gameId)}
                className="flex min-w-0 flex-1 flex-col leading-tight hover:underline"
              >
                {name}
              </Link>
            ) : (
              <span className="flex min-w-0 flex-1 flex-col leading-tight">{name}</span>
            )}
            {/* Keyed by score so the flash animation replays whenever the score changes. */}
            <span key={row.score} className="animate-row-flash px-1 text-sm text-gold tabular-nums">
              {formatScore(row.score)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
