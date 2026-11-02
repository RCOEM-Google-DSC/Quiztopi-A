# 6. Shared contracts (write these first)

These are what let seven people work in parallel. **PR `feature/shared-contracts` (BE1) merges in Week 1**,
before any feature code, and contains §6.1, §6.6 and the stubs in §6.2. After that, a contract is changed
only by a PR labelled `contract-change` that the affected owners approve.

Naming rule: **database = snake_case, TypeScript = camelCase.** Converting between them happens only in
`features/*/queries.ts`, `features/*/actions.ts` and `lib/game/engine.ts`.

## 6.1 TypeScript types

### `src/types/domain.ts`

```ts
// Shared app contracts. No database types and no logic in this file.

export type Difficulty = "easy" | "medium" | "hard";
export type QuizStatus = "draft" | "published";
export type AttemptStatus = "in_progress" | "finished" | "died" | "abandoned";
export type OptionId = "a" | "b" | "c" | "d";
export type Role = "player" | "admin";
/** A mode id from the registry in src/lib/game/modes ("normal", "hard", ...). Checked at runtime with getMode(). */
export type ModeId = string;

export interface PlayerIdentity {
  userId: string;
  gameId: string; // e.g. "EMBER-4F2A"
  displayName: string;
  skinId: string;
  skinSeed: string;
}

export interface Profile extends PlayerIdentity {
  role: Role;
  createdAt: string; // ISO timestamp
}

export interface PlayerStats {
  totalPoints: number;
  quizzesCompleted: number;
  attemptsPlayed: number;
  hardDeaths: number;
}

export interface Category {
  id: string; // slug, e.g. "mobs"
  name: string;
  description: string;
  icon: string;
}

export interface QuizSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  difficulty: Difficulty;
  cover: string;
  status: QuizStatus;
  isOfficial: boolean;
  questionCount: number;
  author: Pick<PlayerIdentity, "gameId" | "displayName"> | null; // null = library quiz (or the author deleted their account)
}

export interface QuizFilters {
  categoryId?: string;
  difficulty?: Difficulty;
  search?: string;
  tab?: "library" | "community";
  page?: number;
}

export interface QuestionOption {
  id: OptionId;
  text: string;
}

/** What the browser may see while playing. It NEVER contains the answer. */
export interface PublicQuestion {
  id: string;
  index: number; // 0-based position in this attempt
  prompt: string;
  options: QuestionOption[];
}

export interface PlayState {
  attemptId: string;
  quiz: { id: string; title: string; difficulty: Difficulty };
  mode: ModeId;
  status: AttemptStatus;
  total: number;
  answeredCount: number;
  score: number;
  livesRemaining: number | null; // null = unlimited
  maxLives: number | null;
  question: PublicQuestion | null; // null when the attempt is over
  timeLimitMs: number | null; // null = no timer
  remainingMs: number | null; // measured on the database clock when served
}

/** Returned after each answer. It says right or wrong, never which option was right. */
export interface AnswerResult {
  isCorrect: boolean;
  timedOut: boolean;
  pointsAwarded: number;
  score: number;
  livesRemaining: number | null;
  status: AttemptStatus; // "finished" or "died" when this ended the attempt
}

export interface AnswerReview {
  questionId: string;
  index: number;
  prompt: string;
  options: QuestionOption[];
  selectedOptionId: OptionId | null; // null = timed out
  correctOptionId: OptionId;
  isCorrect: boolean;
  timedOut: boolean;
  pointsAwarded: number;
  timeTakenMs: number;
  explanation: string | null;
}

export interface AttemptResult {
  attemptId: string;
  quiz: { id: string; title: string; difficulty: Difficulty };
  mode: ModeId;
  status: Exclude<AttemptStatus, "in_progress">;
  score: number;
  correctCount: number;
  total: number;
  livesRemaining: number | null;
  isNewBest: boolean; // leaderboard_entries.best_attempt_id === attemptId
  startedAt: string;
  finishedAt: string | null;
  answers: AnswerReview[];
}

export interface AttemptHistoryItem {
  attemptId: string;
  quizId: string;
  quizTitle: string;
  mode: ModeId;
  status: AttemptStatus;
  score: number;
  startedAt: string;
}

export interface LeaderboardRow extends PlayerIdentity {
  score: number; // best_score (quiz board) or total_points (global board)
  achievedAt: string; // achieved_at or updated_at; earlier wins a tie
}

export type LeaderboardScope =
  | { kind: "global" }
  | { kind: "quiz"; quizId: string; mode: ModeId };

export type RealtimeStatus = "connecting" | "live" | "reconnecting" | "offline";

export interface QuestionDraft {
  id?: string; // missing = new question
  prompt: string;
  options: QuestionOption[]; // 2-4 items, ids "a".."d" in order
  correctOptionId: OptionId;
  timeLimitSec: number | null; // 5-120, or null = use quiz/mode default
  explanation: string | null;
}

export interface QuizDraftInput {
  quizId: string;
  title: string;
  description: string;
  categoryId: string;
  difficulty: Difficulty;
  cover: string;
  defaultTimeLimitSec: number | null;
  questions: QuestionDraft[]; // array order = position
}

export interface QuizForEdit extends QuizDraftInput {
  status: QuizStatus;
  isOfficial: boolean;
  updatedAt: string;
}

export interface HealthResponse {
  status: "ok";
  version: string; // APP_VERSION, e.g. "1.4.0"
  commit: string; // short git SHA
  instanceId: string; // EC2 instance id, or "local"
  uptimeSec: number;
  time: string; // ISO timestamp
}
```

