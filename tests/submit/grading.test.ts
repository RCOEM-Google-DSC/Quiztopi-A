import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Submit grading must grade against the SAME question set the player saw.
 *
 * Regression: the 13 bookshelf-catalog quizzes are rendered with numeric
 * question ids ("1","2",...) and option indexes, but seeded DB `questions`
 * rows exist for the same quiz ids with UUID ids. Grading catalog answers
 * against the UUID-keyed map marked EVERY answer wrong even when the player
 * picked correctly.
 */

const adminState = {
  dbQuestions: [] as Array<{ id: string; correct_option_id: number; points: number }>,
  insertedAnswers: null as null | unknown[],
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: "user-1" } }, error: null }),
    },
  })),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({
    from: (table: string) => {
      if (table === "questions") {
        return {
          select: () => ({
            eq: async () => ({ data: adminState.dbQuestions }),
          }),
        };
      }
      if (table === "quizzes") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: { id: "any-quiz", title: "Any Quiz" } }),
            }),
          }),
          upsert: async () => ({ error: null }),
        };
      }
      if (table === "quiz_attempts") {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({
                data: { id: "attempt-1", score: 1, xp: 1, created_at: "2026-01-01" },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "quiz_answers") {
        return {
          insert: async (rows: unknown[]) => {
            adminState.insertedAnswers = rows;
            return { error: null };
          },
        };
      }
      throw new Error(`unexpected table: ${table}`);
    },
  })),
}));

// Import AFTER the mocks so the route picks them up.
const { POST } = await import("../../src/app/api/quizzes/[id]/submit/route");
const { getQuizById } = await import("../../src/lib/quizzes");

function makeReq(quizId: string, body: unknown): Request {
  return new Request(`http://test.local/api/quizzes/${quizId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function params(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("submit grading", () => {
  beforeEach(() => {
    adminState.dbQuestions = [];
    adminState.insertedAnswers = null;
  });

  it("grades a catalog quiz from the catalog even when DB question rows exist", async () => {
    const quiz = getQuizById("skew-dsa");
    expect(quiz).toBeTruthy();
    // The seeded DB rows for this quiz exist AND use UUID ids -- the old code
    // preferred them and marked every catalog answer wrong.
    adminState.dbQuestions = [
      { id: "8a1c0000-0000-4000-8000-000000000001", correct_option_id: 1, points: 100 },
    ];

    // The runner submits exactly this shape: numeric question ids, option indexes.
    const answers = quiz!.questions.map((q) => ({
      questionId: String(q.id),
      selectedOptionId: q.correctAnswer,
    }));

    const res = await POST(
      makeReq("skew-dsa", { answers, timeTakenSeconds: 30 }),
      params("skew-dsa")
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.correctCount).toBe(quiz!.questions.length);
    expect(data.xp).toBe(quiz!.xp);
    expect(data.saved).toBe(true);
    // catalog answers must NOT be forced into the UUID quiz_answers table
    expect(adminState.insertedAnswers).toBeNull();
  });

  it("still marks genuinely wrong catalog answers as wrong", async () => {
    const quiz = getQuizById("skew-dsa");
    const answers = quiz!.questions.map((q) => ({
      questionId: String(q.id),
      selectedOptionId: (q.correctAnswer + 1) % q.options.length,
    }));

    const res = await POST(
      makeReq("skew-dsa", { answers, timeTakenSeconds: 30 }),
      params("skew-dsa")
    );
    const data = await res.json();

    expect(data.correctCount).toBe(0);
  });

  it("grades DB-authored quizzes (admin studio) from the questions table", async () => {
    adminState.dbQuestions = [
      { id: "q-uuid-1", correct_option_id: 7, points: 100 },
      { id: "q-uuid-2", correct_option_id: 3, points: 100 },
    ];

    const res = await POST(
      makeReq("admin-made-quiz", {
        answers: [
          { questionId: "q-uuid-1", selectedOptionId: 7 },
          { questionId: "q-uuid-2", selectedOptionId: 9 },
        ],
        timeTakenSeconds: 10,
      }),
      params("admin-made-quiz")
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.correctCount).toBe(1);
    expect(data.score).toBe(100);
    // DB-authored answers ARE recorded per-question
    expect(adminState.insertedAnswers).not.toBeNull();
    expect((adminState.insertedAnswers as unknown[]).length).toBe(2);
  });
});
