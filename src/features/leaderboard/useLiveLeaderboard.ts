"use client";

import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { GAME_CONFIG } from "@/config/game";
import { createClient } from "@/lib/supabase/client";
import {
  fetchLeaderboardRows,
  leaderboardChannelName,
  leaderboardSource,
} from "@/lib/realtime/channels";
import type { LeaderboardRow, LeaderboardScope, RealtimeStatus } from "@/types/domain";
import { rowsFromSnapshot, toRow, upsertRow } from "./merge";

/**
 * Live leaderboard rows for one scope. The ONLY file that knows the Realtime transport.
 *  - starts from server-rendered rows (no loading flash)
 *  - merges INSERT/UPDATE events by userId (duplicates impossible)
 *  - reloads the snapshot on every SUBSCRIBED (first connect and every reconnect), filling any gap
 *  - polls while disconnected, and removes the channel on unmount
 */
export function useLiveLeaderboard(
  scope: LeaderboardScope,
  initialRows: LeaderboardRow[],
  topN: number = GAME_CONFIG.leaderboard.topN,
): { rows: LeaderboardRow[]; status: RealtimeStatus } {
  const [rows, setRows] = useState(initialRows);
  const [status, setStatus] = useState<RealtimeStatus>("connecting");
  const scopeKey = leaderboardChannelName(scope);

  useEffect(() => {
    const supabase = createClient();
    const source = leaderboardSource(scope);
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | null = null;

    const resync = async () => {
      const raw = await fetchLeaderboardRows(supabase, scope, topN);
      if (!cancelled && raw) setRows(rowsFromSnapshot(raw, scope, topN));
    };
    const startPolling = () => {
      poll ??= setInterval(() => void resync(), GAME_CONFIG.leaderboard.offlinePollMs);
    };
    const stopPolling = () => {
      if (poll) clearInterval(poll);
      poll = null;
    };
    const onChange = (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
      const row = toRow(payload.new as Record<string, unknown>, scope);
      if (row && !cancelled) setRows((previous) => upsertRow(previous, row, topN));
    };

    const channel = supabase
      .channel(scopeKey)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: source.table, filter: source.filter },
        onChange,
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: source.table, filter: source.filter },
        onChange,
      )
      .subscribe((channelStatus) => {
        if (cancelled) return;
        if (channelStatus === "SUBSCRIBED") {
          stopPolling();
          setStatus("live");
          void resync();
        } else if (channelStatus === "CHANNEL_ERROR" || channelStatus === "TIMED_OUT") {
          setStatus("reconnecting");
          startPolling();
        } else if (channelStatus === "CLOSED") {
          setStatus("offline");
          startPolling();
        }
      });

    return () => {
      cancelled = true;
      stopPolling();
      void supabase.removeChannel(channel);
    };
    // scopeKey captures every field of `scope`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey, topN]);

  return { rows, status };
}
