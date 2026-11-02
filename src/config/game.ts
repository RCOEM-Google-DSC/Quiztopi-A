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
