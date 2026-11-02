/**
 * Game IDs look like "EMBER-4F2A": a generic word (3-8 letters), a dash, and 4 uppercase hex digits.
 * They are created by the database trigger `generate_game_id()` at sign-up; this file only holds the shared
 * format rules, so the SQL and the TypeScript must agree on GAME_ID_PATTERN.
 */
export const GAME_ID_PATTERN = /^[A-Z]{3,8}-[0-9A-F]{4}$/;

export function isValidGameId(value: string): boolean {
  return GAME_ID_PATTERN.test(value);
}

/** Trims and uppercases user input (search boxes, URLs) so "ember-4f2a " finds "EMBER-4F2A". */
export function normalizeGameId(value: string): string {
  return value.trim().toUpperCase();
}
