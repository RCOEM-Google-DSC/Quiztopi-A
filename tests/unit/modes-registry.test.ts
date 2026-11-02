import { describe, expect, it } from "vitest";
import { GAME_CONFIG } from "@/config/game";
import { DEFAULT_MODE_ID, getMode, listModes } from "@/lib/game/modes";

describe("mode registry", () => {
  it("has unique mode ids", () => {
    const ids = listModes().map((mode) => mode.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every mode valid rules", () => {
    for (const mode of listModes()) {
      expect(mode.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(mode.label.length).toBeGreaterThan(0);
      expect(mode.rules.pointsMultiplier).toBeGreaterThan(0);
      if (mode.rules.lives !== null) {
        expect(Number.isInteger(mode.rules.lives)).toBe(true);
        expect(mode.rules.lives).toBeGreaterThan(0);
      }
      expect(["optional", "required"]).toContain(mode.rules.timer);
    }
  });

  it("finds modes by id and rejects unknown ids", () => {
    expect(getMode("normal")?.label).toBe("Normal");
    expect(getMode("hard")?.label).toBe("Hard");
    expect(getMode("does-not-exist")).toBeUndefined();
    expect(getMode(DEFAULT_MODE_ID)).toBeDefined();
  });

  it("uses the numbers from GAME_CONFIG", () => {
    expect(getMode("normal")?.rules.lives).toBeNull();
    expect(getMode("hard")?.rules.lives).toBe(GAME_CONFIG.modes.hard.lives);
    expect(getMode("hard")?.rules.pointsMultiplier).toBe(GAME_CONFIG.modes.hard.multiplier);
    expect(getMode("hard")?.rules.timer).toBe("required");
  });
});
