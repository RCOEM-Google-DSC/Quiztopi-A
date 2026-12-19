"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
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
  RefreshCw,
  Search,
  Eye,
  EyeOff,
} from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import {
  AttendeesTable,
  type AttendeeSubmission,
} from "@/components/admin/AttendeesTable";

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

export function AdminDashboard({
  adminId,
  adminName,
}: {
  adminId: string;
  adminName: string;
}) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [quizzes, setQuizzes] = useState<DbQuizItem[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [attendees, setAttendees] = useState<AttendeeSubmission[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingPublishId, setTogglingPublishId] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [quizSearch, setQuizSearch] = useState("");
  const [quizFilter, setQuizFilter] = useState<"all" | "published" | "draft">("all");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | "admin" | "player">("all");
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

  const loadAdminData = useCallback(async () => {
    setLoadingList(true);
    setErrorMsg(null);
    try {
      const [statsRes, quizzesRes, usersRes, attendeesRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/quizzes?all=true"),
        fetch("/api/admin/users"),
        fetch("/api/admin/attendees"),
      ]);

      const failures: string[] = [];

      if (statsRes.ok) {
        const s = await statsRes.json();
        setStats(s);
      } else {
        failures.push("stats");
      }

      if (quizzesRes.ok) {
        const q = await quizzesRes.json();
        setQuizzes(q.quizzes ?? []);
      } else {
        failures.push("quizzes");
      }

      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsers(u.users ?? []);
      } else {
        failures.push("users");
      }

      if (attendeesRes.ok) {
        const a = await attendeesRes.json();
        setAttendees(a.attendees ?? []);
      } else {
        failures.push("submissions");
      }

      if (failures.length > 0) {
        setErrorMsg(`Failed to load: ${failures.join(", ")}. Please refresh.`);
      }
    } catch {
      setErrorMsg("Network error while loading admin dashboard data.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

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

  const handleTogglePublish = async (quiz: DbQuizItem) => {
    const nextPublished = !quiz.is_published;
    setTogglingPublishId(quiz.id);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/quizzes/${encodeURIComponent(quiz.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: nextPublished }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update quiz status.");
        return;
      }
      setQuizzes((prev) =>
        prev.map((q) => (q.id === quiz.id ? { ...q, is_published: nextPublished } : q))
      );
    } catch {
      setErrorMsg("Network error while updating quiz status.");
    } finally {
      setTogglingPublishId(null);
    }
  };

  const filteredQuizzes = useMemo(() => {
    const q = quizSearch.trim().toLowerCase();
    return quizzes.filter((item) => {
      if (quizFilter === "published" && !item.is_published) return false;
      if (quizFilter === "draft" && item.is_published) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [quizzes, quizSearch, quizFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter === "admin" && u.role !== "admin") return false;
      if (userRoleFilter === "player" && u.role !== "player") return false;
      if (!q) return true;
      return (
        (u.display_name?.toLowerCase().includes(q) ?? false) ||
        (u.game_id?.toLowerCase().includes(q) ?? false) ||
        u.id.toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userRoleFilter]);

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
            <button
              type="button"
              disabled={loadingList}
              onClick={loadAdminData}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-4 py-2.5 font-mono text-xs text-white/85 hover:border-orange-300/50 hover:text-orange-200 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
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

        {/* Summary Stats */}
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-orange-300/20 bg-[#121215] p-5 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                Total Users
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
                Total Quizzes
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
                Total Attempts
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
          <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">Published & Draft Volumes</h2>
              <p className="text-xs text-white/45 font-mono mt-0.5">
                Stored in Supabase · {filteredQuizzes.length} of {quizzes.length} shown
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  value={quizSearch}
                  onChange={(e) => setQuizSearch(e.target.value)}
                  placeholder="Search quizzes..."
                  className="rounded-full border border-white/15 bg-[#121215] pl-8 pr-3.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-orange-300/60 focus:outline-none"
                />
              </div>
              <div className="inline-flex rounded-full border border-white/15 bg-[#121215] p-0.5">
                {(["all", "published", "draft"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setQuizFilter(tab)}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase transition-colors ${
                      quizFilter === tab
                        ? "bg-orange-300 text-black font-semibold"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loadingList ? (
            <div className="flex items-center justify-center py-14 text-white/50 text-xs font-mono gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-orange-300" />
              <span>Loading volumes...</span>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-orange-300/25 bg-[#121215] py-14 px-6 text-center space-y-4">
              <p className="font-mono text-xs text-white/60">
                {quizzes.length === 0
                  ? "No quiz books in Supabase yet."
                  : "No quiz books match your search or filter."}
              </p>
              {quizzes.length === 0 && (
                <Link
                  href="/admin/create"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-300 px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black hover:bg-orange-200 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create First Quiz</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredQuizzes.map((quiz) => (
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

                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      disabled={togglingPublishId === quiz.id}
                      onClick={() => handleTogglePublish(quiz)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-white/75 hover:border-orange-300/40 hover:text-orange-200 transition-colors disabled:opacity-40"
                    >
                      {quiz.is_published ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                      <span>
                        {togglingPublishId === quiz.id
                          ? "..."
                          : quiz.is_published
                          ? "Unpublish"
                          : "Publish"}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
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
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Quiz Submissions (Attendees) */}
        <AttendeesTable attendees={attendees} loading={loadingList} />

        {/* User Role Management */}
        <section className="mt-12">
          <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <UserCog className="h-5 w-5 text-orange-300" />
                <span>User Role Management</span>
              </h2>
              <p className="text-xs text-white/45 font-mono mt-0.5">
                Promote players to admin or demote admins · {filteredUsers.length} of {users.length} users
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user or Game ID..."
                  className="rounded-full border border-white/15 bg-[#121215] pl-8 pr-3.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-orange-300/60 focus:outline-none"
                />
              </div>
              <div className="inline-flex rounded-full border border-white/15 bg-[#121215] p-0.5">
                {(["all", "admin", "player"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setUserRoleFilter(tab)}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase transition-colors ${
                      userRoleFilter === tab
                        ? "bg-orange-300 text-black font-semibold"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loadingList ? (
            <div className="flex items-center justify-center py-10 text-white/50 text-xs font-mono gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-orange-300" />
              <span>Loading users...</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-[#121215] py-10 px-6 text-center">
              <p className="font-mono text-xs text-white/55">
                {users.length === 0 ? "No users found." : "No users match your search or filter."}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#121215] divide-y divide-white/10 overflow-hidden">
              {filteredUsers.map((u) => {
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
