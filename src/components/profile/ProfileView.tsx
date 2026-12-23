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
import { ProfilePixelSnow } from "@/components/profile/ProfilePixelSnow";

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
    <main className="relative w-full overflow-x-hidden bg-transparent text-[#f7f3e8]">
      <CursorSpotlight />
      <ProfilePixelSnow key={user ? "loaded" : "loading"} />
      <FloatingHeader />

      <div className="relative z-10 mx-auto max-w-5xl px-6 pt-28 pb-6">
        {errorMsg && (
          <div className="font-pixel mb-6 flex items-center justify-between gap-4 rounded-none border border-[#a32b3e]/75 bg-[#7c1d2b]/30 px-4 py-3 text-xs text-[#ffd5da] shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-[#ffd5da]/75 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {saveFeedback && (
          <div className="font-pixel mb-6 flex items-center justify-between gap-4 rounded-none border border-[#f3cf68]/50 bg-[#123020] px-4 py-3 text-xs text-[#f7dc84] shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
            <span>{saveFeedback}</span>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-[#f7dc84]/75 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-3 rounded-none border border-[#f3cf68]/40 bg-[#112a1d] py-20 text-[#f7f3e8]/75 shadow-[4px_4px_0_0_#7c1d2b]">
            <Loader2 className="h-5 w-5 animate-spin text-[#f3cf68]" />
            <span className="font-pixel text-xs uppercase tracking-[0.12em]">Loading player profile...</span>
          </div>
        ) : user ? (
          <>
            <p className="font-pixel mb-3 text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
              01 / Player Profile
            </p>
            {/* Profile Hero Card */}
            <section
              data-snow-surface
              className="rounded-none border border-[#f3cf68]/45 bg-[#112a1d] p-6 sm:p-8 shadow-[4px_4px_0_0_#7c1d2b,0_0_24px_rgba(243,207,104,0.14)]"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-5">
                  <div className="font-pixel flex h-16 w-16 shrink-0 items-center justify-center rounded-none border border-[#f7dc84]/85 bg-metallic-gold text-xl font-bold text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b,0_0_16px_rgba(243,207,104,0.25)]">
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
                          className="font-pixel rounded-none border border-[#f3cf68]/60 bg-[#07130d] px-4 py-1.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#f7dc84] focus:outline-none"
                          placeholder="Enter display name"
                        />
                        <button
                          type="submit"
                          disabled={savingName}
                          className="font-pixel inline-flex items-center gap-1 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[2px_2px_0_0_#7c1d2b] transition hover:brightness-105 disabled:opacity-50"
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
                          className="font-pixel inline-flex items-center gap-1 rounded-none border border-[#f3cf68]/30 bg-[#0b1c13] px-3 py-1.5 text-xs uppercase tracking-[0.08em] text-[#f7f3e8]/75 hover:border-[#f3cf68]/65 hover:text-[#f7f3e8]"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="font-pixel-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#f7f3e8]">
                          {user.display_name}
                        </h1>
                        <button
                          type="button"
                          onClick={() => {
                            setSaveFeedback(null);
                            setEditingName(true);
                          }}
                          className="font-pixel inline-flex items-center gap-1 rounded-none border border-[#f3cf68]/40 bg-[#0b1c13] px-2.5 py-1 text-[11px] uppercase tracking-[0.08em] text-[#f7dc84] hover:border-[#f7dc84]/80 hover:bg-[#163625] transition-colors"
                          title="Edit display name"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </div>
                    )}

                    <div className="font-pixel mt-2.5 flex flex-wrap items-center gap-2.5 text-xs text-[#c7cfc2]">
                      {user.game_id && (
                        <span className="rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] px-3 py-0.5 text-[#f7dc84]">
                          {user.game_id}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-none border px-3 py-0.5 uppercase text-[10px] font-semibold tracking-[0.08em] ${
                          user.role === "admin"
                            ? "border-[#f7dc84]/75 bg-[#7c1d2b] text-[#f7dc84]"
                            : "border-[#f3cf68]/45 bg-[#123020] text-[#f7f3e8]"
                        }`}
                      >
                        {user.role === "admin" ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <UserIcon className="h-3 w-3 text-[#f3cf68]" />
                        )}
                        {user.role}
                      </span>
                      {user.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-[#f3cf68]/75" />
                          {user.email}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#f3cf68]/75" />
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
                      className="font-pixel inline-flex items-center gap-1.5 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b,0_0_16px_rgba(243,207,104,0.22)] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Admin Studio</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="font-pixel inline-flex items-center gap-1.5 rounded-none border border-[#a32b3e]/75 bg-[#7c1d2b]/90 px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.65)] transition hover:border-[#f3cf68]/70 hover:bg-[#8e2233] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Stats Grid */}
            {user.role === "admin" ? (
              <section className="mt-8 space-y-4">
                <p className="font-pixel text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
                  02 / Admin Telemetry
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <Users className="h-3.5 w-3.5 text-[#f3cf68]" />
                      Total Users
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-[#f7f3e8]">
                      {adminStats?.totalUsers ?? 0}
                    </p>
                  </div>

                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <BookOpen className="h-3.5 w-3.5 text-[#f7dc84]" />
                      Total Quizzes
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-[#f7dc84]">
                      {adminStats?.totalQuizzes ?? 0}
                      <span className="ml-2 text-xs font-normal text-[#c7cfc2]">
                        ({adminStats?.publishedQuizzes ?? 0} live)
                      </span>
                    </p>
                  </div>

                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <History className="h-3.5 w-3.5 text-emerald-300" />
                      Submissions
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-emerald-300">
                      {adminStats?.totalAttempts ?? 0}
                    </p>
                  </div>

                  <div className="rounded-none border border-[#f3cf68]/50 bg-[#123020] p-5 shadow-[3px_3px_0_0_#7c1d2b]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#f7dc84]" />
                      Workspace Role
                    </span>
                    <p className="font-pixel-display mt-2 text-lg sm:text-xl font-semibold text-[#f7dc84]">
                      Administrator
                    </p>
                    <p className="font-pixel mt-0.5 text-[11px] text-[#c7cfc2]">
                      Quizzes, roles &amp; exports
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-none border border-[#f3cf68]/40 bg-[#0b1c13] px-5 py-4 shadow-[4px_4px_0_0_#7c1d2b]">
                  <div>
                    <p className="font-pixel-display text-base font-semibold text-[#f7f3e8]">
                      Admin Workspace Controls
                    </p>
                    <p className="font-pixel mt-0.5 text-xs text-[#c7cfc2]">
                      Manage quizzes, inspect attendee submissions, export CSV reports, or update user roles.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href="/admin"
                      className="font-pixel inline-flex items-center gap-1.5 rounded-none border border-[#a32b3e]/75 bg-[#7c1d2b]/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.65)] transition hover:border-[#f3cf68]/70 hover:bg-[#8e2233]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Open Dashboard</span>
                    </Link>
                    <Link
                      href="/admin/create"
                      className="font-pixel inline-flex items-center gap-1.5 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b] transition hover:brightness-105"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create Quiz</span>
                    </Link>
                  </div>
                </div>
              </section>
            ) : (
              <section className="mt-8">
                <p className="font-pixel mb-3 text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
                  02 / Player Stats
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <Trophy className="h-3.5 w-3.5 text-[#f7dc84]" />
                      Global Rank
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-[#f7f3e8]">
                      {stats?.rank ? `#${stats.rank}` : "—"}
                    </p>
                  </div>

                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <Award className="h-3.5 w-3.5 text-[#f3cf68]" />
                      Best Total XP
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-[#f7dc84]">
                      +{stats?.totalXp ?? 0}
                    </p>
                  </div>

                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <Target className="h-3.5 w-3.5 text-emerald-300" />
                      Accuracy
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-emerald-300">
                      {stats?.accuracy ?? 0}%
                    </p>
                  </div>

                  <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)]">
                    <span className="font-pixel flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#c7cfc2]">
                      <BookOpen className="h-3.5 w-3.5 text-[#f3cf68]" />
                      Quizzes Played
                    </span>
                    <p className="font-pixel mt-2 text-2xl sm:text-3xl font-semibold text-[#f7f3e8]">
                      {stats?.quizzesCompleted ?? 0}
                      <span className="ml-2 text-xs font-normal text-[#c7cfc2]">
                        ({stats?.totalAttempts ?? 0} runs)
                      </span>
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Attempt History (always shown for players; shown for admins only if they tested quizzes) */}
            {(user.role !== "admin" || attempts.length > 0) && (
            <section className="mt-10">
              <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-pixel mb-2 text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
                    03 / Archive
                  </p>
                  <h2 className="font-pixel-display text-2xl font-semibold tracking-[-0.02em] text-[#f7f3e8] flex items-center gap-2.5">
                    <History className="h-5 w-5 text-[#f3cf68]" />
                    <span>
                      {user.role === "admin" ? "Personal Test Attempts" : "Attempt History"}
                    </span>
                  </h2>
                  <p className="font-pixel mt-1 text-xs text-[#c7cfc2]">
                    {filteredAttempts.length} of {attempts.length} recorded attempts
                  </p>
                </div>

                {attempts.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#f3cf68]/70" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter by quiz or category..."
                      className="font-pixel w-full rounded-none border border-[#f3cf68]/35 bg-[#112a1d] pl-8 pr-4 py-2 text-xs text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#f7dc84] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {attempts.length === 0 ? (
                <div className="rounded-none border border-dashed border-[#f3cf68]/40 bg-[#112a1d] py-14 px-6 text-center shadow-[4px_4px_0_0_rgba(0,0,0,0.65)]">
                  <p className="font-pixel-display text-base font-medium text-[#f7f3e8]">
                    You haven&apos;t completed any quizzes yet.
                  </p>
                  <p className="font-pixel mt-1.5 text-xs text-[#c7cfc2]">
                    Pick a cartridge from the shelf to earn XP and appear on the leaderboard.
                  </p>
                  <Link
                    href="/quizzes"
                    className="font-pixel mt-5 inline-flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b] transition hover:brightness-105"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Browse Quizzes</span>
                  </Link>
                </div>
              ) : filteredAttempts.length === 0 ? (
                <div className="rounded-none border border-dashed border-[#f3cf68]/35 bg-[#112a1d] py-10 px-6 text-center">
                  <p className="font-pixel text-xs text-[#c7cfc2]">
                    No attempts match your search filter.
                  </p>
                </div>
              ) : (
                <div className="rounded-none border border-[#f3cf68]/40 bg-[#112a1d] divide-y divide-[#f3cf68]/20 shadow-[4px_4px_0_0_rgba(0,0,0,0.65)] overflow-hidden">
                  {filteredAttempts.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-[#163625]/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-pixel-display text-base font-semibold text-[#f7f3e8] truncate">
                            {attempt.quizTitle}
                          </h3>
                          <span className="font-pixel rounded-none border border-[#f3cf68]/50 bg-[#7c1d2b]/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#f7dc84]">
                            {attempt.category}
                          </span>
                        </div>
                        <p className="font-pixel mt-1 text-[11px] text-[#c7cfc2]/80">
                          {new Date(attempt.completedAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      <div className="font-pixel flex flex-wrap items-center gap-3 text-xs shrink-0">
                        <span className="text-[#f7f3e8]">
                          {attempt.correctCount}/{attempt.totalQuestions}
                        </span>
                        <span
                          className={`rounded-none border px-2.5 py-0.5 text-[11px] ${
                            attempt.accuracy >= 80
                              ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300"
                              : attempt.accuracy >= 50
                              ? "border-[#f3cf68]/55 bg-[#f3cf68]/15 text-[#f7dc84]"
                              : "border-[#a32b3e]/70 bg-[#7c1d2b]/45 text-[#ffd5da]"
                          }`}
                        >
                          {attempt.accuracy}%
                        </span>
                        <span className="text-[#f7dc84] font-semibold">
                          +{attempt.xp} XP
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#c7cfc2]">
                          <Clock className="h-3 w-3 text-[#f3cf68]/75" />
                          {formatDuration(attempt.timeTakenSeconds)}
                        </span>
                        <Link
                          href={`/quizzes/${encodeURIComponent(attempt.quizId)}`}
                          className="inline-flex items-center gap-1 rounded-none border border-[#f3cf68]/40 bg-[#0b1c13] px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-[#f7dc84] hover:border-[#f7dc84] hover:bg-[#163625] transition-colors"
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
