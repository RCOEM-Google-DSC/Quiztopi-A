import { describe, expect, it } from "vitest";
import { GAME_CONFIG } from "@/config/game";
import { hardMode } from "@/lib/game/modes/hard";
import { normalMode } from "@/lib/game/modes/normal";
import { gradeAnswer, scoreAnswer } from "@/lib/game/scoring";

const untimed = { elapsedMs: 0, timeLimitMs: null };

describe("scoreAnswer", () => {
  it("gives the base points per difficulty in Normal mode without a timer", () => {
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      expect(
        scoreAnswer({
          isCorrect: true,
          timedOut: false,
          difficulty,
          rules: normalMode.rules,
          ...untimed,
        }),
      ).toBe(GAME_CONFIG.points.perCorrect[difficulty]);
    }
  });

  it("applies the Hard mode multiplier", () => {
    const points = scoreAnswer({
      isCorrect: true,
      timedOut: false,
      difficulty: "easy",
      rules: hardMode.rules,
      ...untimed,
    });
    expect(points).toBe(GAME_CONFIG.points.perCorrect.easy * GAME_CONFIG.modes.hard.multiplier);
  });

  it("matches the documented example: medium, Hard, answered after 25% of the time", () => {
    const points = scoreAnswer({
      isCorrect: true,
      timedOut: false,
      difficulty: "medium",
      rules: hardMode.rules,
      elapsedMs: 2_500,
      timeLimitMs: 10_000,
    });
    // base 20, bonus floor(20 * 0.5 * 0.75) = 7, (20 + 7) * 2 = 54
    expect(points).toBe(54);
  });

  it("caps the speed bonus at an instant answer and drops it to 0 when time is up", () => {
    const base = GAME_CONFIG.points.perCorrect.hard;
    const instant = scoreAnswer({
      isCorrect: true,
      timedOut: false,
      difficulty: "hard",
      rules: normalMode.rules,
      elapsedMs: 0,
      timeLimitMs: 10_000,
    });
    expect(instant).toBe(base + Math.floor(base * GAME_CONFIG.points.speedBonusMaxRatio));
    const late = scoreAnswer({
      isCorrect: true,
      timedOut: false,
      difficulty: "hard",
      rules: normalMode.rules,
      elapsedMs: 11_000,
      timeLimitMs: 10_000,
    });
    expect(late).toBe(base);
  });

  it("gives 0 points for wrong or timed-out answers", () => {
    const common = { difficulty: "hard" as const, rules: hardMode.rules, ...untimed };
    expect(scoreAnswer({ isCorrect: false, timedOut: false, ...common })).toBe(0);
    expect(scoreAnswer({ isCorrect: true, timedOut: true, ...common })).toBe(0);
  });
});

describe("gradeAnswer", () => {
  const base = {
    rules: hardMode.rules,
    difficulty: "easy" as const,
    correctOptionId: "b" as const,
    elapsedMs: 1_000,
    timeLimitMs: 20_000,
    livesBefore: 3,
  };

  it("grades a correct answer and keeps the hearts", () => {
    const outcome = gradeAnswer({ ...base, selectedOptionId: "b" });
    expect(outcome.isCorrect).toBe(true);
    expect(outcome.timedOut).toBe(false);
    expect(outcome.points).toBeGreaterThan(0);
    expect(outcome.livesAfter).toBe(3);
    expect(outcome.outOfLives).toBe(false);
  });

  it("costs a heart for a wrong answer", () => {
    const outcome = gradeAnswer({ ...base, selectedOptionId: "a" });
    expect(outcome.isCorrect).toBe(false);
    expect(outcome.points).toBe(0);
    expect(outcome.livesAfter).toBe(2);
  });

  it("treats a missing answer (client timer ran out) as timed out", () => {
    const outcome = gradeAnswer({ ...base, selectedOptionId: null });
    expect(outcome.timedOut).toBe(true);
    expect(outcome.isCorrect).toBe(false);
  });

  it("treats a late answer as timed out even if it is right", () => {
    const outcome = gradeAnswer({
      ...base,
      selectedOptionId: "b",
      elapsedMs: 20_000 + GAME_CONFIG.timer.graceMs + 1,
    });
    expect(outcome.timedOut).toBe(true);
    expect(outcome.isCorrect).toBe(false);
    expect(outcome.points).toBe(0);
  });

  it("reports out of lives when the last heart is lost", () => {
    const outcome = gradeAnswer({ ...base, selectedOptionId: "a", livesBefore: 1 });
    expect(outcome.livesAfter).toBe(0);
    expect(outcome.outOfLives).toBe(true);
  });
});
