"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Copy,
  Crown,
  Folder,
  ShieldCheck,
  Trophy,
  UserRound,
} from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { quizzes, getQuizById } from "@/lib/quizzes";
import {
  fetchUserAttempts,
  fetchUserLeaderboardStats,
  getBestQuizScores,
  type UserAttempt,
  type UserLeaderboardStats,
} from "@/lib/user-activity";

interface DashboardClientProps {
  userId: string;
  displayName: string;
  email?: string;
  role?: "player" | "admin";
}

interface ProfileResponse {
  user?: {
    game_id?: string | null;
    display_name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
  };
}

function isProfileResponse(value: unknown): value is ProfileResponse {
  return typeof value === "object" && value !== null && "user" in value;
}

export function DashboardClient({
  userId,
  displayName: initialDisplayName,
  email: initialEmail = "",
  role = "player",
}: DashboardClientProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [email, setEmail] = useState(initialEmail);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [gameId, setGameId] = useState<string | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [attempts, setAttempts] = useState<UserAttempt[] | null>(null);
  const [stats, setStats] = useState<UserLeaderboardStats | null>(null);
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [attemptsError, setAttemptsError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const results = await Promise.allSettled([
        fetch("/api/user/profile", { cache: "no-store" }).then(async (response) => {
          if (!response.ok) {
            const body: unknown = await response.json().catch(() => null);
            if (
              typeof body === "object" &&
              body !== null &&
              "error" in body &&
              typeof body.error === "string"
            ) {
              throw new Error(body.error);
            }
            throw new Error(`Unable to load your profile (${response.status}).`);
          }
          const body: unknown = await response.json();
          if (!isProfileResponse(body)) {
            throw new Error("The profile response is invalid.");
          }
          return body.user ?? null;
        }),
        fetchUserAttempts(),
        fetchUserLeaderboardStats(userId),
      ]);

      if (!active) return;

      const [profileResult, attemptsResult, statsResult] = results;
      setProfileLoaded(true);
      if (profileResult.status === "fulfilled") {
        if (profileResult.value) {
          setGameId(profileResult.value.game_id ?? null);
          if (profileResult.value.display_name) {
            setDisplayName(profileResult.value.display_name);
          }
          if (profileResult.value.email) {
            setEmail(profileResult.value.email);
          }
          if (profileResult.value.avatar_url) {
            setAvatarUrl(profileResult.value.avatar_url);
          }
        }
      } else {
        setProfileError(
          profileResult.reason instanceof Error
            ? profileResult.reason.message
            : "Unable to load your profile."
        );
      }

      if (attemptsResult.status === "fulfilled") setAttempts(attemptsResult.value);
      else
        setAttemptsError(
          attemptsResult.reason instanceof Error
            ? attemptsResult.reason.message
            : "Unable to load quiz attempts."
        );

      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      else
        setStatsError(
          statsResult.reason instanceof Error
            ? statsResult.reason.message
            : "Unable to load your stats."
        );

      setStatsLoaded(true);
    }

    loadDashboard().catch((error: unknown) => {
      if (active) {
        setProfileLoaded(true);
        setProfileError(
          error instanceof Error ? error.message : "Unable to load dashboard data."
        );
        setStatsLoaded(true);
      }
    });

    return () => {
      active = false;
    };
  }, [userId]);

  const recentAttempts = useMemo(() => attempts ?? [], [attempts]);
  const bestScores = useMemo(() => getBestQuizScores(recentAttempts), [recentAttempts]);

  // Derive fallback totals from attempt history when the user isn't on the leaderboard RPC yet.
  const derivedStats = useMemo(() => {
    if (stats) return stats;
    if (recentAttempts.length === 0) return null;

    const bestByQuiz = new Map<string, UserAttempt>();
    for (const attempt of recentAttempts) {
      const prev = bestByQuiz.get(attempt.quiz_id);
      if (!prev || attempt.xp > prev.xp) {
        bestByQuiz.set(attempt.quiz_id, attempt);
      }
    }

    let totalXp = 0;
    let totalCorrect = 0;
    let totalQuestions = 0;
    bestByQuiz.forEach((attempt) => {
      totalXp += attempt.xp;
      totalCorrect += attempt.correct_count;
      totalQuestions += attempt.total_questions;
    });

    return {
      rank: null as number | null,
      quizzesPlayed: bestByQuiz.size,
      totalXp,
      accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
    };
  }, [stats, recentAttempts]);

  const playedQuizIds = Array.from(new Set(recentAttempts.map((attempt) => attempt.quiz_id)));
  const jumpBackIn = playedQuizIds
    .map((id) => getQuizById(id))
    .filter((quiz): quiz is NonNullable<typeof quiz> => Boolean(quiz))
    .slice(0, 3);

  if (jumpBackIn.length < 3) {
    for (const quiz of quizzes) {
      if (jumpBackIn.length >= 3) break;
      if (!jumpBackIn.some((item) => item.id === quiz.id)) jumpBackIn.push(quiz);
    }
  }

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const copyGameId = async () => {
    if (!gameId) return;
    try {
      await navigator.clipboard.writeText(gameId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setProfileError("Could not copy the game ID. Please copy it manually.");
    }
  };

  const quizzesPlayedValue = derivedStats
    ? derivedStats.quizzesPlayed.toLocaleString()
    : statsLoaded
    ? "0"
    : "—";
  const totalXpValue = derivedStats
    ? derivedStats.totalXp.toLocaleString()
    : statsLoaded
    ? "0"
    : "—";
  const accuracyValue = derivedStats
    ? `${derivedStats.accuracy}%`
    : statsLoaded
    ? "—"
    : "—";
  const rankValue = stats
    ? `#${stats.rank}`
    : statsLoaded
    ? "Unranked"
    : "—";

  const statsItems = [
    { label: "Quizzes played", value: quizzesPlayedValue, icon: BookOpen },
    { label: "Total XP", value: totalXpValue, icon: BarChart3 },
    { label: "Accuracy", value: accuracyValue, icon: Crown },
    { label: "Global rank", value: rankValue, icon: Trophy },
  ];

  return (
    <main className="min-h-screen bg-[#0a0a0a] px-5 pb-20 pt-28 text-white sm:px-8">
      <FloatingHeader />
      <div className="mx-auto max-w-6xl">
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] via-[#121215] to-white/[0.015] p-6 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#4FB3D4]/10 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl border border-[#4FB3D4]/40 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl border border-[#4FB3D4]/40 bg-[#4FB3D4]/15 font-mono text-xl font-bold text-[#9ce4f7]">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Signed in
                  </span>
                  {role === "admin" && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/30 bg-orange-500/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-orange-200">
                      <ShieldCheck className="h-3 w-3" />
                      Admin
                    </span>
                  )}
                </div>
                <h1 className="mt-2.5 text-2xl sm:text-4xl font-semibold tracking-tight truncate">
                  Welcome back, {displayName}
                </h1>
                {email && (
                  <p className="mt-1 text-xs sm:text-sm text-white/50 truncate">
                    {email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#4FB3D4]/30 bg-[#4FB3D4]/10 px-4 py-2 font-mono text-xs text-[#9ce4f7]">
                <span>
                  ID: {gameId || (profileError ? "Unavailable" : profileLoaded ? "Not assigned" : "Loading…")}
                </span>
                {gameId && (
                  <button
                    type="button"
                    onClick={copyGameId}
                    aria-label="Copy game ID"
                    className="text-[#9ce4f7] hover:text-white transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                )}
              </span>
            </div>
          </div>
        </section>

        {profileError && (
          <p role="status" className="mt-4 text-sm text-amber-200/80">
            {profileError}
          </p>
        )}

        <section aria-label="Your statistics" className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statsItems.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-white/10 bg-[#121215] p-5 transition-colors hover:border-white/20"
            >
              <div className="flex items-center justify-between text-white/45">
                <span className="text-xs font-medium">{label}</span>
                <Icon className="h-4 w-4 text-[#4FB3D4]/80" aria-hidden="true" />
              </div>
              <p className="mt-4 font-mono text-2xl font-semibold text-white">
                {value}
              </p>
            </div>
          ))}
        </section>
        {statsLoaded && !stats && !statsError && (
          <p className="mt-3 font-mono text-[11px] text-white/45">
            Complete your first quiz to appear on the global leaderboard.
          </p>
        )}
        {statsError && (
          <p role="status" className="mt-3 text-sm text-amber-200/80">
            {statsError}
          </p>
        )}

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#4FB3D4]">
                Keep your momentum
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold">Jump back in</h2>
            </div>
            <Link
              href="/quizzes"
              className="inline-flex items-center gap-1 text-sm text-[#8eddf2] hover:text-white transition-colors"
            >
              All quizzes <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          {attemptsError && (
            <p role="status" className="mt-3 text-sm text-amber-200/80">
              Attempt history isn’t available yet: {attemptsError}
            </p>
          )}
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {jumpBackIn.map((quiz) => {
              const best = bestScores[quiz.id];
              return (
                <Link
                  key={quiz.id}
                  href={`/quizzes/${quiz.id}`}
                  data-cursor="OPEN"
                  className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121215] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-white/25 hover:bg-[#17171b]"
                  style={{ borderTopWidth: "3px", borderTopColor: quiz.bgHex }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/60">
                        <Folder className="h-3.5 w-3.5" style={{ color: quiz.bgHex }} />
                        {quiz.category}
                      </span>
                      {best ? (
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                          Best: {best.correct}/{best.total}
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-white">{quiz.title}</h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
                      {quiz.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 font-mono text-[11px] text-white/55">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-white/40" />
                        {quiz.timeMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-300/90">
                        <Award className="h-3 w-3" />+{quiz.xp} XP
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-white/75 group-hover:text-white">
                      Play <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-9 grid gap-4 sm:grid-cols-2">
          <Link
            href="/leaderboard"
            data-cursor="RANK"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#121215] p-5 transition-colors hover:border-[#4FB3D4]/40 hover:bg-[#17171b]"
          >
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-white/45">
                Leaderboard
              </span>
              <p className="mt-1.5 text-lg font-medium text-white">
                {stats ? `Your rank: #${stats.rank}` : "See global rankings"}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#4FB3D4] transition-transform group-hover:scale-105">
              <Trophy className="h-5 w-5" />
            </div>
          </Link>
          <Link
            href="/profile"
            data-cursor="PROFILE"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#121215] p-5 transition-colors hover:border-[#4FB3D4]/40 hover:bg-[#17171b]"
          >
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-white/45">
                My Profile
              </span>
              <p className="mt-1.5 text-lg font-medium text-white">
                View history & edit name
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#4FB3D4] transition-transform group-hover:scale-105">
              <UserRound className="h-5 w-5" />
            </div>
          </Link>
        </section>
      </div>
    </main>
  );
}
