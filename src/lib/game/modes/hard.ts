import { GAME_CONFIG } from "@/config/game";
import type { GameMode } from "../types";

export const hardMode: GameMode = {
  id: "hard",
  label: "Hard",
  description: `${GAME_CONFIG.modes.hard.lives} hearts, a ticking timer and x${GAME_CONFIG.modes.hard.multiplier} points. Lose every heart and you die.`,
  icon: "heart",
  rules: {
    lives: GAME_CONFIG.modes.hard.lives,
    pointsMultiplier: GAME_CONFIG.modes.hard.multiplier,
    timer: "required", // every question is timed, using the default when it has no limit
    keepPointsOnDeath: GAME_CONFIG.modes.hard.keepPointsOnDeath,
    allowedBoosters: [],
  },
};
