import type { ZodError } from "zod";

export type ActionErrorCode =
  | "UNAUTHENTICATED" // no valid session
  | "FORBIDDEN" // logged in but not allowed (e.g. not the quiz owner)
  | "NOT_FOUND"
  | "VALIDATION" // Zod failed; see fieldErrors
  | "CONFLICT" // double submit, stale attempt, played question can't be deleted
  | "ATTEMPT_CLOSED" // attempt already finished, died or abandoned
  | "INTERNAL";

export interface ActionError {
  code: ActionErrorCode;
  message: string; // safe to show to the player
  fieldErrors?: Record<string, string[]>;
}

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: ActionError };
export type ActionFailure = Extract<ActionResult<never>, { ok: false }>;

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  code: ActionErrorCode,
  message: string,
  fieldErrors?: Record<string, string[]>,
): ActionFailure {
  return { ok: false, error: fieldErrors ? { code, message, fieldErrors } : { code, message } };
}

/** Turns Zod issues into `fieldErrors` keyed by the dotted field path ("questions.0.prompt"). */
export function fromZodError(error: ZodError): ActionFailure {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_form";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fail("VALIDATION", "Please fix the highlighted fields.", fieldErrors);
}

/**
 * Messages raised by our own database functions with `raise exception '<code>'`
 * (see docs/blueprint/05-cross-domain.md, X1).
 */
const RAISED_ERRORS: Record<string, ActionFailure> = {
  not_found: fail("NOT_FOUND", "We couldn't find that."),
  not_owner: fail("NOT_FOUND", "We couldn't find that."),
  attempt_closed: fail("ATTEMPT_CLOSED", "This attempt has already ended."),
  stale_attempt: fail("CONFLICT", "That answer was already submitted."),
  wrong_question: fail("CONFLICT", "That question is no longer active. Reload to continue."),
  not_served: fail("CONFLICT", "That question hasn't started yet. Reload to continue."),
  not_publishable: fail(
    "VALIDATION",
    "A quiz needs 3–50 complete questions, each with a correct answer, before it can be published.",
  ),
};

/** Maps a Supabase/PostgREST error to a safe ActionFailure. Never shows raw database messages. */
export function fromPostgrestError(
  error: { code?: string; message?: string } | null | undefined,
  fallback = "Something went wrong. Please try again.",
): ActionFailure {
  switch (error?.code) {
    case "P0001":
      return RAISED_ERRORS[error.message ?? ""] ?? fail("INTERNAL", fallback);
    case "23505":
      return fail("CONFLICT", "That already exists.");
    case "23503":
      return fail("CONFLICT", "This item is in use, so it can't be changed that way.");
    case "42501":
      return fail("FORBIDDEN", "You don't have permission to do that.");
    case "PGRST116":
      return fail("NOT_FOUND", "We couldn't find that.");
    default:
      return fail("INTERNAL", fallback);
  }
}
