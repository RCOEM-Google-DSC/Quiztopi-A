import { describe, expect, it } from "vitest";
import { GAME_CONFIG } from "@/config/game";
import { hardMode } from "@/lib/game/modes/hard";
import { normalMode } from "@/lib/game/modes/normal";
import { effectiveTimeLimitSec, isTimedOut, remainingMs } from "@/lib/game/timer";

describe("effectiveTimeLimitSec", () => {
  it("prefers the question limit, then the quiz default", () => {
    expect(effectiveTimeLimitSec(normalMode.rules, 15, 30)).toBe(15);
    expect(effectiveTimeLimitSec(normalMode.rules, null, 30)).toBe(30);
  });

  it("leaves Normal mode untimed when nothing sets a limit", () => {
    expect(effectiveTimeLimitSec(normalMode.rules, null, null)).toBeNull();
  });

  it("uses the default limit in Hard mode when nothing sets one", () => {
    expect(effectiveTimeLimitSec(hardMode.rules, null, null)).toBe(
      GAME_CONFIG.timer.defaultQuestionSec,
    );
  });

  it("clamps limits into the allowed range", () => {
    expect(effectiveTimeLimitSec(normalMode.rules, 1, null)).toBe(GAME_CONFIG.timer.minSec);
    expect(effectiveTimeLimitSec(normalMode.rules, 999, null)).toBe(GAME_CONFIG.timer.maxSec);
  });
});

describe("isTimedOut", () => {
  it("allows the grace window after the limit", () => {
    const grace = GAME_CONFIG.timer.graceMs;
    expect(isTimedOut(10_000, 10)).toBe(false);
    expect(isTimedOut(10_000 + grace, 10)).toBe(false);
    expect(isTimedOut(10_000 + grace + 1, 10)).toBe(true);
  });

  it("never times out an untimed question", () => {
    expect(isTimedOut(999_999_999, null)).toBe(false);
  });
});

describe("remainingMs", () => {
  it("counts down and stops at zero", () => {
    expect(remainingMs(4_000, 10)).toBe(6_000);
    expect(remainingMs(12_000, 10)).toBe(0);
    expect(remainingMs(1_000, null)).toBeNull();
  });
});
