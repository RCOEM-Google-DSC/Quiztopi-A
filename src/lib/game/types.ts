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
