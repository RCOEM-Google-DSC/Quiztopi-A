export interface UserAttempt {
  id: string;
  quiz_id: string;
  quiz_title: string | null;
  score: number;
  xp: number;
  correct_count: number;
  total_questions: number;
  completed_at: string;
}

export interface UserLeaderboardStats {
  rank: number;
  quizzesPlayed: number;
  totalXp: number;
  accuracy: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function responseError(response: Response, fallback: string): Promise<Error> {
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.error === "string") {
      return new Error(body.error);
    }
  } catch {
    // Keep the endpoint and status in the fallback when the body isn't JSON.
  }
  return new Error(`${fallback} (${response.status}).`);
}

export async function fetchUserAttempts(): Promise<UserAttempt[]> {
  const response = await fetch("/api/user/attempts", { cache: "no-store" });
  if (!response.ok) {
    throw await responseError(response, "Unable to load quiz attempts");
  }

  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.attempts)) {
    throw new Error("The quiz attempts response is invalid.");
  }

  const attempts = body.attempts.map((value, index) => {
    if (!isRecord(value)) {
      throw new Error(`Quiz attempt ${index + 1} is invalid.`);
    }

    const numericFields = ["score", "xp", "correct_count", "total_questions"] as const;
    const numbers = numericFields.map((field) => Number(value[field]));
    if (
      typeof value.id !== "string" ||
      typeof value.quiz_id !== "string" ||
      typeof value.completed_at !== "string" ||
      numbers.some((number) => !Number.isFinite(number))
    ) {
      throw new Error(`Quiz attempt ${index + 1} is missing required fields.`);
    }

    return {
      id: value.id,
      quiz_id: value.quiz_id,
      quiz_title: typeof value.quiz_title === "string" ? value.quiz_title : null,
      score: numbers[0],
      xp: numbers[1],
      correct_count: numbers[2],
      total_questions: numbers[3],
      completed_at: value.completed_at,
    };
  });

  return attempts.sort(
    (first, second) =>
      new Date(second.completed_at).getTime() - new Date(first.completed_at).getTime()
  );
}

export async function fetchUserLeaderboardStats(
  userId: string
): Promise<UserLeaderboardStats | null> {
  const response = await fetch("/api/leaderboard?range=all", { cache: "no-store" });
  if (!response.ok) {
    throw await responseError(response, "Unable to load leaderboard statistics");
  }

  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.leaderboard)) {
    throw new Error("The leaderboard response is invalid.");
  }

  const row = body.leaderboard.find(
    (entry) => isRecord(entry) && entry.userId === userId
  );
  if (!isRecord(row)) return null;

  const rank = Number(row.rank);
  const quizzesPlayed = Number(row.quizzesTaken);
  const totalXp = Number(row.score);
  const accuracy = Number(row.accuracy);
  if (![rank, quizzesPlayed, totalXp, accuracy].every(Number.isFinite)) {
    throw new Error("The current user's leaderboard statistics are invalid.");
  }

  return { rank, quizzesPlayed, totalXp, accuracy };
}

export function getBestQuizScores(
  attempts: UserAttempt[]
): Record<string, { correct: number; total: number }> {
  const bestScores: Record<string, { correct: number; total: number }> = {};

  for (const attempt of attempts) {
    const previous = bestScores[attempt.quiz_id];
    const percentage =
      attempt.total_questions > 0 ? attempt.correct_count / attempt.total_questions : 0;
    const previousPercentage =
      previous && previous.total > 0 ? previous.correct / previous.total : -1;

    if (!previous || percentage > previousPercentage) {
      bestScores[attempt.quiz_id] = {
        correct: attempt.correct_count,
        total: attempt.total_questions,
      };
    }
  }

  return bestScores;
}
