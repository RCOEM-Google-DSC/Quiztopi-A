export type LeaderboardPeriod = "all" | "week" | "today";

export interface LeaderboardEntry {
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
  total_xp: number;
  accuracy: number;
  quizzes_completed: number;
  updated_at: string;
}

export interface LeaderboardRowItem extends LeaderboardEntry {
  rank: number;
  isCurrentUser?: boolean;
  rankDelta?: number;
  xpGain?: number;
  hasGrown?: boolean;
}

export type ConnectionStatus = "connected" | "reconnecting" | "disconnected";

export interface ScoreUpdateEvent {
  userId: string;
  previousRank: number;
  newRank: number;
  xpDelta: number;
  passedUser?: string;
}
