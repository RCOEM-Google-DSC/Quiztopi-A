"use client";

import { forwardRef, useState } from "react";
import { LeaderboardEntry, getCategoryDotColor } from "@/lib/leaderboard";
import { Odometer } from "./Odometer";

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  index: number;
  isCurrentUser?: boolean;
  isAnyHovered?: boolean;
  isHovered?: boolean;
  lensOpacity?: number;
  mounted?: boolean;
  rankDelta?: number;
  hasLivePulse?: boolean;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
}

export const LeaderboardRow = forwardRef<HTMLDivElement, LeaderboardRowProps>(
  function LeaderboardRow(
    {
      entry,
      index,
      isCurrentUser = false,
      isAnyHovered = false,
      isHovered = false,
      lensOpacity = 1,
      mounted = false,
      rankDelta = 0,
      hasLivePulse = false,
      onHoverStart,
      onHoverEnd,
    },
    ref
  ) {
    const [expanded, setExpanded] = useState(false);

    let nameFontSize = "clamp(1.05rem, 1.8vw, 1.75rem)";
    let rowPadding = "py-2 sm:py-3";

    if (entry.rank === 1) {
      nameFontSize = "clamp(2.6rem, 6.2vw, 6rem)";
      rowPadding = "py-4 sm:py-6";
    } else if (entry.rank === 2) {
      nameFontSize = "clamp(1.8rem, 4vw, 3.8rem)";
      rowPadding = "py-3 sm:py-4.5";
    } else if (entry.rank === 3) {
      nameFontSize = "clamp(1.35rem, 2.7vw, 2.6rem)";
      rowPadding = "py-2.5 sm:py-3.5";
    }

    const rowOpacity = isAnyHovered
      ? isHovered
        ? 1
        : 0.35
      : undefined;

    const baseStagger = Math.min(1000, index * 40);
    const dotColor = getCategoryDotColor(entry.best_category);

    return (
      <div
        ref={ref}
        id={`player-row-${entry.user_id}`}
        data-cursor="VIEW"
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
        onPointerEnter={onHoverStart}
        onPointerLeave={onHoverEnd}
        className={`group relative w-full text-left outline-none cursor-pointer select-none transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${rowPadding} ${
          isCurrentUser
            ? "my-1.5 rounded-none border-2 border-[#f3cf68] bg-[#46151d] px-3 sm:px-5 shadow-[3px_3px_0_0_#f3cf68]"
            : entry.rank <= 3
            ? "mb-2.5 rounded-none border-2 border-[#f7dc84]/60 bg-[#112a1d] px-3 sm:px-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.6)]"
            : "mb-2.5 rounded-none border border-[#f3cf68]/20 bg-[#112a1d] px-3 sm:px-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.5)]"
        }`}
        style={{
          opacity: rowOpacity,
          willChange: "transform, opacity",
        }}
      >
        <div className="flex items-baseline gap-2 sm:gap-4 w-full">
          <div className="flex items-baseline gap-1 shrink-0 font-pixel text-xs sm:text-sm text-[#f3cf68]/85 tabular-nums select-none min-w-[28px] sm:min-w-[36px]">
            <span>{String(entry.rank).padStart(2, "0")}</span>
            {rankDelta !== 0 && (
              <span
                className="text-[10px] font-pixel transition-opacity duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  color: rankDelta > 0 ? "#f7dc84" : "rgba(247,243,232,0.45)",
                  opacity: mounted ? 0.65 : 0,
                  transitionDelay: "600ms",
                }}
              >
                {rankDelta > 0 ? `+${rankDelta}` : `${rankDelta}`}
              </span>
            )}
          </div>

          <div className="overflow-hidden flex items-baseline shrink-0 whitespace-nowrap">
            <span
              className="inline-flex items-center font-pixel-display font-semibold tracking-tight text-[#f7f3e8] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                fontSize: nameFontSize,
                lineHeight: 1.1,
                transform: mounted
                  ? isHovered
                    ? "translate3d(12px, 0, 0)"
                    : "translate3d(0, 0, 0)"
                  : "translate3d(0, 115%, 0)",
                transitionProperty: "transform",
                transitionDuration: mounted ? "400ms" : "850ms",
                transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)",
                transitionDelay: mounted ? "0ms" : `${baseStagger}ms`,
              }}
            >
              <span
                className="inline-block h-1.5 w-1.5 rounded-full shrink-0 mr-2 sm:mr-3"
                style={{
                  backgroundColor: dotColor,
                  opacity: mounted ? 0.85 : 0,
                  transform: mounted ? "scale(1)" : "scale(0)",
                  transitionProperty: "transform, opacity",
                  transitionDuration: "600ms",
                  transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1), ease",
                  transitionDelay: `${baseStagger + 100}ms`,
                }}
              />
              {entry.username}
            </span>

            {hasLivePulse && (
              <span className="inline-block h-2 w-2 rounded-full shrink-0 ml-2 self-center bg-[#f7dc84] animate-ping" />
            )}

            {isCurrentUser && (
              <span className="ml-2.5 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-2 py-0.5 text-[10px] font-pixel font-semibold text-[#0b1911] tracking-wider uppercase select-none self-center">
                you
              </span>
            )}
          </div>

          <div className="relative flex-1 self-baseline mx-2 sm:mx-4 overflow-hidden min-w-[20px] sm:min-w-[40px] mb-[0.25em]">
            <div
              className={`w-full border-b transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isHovered
                  ? "border-solid border-[#f3cf68]/45"
                  : "border-dotted border-[#f3cf68]/25"
              }`}
              style={{
                transformOrigin: "left center",
                transform: mounted ? "scaleX(1)" : "scaleX(0)",
                transitionProperty: mounted ? "border-color" : "transform",
                transitionDuration: mounted ? "400ms" : "750ms",
                transitionTimingFunction: mounted
                  ? "ease"
                  : "cubic-bezier(0.22,1,0.36,1)",
                transitionDelay: mounted ? "0ms" : `${baseStagger + 160}ms`,
              }}
            />
          </div>

          <div
            className="shrink-0 text-right font-pixel text-xs sm:text-base text-[#f3cf68] tabular-nums transition-opacity duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              opacity: mounted ? 1 : 0,
              transitionDelay: `${baseStagger + 220}ms`,
            }}
          >
            <Odometer value={entry.total_xp} suffix="XP" />
          </div>
        </div>

        <div
          className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            gridTemplateRows: expanded ? "1fr" : "0fr",
          }}
        >
          <div className="overflow-hidden">
            <div className="pt-2.5 pb-1 pl-7 sm:pl-11 text-[11px] sm:text-xs font-pixel text-[#f7f3e8]/55 flex flex-wrap items-center gap-x-5 gap-y-1">
              <span>accuracy {entry.accuracy}%</span>
              <span>quizzes {entry.quizzes_taken}</span>
              {entry.game_id && <span>id {entry.game_id}</span>}
              <span>category {entry.best_category ?? "General Systems"}</span>
              {entry.streak && entry.streak > 0 ? (
                <span>streak {entry.streak}d</span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }
);
