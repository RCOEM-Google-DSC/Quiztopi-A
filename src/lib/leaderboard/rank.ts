import { LeaderboardEntry, LeaderboardRowItem } from "./types";

export function sortAndRankLeaderboard(
  entries: LeaderboardEntry[],
  currentUserId?: string | null
): LeaderboardRowItem[] {
  const sorted = [...entries].sort((a, b) => {
    if (b.total_xp !== a.total_xp) {
      return b.total_xp - a.total_xp;
    }
    if (b.accuracy !== a.accuracy) {
      return b.accuracy - a.accuracy;
    }
    const timeA = new Date(a.updated_at).getTime();
    const timeB = new Date(b.updated_at).getTime();
    return timeA - timeB;
  });

  return sorted.map((entry, index) => ({
    ...entry,
    rank: index + 1,
    isCurrentUser: Boolean(currentUserId && entry.user_id === currentUserId),
  }));
}

export function computeRankDeltas(
  previousRows: LeaderboardRowItem[],
  currentRows: LeaderboardRowItem[]
): Map<string, number> {
  const previousRankMap = new Map<string, number>();
  for (const row of previousRows) {
    previousRankMap.set(row.user_id, row.rank);
  }

  const deltas = new Map<string, number>();
  for (const row of currentRows) {
    const prevRank = previousRankMap.get(row.user_id);
    if (prevRank !== undefined) {
      deltas.set(row.user_id, prevRank - row.rank);
    } else {
      deltas.set(row.user_id, 0);
    }
  }

  return deltas;
}

export function formatXp(xp: number): string {
  return new Intl.NumberFormat("en-US").format(xp);
}

export function formatAccuracy(accuracy: number): string {
  const rounded = Math.round(accuracy);
  return `${rounded}%`;
}

export function getInitials(name: string): string {
  const clean = name.replace(new RegExp("\\s*\\(You\\)\\s*", "i"), "").trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
