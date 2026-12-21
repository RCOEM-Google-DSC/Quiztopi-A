/**
 * Single source of truth for password strength.
 *
 * Previously the rule existed in three places that had drifted apart: the
 * sign-up form (zod) only checked length, while the API routes also required
 * a letter, a number, and a special character -- so the form could accept a
 * password the API then rejected. Every layer now imports this module.
 */

export const PASSWORD_MIN_LENGTH = 8;

export function passwordError(password: unknown): string | null {
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH) {
    return "Password must be at least 8 characters long.";
  }
  if (
    !/[A-Za-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return "Password must contain at least one letter, one number, and one special character.";
  }
  return null;
}
