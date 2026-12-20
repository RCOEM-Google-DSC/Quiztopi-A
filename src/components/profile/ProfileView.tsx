"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Edit3,
  History,
  Loader2,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Target,
  Trophy,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";

interface ProfileUser {
  id: string;
  email: string | null;
  game_id: string | null;
  display_name: string;
  avatar_url: string | null;
  role: string;
  created_at: string | null;
}

interface ProfileStats {
  rank: number | null;
  totalXp: number;
  accuracy: number;
  quizzesCompleted: number;
  totalAttempts: number;
}

interface AdminOverviewStats {
  totalUsers: number;
  totalQuizzes: number;
  publishedQuizzes: number;
  totalAttempts: number;
}

interface AttemptItem {
  id: string;
  quizId: string;
  quizTitle: string;
  category: string;
  difficulty: string;
  score: number;
  xp: number;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  timeTakenSeconds: number | null;
  completedAt: string;
}

function formatDuration(seconds: number | null): string {
  if (seconds === null || seconds === undefined || seconds < 0) return "—";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins}m ${rem}s`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "QC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ProfileView() {
  const router = useRouter();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [adminStats, setAdminStats] = useState<AdminOverviewStats | null>(null);
  const [attempts, setAttempts] = useState<AttemptItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/user/profile", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login?next=%2Fprofile");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to load profile.");
        return;
      }
      setUser(data.user);
      setNameInput(data.user?.display_name ?? "");
      setStats(data.stats ?? null);
      setAdminStats(data.adminStats ?? null);
      setAttempts(Array.isArray(data.attempts) ? data.attempts : []);
    } catch {
      setErrorMsg("Network error while loading your profile.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setErrorMsg("Display name must be between 2 and 40 characters.");
      return;
    }

    setSavingName(true);
    setErrorMsg(null);
    setSaveFeedback(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update display name.");
        return;
      }
      setUser(data.user);
      setEditingName(false);
      setSaveFeedback("Display name updated.");
      router.refresh();
    } catch {
      setErrorMsg("Network error while updating display name.");
    } finally {
      setSavingName(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setSigningOut(false);
      setErrorMsg("Could not sign out. Please try again.");
    }
  };

  const filteredAttempts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return attempts;
    return attempts.filter(
      (a) =>
        a.quizTitle.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.quizId.toLowerCase().includes(q)
    );
  }, [attempts, searchQuery]);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#0b0a09] text-white">
      <CursorSpotlight />
      <FloatingHeader />

      <div className="mx-auto max-w-5xl px-6 pt-28 pb-24">
        {errorMsg && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 font-mono text-xs text-rose-200 flex items-center justify-between gap-4">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-rose-200/70 hover:text-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {saveFeedback && (
          <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-emerald-200 flex items-center justify-between gap-4">
            <span>{saveFeedback}</span>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-emerald-200/70 hover:text-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-3 rounded-3xl border border-white/10 bg-[#121215] py-20 text-white/60">
            <Loader2 className="h-5 w-5 animate-spin text-[#4FB3D4]" />
            <span className="font-mono text-xs">Loading player profile...</span>
          </div>
        ) : user ? (
          <>
            {/* Profile Hero Card */}
            <section className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-[#121215] p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#4FB3D4]/40 bg-[#4FB3D4]/15 font-mono text-xl font-bold text-[#4FB3D4]">
                    {getInitials(user.display_name)}
                  </div>

                  <div className="min-w-0">
                    {editingName ? (
                      <form
                        onSubmit={handleSaveName}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          maxLength={40}
                          autoFocus
                          className="rounded-full border border-[#4FB3D4]/50 bg-[#0b0a09] px-4 py-1.5 text-sm text-white focus:outline-none"
                          placeholder="Enter display name"
                        />
                        <button
                          type="submit"
                          disabled={savingName}
                          className="inline-flex items-center gap-1 rounded-full bg-[#4FB3D4] px-3.5 py-1.5 font-mono text-xs font-semibold text-black hover:bg-[#67c4e2] disabled:opacity-50"
                        >
                          {savingName ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingName(false);
                            setNameInput(user.display_name);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs text-white/70 hover:text-white"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                          {user.display_name}
                        </h1>
                        <button
                          type="button"
                          onClick={() => {
                            setSaveFeedback(null);
                            setEditingName(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-white/70 hover:border-white/30 hover:text-white transition-colors"
                          title="Edit display name"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5 font-mono text-xs text-white/55">
                      {user.game_id && (
                        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-white/80">
                          {user.game_id}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 uppercase text-[10px] font-semibold ${
                          user.role === "admin"
                            ? "border-orange-400/35 bg-orange-400/15 text-orange-200"
                            : "border-[#4FB3D4]/35 bg-[#4FB3D4]/15 text-[#4FB3D4]"
                        }`}
                      >
                        {user.role === "admin" ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <UserIcon className="h-3 w-3" />
                        )}
                        {user.role}
                      </span>
                      {user.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-white/40" />
                          {user.email}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-white/40" />
                        Joined{" "}
                        {user.created_at
                          ? new Date(user.created_at).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "date unavailable"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 font-mono text-xs text-orange-200 hover:bg-orange-400/20 transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Admin Studio</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 font-mono text-xs text-rose-200 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Stats Grid */}
            {user.role === "admin" ? (
              <section className="mt-6 space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                      <Users className="h-3.5 w-3.5 text-[#4FB3D4]" />
                      Total Users
                    </span>
                    <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white">
                      {adminStats?.totalUsers ?? 0}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                      <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                      Total Quizzes
                    </span>
                    <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-purple-300">
                      {adminStats?.totalQuizzes ?? 0}
                      <span className="ml-2 text-xs font-normal text-white/45">
                        ({adminStats?.publishedQuizzes ?? 0} live)
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                      <History className="h-3.5 w-3.5 text-emerald-400" />
                      Submissions
                    </span>
                    <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-emerald-300">
                      {adminStats?.totalAttempts ?? 0}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-orange-400/20 bg-[#121215] p-5">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                      <ShieldCheck className="h-3.5 w-3.5 text-orange-300" />
                      Workspace Role
                    </span>
                    <p className="mt-2 font-mono text-lg sm:text-xl font-semibold text-orange-200">
                      Administrator
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-white/45">
                      Quizzes, roles &amp; exports
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-400/20 bg-orange-400/[0.05] px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Admin Workspace Controls
                    </p>
                    <p className="font-mono text-xs text-white/55">
                      Manage quizzes, inspect attendee submissions, export CSV reports, or update user roles.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/35 bg-orange-400/15 px-4 py-2 font-mono text-xs font-semibold text-orange-200 hover:bg-orange-400/25 transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Open Dashboard</span>
                    </Link>
                    <Link
                      href="/admin/create"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-mono text-xs font-semibold text-black hover:bg-neutral-200 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create Quiz</span>
                    </Link>
                  </div>
                </div>
              </section>
            ) : (
              <section className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                    <Trophy className="h-3.5 w-3.5 text-amber-300" />
                    Global Rank
                  </span>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white">
                    {stats?.rank ? `#${stats.rank}` : "—"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                    <Award className="h-3.5 w-3.5 text-purple-400" />
                    Best Total XP
                  </span>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-purple-300">
                    +{stats?.totalXp ?? 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                    <Target className="h-3.5 w-3.5 text-emerald-400" />
                    Accuracy
                  </span>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-emerald-300">
                    {stats?.accuracy ?? 0}%
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#121215] p-5">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-white/45">
                    <BookOpen className="h-3.5 w-3.5 text-[#4FB3D4]" />
                    Quizzes Played
                  </span>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white">
                    {stats?.quizzesCompleted ?? 0}
                    <span className="ml-2 text-xs font-normal text-white/45">
                      ({stats?.totalAttempts ?? 0} runs)
                    </span>
                  </p>
                </div>
              </section>
            )}

            {/* Attempt History (always shown for players; shown for admins only if they tested quizzes) */}
            {(user.role !== "admin" || attempts.length > 0) && (
            <section className="mt-10">
              <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <History className="h-5 w-5 text-[#4FB3D4]" />
                    <span>
                      {user.role === "admin" ? "Personal Test Attempts" : "Attempt History"}
                    </span>
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-white/45">
                    {filteredAttempts.length} of {attempts.length} recorded attempts
                  </p>
                </div>

                {attempts.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter by quiz or category..."
                      className="w-full rounded-full border border-white/15 bg-[#121215] pl-8 pr-4 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-[#4FB3D4]/60 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {attempts.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/15 bg-[#121215] py-14 px-6 text-center">
                  <p className="text-sm text-white/70">
                    You haven&apos;t completed any quizzes yet.
                  </p>
                  <p className="mt-1 font-mono text-xs text-white/45">
                    Pick a cartridge from the shelf to earn XP and appear on the leaderboard.
                  </p>
                  <Link
                    href="/quizzes"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-neutral-200 transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Browse Quizzes</span>
                  </Link>
                </div>
              ) : filteredAttempts.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/15 bg-[#121215] py-10 px-6 text-center">
                  <p className="font-mono text-xs text-white/55">
                    No attempts match your search filter.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#121215] divide-y divide-white/10 overflow-hidden">
                  {filteredAttempts.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-medium text-white truncate">
                            {attempt.quizTitle}
                          </h3>
                          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-white/60">
                            {attempt.category}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-white/45">
                          {new Date(attempt.completedAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 font-mono text-xs shrink-0">
                        <span className="text-white/80">
                          {attempt.correctCount}/{attempt.totalQuestions}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                            attempt.accuracy >= 80
                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                              : attempt.accuracy >= 50
                              ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                              : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {attempt.accuracy}%
                        </span>
                        <span className="text-purple-300 font-semibold">
                          +{attempt.xp} XP
                        </span>
                        <span className="inline-flex items-center gap-1 text-white/50">
                          <Clock className="h-3 w-3" />
                          {formatDuration(attempt.timeTakenSeconds)}
                        </span>
                        <Link
                          href={`/quizzes/${encodeURIComponent(attempt.quizId)}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-white/75 hover:border-white/30 hover:text-white transition-colors"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Retake</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
            )}
          </>
        ) : null}
      </div>
    </main>
  );
}
