import "server-only";
import { GAME_CONFIG } from "@/config/game";
import { fail, fromPostgrestError, ok, type ActionResult } from "@/lib/action-result";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/types/database.types";
import type {
  AnswerResult,
  AttemptStatus,
  Difficulty,
  OptionId,
  PlayState,
  QuestionOption,
} from "@/types/domain";
import { getMode } from "./modes";
import { gradeAnswer } from "./scoring";
import { effectiveTimeLimitSec, remainingMs } from "./timer";
import type { ModeRules } from "./types";

/*
 * The server-side game engine. It is the ONLY game code that talks to the database, and it does so with
 * the secret key through four functions that only service_role may call. Rules come from the pure
 * functions in this folder; the database does the atomic writes and all time maths (database clock).
 * Every caller must pass the already-verified user id (from requireUser / getOptionalUser).
 */

export async function startAttemptForUser(
  userId: string,
  quizId: string,
  modeId: string,
): Promise<ActionResult<{ attemptId: string }>> {
  const mode = getMode(modeId);
  if (!mode) return fail("VALIDATION", "That game mode doesn't exist.");

  const { data, error } = await createAdminClient().rpc("start_attempt", {
    p_user_id: userId,
    p_quiz_id: quizId,
    p_mode: mode.id,
    p_shuffle: GAME_CONFIG.shuffleQuestions,
    p_max_lives: mode.rules.lives,
    p_rules: mode.rules as unknown as Json,
  });
  if (error || !data) return fromPostgrestError(error, "Couldn't start the quiz.");
  return ok({ attemptId: data });
}

/** Serves the current question (stamping its start time once) and returns what the browser may see. */
export async function getPlayStateForUser(
  userId: string,
  attemptId: string,
): Promise<PlayState | null> {
  const { data, error } = await createAdminClient().rpc("serve_current_question", {
    p_attempt_id: attemptId,
    p_user_id: userId,
  });
  const row = data?.[0];
  if (error || !row) return null;

  const rules = row.rules as unknown as ModeRules;
  const inProgress = row.status === "in_progress";
  const limitSec = inProgress
    ? effectiveTimeLimitSec(rules, row.question_time_limit_sec, row.quiz_default_time_limit_sec)
    : null;

  return {
    attemptId,
    quiz: { id: row.quiz_id, title: row.quiz_title, difficulty: row.difficulty as Difficulty },
    mode: row.mode,
    status: row.status as AttemptStatus,
    total: row.total,
    answeredCount: row.current_index,
    score: row.score,
    livesRemaining: row.lives_remaining,
    maxLives: row.max_lives,
    question:
      inProgress && row.question_id && row.prompt
        ? {
            id: row.question_id,
            index: row.current_index,
            prompt: row.prompt,
            options: row.options as unknown as QuestionOption[],
          }
        : null,
    timeLimitMs: limitSec === null ? null : limitSec * 1000,
    remainingMs: remainingMs(row.elapsed_ms ?? 0, limitSec),
  };
}

/** Grades one answer with the pure rules and records it atomically. Never reveals the correct option. */
export async function gradeAndApply(
  userId: string,
  input: { attemptId: string; questionId: string; optionId: OptionId | null },
): Promise<ActionResult<AnswerResult>> {
  const admin = createAdminClient();
  const { data: contextRows, error: contextError } = await admin.rpc("get_grading_context", {
    p_attempt_id: input.attemptId,
    p_user_id: userId,
  });
  const ctx = contextRows?.[0];
  if (contextError || !ctx) return fromPostgrestError(contextError, "Couldn't grade that answer.");
  if (ctx.question_id !== input.questionId) {
    return fail("CONFLICT", "That question is no longer active. Reload to continue.");
  }

  const rules = ctx.rules as unknown as ModeRules;
  const limitSec = effectiveTimeLimitSec(
    rules,
    ctx.question_time_limit_sec,
    ctx.quiz_default_time_limit_sec,
  );
  const outcome = gradeAnswer({
    rules,
    difficulty: ctx.difficulty as Difficulty,
    selectedOptionId: input.optionId,
    correctOptionId: ctx.correct_option_id as OptionId,
    elapsedMs: ctx.elapsed_ms,
    timeLimitMs: limitSec === null ? null : limitSec * 1000,
    livesBefore: ctx.lives_remaining,
  });
  const nextStatus: AttemptStatus = outcome.outOfLives
    ? "died"
    : ctx.current_index + 1 >= ctx.total
      ? "finished"
      : "in_progress";

  const { data: appliedRows, error: applyError } = await admin.rpc("apply_answer", {
    p_attempt_id: input.attemptId,
    p_expected_index: ctx.current_index,
    p_question_id: input.questionId,
    p_selected_option: input.optionId,
    p_is_correct: outcome.isCorrect,
    p_timed_out: outcome.timedOut,
    p_points: outcome.points,
    p_time_taken_ms: ctx.elapsed_ms,
    p_lives_after: outcome.livesAfter,
    p_next_status: nextStatus,
  });
  const applied = appliedRows?.[0];
  if (applyError || !applied) return fromPostgrestError(applyError, "Couldn't save that answer.");

  return ok({
    isCorrect: outcome.isCorrect,
    timedOut: outcome.timedOut,
    pointsAwarded: outcome.points,
    score: applied.score,
    livesRemaining: applied.lives_remaining,
    status: applied.status as AttemptStatus,
  });
}

export async function abandonAttemptForUser(
  userId: string,
  attemptId: string,
): Promise<ActionResult<null>> {
  const { error } = await createAdminClient()
    .from("attempts")
    .update({ status: "abandoned", finished_at: new Date().toISOString() })
    .eq("id", attemptId)
    .eq("user_id", userId)
    .eq("status", "in_progress");
  if (error) return fromPostgrestError(error);
  return ok(null);
}
