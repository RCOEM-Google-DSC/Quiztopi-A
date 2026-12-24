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
      className="relative inline-flex items-center gap-2.5 sm:gap-3 pb-1"
    >
      <div
        className="pointer-events-none absolute bottom-0 h-[2px] bg-[#f3cf68] transition-[transform,width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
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
            data-snow-surface
            className={`relative rounded-none border px-4 py-2.5 text-[10px] font-pixel font-semibold uppercase tracking-[0.14em] transition-all duration-300 outline-none focus-visible:ring-1 focus-visible:ring-[#f3cf68]/50 ${
              isActive
                ? "border-[#f7dc84]/85 bg-metallic-gold text-[#0b1911] shadow-[3px_3px_0_0_#46151d]"
                : "border-[#f3cf68]/35 bg-[#0b1c13] text-[#f7f3e8]/85 shadow-[3px_3px_0_0_rgba(0,0,0,0.55)] hover:border-[#f7dc84]/70 hover:text-white"
            } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
