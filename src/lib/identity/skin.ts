/**
 * Procedural 8x8 pixel faces. The same (seed, skinId) always produces the same face, so a player looks the same
 * everywhere without storing any image. The art is generated, not copied from any game.
 */

export type SkinGrid = string[][]; // 8 rows x 8 hex colours

export interface SkinPreset {
  id: string; // matches public.skins.id
  name: string;
  tones: readonly string[];
  hair: readonly string[];
  eyes: readonly string[];
}

export const SKIN_PRESETS: readonly SkinPreset[] = [
  {
    id: "default",
    name: "Explorer",
    tones: ["#f1c27d", "#e0ac69", "#c68642", "#8d5524"],
    hair: ["#3b2219", "#6a4e35", "#1c1c1c", "#d6b370"],
    eyes: ["#3d7ad8", "#4a8f3a", "#6b4423"],
  },
  {
    id: "ember",
    name: "Ember",
    tones: ["#e0ac69", "#c68642"],
    hair: ["#d23c3c", "#f28c28", "#8e1f1f"],
    eyes: ["#f5c542", "#ff7b00"],
  },
  {
    id: "frost",
    name: "Frost",
    tones: ["#f3e5dc", "#d9c3b0"],
    hair: ["#e8f6ff", "#9fd3ff", "#5ce1e6"],
    eyes: ["#2c6fbb", "#5ce1e6"],
  },
  {
    id: "moss",
    name: "Moss",
    tones: ["#c68642", "#a5703f"],
    hair: ["#3d7a24", "#5ea83a", "#2f4f1f"],
    eyes: ["#80ff20", "#4a8f3a"],
  },
  {
    id: "gold",
    name: "Gilded",
    tones: ["#f1c27d", "#e0ac69"],
    hair: ["#f5c542", "#a87908"],
    eyes: ["#5ce1e6", "#3d7ad8"],
  },
  {
    id: "shadow",
    name: "Shadow",
    tones: ["#6b5b7b", "#4b3f5c"],
    hair: ["#1c1427", "#3b2a54"],
    eyes: ["#d36bff", "#ff4fd8"],
  },
];

export function getSkinPreset(skinId: string): SkinPreset {
  return SKIN_PRESETS.find((preset) => preset.id === skinId) ?? SKIN_PRESETS[0];
}

/** FNV-1a string hash -> 32-bit seed. */
function hashSeed(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32: small, fast, deterministic pseudo-random generator. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex: string, amount: number): string {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) =>
    Math.min(255, Math.max(0, ((value >> shift) & 0xff) + amount))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

export function generateSkin(seed: string, skinId: string): SkinGrid {
  const preset = getSkinPreset(skinId);
  const random = createRandom(hashSeed(`${preset.id}:${seed}`));
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];

  const tone = pick(preset.tones);
  const toneDark = shade(tone, -28);
  const hair = pick(preset.hair);
  const hairDark = shade(hair, -24);
  const eye = pick(preset.eyes);
  const sideburns = random() < 0.6;
  const beard = random() < 0.3;
  const fringe = Math.floor(random() * 3); // 0-2 extra hair pixels on the forehead row

  const grid: SkinGrid = Array.from({ length: 8 }, () => Array<string>(8).fill(tone));

  // Rows 0-1: hair, with a little texture.
  for (let x = 0; x < 8; x++) {
    grid[0][x] = random() < 0.25 ? hairDark : hair;
    grid[1][x] = random() < 0.2 ? hairDark : hair;
  }
  // Row 2: forehead with a fringe and side hair.
  grid[2][0] = hair;
  grid[2][7] = hair;
  for (let i = 0; i < fringe; i++) grid[2][1 + i] = hair;
  // Row 3: eyes (white + coloured pupil).
  grid[3][1] = "#ffffff";
  grid[3][2] = eye;
  grid[3][5] = eye;
  grid[3][6] = "#ffffff";
  if (sideburns) {
    grid[3][0] = hair;
    grid[3][7] = hair;
  }
  // Row 4: nose.
  grid[4][3] = toneDark;
  grid[4][4] = toneDark;
  // Row 5: mouth.
  grid[5][2] = "#5a2f2f";
  grid[5][3] = "#5a2f2f";
  grid[5][4] = "#5a2f2f";
  grid[5][5] = "#5a2f2f";
  // Rows 6-7: chin, optionally a beard.
  if (beard) {
    for (let x = 1; x < 7; x++) grid[6][x] = hairDark;
    for (let x = 2; x < 6; x++) grid[7][x] = hairDark;
  } else {
    for (let x = 0; x < 8; x++) grid[7][x] = toneDark;
  }
  return grid;
}