### `src/lib/action-result.ts` (types part)

```ts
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
```

### `src/lib/game/types.ts`

```ts
import type { Difficulty, ModeId, OptionId, PublicQuestion } from "@/types/domain";

export interface ModeRules {
  lives: number | null; // null = unlimited
  pointsMultiplier: number;
  timer: "optional" | "required"; // "required" = use the default limit when a question has none
  keepPointsOnDeath: boolean;
  allowedBoosters: string[]; // booster ids; empty for now
}

export interface GameMode {
  id: ModeId; // stored in attempts.mode and used in leaderboard keys - never rename once used
  label: string;
  description: string;
  icon: string; // key of a pixel icon
  rules: ModeRules;
}

export interface GradeInput {
  rules: ModeRules;
  difficulty: Difficulty;
  selectedOptionId: OptionId | null; // null = timed out on the client
  correctOptionId: OptionId;
  elapsedMs: number; // from the database clock
  timeLimitMs: number | null;
  livesBefore: number | null;
}

export interface GradeOutcome {
  isCorrect: boolean;
  timedOut: boolean;
  points: number;
  livesAfter: number | null;
  outOfLives: boolean;
}

export interface BoosterContext {
  attemptId: string;
  rules: ModeRules;
  questionIndex: number;
}

/** Extension point - the registry is empty until the team adds boosters. */
export interface BoosterDefinition {
  id: string;
  label: string;
  description: string;
  icon: string;
  maxPerAttempt: number;
  /** Change what the player sees (e.g. 50/50 hides two wrong options). Runs on the server only. */
  onServeQuestion?(
    question: PublicQuestion,
    ctx: BoosterContext & { correctOptionId: OptionId },
  ): PublicQuestion;
  /** Change the grading result (e.g. double points, extra heart). */
  onGraded?(outcome: GradeOutcome, ctx: BoosterContext): GradeOutcome;
  /** true for a "skip" booster: the question is passed without being graded. */
  skipsQuestion?: boolean;
}
```

### Pure rule functions (signatures only; BE1 implements and tests them)

