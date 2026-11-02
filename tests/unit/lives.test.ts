import { describe, expect, it } from "vitest";
import { applyLives, isOutOfLives } from "@/lib/game/lives";
import { hardMode } from "@/lib/game/modes/hard";
import { normalMode } from "@/lib/game/modes/normal";

describe("applyLives", () => {
  it("costs one heart for a wrong answer in Hard mode", () => {
    expect(applyLives(hardMode.rules, 3, false)).toBe(2);
    expect(applyLives(hardMode.rules, 1, false)).toBe(0);
  });

  it("keeps hearts for a correct answer", () => {
    expect(applyLives(hardMode.rules, 2, true)).toBe(2);
  });

  it("never goes below zero", () => {
    expect(applyLives(hardMode.rules, 0, false)).toBe(0);
  });

  it("never tracks hearts in Normal mode", () => {
    expect(applyLives(normalMode.rules, null, false)).toBeNull();
    expect(applyLives(normalMode.rules, null, true)).toBeNull();
  });
});

describe("isOutOfLives", () => {
  it("is true only at zero hearts in a mode with lives", () => {
    expect(isOutOfLives(0)).toBe(true);
    expect(isOutOfLives(1)).toBe(false);
    expect(isOutOfLives(null)).toBe(false);
  });
});
