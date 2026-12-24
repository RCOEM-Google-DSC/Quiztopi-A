"use client";

/* ------------------------------------------------------------------
   LEADERBOARD — christmas-pixel design. Live data only: uses
   fetchLeaderboard() + the signed-in user when Supabase is configured.
   Data layer untouched; nothing hampers real data.
------------------------------------------------------------------- */

import { useEffect, useState } from "react";
import {
  LeaderboardEntry,
  LeaderboardRange,
  fetchLeaderboard,
} from "@/lib/leaderboard";
import { createClient } from "@/lib/supabase/client";
import { FloatingHeader } from "@/components/FloatingHeader";
import { PixelSnow } from "@/components/hero/PixelSnow";

const RANGES: { id: LeaderboardRange; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "Week" },
  { id: "all", label: "All time" },
];

export default function LeaderboardPage() {
  const [range, setRange] = useState<LeaderboardRange>("all");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setLoading(true);
    fetchLeaderboard(range)
      .then((data) => {
        if (!active) return;
        setEntries(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setEntries([]);
        setLoading(false);
      });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const isConfigured =
      supabaseUrl &&
      !supabaseUrl.includes("placeholder") &&
      !supabaseUrl.includes("your-project");

    if (isConfigured) {
      const supabase = createClient();
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (active) setCurrentUserId(data?.user?.id ?? null);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [range]);

  const you = entries.find((e) => e.user_id === currentUserId) ?? null;
  const stats = [
    {
      label: "Your rank",
      value: you ? `#${you.rank}` : "—",
      chip: "bg-[#46151d]",
    },
    {
      label: range === "today" ? "XP today" : range === "week" ? "XP this week" : "Total XP",
      value: you ? you.total_xp.toLocaleString() : "—",
      chip: "bg-metallic-gold",
    },
    {
      label: "Quizzes played",
      value: you ? String(you.quizzes_taken) : "—",
      chip: "bg-[#0c1b14]",
    },
    {
      label: range === "all" ? "Best streak" : "Day streak",
      value: you ? String(you.streak ?? 0) : "—",
      chip: "bg-[#46151d]",
    },
  ];

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#07130d] font-pixel text-[#f7f3e8]">
      <FloatingHeader />
      <PixelSnow />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[620px] overflow-hidden" aria-hidden="true">
        <img
          src="/images/christmas-leaderboard-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-30"
          style={{ imageRendering: "pixelated" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07130d]/85 via-[#07130d]/65 to-[#07130d]" />
      </div>

      <style>{`
        @keyframes lb-deal-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .lb-deal-in { animation: lb-deal-in 260ms cubic-bezier(0.16, 1, 0.3, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .lb-deal-in { animation: none; }
        }
      `}</style>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-24 pt-32 sm:px-10 sm:pt-36">
        {/* ---------- header ---------- */}
        <section className="flex flex-col gap-6 border-b border-[#f3cf68]/25 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#f3cf68]/85">
              Global rankings · Season 01
            </p>
            <h1 className="mt-3 font-pixel-display text-[clamp(2.6rem,7vw,5.2rem)] font-semibold leading-[0.9] tracking-tight text-[#f7f3e8] drop-shadow-[3px_3px_0_rgba(0,0,0,0.55)]">
              Leaderboard
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                data-snow-surface
                aria-pressed={range === r.id}
                className={`rounded-none border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                  range === r.id
                    ? "border-[#f7dc84]/85 bg-metallic-gold text-[#0b1911] shadow-[3px_3px_0_0_#46151d]"
                    : "border-[#f3cf68]/35 bg-[#0b1c13] text-[#f7f3e8]/85 shadow-[3px_3px_0_0_rgba(0,0,0,0.55)] hover:border-[#f7dc84]/70 hover:text-white"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </section>

        {/* ---------- stats ---------- */}
        <section className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] px-3 py-2.5 shadow-[3px_3px_0_0_rgba(0,0,0,0.6)] sm:px-4 sm:py-3"
            >
              <div className="flex items-center gap-1.5">
                <span className={`inline-block h-2 w-2 shrink-0 rounded-none border border-[#f3cf68]/50 ${s.chip}`} aria-hidden="true" />
                <p className="truncate text-[8px] uppercase tracking-[0.14em] text-[#f7f3e8]/55">{s.label}</p>
              </div>
              <p className="mt-1.5 text-base font-semibold tracking-tight text-[#f3cf68] sm:text-lg">{s.value}</p>
            </div>
          ))}
        </section>

        {/* ---------- the list (top 3 lives here) ---------- */}
        <section className="mt-8 rounded-none border border-[#f3cf68]/30 bg-[#0b1c13] p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.6)] sm:p-6">
          <div className="flex items-center justify-between border-b border-[#f3cf68]/20 px-1 pb-3">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#f3cf68]/80">
              {range === "today" ? "Today" : range === "week" ? "This week" : "All time"} · top players
            </p>
            <p className="hidden text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/45 sm:block">
              rank · player · xp
            </p>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[11px] uppercase tracking-[0.18em] text-[#f7f3e8]/50">
              Loading rankings…
            </div>
          ) : entries.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#f7f3e8]/55">
                No ranked players for this timeframe yet.
              </p>
            </div>
          ) : (
            <ol className="mt-4 flex flex-col gap-2.5">
              {entries.map((row, i) => {
                const isYou = row.user_id === currentUserId;
                const delta = (row.previous_rank ?? row.rank) - row.rank;
                return (
                  <li
                    key={row.user_id}
                    className={`lb-deal-in flex items-center gap-4 rounded-none border px-3.5 py-3 transition active:translate-x-[2px] active:translate-y-[2px] sm:px-4 ${
                      isYou
                        ? "border-[#f3cf68] bg-[#46151d] shadow-[3px_3px_0_0_#f3cf68]"
                        : row.rank <= 3
                          ? "border-2 border-[#f7dc84]/60 bg-[#112a1d] shadow-[3px_3px_0_0_rgba(0,0,0,0.6)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#f7dc84] hover:shadow-[5px_5px_0_0_rgba(0,0,0,0.65)]"
                          : "border-[#f3cf68]/20 bg-[#112a1d] shadow-[3px_3px_0_0_rgba(0,0,0,0.5)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#f7dc84]/70 hover:shadow-[5px_5px_0_0_rgba(0,0,0,0.6)]"
                    }`}
                    style={{ animationDelay: `${Math.min(i * 35, 480)}ms` }}
                  >
                    {/* rank chip */}
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-none border text-sm font-bold ${
                        row.rank === 1
                          ? "border-[#f7dc84] bg-metallic-gold text-[#0b1911]"
                          : row.rank === 2
                            ? "border-[#f3cf68]/60 bg-[#46151d] text-[#f7dc84]"
                            : row.rank === 3
                              ? "border-[#f3cf68]/60 bg-[#0c1b14] text-[#f7dc84]"
                              : "border-[#f3cf68]/25 bg-[#07130d] text-[#f3cf68]/85"
                      }`}
                    >
                      {row.rank}
                    </span>

                    {/* avatar */}
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-none border text-xs font-bold ${
                        isYou
                          ? "border-[#f3cf68] bg-[#0c1b14] text-[#f3cf68]"
                          : "border-[#f3cf68]/35 bg-[#0c1b14] text-[#f7f3e8]/90"
                      }`}
                      aria-hidden="true"
                    >
                      {row.username.slice(0, 2).toUpperCase()}
                    </span>

                    {/* name + meta */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className={`truncate text-sm font-semibold tracking-[0.04em] ${isYou ? "text-[#f3cf68]" : "text-[#f7f3e8]"}`}>
                          {row.username}
                        </span>
                        {isYou && (
                          <span className="rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#0b1911]">
                            You
                          </span>
                        )}
                        {row.streak ? (
                          <span className="border border-[#f3cf68]/30 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.14em] text-[#f7dc84]/90">
                            {row.streak} day streak
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 truncate text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/50">
                        {row.best_category ?? "—"} · {row.quizzes_taken} quizzes · {row.accuracy}% acc
                      </p>
                    </div>

                    {/* movement */}
                    <span
                      className={`hidden w-10 shrink-0 text-right text-[10px] font-semibold tracking-[0.08em] sm:block ${
                        delta > 0 ? "text-[#f7dc84]" : delta < 0 ? "text-[#f7f3e8]/45" : "text-[#f7f3e8]/30"
                      }`}
                      title={delta !== 0 ? `${Math.abs(delta)} place${Math.abs(delta) > 1 ? "s" : ""} ${delta > 0 ? "up" : "down"} vs last ranking` : "no change"}
                    >
                      {delta > 0 ? `▲${delta}` : delta < 0 ? `▼${Math.abs(delta)}` : "—"}
                    </span>

                    {/* xp */}
                    <div className="shrink-0 text-right">
                      <p className={`text-base font-semibold tracking-tight ${isYou ? "text-[#f3cf68]" : "text-[#f3cf68]/95"}`}>
                        {row.total_xp.toLocaleString()}
                      </p>
                      <p className="text-[8px] uppercase tracking-[0.18em] text-[#f7f3e8]/45">xp</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <p className="mt-6 border-t border-[#f3cf68]/15 px-1 pt-4 text-center text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/40">
            Classification is server-computed · client-reported times never affect scores
          </p>
        </section>
      </div>
    </main>
  );
}
