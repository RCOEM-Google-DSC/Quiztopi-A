import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateProfileSchema } from "@/lib/auth/schemas";
import { getQuizById } from "@/lib/quizzes";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const [profileRes, attemptsRes, leaderboardRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, game_id, display_name, avatar_url, role, created_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("quiz_attempts")
        .select(
          `
          id,
          quiz_id,
          quiz_name,
          score,
          xp,
          total_questions,
          correct_count,
          time_taken_seconds,
          completed_at,
          created_at,
          quizzes ( title )
        `
        )
        .eq("user_id", user.id)
        .not("completed_at", "is", null)
        .order("completed_at", { ascending: false })
        .limit(50),
      supabase.rpc("leaderboard", { range: "all" }),
    ]);

    if (profileRes.error) {
      return NextResponse.json(
        { error: profileRes.error.message },
        { status: 500 }
      );
    }

    if (attemptsRes.error) {
      return NextResponse.json(
        { error: attemptsRes.error.message },
        { status: 500 }
      );
    }

    const profile = profileRes.data;
    const role = profile?.role ?? "player";
    const isAdmin = role === "admin";
    const rawAttempts = attemptsRes.data ?? [];

    let adminStats: {
      totalUsers: number;
      totalQuizzes: number;
      publishedQuizzes: number;
      totalAttempts: number;
    } | null = null;

    if (isAdmin) {
      const [usersCount, quizzesCount, publishedCount, attemptsCount] =
        await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("quizzes").select("*", { count: "exact", head: true }),
          supabase
            .from("quizzes")
            .select("*", { count: "exact", head: true })
            .eq("is_published", true),
          supabase
            .from("quiz_attempts")
            .select("*", { count: "exact", head: true }),
        ]);

      adminStats = {
        totalUsers: usersCount.count ?? 0,
        totalQuizzes: quizzesCount.count ?? 0,
        publishedQuizzes: publishedCount.count ?? 0,
        totalAttempts: attemptsCount.count ?? 0,
      };
    }

    const attempts = rawAttempts.map((row: any) => {
      const quizRel = Array.isArray(row.quizzes) ? row.quizzes[0] : row.quizzes;
      const staticQuiz = getQuizById(row.quiz_id);
      const totalQuestions = row.total_questions || 0;
      const correctCount = row.correct_count || 0;
      const accuracy =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

      return {
        id: row.id,
        quizId: row.quiz_id,
        quizTitle:
          row.quiz_name ||
          quizRel?.title ||
          staticQuiz?.title ||
          row.quiz_id ||
          "Quiz",
        category: staticQuiz?.category ?? "Community",
        difficulty: staticQuiz?.difficulty ?? "Medium",
        score: row.score ?? 0,
        xp: row.xp ?? row.score ?? 0,
        totalQuestions,
        correctCount,
        accuracy,
        timeTakenSeconds: row.time_taken_seconds ?? null,
        completedAt: row.completed_at || row.created_at,
      };
    });

    // Compute fallback best-attempt metrics per quiz in case user is not on RPC output yet.
    const bestByQuiz = new Map<
      string,
      { xp: number; correct: number; total: number }
    >();
    for (const attempt of attempts) {
      const prev = bestByQuiz.get(attempt.quizId);
      const currentXp = attempt.xp;
      if (!prev || currentXp > prev.xp) {
        bestByQuiz.set(attempt.quizId, {
          xp: currentXp,
          correct: attempt.correctCount,
          total: attempt.totalQuestions,
        });
      }
    }

    let fallbackXp = 0;
    let fallbackCorrect = 0;
    let fallbackTotal = 0;
    for (const best of bestByQuiz.values()) {
      fallbackXp += best.xp;
      fallbackCorrect += best.correct;
      fallbackTotal += best.total;
    }

    const leaderboardRows = Array.isArray(leaderboardRes.data)
      ? leaderboardRes.data
      : [];
    const boardRow = leaderboardRows.find(
      (entry: { user_id?: string }) => entry.user_id === user.id
    );

    const stats = isAdmin
      ? null
      : {
          rank: boardRow ? Number(boardRow.rank) : null,
          totalXp: boardRow ? Number(boardRow.total_xp) : fallbackXp,
          accuracy: boardRow
            ? Number(boardRow.accuracy)
            : fallbackTotal > 0
            ? Math.round((fallbackCorrect / fallbackTotal) * 1000) / 10
            : 0,
          quizzesCompleted: boardRow
            ? Number(boardRow.quizzes_taken)
            : bestByQuiz.size,
          totalAttempts: attempts.length,
        };

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email ?? null,
          game_id: profile?.game_id ?? null,
          display_name:
            profile?.display_name ??
            user.user_metadata?.display_name ??
            user.user_metadata?.name ??
            user.email?.split("@")[0] ??
            "Player",
          avatar_url: profile?.avatar_url ?? null,
          role,
          created_at: profile?.created_at ?? user.created_at,
        },
        stats,
        adminStats,
        attempts,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Display name must be 2–40 characters.",
        },
        { status: 400 }
      );
    }

    const cleanName = parsed.data.displayName;
    const admin = createAdminClient();

    const { data: updated, error: updateError } = await admin
      .from("profiles")
      .update({ display_name: cleanName })
      .eq("id", user.id)
      .select("id, game_id, display_name, avatar_url, role, created_at")
      .maybeSingle();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    // Best-effort sync to auth metadata so fallback readers stay aligned.
    await admin.auth.admin
      .updateUserById(user.id, {
        user_metadata: {
          ...user.user_metadata,
          display_name: cleanName,
        },
      })
      .catch(() => {});

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email ?? null,
          game_id: updated?.game_id ?? null,
          display_name: updated?.display_name ?? cleanName,
          avatar_url: updated?.avatar_url ?? null,
          role: updated?.role ?? "player",
          created_at: updated?.created_at ?? user.created_at,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
