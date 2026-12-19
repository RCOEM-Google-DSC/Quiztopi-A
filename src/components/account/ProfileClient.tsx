"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Pencil, X } from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { getQuizById } from "@/lib/quizzes";
import {
  fetchUserAttempts,
  fetchUserLeaderboardStats,
  type UserAttempt,
  type UserLeaderboardStats,
} from "@/lib/user-activity";

interface ProfileClientProps {
  userId: string;
  initialDisplayName: string;
  initialEmail: string;
}

interface ProfileDetails {
  game_id: string | null;
  created_at: string | null;
  avatar_url: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export function ProfileClient({
  userId,
  initialDisplayName,
  initialEmail,
}: ProfileClientProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [email, setEmail] = useState(initialEmail);
  const [profile, setProfile] = useState<ProfileDetails | null>(null);
  const [attempts, setAttempts] = useState<UserAttempt[] | null>(null);
  const [stats, setStats] = useState<UserLeaderboardStats | null>(null);
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [attemptsError, setAttemptsError] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(initialDisplayName);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfileData() {
      const results = await Promise.allSettled([
        fetch("/api/user/profile", { cache: "no-store" }).then(async (response) => {
          if (!response.ok) {
            const errorBody: unknown = await response.json().catch(() => null);
            if (isRecord(errorBody) && typeof errorBody.error === "string") {
              throw new Error(errorBody.error);
            }
            throw new Error(`Unable to load your profile (${response.status}).`);
          }
          const body: unknown = await response.json();
          if (!isRecord(body) || !isRecord(body.user)) {
            throw new Error("The profile response is invalid.");
          }
          const user = body.user;
          return {
            game_id: typeof user.game_id === "string" ? user.game_id : null,
            created_at: typeof user.created_at === "string" ? user.created_at : null,
            avatar_url: typeof user.avatar_url === "string" ? user.avatar_url : null,
            display_name: typeof user.display_name === "string" ? user.display_name : null,
            email: typeof user.email === "string" ? user.email : null,
          };
        }),
        fetchUserAttempts(),
        fetchUserLeaderboardStats(userId),
      ]);

      if (!active) return;

      const [profileResult, attemptsResult, statsResult] = results;
      if (profileResult.status === "fulfilled") {
        setProfile(profileResult.value);
        if (profileResult.value.display_name) {
          setDisplayName(profileResult.value.display_name);
          setEditName(profileResult.value.display_name);
        }
        if (profileResult.value.email) setEmail(profileResult.value.email);
      } else {
        setProfileError(profileResult.reason instanceof Error ? profileResult.reason.message : "Unable to load your profile.");
      }

      if (attemptsResult.status === "fulfilled") setAttempts(attemptsResult.value);
      else setAttemptsError(attemptsResult.reason instanceof Error ? attemptsResult.reason.message : "Unable to load quiz attempts.");

      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      else setStatsError(statsResult.reason instanceof Error ? statsResult.reason.message : "Unable to load your stats.");
      setStatsLoaded(true);
    }

    loadProfileData().catch((error: unknown) => {
      if (active) {
        setProfileError(error instanceof Error ? error.message : "Unable to load profile data.");
        setStatsLoaded(true);
      }
    });

    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!isEditing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsEditing(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditing]);

  const initials = useMemo(
    () =>
      displayName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase() || "U",
    [displayName]
  );

