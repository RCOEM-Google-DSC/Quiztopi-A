"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

function Heart({ full }: { full: boolean }) {
  // 9x9 pixel heart: outline + fill (original drawing).
  return (
    <svg viewBox="0 0 9 9" className="size-6 sm:size-7" shapeRendering="crispEdges" aria-hidden>
      <path d="M1 1h3v1h1V1h3v1h1v3H8v1H7v1H6v1H5v1H4V8H3V7H2V6H1V5H0V2h1z" fill="#000" />
      <path
        d="M1 2h2v1h1v1h1V3h1V2h2v3H7v1H6v1H5v1H4V7H3V6H2V5H1z"
        fill={full ? "#e43b44" : "#3b3b3b"}
      />
      {full ? <path d="M2 2h1v1H2z" fill="#ff9aa2" /> : null}
    </svg>
  );
}

interface HeartBarProps {
  lives: number | null; // null = unlimited, renders nothing
  maxLives: number | null;
  className?: string;
}

/** Row of hearts for modes with lives. Shakes when a heart is lost. */
export function HeartBar({ lives, maxLives, className }: HeartBarProps) {
  // Remember the previous value in state (React's documented pattern for reacting to prop changes).
  const [previousLives, setPreviousLives] = useState(lives);
  const [shakeKey, setShakeKey] = useState(0);
  if (lives !== previousLives) {
    if (lives !== null && previousLives !== null && lives < previousLives) {
      setShakeKey((key) => key + 1);
    }
    setPreviousLives(lives);
  }

  if (lives === null || maxLives === null) return null;

  return (
    <div
      key={shakeKey}
      role="img"
      aria-label={`${lives} of ${maxLives} hearts left`}
      className={cn("flex gap-1", shakeKey > 0 && "animate-heart-shake", className)}
    >
      {Array.from({ length: maxLives }, (_, i) => (
        <Heart key={i} full={i < lives} />
      ))}
    </div>
  );
}