```ts
// src/lib/game/timer.ts
export function effectiveTimeLimitSec(
  rules: ModeRules,
  questionLimitSec: number | null,
  quizDefaultSec: number | null,
): number | null; // question ?? quiz default ?? (rules.timer === "required" ? GAME_CONFIG.timer.defaultQuestionSec : null)
export function isTimedOut(elapsedMs: number, limitSec: number | null, graceMs: number): boolean;

// src/lib/game/scoring.ts
export function scoreAnswer(input: {
  isCorrect: boolean;
  timedOut: boolean;
  difficulty: Difficulty;
  rules: ModeRules;
  elapsedMs: number;
  timeLimitMs: number | null;
}): number;
// 0 if wrong or timed out. Otherwise:
//   base  = GAME_CONFIG.points.perCorrect[difficulty]
//   bonus = timeLimitMs ? floor(base * speedBonusMaxRatio * clamp(1 - elapsedMs / timeLimitMs, 0, 1)) : 0
//   points = round((base + bonus) * rules.pointsMultiplier)
// Example for a test: medium (20), Hard (x2), answered after 25% of the time -> bonus floor(20*0.5*0.75)=7 -> (20+7)*2 = 54

// src/lib/game/lives.ts
export function applyLives(rules: ModeRules, livesBefore: number | null, isCorrect: boolean): number | null;
export function isOutOfLives(lives: number | null): boolean; // lives !== null && lives <= 0

// src/lib/game/modes/index.ts
export function listModes(): readonly GameMode[];
export function getMode(id: string): GameMode | undefined;
```

## 6.2 Server actions, queries and route handlers

All server actions start with `"use server"`, check the user first (`requireUser()` / `requireAdmin()`), validate
input with Zod, and return `ActionResult<T>` **or** call `redirect()`. Call `redirect()` **outside any `try/catch`**:
it works by throwing a special error, which a `catch` would swallow. Queries are plain async functions in files
that start with `import "server-only"`. They are **not** actions, and only Server Components call them.

### 6.2a Server actions

| Action (file) | Input | Output | Who | Notes |
|---|---|---|---|---|
| `signUp` (`features/auth/actions.ts`) | `{ email, password, displayName }` | `ActionResult<{ needsEmailConfirmation: boolean }>`, or `redirect("/quizzes")` when a session starts immediately | anyone | Sends `options.data.display_name` and `emailRedirectTo: ${NEXT_PUBLIC_SITE_URL}/auth/confirm`. |
| `signIn` | `{ email, password, next?: string }` | `redirect(safeNext ?? "/quizzes")` or `ActionResult<never>` error | anyone | `next` must be a relative path (`safeRedirectPath`). |
| `signInWithGoogle` | `{ next?: string }` | `redirect(providerUrl)` | anyone | `redirectTo: ${NEXT_PUBLIC_SITE_URL}/auth/callback?next=…` |
| `signOut` | none | `redirect("/")` | user | |
| `startAttempt` (`features/play/actions.ts`) | `{ quizId: uuid, mode: ModeId }` | `redirect("/play/" + attemptId)` or error | user | The quiz must be published. The mode must exist. Questions are shuffled if `GAME_CONFIG.shuffleQuestions`. |
| `submitAnswer` | `{ attemptId: uuid, questionId: uuid, optionId: OptionId \| null }` | `ActionResult<AnswerResult>` | owner | `null` = the client timer ran out. A second submit for the same question → `CONFLICT`. |
| `abandonAttempt` | `{ attemptId: uuid }` | `ActionResult<null>` | owner | Optional "Quit" button. |
| `updateProfile` (`features/profile/actions.ts`) | `{ displayName?: string, skinId?: string }` | `ActionResult<Profile>` | user | |
| `createQuiz` (`features/builder/actions.ts`) | `{ title, categoryId, difficulty }` | `redirect("/builder/" + quizId)` | user | Creates a draft with a unique slug. |
| `saveQuiz` | `QuizDraftInput` | `ActionResult<{ quizId: string; updatedAt: string }>` | owner or admin | Calls the `save_quiz` RPC. Drafts may be incomplete. |
| `setQuizStatus` | `{ quizId, status: QuizStatus }` | `ActionResult<{ status: QuizStatus }>` | owner or admin | Publishing re-validates the full quiz (3–50 complete questions) and sets `published_at`. The `enforce_publish_rules` trigger enforces the same rule in the database, and its `not_publishable` error maps to `VALIDATION`. |
| `deleteQuiz` | `{ quizId }` | `ActionResult<null>` | owner (draft) or admin | A played quiz → `CONFLICT` ("unpublish it instead"). |
| `adminSetQuizStatus` (`features/admin/actions.ts`) | `{ quizId, status }` | `ActionResult<{ status }>` | admin | Moderation. |
| `adminSetOfficial` | `{ quizId, isOfficial: boolean }` | `ActionResult<{ isOfficial: boolean }>` | admin | Uses the admin client (column not granted to users). Counts towards global totals from then on. |
| `adminDeleteQuiz` | `{ quizId }` | `ActionResult<null>` | admin | Same `RESTRICT` rule. |

