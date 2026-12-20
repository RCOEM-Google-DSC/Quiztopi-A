import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

type StatsRange = "day" | "week" | "month" | "all";

interface AttemptRow {
  quiz_id: string;
  quiz_name?: string | null;
  correct_count: number | null;
  total_questions: number | null;
  quizzes: { title?: string } | Array<{ title?: string }> | null;
}

function getSinceIso(range: StatsRange): string | null {
  const now = Date.now();
  switch (range) {
    case "day":
      return new Date(now - 24 * 60 * 60 * 1000).toISOString();
    case "week":
      return new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
    case "month":
      return new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
    default:
      return null;
  }
}

export async function GET(request: Request) {
  try {
    const auth = await getAdminApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const rawRange = searchParams.get("range");
    const range: StatsRange =
      rawRange === "day" || rawRange === "week" || rawRange === "month"
        ? rawRange
        : "all";
    const sinceIso = getSinceIso(range);

    const supabase = await createClient();

    let usersQuery = supabase
      .from("profiles")
      .select("*", { count: "exact", head: true });
    let quizzesQuery = supabase
      .from("quizzes")
      .select("*", { count: "exact", head: true });
    let attemptsCountQuery = supabase
      .from("quiz_attempts")
      .select("*", { count: "exact", head: true });
    let attemptsDataQuery = supabase
      .from("quiz_attempts")
      .select("quiz_id, quiz_name, correct_count, total_questions, quizzes ( title )");

    if (sinceIso) {
      usersQuery = usersQuery.gte("created_at", sinceIso);
      quizzesQuery = quizzesQuery.gte("created_at", sinceIso);
      attemptsCountQuery = attemptsCountQuery.gte("created_at", sinceIso);
      attemptsDataQuery = attemptsDataQuery.gte("created_at", sinceIso);
    }

    const [usersCount, quizzesCount, attemptsCount, attemptsRes] =
      await Promise.all([
        usersQuery,
        quizzesQuery,
        attemptsCountQuery,
        attemptsDataQuery,
      ]);

    const rows = (attemptsRes.data ?? []) as unknown as AttemptRow[];

    let totalCorrect = 0;
    let totalQuestions = 0;
    const perQuiz = new Map<
      string,
      { title: string; attempts: number; correct: number; questions: number }
    >();

    for (const row of rows) {
      const quizId = row.quiz_id;
      const quizRel = Array.isArray(row.quizzes) ? row.quizzes[0] : row.quizzes;
      const title = row.quiz_name || quizRel?.title || quizId;
      const correct = row.correct_count ?? 0;
      const total = row.total_questions ?? 0;

      if (total > 0) {
        totalCorrect += correct;
        totalQuestions += total;
      }

      const existing = perQuiz.get(quizId) ?? {
        title,
        attempts: 0,
        correct: 0,
        questions: 0,
      };
      existing.attempts += 1;
      if (total > 0) {
        existing.correct += correct;
        existing.questions += total;
      }
      perQuiz.set(quizId, existing);
    }

    const averageAccuracy =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null;

    let mostPopularQuiz: { id: string; title: string; attempts: number } | null = null;
    let hardestQuiz: {
      id: string;
      title: string;
      accuracy: number;
      attempts: number;
    } | null = null;

    for (const [id, data] of perQuiz.entries()) {
      if (!mostPopularQuiz || data.attempts > mostPopularQuiz.attempts) {
        mostPopularQuiz = { id, title: data.title, attempts: data.attempts };
      }
      if (data.questions > 0) {
        const acc = Math.round((data.correct / data.questions) * 100);
        if (!hardestQuiz || acc < hardestQuiz.accuracy) {
          hardestQuiz = {
            id,
            title: data.title,
            accuracy: acc,
            attempts: data.attempts,
          };
        }
      }
    }

    return NextResponse.json(
      {
        range,
        totalUsers: usersCount.count ?? 0,
        totalQuizzes: quizzesCount.count ?? 0,
        totalAttempts: attemptsCount.count ?? 0,
        averageAccuracy,
        mostPopularQuiz,
        hardestQuiz,
        systemStatus: "healthy",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching admin data." },
      { status: 500 }
    );
  }
}
