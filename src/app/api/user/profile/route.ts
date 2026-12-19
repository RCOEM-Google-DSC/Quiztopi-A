import { NextResponse } from "next/server";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import {
  getSessionUser,
  isSupabaseConfigured,
  setSessionCookie,
} from "@/lib/auth/session";
import { updateProfileSchema } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getQuizById } from "@/lib/quizzes";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const authenticatedUser = await getCurrentAuthenticatedUser();
    if (!authenticatedUser) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    if (!isSupabaseConfigured()) {
      const sessionUser = await getSessionUser();
      if (!sessionUser) {
        return NextResponse.json(
          { error: "Unauthorized. Please log in." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        user: {
          id: sessionUser.id,
          email: sessionUser.email,
          game_id: null,
          display_name: sessionUser.displayName,
          avatar_url: sessionUser.avatarUrl ?? null,
          role: "player",
          created_at: null,
        },
        stats: {
          rank: null,
          totalXp: 0,
          accuracy: 0,
          quizzesCompleted: 0,
          totalAttempts: 0,
        },
        adminStats: null,
        attempts: [],
      });
    }

    const supabase = await createClient();
    const [profileRes, attemptsRes, leaderboardRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, game_id, display_name, avatar_url, role, created_at")
        .eq("id", authenticatedUser.id)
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
        .eq("user_id", authenticatedUser.id)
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
    const role = profile?.role ?? authenticatedUser.role;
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

    const attempts = rawAttempts.map((row) => {
      const quizRel = Array.isArray(row.quizzes) ? row.quizzes[0] : row.quizzes;
      const staticQuiz = getQuizById(row.quiz_id);
      const totalQuestions = row.total_questions || 0;
      const correctCount = row.correct_count || 0;
      const accuracy =
        totalQuestions > 0
          ? Math.round((correctCount / totalQuestions) * 100)
          : 0;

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

    const bestByQuiz = new Map<
      string,
      { xp: number; correct: number; total: number }
    >();
    for (const attempt of attempts) {
      const previous = bestByQuiz.get(attempt.quizId);
      if (!previous || attempt.xp > previous.xp) {
        bestByQuiz.set(attempt.quizId, {
          xp: attempt.xp,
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
      (entry: { user_id?: string }) => entry.user_id === authenticatedUser.id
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
          id: authenticatedUser.id,
          email: authenticatedUser.email,
          game_id: profile?.game_id ?? null,
          display_name: profile?.display_name ?? authenticatedUser.displayName,
          avatar_url: profile?.avatar_url ?? authenticatedUser.avatarUrl ?? null,
          role,
          created_at:
            profile?.created_at ?? authenticatedUser.createdAt ?? null,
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
    const authenticatedUser = await getCurrentAuthenticatedUser();
    if (!authenticatedUser) {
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
            parsed.error.issues[0]?.message ||
            "Display name must be between 2 and 40 characters.",
        },
        { status: 400 }
      );
    }

    const displayName = parsed.data.displayName;
    if (!isSupabaseConfigured()) {
      const sessionUser = await getSessionUser();
      if (!sessionUser) {
        return NextResponse.json(
          { error: "Unauthorized. Please log in." },
          { status: 401 }
        );
      }

      await setSessionCookie({ ...sessionUser, displayName });
      return NextResponse.json({
        user: {
          id: sessionUser.id,
          email: sessionUser.email,
          game_id: null,
          display_name: displayName,
          avatar_url: sessionUser.avatarUrl ?? null,
          role: "player",
          created_at: null,
        },
      });
    }

    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: updated, error: updateError } = await admin
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", authenticatedUser.id)
      .select("id, game_id, display_name, avatar_url, role, created_at")
      .maybeSingle();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    const { error: metadataError } = await supabase.auth.updateUser({
      data: { display_name: displayName },
    });
    if (metadataError) {
      console.error("Could not sync profile display name to auth metadata:", metadataError.message);
    }

    return NextResponse.json(
      {
        user: {
          id: authenticatedUser.id,
          email: authenticatedUser.email,
          game_id: updated?.game_id ?? null,
          display_name: updated?.display_name ?? displayName,
          avatar_url: updated?.avatar_url ?? authenticatedUser.avatarUrl ?? null,
          role: updated?.role ?? authenticatedUser.role,
          created_at:
            updated?.created_at ?? authenticatedUser.createdAt ?? null,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while updating profile." },
      { status: 500 }
    );
  }
}
