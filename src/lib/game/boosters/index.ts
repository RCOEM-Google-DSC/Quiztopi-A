import type { BoosterDefinition } from "../types";

/**
 * Booster registry - an extension point, empty on purpose.
 * To add a booster: create `boosters/<id>.ts` implementing BoosterDefinition, add it here, and list its id in
 * the `allowedBoosters` of the modes that allow it. See README.md in this folder.
 */
export const BOOSTER_REGISTRY: readonly BoosterDefinition[] = [];

export function listBoosters(): readonly BoosterDefinition[] {
  return BOOSTER_REGISTRY;
}

export function getBooster(id: string): BoosterDefinition | undefined {
  return BOOSTER_REGISTRY.find((booster) => booster.id === id);
}
