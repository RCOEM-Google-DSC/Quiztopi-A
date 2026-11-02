import "server-only";
import { GAME_CONFIG } from "@/config/game";
import { createClient } from "@/lib/supabase/server";
import type { Category, Difficulty, QuizFilters, QuizStatus, QuizSummary } from "@/types/domain";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const QUIZ_SUMMARY_SELECT =
  "id, slug, title, description, category_id, difficulty, cover, status, is_official, question_count, categories(name), author:profiles!quizzes_created_by_fkey(game_id, display_name)";

interface QuizSummaryRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string;
  difficulty: string;
  cover: string;
  status: string;
  is_official: boolean;
  question_count: number;
  categories: { name: string } | null;
  author: { game_id: string; display_name: string } | null;
}

export function toQuizSummary(row: QuizSummaryRow): QuizSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? row.category_id,
    difficulty: row.difficulty as Difficulty,
    cover: row.cover,
    status: row.status as QuizStatus,
    isOfficial: row.is_official,
    questionCount: row.question_count,
    author: row.author
      ? { gameId: row.author.game_id, displayName: row.author.display_name }
      : null,
  };
}

export function isUuid(value: string): boolean {
  return UUID.test(value);
}

/** Escapes LIKE wildcards so a search for "100%" is literal. */
function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export async function listQuizzes(
  filters: QuizFilters,
): Promise<{ items: QuizSummary[]; total: number; page: number; pageSize: number }> {
  const supabase = await createClient();
  const pageSize = GAME_CONFIG.catalogue.pageSize;
  const page = Math.max(1, filters.page ?? 1);
  const from = (page - 1) * pageSize;

  let query = supabase
    .from("quizzes")
    .select(QUIZ_SUMMARY_SELECT, { count: "exact" })
    .eq("status", "published")
    .eq("is_official", (filters.tab ?? "library") === "library");
  if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
  if (filters.difficulty) query = query.eq("difficulty", filters.difficulty);
  const search = filters.search?.trim();
  if (search) query = query.ilike("title", likePattern(search));

  const { data, count, error } = await query
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("title")
    .range(from, from + pageSize - 1);
  if (error) throw new Error("Could not load quizzes.");
  return {
    items: (data ?? []).map((row) => toQuizSummary(row as QuizSummaryRow)),
    total: count ?? 0,
    page,
    pageSize,
  };
}

/** One quiz the caller is allowed to see (RLS), or null. */
export async function getQuiz(quizId: string): Promise<QuizSummary | null> {
  if (!isUuid(quizId)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("quizzes")
    .select(QUIZ_SUMMARY_SELECT)
    .eq("id", quizId)
    .maybeSingle();
  return data ? toQuizSummary(data as QuizSummaryRow) : null;
}

export async function listCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, description, icon")
    .order("sort_order");
  return data ?? [];
}

export async function getFeaturedQuizzes(limit = 6): Promise<QuizSummary[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("quizzes")
    .select(QUIZ_SUMMARY_SELECT)
    .eq("status", "published")
    .eq("is_official", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  return (data ?? []).map((row) => toQuizSummary(row as QuizSummaryRow));
}
