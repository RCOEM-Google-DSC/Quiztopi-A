import "server-only";
import { requireAdmin } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { QUIZ_SUMMARY_SELECT, toQuizSummary } from "@/features/quizzes/queries";
import type { QuizSummary } from "@/types/domain";

export async function getAdminStats(): Promise<{
  players: number;
  quizzes: number;
  attemptsToday: number;
}> {
  await requireAdmin();
  const supabase = await createClient();
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const [players, quizzes, attempts] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("quizzes").select("id", { count: "exact", head: true }),
    supabase
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .gte("started_at", startOfDay.toISOString()),
  ]);
  return {
    players: players.count ?? 0,
    quizzes: quizzes.count ?? 0,
    attemptsToday: attempts.count ?? 0,
  };
}

/** Every quiz (admins can see drafts too, thanks to the "Admins see every quiz" policy). */
export async function adminListQuizzes(): Promise<(QuizSummary & { updatedAt: string })[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("quizzes")
    .select(`${QUIZ_SUMMARY_SELECT}, updated_at`)
    .order("updated_at", { ascending: false })
    .limit(200);
  return (data ?? []).map((row) => ({
    ...toQuizSummary(row as Parameters<typeof toQuizSummary>[0]),
    updatedAt: row.updated_at,
  }));
}
