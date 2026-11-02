import type { ModeRules } from "./types";

/**
 * Hearts after an answer. A wrong or timed-out answer costs one heart in modes that have lives.
 * Returns null for modes with unlimited lives.
 */
export function applyLives(
  rules: ModeRules,
  livesBefore: number | null,
  isCorrect: boolean,
): number | null {
  if (rules.lives === null || livesBefore === null) return null;
  return isCorrect ? livesBefore : Math.max(0, livesBefore - 1);
}

export function isOutOfLives(lives: number | null): boolean {
  return lives !== null && lives <= 0;
}