### Queries (server-only)

| Function (file) | Returns |
|---|---|
| `listQuizzes(filters: QuizFilters)` (`features/quizzes/queries.ts`) | `{ items: QuizSummary[]; total: number }` (12 per page) |
| `getQuiz(quizId)` | `QuizSummary \| null` |
| `listCategories()` | `Category[]` |
| `getFeaturedQuizzes(limit)` | `QuizSummary[]` (official, published) |
| `getPlayState(attemptId)` (`features/play/queries.ts`) | `PlayState`. Calls `notFound()` if the attempt isn't yours. |
| `getAttemptResult(attemptId)` (`features/results/queries.ts`) | `AttemptResult \| null` (null while in progress or not yours) |
| `getGlobalLeaderboard(limit)` (`features/leaderboard/queries.ts`) | `LeaderboardRow[]` |
| `getQuizLeaderboard(quizId, mode, limit)` | `LeaderboardRow[]` |
| `getMyRank(scope: LeaderboardScope)` | `{ rank: number; score: number } \| null` |
| `getMyProfile()` (`features/profile/queries.ts`) | `Profile` |
| `getMyStats()` | `PlayerStats` |
| `getAttemptHistory(page)` | `{ items: AttemptHistoryItem[]; total: number }` |
| `getPublicPlayer(gameId)` | `{ player: PlayerIdentity; stats: PlayerStats } \| null` |
| `getMyQuizzes()` (`features/builder/queries.ts`) | `QuizSummary[]` |
| `getQuizForEdit(quizId)` | `QuizForEdit \| null` (owner or admin only) |
| `getAdminStats()` (`features/admin/queries.ts`) | `{ players: number; quizzes: number; attemptsToday: number }` |
| `adminListQuizzes(filters: QuizFilters)` | `QuizSummary[]` |

### 6.2b Database functions called by the engine (DB2 ↔ BE1)

Callable by `service_role` only. All return the error codes listed in [05-cross-domain.md](05-cross-domain.md) X1.

```sql
-- Creates the attempt; abandons the player's previous in_progress attempt. Returns the new attempt id.
start_attempt(p_user_id uuid, p_quiz_id uuid, p_mode text, p_question_ids uuid[],
              p_max_lives int, p_rules jsonb) returns uuid

-- Stamps current_question_started_at = now() only if it is null, then returns one row:
-- status, mode, rules, quiz_id, quiz_title, difficulty, total, current_index, score, lives_remaining, max_lives,
-- question_id, prompt, options, question_time_limit_sec, quiz_default_time_limit_sec, elapsed_ms
-- (question_* columns are null when status <> 'in_progress'; elapsed_ms is computed with the database clock)
serve_current_question(p_attempt_id uuid, p_user_id uuid) returns table (...)

-- Everything needed to grade the current answer, in one call:
-- status, rules, difficulty, total, current_index, question_id, elapsed_ms,
-- question_time_limit_sec, quiz_default_time_limit_sec, lives_remaining, score, correct_option_id
get_grading_context(p_attempt_id uuid, p_user_id uuid) returns table (...)

-- Atomic write. Locks the attempt, checks status + expected index + question id, inserts attempt_answers
-- (copying correct_option_id and explanation from question_answers), updates score/lives/index/status.
-- If p_next_status = 'died' and rules->>'keepPointsOnDeath' = 'false', the final score becomes 0.
-- Returns: status, score, lives_remaining, current_index
apply_answer(p_attempt_id uuid, p_expected_index int, p_question_id uuid, p_selected_option text,
             p_is_correct boolean, p_timed_out boolean, p_points int, p_time_taken_ms int,
             p_lives_after int, p_next_status text) returns table (...)
```

