import { GAME_CONFIG } from "@/config/game";
import type { Difficulty } from "@/types/domain";
import { applyLives, isOutOfLives } from "./lives";
import { isTimedOut } from "./timer";
import type { GradeInput, GradeOutcome, ModeRules } from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Points for one answer.
 *   0 if wrong or timed out. Otherwise:
 *   base   = points per correct answer for the difficulty
 *   bonus  = (timed questions only) up to speedBonusMaxRatio x base, shrinking as time runs out
 *   points = round((base + bonus) x mode multiplier)
 */
export function scoreAnswer(input: {
  isCorrect: boolean;
  timedOut: boolean;
  difficulty: Difficulty;
  rules: ModeRules;
  elapsedMs: number;
  timeLimitMs: number | null;
}): number {
  if (!input.isCorrect || input.timedOut) return 0;
  const base = GAME_CONFIG.points.perCorrect[input.difficulty];
  let bonus = 0;
  if (input.timeLimitMs !== null && input.timeLimitMs > 0) {
    const shareOfTimeLeft = clamp(1 - input.elapsedMs / input.timeLimitMs, 0, 1);
    bonus = Math.floor(base * GAME_CONFIG.points.speedBonusMaxRatio * shareOfTimeLeft);
  }
  return Math.round((base + bonus) * input.rules.pointsMultiplier);
}

/** Grades one answer with the pure rules: correctness, timeout, points and hearts. */
export function gradeAnswer(input: GradeInput): GradeOutcome {
  const limitSec = input.timeLimitMs === null ? null : input.timeLimitMs / 1000;
  const timedOut = input.selectedOptionId === null || isTimedOut(input.elapsedMs, limitSec);
  const isCorrect = !timedOut && input.selectedOptionId === input.correctOptionId;
  const points = scoreAnswer({
    isCorrect,
    timedOut,
    difficulty: input.difficulty,
    rules: input.rules,
    elapsedMs: input.elapsedMs,
    timeLimitMs: input.timeLimitMs,
  });
  const livesAfter = applyLives(input.rules, input.livesBefore, isCorrect);
  return { isCorrect, timedOut, points, livesAfter, outOfLives: isOutOfLives(livesAfter) };
}
