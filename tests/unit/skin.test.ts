import { describe, expect, it } from "vitest";
import { generateSkin, getSkinPreset, SKIN_PRESETS } from "@/lib/identity/skin";

const HEX = /^#[0-9a-f]{6}$/;

describe("generateSkin", () => {
  it("always returns an 8x8 grid of hex colours", () => {
    for (const preset of SKIN_PRESETS) {
      const grid = generateSkin("EMBER-4F2A", preset.id);
      expect(grid).toHaveLength(8);
      for (const row of grid) {
        expect(row).toHaveLength(8);
        for (const colour of row) expect(colour).toMatch(HEX);
      }
    }
  });

  it("is deterministic: the same seed and skin give the same face", () => {
    expect(generateSkin("STONE-00AB", "default")).toEqual(generateSkin("STONE-00AB", "default"));
  });

  it("gives different players different faces", () => {
    const faces = new Set(
      ["STONE-0001", "STONE-0002", "STONE-0003", "STONE-0004", "STONE-0005", "STONE-0006"].map(
        (seed) => JSON.stringify(generateSkin(seed, "default")),
      ),
    );
    expect(faces.size).toBeGreaterThan(1);
  });

  it("changes the face when the skin preset changes", () => {
    expect(generateSkin("STONE-00AB", "ember")).not.toEqual(generateSkin("STONE-00AB", "frost"));
  });

  it("falls back to the default preset for unknown skin ids", () => {
    expect(getSkinPreset("does-not-exist").id).toBe("default");
    expect(generateSkin("X", "does-not-exist")).toEqual(generateSkin("X", "default"));
  });

  it("has unique preset ids", () => {
    const ids = SKIN_PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
