import { leaderboardSource } from "@/lib/realtime/channels";
import type { LeaderboardRow, LeaderboardScope } from "@/types/domain";

/**
 * Turns a database row OR a Realtime payload into a LeaderboardRow. Returns null for rows that don't belong
 * on this board (another mode, zero points, or missing fields).
 */
export function toRow(
  raw: Record<string, unknown>,
  scope: LeaderboardScope,
): LeaderboardRow | null {
  const source = leaderboardSource(scope);
  if (scope.kind === "quiz" && raw.mode !== undefined && raw.mode !== scope.mode) return null;
  const score = Number(raw[source.scoreColumn]);
  const userId = raw.user_id;
  if (typeof userId !== "string" || !Number.isFinite(score) || score <= 0) return null;
  return {
    userId,
    gameId: String(raw.game_id ?? ""),
    displayName: String(raw.display_name ?? ""),
    skinId: String(raw.skin_id ?? "default"),
    skinSeed: String(raw.skin_seed ?? ""),
    score,
    achievedAt: String(raw[source.timeColumn] ?? ""),
  };
}

/** Highest score first; on a tie, whoever got it first wins. */
export function sortRows(rows: LeaderboardRow[]): LeaderboardRow[] {
  return [...rows].sort(
    (a, b) =>
      b.score - a.score ||
      a.achievedAt.localeCompare(b.achievedAt) ||
      a.userId.localeCompare(b.userId),
  );
}

/**
 * Adds or replaces ONE player's row. Rows are keyed by userId, so applying the same event twice (or an
 * event that arrives after a resync) can never create a duplicate.
 */
export function upsertRow(
  rows: LeaderboardRow[],
  row: LeaderboardRow,
  topN: number,
): LeaderboardRow[] {
  const others = rows.filter((existing) => existing.userId !== row.userId);
  return sortRows([...others, row]).slice(0, topN);
}

/** Builds a board from a fresh snapshot (first render or resync). */
export function rowsFromSnapshot(
  raw: Record<string, unknown>[],
  scope: LeaderboardScope,
  topN: number,
): LeaderboardRow[] {
  const byUser = new Map<string, LeaderboardRow>();
  for (const item of raw) {
    const row = toRow(item, scope);
    if (row) byUser.set(row.userId, row);
  }
  return sortRows([...byUser.values()]).slice(0, topN);
}