**How `submitAnswer` uses them (BE1, `engine.gradeAndApply`):**
1. `ctx = get_grading_context(attemptId, userId)`. If `ctx.question_id !== questionId` → `CONFLICT`.
2. `limit = effectiveTimeLimitSec(...)`, `timedOut = selected === null || isTimedOut(ctx.elapsed_ms, limit, graceMs)`.
3. `isCorrect = !timedOut && selected === ctx.correct_option_id`, `points = scoreAnswer(...)`, `livesAfter = applyLives(...)`.
4. `nextStatus = isOutOfLives(livesAfter) ? "died" : ctx.current_index + 1 === ctx.total ? "finished" : "in_progress"`.
5. `apply_answer(..., p_expected_index = ctx.current_index, ...)` → build an `AnswerResult` (without `correct_option_id`).

`save_quiz(p_quiz_id uuid, p_payload jsonb) returns timestamptz` is the one RPC called with the **user's** session
(RLS applies). It returns the new `updated_at`.

### 6.2c Route handlers

| Route | Method | Input | Output |
|---|---|---|---|
| `/api/health` | GET | none | `200` + `HealthResponse`, header `Cache-Control: no-store` |
| `/auth/callback` | GET | `?code=…&next=/path` | `302` to the safe `next` (default `/quizzes`), or `/login?error=oauth` |
| `/auth/confirm` | GET | `?token_hash=…&type=email&next=/path` | `302` to the safe `next`, or `/login?error=confirm` |

## 6.3 Realtime channels and events

| Scope | Channel name | Table | Events | Filter | Score / time columns |
|---|---|---|---|---|---|
| Global board | `leaderboard:global` | `public.player_stats` | `INSERT`, `UPDATE` | none | `total_points` / `updated_at` |
| One quiz, one mode | `leaderboard:quiz:<quizId>:<mode>` | `public.leaderboard_entries` | `INSERT`, `UPDATE` | `quiz_id=eq.<quizId>` (the client skips rows whose `mode` differs) | `best_score` / `achieved_at` |

```ts
// src/lib/realtime/channels.ts  (DB2 writes it; the leaderboard hook and leaderboard queries both import it)
import type { LeaderboardScope } from "@/types/domain";

/** Columns every leaderboard read selects, so query rows and Realtime payloads have the same shape. */
export const PLAYER_COLUMNS = "user_id, game_id, display_name, skin_id, skin_seed";

export function leaderboardChannelName(scope: LeaderboardScope): string {
  return scope.kind === "global"
    ? "leaderboard:global"
    : `leaderboard:quiz:${scope.quizId}:${scope.mode}`;
}

export function leaderboardSource(scope: LeaderboardScope) {
  return scope.kind === "global"
    ? { table: "player_stats", scoreColumn: "total_points", timeColumn: "updated_at", filter: undefined }
    : { table: "leaderboard_entries", scoreColumn: "best_score", timeColumn: "achieved_at", filter: `quiz_id=eq.${scope.quizId}` };
}
```

**What the hook does (`useLiveLeaderboard`, FE1):**

```ts
// Outline only - not the implementation
const channel = supabase
  .channel(leaderboardChannelName(scope))
  .on("postgres_changes", { event: "INSERT", schema: "public", table, filter }, onRow)
  .on("postgres_changes", { event: "UPDATE", schema: "public", table, filter }, onRow)
  .subscribe((status) => {
    // "SUBSCRIBED"                 -> reload the snapshot (also runs after every reconnect), show LIVE
    // "CHANNEL_ERROR" | "TIMED_OUT" -> show "Reconnecting...", poll the snapshot every offlinePollMs
    // "CLOSED"                     -> show "Offline"
  });
// onRow: toRow(payload.new) -> skip rows for another mode -> setRows(rows => upsertRow(rows, row, topN))
// cleanup on unmount: supabase.removeChannel(channel) and clear the poll timer
```

## 6.4 Route map

