"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface QuestionTimerProps {
  timeLimitMs: number;
  remainingMs: number; // from the server when the question was served
  paused: boolean; // stop counting once an answer is sent
  onExpire: () => void;
}

/** Countdown bar. Display only: the server decides whether an answer was in time. */
export function QuestionTimer({ timeLimitMs, remainingMs, paused, onExpire }: QuestionTimerProps) {
  const [left, setLeft] = useState(remainingMs);
  const expired = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (paused) return;
    const deadline = Date.now() + left;
    const timer = setInterval(() => {
      const next = Math.max(0, deadline - Date.now());
      setLeft(next);
      if (next === 0 && !expired.current) {
        expired.current = true;
        clearInterval(timer);
        onExpireRef.current();
      }
    }, 200);
    return () => clearInterval(timer);
    // Restart only when pausing changes; `left` is captured as the starting point.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const percent = Math.max(0, Math.min(100, (left / timeLimitMs) * 100));
  const seconds = Math.ceil(left / 1000);
  const danger = left <= 5000;

  return (
    <div className="flex items-center gap-3" aria-live="off">
      <div
        role="timer"
        aria-label={`${seconds} seconds left`}
        className="relative h-3 flex-1 bg-ink outline outline-2 outline-black"
      >
        <div
          className={cn(
            "h-full transition-[width] duration-200 ease-linear",
            danger ? "bg-redstone" : "bg-gold",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className={cn("w-10 text-right text-sm tabular-nums", danger && "text-redstone")}>
        {seconds}s
      </span>
    </div>
  );
}
