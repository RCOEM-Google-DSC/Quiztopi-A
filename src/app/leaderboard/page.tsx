"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import {
  LeaderboardEntry,
  LeaderboardRange,
  fetchLeaderboard,
} from "@/lib/leaderboard";
import { createClient } from "@/lib/supabase/client";
import { RangeTabs } from "@/components/leaderboard/RangeTabs";
import { LeaderboardRow } from "@/components/leaderboard/LeaderboardRow";
import { YouFloatingPill } from "@/components/leaderboard/YouFloatingPill";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export default function LeaderboardPage() {
  const [range, setRange] = useState<LeaderboardRange>("all");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [hoveredUserId, setHoveredUserId] = useState<string | null>(null);
  const [livePulseId, setLivePulseId] = useState<string | null>(null);
  const [rankDeltas, setRankDeltas] = useState<Record<string, number>>({});
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [userRowOffscreen, setUserRowOffscreen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(
    "00000000-0000-0000-0000-000000000004"
  );

  const rowElements = useRef<Map<string, HTMLDivElement>>(new Map());
  const rowPositions = useRef<Map<string, number>>(new Map());
  const rafScrollId = useRef<number | null>(null);

  const loadData = useCallback(async (selectedRange: LeaderboardRange) => {
    setLoading(true);
    try {
      const data = await fetchLeaderboard(selectedRange);
      setEntries(data);
      setSecondsAgo(0);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 40);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    loadData(range);
  }, [range, loadData]);

  useEffect(() => {
    const ticker = setInterval(() => {
      setSecondsAgo((s) => s + 1);
    }, 1000);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const isConfigured =
      supabaseUrl &&
      !supabaseUrl.includes("placeholder") &&
      !supabaseUrl.includes("your-project");

    if (isConfigured) {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) {
          setCurrentUserId(data.user.id);
        }
      });

      const channel = supabase
        .channel("ledger-feed")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "quiz_attempts" },
          (payload) => {
            const newAttempt = payload.new as {
              user_id: string;
              xp: number;
            };
            if (!newAttempt || !newAttempt.user_id) return;

            setEntries((prev) => {
              const prevPositions = new Map<string, number>();
              rowElements.current.forEach((el, id) => {
                prevPositions.set(id, el.getBoundingClientRect().top);
              });
              rowPositions.current = prevPositions;

              const gain = Number(newAttempt.xp) || 120;
              setLivePulseId(newAttempt.user_id);
              setTimeout(() => setLivePulseId(null), 1200);

              const updated = prev.map((item) => {
                if (item.user_id === newAttempt.user_id) {
                  return {
                    ...item,
                    total_xp: item.total_xp + gain,
                    quizzes_taken: item.quizzes_taken + 1,
                  };
                }
                return item;
              });

              updated.sort((a, b) => {
                if (b.total_xp !== a.total_xp) {
                  return b.total_xp - a.total_xp;
                }
                return b.accuracy - a.accuracy;
              });

              const newDeltas: Record<string, number> = {};
              const reRanked = updated.map((entry, idx) => {
                const newRank = idx + 1;
                newDeltas[entry.user_id] = entry.rank - newRank;
                return {
                  ...entry,
                  rank: newRank,
                };
              });

              setRankDeltas(newDeltas);
              setSecondsAgo(0);
              return reRanked;
            });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      const interval = setInterval(() => {
        if (document.hidden) return;

        setEntries((prev) => {
          if (prev.length < 4) return prev;

          const prevPositions = new Map<string, number>();
          rowElements.current.forEach((el, id) => {
            prevPositions.set(id, el.getBoundingClientRect().top);
          });
          rowPositions.current = prevPositions;

          const eligibleIndices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(
            (i) => i < prev.length
          );
          const randIdx = eligibleIndices[Math.floor(Math.random() * eligibleIndices.length)];
          const target = prev[randIdx];
          const gain = [120, 160, 200, 240][Math.floor(Math.random() * 4)];

          setLivePulseId(target.user_id);
          setTimeout(() => setLivePulseId(null), 1200);

          const updated = prev.map((item, idx) => {
            if (idx === randIdx) {
              return {
                ...item,
                total_xp: item.total_xp + gain,
                quizzes_taken: item.quizzes_taken + 1,
              };
            }
            return item;
          });

          updated.sort((a, b) => {
            if (b.total_xp !== a.total_xp) {
              return b.total_xp - a.total_xp;
            }
            return b.accuracy - a.accuracy;
          });

          const newDeltas: Record<string, number> = {};
          const reRanked = updated.map((entry, idx) => {
            const newRank = idx + 1;
            newDeltas[entry.user_id] = entry.rank - newRank;
            return {
              ...entry,
              rank: newRank,
            };
          });

          setRankDeltas(newDeltas);
          setSecondsAgo(0);
          return reRanked;
        });
      }, 5500);

      return () => clearInterval(interval);
    }
  }, []);

  const updateScrollLens = useCallback(() => {
    const center = window.innerHeight / 2;
    const maxDist = window.innerHeight * 0.8;

    rowElements.current.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const rowCenter = rect.top + rect.height / 2;
      const dist = Math.abs(center - rowCenter);
      const factor = Math.min(1, dist / maxDist);
      el.style.opacity = (1 - factor * 0.55).toFixed(2);
    });

    if (currentUserId) {
      const myEl = rowElements.current.get(currentUserId);
      if (myEl) {
        const r = myEl.getBoundingClientRect();
        const isOff = r.bottom < 60 || r.top > window.innerHeight - 60;
        setUserRowOffscreen((prev) => (prev !== isOff ? isOff : prev));
      }
    }
  }, [currentUserId]);

  useEffect(() => {
    const onScroll = () => {
      if (rafScrollId.current !== null) return;
      rafScrollId.current = requestAnimationFrame(() => {
        updateScrollLens();
        rafScrollId.current = null;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScrollLens();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafScrollId.current !== null) {
        cancelAnimationFrame(rafScrollId.current);
      }
    };
  }, [entries, updateScrollLens]);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rowPositions.current.clear();
      return;
    }

    const prevPositions = rowPositions.current;
    if (prevPositions.size === 0) return;

    rowElements.current.forEach((el, id) => {
      const prevTop = prevPositions.get(id);
      if (prevTop === undefined) return;

      const currentTop = el.getBoundingClientRect().top;
      const deltaY = prevTop - currentTop;

      if (deltaY !== 0) {
        el.style.transform = `translate3d(0, ${deltaY}px, 0)`;
        el.style.transition = "none";

        requestAnimationFrame(() => {
          el.style.transition = "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transform = "translate3d(0, 0, 0)";
        });
      }
    });

    rowPositions.current.clear();
  }, [entries]);

  const handleRangeChange = (newRange: LeaderboardRange) => {
    if (newRange === range) return;

    const prevPositions = new Map<string, number>();
    rowElements.current.forEach((el, id) => {
      prevPositions.set(id, el.getBoundingClientRect().top);
    });
    rowPositions.current = prevPositions;

    setRange(newRange);
  };

  const handleScrollToMyRow = () => {
    if (!currentUserId) return;
    const el = rowElements.current.get(currentUserId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const currentUserEntry = entries.find((e) => e.user_id === currentUserId) || null;

  return (
    <main
      className={`${instrumentSans.variable} ${jetbrainsMono.variable} relative min-h-screen w-full bg-[var(--bg)] text-[var(--fg)] selection:bg-[#c9893a]/30 selection:text-[var(--fg)] font-sans antialiased pb-32`}
    >
      <div className="mx-auto w-full max-w-4xl px-6 sm:px-12 lg:px-16 pt-10 sm:pt-16">
        <header className="flex items-center justify-between border-b border-[var(--fg)]/[0.12] pb-3 text-xs font-mono tracking-wider text-[var(--fg)]/50 uppercase select-none">
          <span>Leaderboard</span>
          <span className="tabular-nums">updated {secondsAgo}s ago</span>
        </header>

        <nav aria-label="Timeframe" className="mt-8">
          <RangeTabs
            value={range}
            onChange={handleRangeChange}
            disabled={loading}
          />
        </nav>

        <section aria-label="Rankings ledger" className="mt-12 w-full">
          {entries.map((entry, index) => (
            <LeaderboardRow
              key={entry.user_id}
              ref={(node) => {
                if (node) rowElements.current.set(entry.user_id, node);
                else rowElements.current.delete(entry.user_id);
              }}
              entry={entry}
              index={index}
              isCurrentUser={entry.user_id === currentUserId}
              isAnyHovered={hoveredUserId !== null}
              isHovered={hoveredUserId === entry.user_id}
              mounted={mounted}
              rankDelta={rankDeltas[entry.user_id] ?? 0}
              hasLivePulse={livePulseId === entry.user_id}
              onHoverStart={() => setHoveredUserId(entry.user_id)}
              onHoverEnd={() => setHoveredUserId(null)}
            />
          ))}
        </section>
      </div>

      <YouFloatingPill
        rank={currentUserEntry ? currentUserEntry.rank : null}
        isVisible={userRowOffscreen}
        onClick={handleScrollToMyRow}
      />
    </main>
  );
}
