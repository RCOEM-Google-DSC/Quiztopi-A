"use client";

import { useEffect, useRef, useState } from "react";
import { LeaderboardRange } from "@/lib/leaderboard";

interface RangeTabsProps {
  value: LeaderboardRange;
  onChange: (range: LeaderboardRange) => void;
  disabled?: boolean;
}

const TABS: { id: LeaderboardRange; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "all", label: "All time" },
];

export function RangeTabs({ value, onChange, disabled = false }: RangeTabsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Map<LeaderboardRange, HTMLButtonElement>>(new Map());
  const [lineStyle, setLineStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const updateLine = () => {
      const activeEl = tabRefs.current.get(value);
      const containerEl = containerRef.current;
      if (!activeEl || !containerEl) return;

      const containerRect = containerEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();

      setLineStyle({
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
      });
    };

    updateLine();
    window.addEventListener("resize", updateLine);
    return () => window.removeEventListener("resize", updateLine);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (disabled) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const nextIndex = (index + 1) % TABS.length;
      onChange(TABS[nextIndex].id);
      tabRefs.current.get(TABS[nextIndex].id)?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prevIndex = (index - 1 + TABS.length) % TABS.length;
      onChange(TABS[prevIndex].id);
      tabRefs.current.get(TABS[prevIndex].id)?.focus();
    }
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Leaderboard timeframe"
      className="relative inline-flex items-center gap-6 sm:gap-8 pb-1"
    >
      <div
        className="pointer-events-none absolute bottom-0 h-[1px] bg-[var(--fg)] transition-[transform,width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          transform: `translate3d(${lineStyle.left}px, 0, 0)`,
          width: `${lineStyle.width}px`,
        }}
      />
      {TABS.map((tab, idx) => {
        const isActive = value === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              if (el) tabRefs.current.set(tab.id, el);
              else tabRefs.current.delete(tab.id);
            }}
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative py-1 text-xs sm:text-sm font-mono tracking-wide transition-colors duration-300 outline-none focus-visible:ring-1 focus-visible:ring-[var(--fg)]/40 ${
              isActive
                ? "text-[var(--fg)]"
                : "text-[var(--fg)]/40 hover:text-[var(--fg)]/75"
            } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