| Route | Access | Renders | Main data |
|---|---|---|---|
| `/` | Public | Landing page | `getFeaturedQuizzes`, `getGlobalLeaderboard(5)` |
| `/login`, `/signup` | Public. Logged-in users are sent to `/quizzes`. | Auth forms | none |
| `/auth/callback`, `/auth/confirm` | Public (route handlers) | redirect | Supabase Auth |
| `/api/health` | Public (route handler; skipped by the proxy) | JSON | env only |
| `/quizzes` | Login | Catalogue + filters | `listQuizzes`, `listCategories` |
| `/quizzes/[quizId]` | Login | Quiz detail, mode picker, live per-quiz board | `getQuiz`, `getQuizLeaderboard` |
| `/play/[attemptId]` | Login + **owner** | Play screen | `getPlayState` |
| `/results/[attemptId]` | Login + **owner**, attempt ended | Result summary | `getAttemptResult` |
| `/leaderboard` | Login | Live global board | `getGlobalLeaderboard`, `getMyRank` |
| `/profile` | Login | Own profile, skins, history | `getMyProfile`, `getMyStats`, `getAttemptHistory` |
| `/players/[gameId]` | Login | Public profile of a player | `getPublicPlayer` |
| `/builder` | Login | My quizzes | `getMyQuizzes` |
| `/builder/new` | Login | New quiz form | `listCategories` |
| `/builder/[quizId]` | Login + **owner or admin** | Quiz editor | `getQuizForEdit` |
| `/admin` | **Admin** (others get a 404) | Admin overview | `getAdminStats` |
| `/admin/quizzes` | **Admin** | Moderation table | `adminListQuizzes` |

## 6.5 Environment variables

> **Warning: `NEXT_PUBLIC_*` values are frozen into the JavaScript when `next build` runs.** Changing them on a
> running container does nothing. In CI they are passed to `docker build` as `--build-arg`. Never put a secret in
> a `NEXT_PUBLIC_*` variable: every visitor can read it.

| Variable | Example | Secret? | Read when | Set where |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `http://127.0.0.1:54321` (local), `https://<ref>.supabase.co` | No | **Build time** | `.env.local`; GitHub **variable** → Docker build arg |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` | No (safe to expose) | **Build time** | same as above |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000`, `http://<alb-dns-name>` | No | **Build time** | same. Used for OAuth `redirectTo` and email links. |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | `false` | No | **Build time** | GitHub variable. `true` shows the Google button (configure the provider in Supabase first). |
| `SUPABASE_SECRET_KEY` | `sb_secret_…` | **YES (bypasses RLS)** | Run time, server only | `.env.local` (only if you run `content:seed`); GitHub **secret** → SSM Parameter Store `/quiztopia/prod/SUPABASE_SECRET_KEY` → container env |
| `APP_VERSION` | `1.4.0` | No | Run time | Deploy script (`docker run -e`). Shown in `/api/health` and the footer. |
| `GIT_COMMIT_SHA` | `3f2c1ab` | No | Run time | Deploy script |
| `INSTANCE_ID` | `i-0abc123…` (`local` if unset) | No | Run time | Deploy script reads it from IMDSv2 on the host |
| `PORT` / `HOSTNAME` | `3000` / `0.0.0.0` | No | Run time | `Dockerfile`. `0.0.0.0` makes the server reachable from outside the container. |

**GitHub settings used by the workflows**
- **Secrets:** `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN` (a Docker Hub personal access token, not the password),
  `SUPABASE_SECRET_KEY`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `AWS_DEPLOY_ROLE_ARN`.
- **Variables (not secret):** `AWS_REGION`, `SUPABASE_PROJECT_REF`, `TARGET_GROUP_ARN`, `ALB_DNS_NAME`,
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`.
- `GITHUB_TOKEN` is automatic (used to push to GHCR, create the tag and the release).

**`.env.example`**

```bash
# Copy to .env.local and fill in. Never commit .env.local.
# Public values: frozen into the browser bundle at BUILD time.
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_replace_me   # from `npx supabase status`
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Server-only secret. Bypasses RLS. Only needed for `npm run content:seed` locally.
SUPABASE_SECRET_KEY=sb_secret_replace_me

