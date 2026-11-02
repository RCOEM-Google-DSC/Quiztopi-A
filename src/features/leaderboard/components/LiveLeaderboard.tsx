"use client";

import type { ReactNode } from "react";
import { PixelPanel } from "@/components/ui/PixelPanel";
import type { LeaderboardRow, LeaderboardScope } from "@/types/domain";
import { useLiveLeaderboard } from "../useLiveLeaderboard";
import { ConnectionBadge } from "./ConnectionBadge";
import { LeaderboardTable } from "./LeaderboardTable";

interface LiveLeaderboardProps {
  scope: LeaderboardScope;
  initialRows: LeaderboardRow[];
  title: ReactNode;
  currentUserId?: string | null;
  topN?: number;
  linkPlayers?: boolean;
  compact?: boolean;
}

/** A leaderboard that updates in real time, without refreshing the page. */
export function LiveLeaderboard({
  scope,
  initialRows,
  title,
  currentUserId,
  topN,
  linkPlayers,
  compact,
}: LiveLeaderboardProps) {
  const { rows, status } = useLiveLeaderboard(scope, initialRows, topN);
  return (
    <PixelPanel variant="dark" title={title} actions={<ConnectionBadge status={status} />}>
      <LeaderboardTable
        rows={rows}
        currentUserId={currentUserId}
        linkPlayers={linkPlayers}
        compact={compact}
      />
    </PixelPanel>
  );
}
