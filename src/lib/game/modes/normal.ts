import { GAME_CONFIG } from "@/config/game";
import type { GameMode } from "../types";

export const normalMode: GameMode = {
  id: "normal",
  label: "Normal",
  description: "No hearts to lose. Learn the answers and rack up points.",
  icon: "grass",
  rules: {
    lives: null,
    pointsMultiplier: GAME_CONFIG.modes.normal.multiplier,
    timer: "optional", // only questions or quizzes that set a limit are timed
    keepPointsOnDeath: true,
    allowedBoosters: [],
  },
};