# Set by the deploy script in production; optional locally.
APP_VERSION=0.0.0-local
GIT_COMMIT_SHA=local
INSTANCE_ID=local
```

## 6.6 `src/config/game.ts`

```ts
// Every tunable number lives here. The modes read from this file; the engine copies the
// resolved rules into attempts.rules at start, so edits never affect a running attempt.
export const GAME_CONFIG = {
  points: {
    perCorrect: { easy: 10, medium: 20, hard: 30 },
    speedBonusMaxRatio: 0.5, // up to +50% of base for an instant answer on a timed question
  },
  modes: {
    normal: { multiplier: 1 },
    hard: { multiplier: 2, lives: 3, keepPointsOnDeath: true },
  },
  timer: {
    defaultQuestionSec: 20, // used when a mode requires a timer and the question/quiz has none
    minSec: 5,
    maxSec: 120,
    graceMs: 2000, // network allowance before an answer counts as late
    feedbackDelayMs: 1200, // how long the right/wrong overlay stays before the next question
  },
  quiz: {
    minQuestions: 3,
    maxQuestions: 50,
    minOptions: 2,
    maxOptions: 4,
    titleMaxLength: 80,
    descriptionMaxLength: 300,
    promptMaxLength: 300,
    optionMaxLength: 120,
    explanationMaxLength: 300,
  },
  leaderboard: {
    topN: 50,
    landingTopN: 5,
    offlinePollMs: 15_000,
  },
  catalogue: {
    pageSize: 12,
  },
  shuffleQuestions: true,
} as const;
```

## 6.7 Content file format (`content/quizzes/<category>.json`)

```json
{
  "category": "mobs",
  "quizzes": [
    {
      "slug": "mobs-basics",
      "title": "Mob Basics",
      "description": "Friendly, neutral or hostile?",
      "difficulty": "easy",
      "cover": "grass",
      "defaultTimeLimitSec": null,
      "questions": [
        {
          "prompt": "Example question text?",
          "options": [
            { "id": "a", "text": "First option" },
            { "id": "b", "text": "Second option" },
            { "id": "c", "text": "Third option" }
          ],
          "correct": "b",
          "timeLimitSec": null,
          "explanation": "One sentence shown on the results page."
        }
      ]
    }
  ]
}
```

Rules checked by `scripts/check-content.ts`: `category` must be in `CATEGORY_IDS` (exported by `src/lib/content/quiz-file-schema.ts`, kept equal to the rows inserted by the core-tables migration). `slug` is unique across all
files and never changes (the seed script matches on it). There are 3–50 questions. Option ids are `a`, `b`,
`c`, `d` in order, with 2–4 options. `correct` is one of the option ids. Timers are 5–120 or `null`. Write your own
questions; do not copy text from wikis. **Once a quiz is merged, only append questions or fix typos in place.
Never reorder or delete them**: the seed script matches questions by position, and old results point at those rows.

## 6.8 Scaffold commands (PR #1, OPS)

```bash
# 1. Use Node 24 LTS (Windows: install nvm-windows, then the same two commands)
nvm install 24
nvm use 24

# 2. create-next-app refuses a folder that already has README.md and supabase/, so scaffold next to the repo
npx create-next-app@16 ../quiztopia-scaffold --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm --disable-git
#    Remaining prompts: React Compiler -> No. Cache Components -> No (see D30). AGENTS.md -> No
#    (or say Yes and add it to the tree).

# 3. Copy everything from ../quiztopia-scaffold into the repo EXCEPT README.md and node_modules/, then:
npm install
npm i @supabase/ssr @supabase/supabase-js zod server-only
npm i -D @types/node@^24 vitest vite @vitejs/plugin-react jsdom vite-tsconfig-paths \
  @testing-library/react @testing-library/dom @testing-library/jest-dom \
  prettier prettier-plugin-tailwindcss husky @commitlint/cli @commitlint/config-conventional tsx
npm i -D --save-exact supabase@<the version the team agreed on>

# 4. Check: next.config.ts must NOT contain "cacheComponents: true"; add output: "standalone".
npm run build && npx eslint .
```
