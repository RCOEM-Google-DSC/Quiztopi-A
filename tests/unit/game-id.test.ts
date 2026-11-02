import { describe, expect, it } from "vitest";
import { GAME_ID_PATTERN, isValidGameId, normalizeGameId } from "@/lib/identity/game-id";

describe("Game ID format", () => {
  it("accepts WORD-XXXX with 3 to 8 letters and 4 hex digits", () => {
    expect(isValidGameId("EMBER-4F2A")).toBe(true);
    expect(isValidGameId("OAK-0000")).toBe(true);
    expect(isValidGameId("BEDROCKS-FFFF")).toBe(true);
  });

  it("rejects malformed ids", () => {
    for (const bad of [
      "ember-4f2a", // lowercase must be normalised first
      "EMBER4F2A", // missing dash
      "EM-4F2A", // word too short
      "EMBERSTONE-4F2A", // word too long
      "EMBER-4G2A", // G is not hex
      "EMBER-4F2", // only 3 digits
      " EMBER-4F2A", // spaces
    ]) {
      expect(isValidGameId(bad), bad).toBe(false);
    }
  });

  it("normalises user input before checking", () => {
    expect(normalizeGameId("  ember-4f2a ")).toBe("EMBER-4F2A");
    expect(isValidGameId(normalizeGameId("stone-00ab"))).toBe(true);
  });

  it("is anchored so it can't match inside a longer string", () => {
    expect(GAME_ID_PATTERN.test("XEMBER-4F2AX")).toBe(false);
  });
});
