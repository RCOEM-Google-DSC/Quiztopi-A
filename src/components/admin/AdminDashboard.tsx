"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
  Users,
  BookOpen,
  Activity,
  ExternalLink,
  Clock,
  Target,
  Flame,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  FlaskConical,
} from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";

interface DbQuizItem {
  id: string;
  title: string;
  description: string | null;
  time_per_question: number;
  is_published: boolean;
  created_at: string;
}

interface AdminStats {
  totalUsers: number;
  totalQuizzes: number;
  totalAttempts: number;
  averageAccuracy: number | null;
  mostPopularQuiz: { id: string; title: string; attempts: number } | null;
  hardestQuiz: {
    id: string;
    title: string;
    accuracy: number;
    attempts: number;
  } | null;
}

interface AdminUserItem {
  id: string;
  display_name: string | null;
  role: "player" | "admin" | string;
  game_id: string | null;
  created_at: string;
}

type StatsRange = "day" | "week" | "month";

const STATS_RANGES: readonly { value: StatsRange; label: string; windowLabel: string }[] = [
  { value: "day", label: "Day", windowLabel: "Last 24 Hours" },
  { value: "week", label: "Week", windowLabel: "Last 7 Days" },
  { value: "month", label: "Month", windowLabel: "Last 30 Days" },
];

