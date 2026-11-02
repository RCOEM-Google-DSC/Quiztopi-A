import type { GameMode } from "../types";
import { hardMode } from "./hard";
import { normalMode } from "./normal";

/**
 * Mode registry. To add a mode: create `modes/<id>.ts` exporting a GameMode, add it to this list,
 * and put its numbers in `src/config/game.ts`. No database migration is needed.
 */
export const MODE_REGISTRY: readonly GameMode[] = [normalMode, hardMode];

export const DEFAULT_MODE_ID = normalMode.id;

export function listModes(): readonly GameMode[] {
  return MODE_REGISTRY;
}

export function getMode(id: string): GameMode | undefined {
  return MODE_REGISTRY.find((mode) => mode.id === id);
}
