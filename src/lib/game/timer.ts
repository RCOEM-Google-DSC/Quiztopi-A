import { GAME_CONFIG } from "@/config/game";
import type { ModeRules } from "./types";

function clampLimitSec(seconds: number): number {
  return Math.min(
    GAME_CONFIG.timer.maxSec,
    Math.max(GAME_CONFIG.timer.minSec, Math.round(seconds)),
  );
}

/**
 * The time limit for one question, in seconds, or null when the question is untimed.
 * Order: the question's own limit, then the quiz default, then the mode default (only when the mode requires a timer).
 */
export function effectiveTimeLimitSec(
  rules: ModeRules,
  questionLimitSec: number | null,
  quizDefaultSec: number | null,
): number | null {
  const explicit = questionLimitSec ?? quizDefaultSec;
  if (explicit !== null) return clampLimitSec(explicit);
  return rules.timer === "required" ? GAME_CONFIG.timer.defaultQuestionSec : null;
}

/** True when an answer arrived after the limit plus the network grace window. Untimed questions never time out. */
export function isTimedOut(
  elapsedMs: number,
  limitSec: number | null,
  graceMs: number = GAME_CONFIG.timer.graceMs,
): boolean {
  if (limitSec === null) return false;
  return elapsedMs > limitSec * 1000 + graceMs;
}

/** Milliseconds left on the clock (never negative), or null when the question is untimed. */
export function remainingMs(elapsedMs: number, limitSec: number | null): number | null {
  if (limitSec === null) return null;
  return Math.max(0, limitSec * 1000 - elapsedMs);
}