export function AdminDashboard({
  adminId,
  adminName,
}: {
  adminId: string;
  adminName: string;
}) {
  const [statsRange, setStatsRange] = useState<StatsRange>("week");
  const [loadingStats, setLoadingStats] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [quizzes, setQuizzes] = useState<DbQuizItem[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [hideHardcoded, setHideHardcoded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      setHideHardcoded(localStorage.getItem("qc_hide_hardcoded_quizzes") === "true");
    } catch {
      // ignore
    }
  }, []);

  const handleToggleHardcoded = () => {
    const next = !hideHardcoded;
    setHideHardcoded(next);
    try {
      if (next) {
        localStorage.setItem("qc_hide_hardcoded_quizzes", "true");
      } else {
        localStorage.removeItem("qc_hide_hardcoded_quizzes");
      }
    } catch {
      // ignore
    }
  };

  const fetchStats = useCallback(async (range: StatsRange) => {
    setLoadingStats(true);
    try {
      const res = await fetch(`/api/admin/stats?range=${range}`);
      if (res.ok) {
        const s = await res.json();
        setStats(s);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingList(true);
    try {
      const [quizzesRes, usersRes] = await Promise.all([
        fetch("/api/quizzes?all=true"),
        fetch("/api/admin/users"),
      ]);

      if (quizzesRes.ok) {
        const q = await quizzesRes.json();
        setQuizzes(q.quizzes ?? []);
      }
      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsers(u.users ?? []);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    fetchStats(statsRange);
  }, [statsRange, fetchStats]);

  const handleDeleteQuiz = async (id: string) => {
    setDeletingId(id);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/quizzes/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.error || "Failed to delete quiz.");
        return;
      }
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      setConfirmDeleteId(null);
      setStats((prev) =>
        prev ? { ...prev, totalQuizzes: Math.max(0, prev.totalQuizzes - 1) } : prev
      );
    } catch {
      setErrorMsg("Failed to delete quiz.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleRole = async (user: AdminUserItem) => {
    const nextRole = user.role === "admin" ? "player" : "admin";
    setUpdatingUserId(user.id);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update user role.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
      );
    } catch {
      setErrorMsg("Network error while updating role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#09090b] text-white">
      <CursorSpotlight />
      <FloatingHeader />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8 pt-28 sm:pt-32 pb-24">
        {/* Top Admin Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-orange-300/20 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/40 bg-orange-300/15 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-orange-300">
              <BookOpen className="h-3 w-3" />
              <span>Admin Overview</span>
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              QuizCraft Control
            </h1>
            <p className="mt-1 text-sm text-white/55">
              Signed in as <span className="text-orange-200 font-medium">{adminName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/quizzes"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-4 py-2.5 font-mono text-xs text-white/85 hover:border-orange-300/50 hover:text-orange-200 transition-colors"
            >
              <span>Quiz Library</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/create"
              className="inline-flex items-center gap-2 rounded-full bg-orange-300 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-orange-200"
            >
              <Plus className="h-4 w-4" />
              <span>Create Quiz</span>
            </Link>
          </div>
        </div>

        {/* Compact Timeframe Slider (Day / Week / Month) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-white/60">
              Overview
            </span>
            <span className="rounded-full border border-orange-300/35 bg-orange-300/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-orange-300">
              {STATS_RANGES.find((r) => r.value === statsRange)?.windowLabel}
            </span>
            {loadingStats && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-300" />
            )}
          </div>

          {(() => {
            const rangeIdx = Math.max(
              0,
              STATS_RANGES.findIndex((r) => r.value === statsRange)
            );
            const pct = (rangeIdx / (STATS_RANGES.length - 1)) * 100;
            return (
              <div className="w-52 rounded-2xl border border-orange-300/20 bg-[#121215] px-3.5 py-2 space-y-1">
                <div className="relative flex items-center h-4">
                  <div className="relative w-full h-2 rounded-full border border-white/15 bg-[#09090b] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-orange-300 transition-[width] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-4 rounded-full border border-[#09090b] bg-orange-200 shadow-[0_0_8px_rgba(253,186,116,0.45)] transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                    style={{ left: `${pct}%` }}
                  />
                  <input
                    type="range"
                    min={0}
                    max={STATS_RANGES.length - 1}
                    step={1}
                    value={rangeIdx}
                    onChange={(e) => {
                      const next = STATS_RANGES[Number(e.target.value)];
                      if (next) setStatsRange(next.value);
                    }}
                    aria-label="Stats timeframe"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  {STATS_RANGES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setStatsRange(r.value)}
                      className={`font-mono text-[10px] uppercase tracking-wider transition-colors ${
                        statsRange === r.value
                          ? "text-orange-300 font-bold"
                          : "text-white/40 hover:text-white/80"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Summary Stats */}
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-orange-300/20 bg-[#121215] p-5 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                New Users
              </span>
              <p className="mt-1 font-mono text-3xl font-semibold text-white tabular-nums">
                {stats ? stats.totalUsers : "—"}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-300/35 bg-orange-300/15 text-orange-300">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-orange-300/20 bg-[#121215] p-5 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                New Quizzes
              </span>
              <p className="mt-1 font-mono text-3xl font-semibold text-white tabular-nums">
                {stats ? stats.totalQuizzes : "—"}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-300/35 bg-orange-300/15 text-orange-300">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-orange-300/20 bg-[#121215] p-5 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                Quiz Attempts
              </span>
              <p className="mt-1 font-mono text-3xl font-semibold text-white tabular-nums">
                {stats ? stats.totalAttempts : "—"}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-300/35 bg-orange-300/15 text-orange-300">
              <Activity className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Performance Insights: Accuracy, Popular, Hardest */}
        <div className="mb-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                Average Accuracy
              </span>
              <p className="mt-1 font-mono text-3xl font-semibold text-orange-300 tabular-nums">
                {stats && stats.averageAccuracy !== null
                  ? `${stats.averageAccuracy}%`
                  : "—"}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange-300/30 bg-orange-300/15 text-orange-300">
              <Target className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                Most Popular Quiz
              </span>
              <p className="mt-1.5 text-base font-semibold text-white truncate">
                {stats?.mostPopularQuiz ? stats.mostPopularQuiz.title : "—"}
              </p>
              <span className="font-mono text-[11px] text-orange-300/90">
                {stats?.mostPopularQuiz
                  ? `${stats.mostPopularQuiz.attempts} attempts`
                  : "No attempts yet"}
              </span>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange-300/30 bg-orange-300/15 text-orange-300">
              <Flame className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                Hardest Quiz
              </span>
              <p className="mt-1.5 text-base font-semibold text-white truncate">
                {stats?.hardestQuiz ? stats.hardestQuiz.title : "—"}
              </p>
              <span className="font-mono text-[11px] text-orange-200/80">
                {stats?.hardestQuiz
                  ? `${stats.hardestQuiz.accuracy}% avg accuracy`
                  : "No attempts yet"}
              </span>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-orange-300/30 bg-orange-300/15 text-orange-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Published & Draft Volumes */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Published & Draft Volumes</h2>
              <p className="text-xs text-white/45 font-mono mt-0.5">
                Stored in Supabase · {quizzes.length} total
              </p>
            </div>
          </div>

          {loadingList ? (
            <div className="flex items-center justify-center py-14 text-white/50 text-xs font-mono gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-orange-300" />
              <span>Loading volumes...</span>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-orange-300/25 bg-[#121215] py-14 px-6 text-center space-y-4">
              <p className="font-mono text-xs text-white/60">
                No quiz books in Supabase yet.
              </p>
              <Link
                href="/admin/create"
                className="inline-flex items-center gap-2 rounded-full bg-orange-300 px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black hover:bg-orange-200 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create First Quiz</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="rounded-2xl border border-white/10 bg-[#121215] p-5 flex flex-col justify-between gap-4 hover:border-orange-300/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                          quiz.is_published
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {quiz.is_published ? "Published" : "Draft"}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[11px] text-white/45">
                        <Clock className="h-3 w-3" />
                        {quiz.time_per_question}s/q
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-white truncate">
                      {quiz.title}
                    </h3>
                    {quiz.description && (
                      <p className="mt-1 text-xs text-white/55 line-clamp-2 leading-relaxed">
                        {quiz.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                    <Link
                      href={`/quizzes/${quiz.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-white/75 hover:text-white transition-colors"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    {confirmDeleteId === quiz.id ? (
                      <button
                        type="button"
                        disabled={deletingId === quiz.id}
                        onClick={() => handleDeleteQuiz(quiz.id)}
                        className="rounded-full border border-rose-500/40 bg-rose-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-rose-200"
                      >
                        {deletingId === quiz.id ? "..." : "Confirm"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(quiz.id)}
                        className="rounded-full border border-white/15 bg-white/5 p-1.5 text-white/55 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                        title="Delete quiz"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* User Role Management */}
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <UserCog className="h-5 w-5 text-orange-300" />
                <span>User Role Management</span>
              </h2>
              <p className="text-xs text-white/45 font-mono mt-0.5">
                Promote players to admin or demote admins · {users.length} users
              </p>
            </div>
          </div>

          {loadingList ? (
            <div className="flex items-center justify-center py-10 text-white/50 text-xs font-mono gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-orange-300" />
              <span>Loading users...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-[#121215] py-10 px-6 text-center">
              <p className="font-mono text-xs text-white/55">No users found.</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#121215] divide-y divide-white/10 overflow-hidden">
              {users.map((u) => {
                const isSelf = u.id === adminId;
                const isAdmin = u.role === "admin";
                return (
                  <div
                    key={u.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white truncate">
                          {u.display_name || "Unnamed Player"}
                        </span>
                        {isSelf && (
                          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/60">
                            You
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                            isAdmin
                              ? "border-orange-300/40 bg-orange-300/15 text-orange-300"
                              : "border-white/15 bg-white/5 text-white/60"
                          }`}
                        >
                          {isAdmin && <ShieldCheck className="h-3 w-3" />}
                          {u.role}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-white/45">
                        {u.game_id || u.id}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isSelf || updatingUserId === u.id}
                      onClick={() => handleToggleRole(u)}
                      className={`shrink-0 rounded-full border px-4 py-1.5 font-mono text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                        isAdmin
                          ? "border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                          : "border-orange-300/40 bg-orange-300/15 text-orange-200 hover:bg-orange-300 hover:text-black"
                      }`}
                    >
                      {updatingUserId === u.id
                        ? "Updating..."
                        : isSelf
                        ? "Current Admin"
                        : isAdmin
                        ? "Demote to Player"
                        : "Promote to Admin"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Testing Only Tools */}
        <section className="mt-12">
          <div className="rounded-2xl border border-dashed border-orange-300/35 bg-[#121215] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/40 bg-orange-300/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-orange-300">
                  <FlaskConical className="h-3 w-3" />
                  <span>Testing Only</span>
                </span>
                <h3 className="text-sm font-semibold text-white">
                  Hardcoded Quizzes Toggle
                </h3>
              </div>
              <p className="text-xs text-white/55">
                Hide built-in hardcoded quizzes on <code className="text-orange-200">/quizzes</code> to test database quizzes in isolation.
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleHardcoded}
              className={`shrink-0 rounded-full border px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                hideHardcoded
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                  : "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
              }`}
            >
              {hideHardcoded ? "Restore Hardcoded Quizzes" : "Remove Hardcoded Quizzes"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
