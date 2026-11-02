import "server-only";
import { cache } from "react";
import { requireUser } from "@/lib/auth/guards";
import { normalizeGameId } from "@/lib/identity/game-id";
import { createClient } from "@/lib/supabase/server";
import type {
  AttemptHistoryItem,
  AttemptStatus,
  PlayerIdentity,
  PlayerStats,
  Profile,
  Role,
} from "@/types/domain";

const HISTORY_PAGE_SIZE = 10;

interface ProfileRow {
  id: string;
  game_id: string;
  display_name: string;
  skin_id: string;
  skin_seed: string;
  role: string;
  created_at: string;
}

interface StatsRow {
  total_points: number;
  quizzes_completed: number;
  attempts_played: number;
  hard_deaths: number;
}

function toProfile(row: ProfileRow): Profile {
  return {
    userId: row.id,
    gameId: row.game_id,
    displayName: row.display_name,
    skinId: row.skin_id,
    skinSeed: row.skin_seed,
    role: row.role as Role,
    createdAt: row.created_at,
  };
}

function toStats(row: StatsRow | null): PlayerStats {
  return {
    totalPoints: row?.total_points ?? 0,
    quizzesCompleted: row?.quizzes_completed ?? 0,
    attemptsPlayed: row?.attempts_played ?? 0,
    hardDeaths: row?.hard_deaths ?? 0,
  };
}

const PROFILE_COLUMNS = "id, game_id, display_name, skin_id, skin_seed, role, created_at";
const STATS_COLUMNS = "total_points, quizzes_completed, attempts_played, hard_deaths";

/** The logged-in player's profile. Cached per request (the layout and the page both use it). */
export const getMyProfile = cache(async (): Promise<Profile> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", user.id)
    .single();
  if (error || !data) throw new Error("Your profile could not be loaded.");
  return toProfile(data);
});

export async function getMyStats(): Promise<PlayerStats> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("player_stats")
    .select(STATS_COLUMNS)
    .eq("user_id", user.id)
    .maybeSingle();
  return toStats(data);
}

export async function getAttemptHistory(
  page = 1,
): Promise<{ items: AttemptHistoryItem[]; total: number; pageSize: number }> {
  const user = await requireUser();
  const supabase = await createClient();
  const from = (Math.max(1, page) - 1) * HISTORY_PAGE_SIZE;
  const { data, count } = await supabase
    .from("attempts")
    .select("id, quiz_id, mode, status, score, started_at, quizzes(title)", { count: "exact" })
    .eq("user_id", user.id)
    .order("started_at", { ascending: false })
    .range(from, from + HISTORY_PAGE_SIZE - 1);

  const items = (data ?? []).map((row) => ({
    attemptId: row.id,
    quizId: row.quiz_id,
    quizTitle: row.quizzes?.title ?? "Deleted quiz",
    mode: row.mode,
    status: row.status as AttemptStatus,
    score: row.score,
    startedAt: row.started_at,
  }));
  return { items, total: count ?? 0, pageSize: HISTORY_PAGE_SIZE };
}

export async function getPublicPlayer(
  gameId: string,
): Promise<{ player: PlayerIdentity; stats: PlayerStats } | null> {
  await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("game_id", normalizeGameId(gameId))
    .maybeSingle();
  if (!profile) return null;
  const { data: stats } = await supabase
    .from("player_stats")
    .select(STATS_COLUMNS)
    .eq("user_id", profile.id)
    .maybeSingle();
  const full = toProfile(profile);
  const player: PlayerIdentity = {
    userId: full.userId,
    gameId: full.gameId,
    displayName: full.displayName,
    skinId: full.skinId,
    skinSeed: full.skinSeed,
  };
  return { player, stats: toStats(stats) };
}
