// Shared app contracts (see docs/blueprint/06-contracts.md).
// camelCase only. No database types and no logic in this file.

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

export type LeaderboardScope = { kind: "global" } | { kind: "quiz"; quizId: string; mode: ModeId };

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