  const recentAttempts = (attempts ?? []).slice(0, 10);
  const derivedStats = useMemo(() => {
    if (stats) return stats;
    if (!attempts || attempts.length === 0) return null;

    const bestByQuiz = new Map<string, UserAttempt>();
    for (const attempt of attempts) {
      const prev = bestByQuiz.get(attempt.quiz_id);
      if (!prev || attempt.xp > prev.xp) bestByQuiz.set(attempt.quiz_id, attempt);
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
  }, [stats, attempts]);

  const statItems = [
    {
      label: "Quizzes played",
      value: derivedStats ? derivedStats.quizzesPlayed.toLocaleString() : statsLoaded ? "0" : "—",
    },
    {
      label: "Total XP",
      value: derivedStats ? derivedStats.totalXp.toLocaleString() : statsLoaded ? "0" : "—",
    },
    {
      label: "Accuracy",
      value: derivedStats ? `${derivedStats.accuracy}%` : "—",
    },
    {
      label: "Global rank",
      value: stats ? `#${stats.rank}` : statsLoaded ? "Unranked" : "—",
    },
  ];

  async function copyGameId() {
    if (!profile?.game_id) return;
    try {
      await navigator.clipboard.writeText(profile.game_id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Could not copy game ID:", error);
      setProfileError("Could not copy the game ID. Please copy it manually.");
    }
  }

  async function saveDisplayName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditError("Display name cannot be empty.");
      return;
    }

    setIsSaving(true);
    setEditError(null);
    try {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmedName }),
      });

      if (!response.ok) {
        let message = `Unable to update your display name (${response.status}).`;
        try {
          const body: unknown = await response.json();
          if (isRecord(body) && typeof body.error === "string") message = body.error;
        } catch {
          // Retain the status-based message for non-JSON errors.
        }
        throw new Error(message);
      }

      setDisplayName(trimmedName);
      window.dispatchEvent(
        new CustomEvent("qc:profile-updated", { detail: { displayName: trimmedName } })
      );
      setIsEditing(false);
    } catch (error) {
      setEditError(error instanceof Error ? error.message : "Unable to update your display name.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] px-5 pb-20 pt-28 text-white sm:px-8">
      <FloatingHeader />
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#4FB3D4]">My space</p>
        <h1 className="mt-2 text-3xl font-semibold">Profile</h1>

        <section className="mt-6 flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/[0.035] p-6 sm:flex-row sm:items-center sm:p-8">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt=""
              className="h-20 w-20 rounded-full border border-white/15 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#4FB3D4]/30 bg-[#4FB3D4]/10 text-2xl font-semibold text-[#9ce4f7]">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold">{displayName}</h2>
              <button
                type="button"
                onClick={() => {
                  setEditName(displayName);
                  setEditError(null);
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/75 hover:bg-white/10"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit name
              </button>
            </div>
            <p className="mt-1 text-sm text-white/55">{email}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/60">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 font-mono">
                Game ID: {profile?.game_id ?? (profileError ? "Unavailable" : "Loading…")}
                {profile?.game_id && (
                  <button type="button" onClick={copyGameId} aria-label="Copy game ID" className="text-[#9ce4f7] hover:text-white">
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                )}
              </span>
              <span>Member since {formatDate(profile?.created_at)}</span>
            </div>
          </div>
        </section>
        {profileError && <p role="status" className="mt-3 text-sm text-amber-200/80">{profileError}</p>}

        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="presentation">
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-display-name-title"
              onSubmit={saveDisplayName}
              className="w-full max-w-md rounded-2xl border border-white/15 bg-[#151518] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 id="edit-display-name-title" className="text-lg font-semibold">Edit display name</h2>
                <button type="button" onClick={() => setIsEditing(false)} aria-label="Close dialog" className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <label htmlFor="display-name" className="mt-5 block text-sm text-white/70">Display name</label>
              <input
                id="display-name"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                maxLength={60}
                required
                className="mt-2 w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2.5 text-sm outline-none focus:border-[#4FB3D4]/70"
              />
              {editError && <p role="alert" className="mt-3 text-sm text-red-300">{editError}</p>}
              <div className="mt-5 flex justify-end gap-3">
                <button type="button" onClick={() => setIsEditing(false)} className="rounded-full px-4 py-2 text-sm text-white/65 hover:bg-white/10">Cancel</button>
                <button type="submit" disabled={isSaving} className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50">
                  {isSaving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        )}

        <section aria-label="Profile statistics" className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statItems.map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <p className="text-xs text-white/45">{item.label}</p>
              <p className="mt-3 font-mono text-2xl font-semibold">{item.value}</p>
            </div>
          ))}
        </section>
        {statsError && <p role="status" className="mt-3 text-sm text-amber-200/80">{statsError}</p>}

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/40">Your activity</p>
              <h2 className="mt-2 text-2xl font-semibold">Recent attempts</h2>
            </div>
            <Link href="/quizzes" className="text-sm text-[#8eddf2] hover:text-white">Browse quizzes</Link>
          </div>
          {attemptsError && (
            <p role="status" className="mt-3 text-sm text-amber-200/80">
              Attempt history isn’t available yet: {attemptsError}
            </p>
          )}
          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-white/[0.04] text-xs uppercase tracking-wider text-white/45">
                <tr>
                  <th className="px-4 py-3 font-medium">Quiz</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Accuracy</th>
                  <th className="px-4 py-3 font-medium">XP</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07]">
                {recentAttempts.map((attempt) => {
                  const quiz = getQuizById(attempt.quiz_id);
                  const title = attempt.quiz_title || quiz?.title || attempt.quiz_id;
                  const accuracy = attempt.total_questions > 0
                    ? Math.round((attempt.correct_count / attempt.total_questions) * 100)
                    : 0;
                  return (
                    <tr key={attempt.id} className="text-white/75 hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <Link
                          href={`/quizzes/${attempt.quiz_id}`}
                          className="text-white/90 hover:text-[#9ce4f7] transition-colors"
                        >
                          {title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono">{attempt.correct_count}/{attempt.total_questions}</td>
                      <td className="px-4 py-3 font-mono">{accuracy}%</td>
                      <td className="px-4 py-3 font-mono text-[#d9b2ff]">{attempt.xp}</td>
                      <td className="px-4 py-3 text-white/55">{formatDate(attempt.completed_at)}</td>
                    </tr>
                  );
                })}
                {attempts?.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-white/45">No quiz attempts yet.</td></tr>
                )}
                {attempts === null && !attemptsError && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-white/45">Loading attempts…</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
