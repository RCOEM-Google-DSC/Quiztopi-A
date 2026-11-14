import { describe, it, expect } from "vitest";

// Grading function matching server-side evaluation logic
export function gradeSubmission({
  dbQuestions,
  answerSubmissions,
}: {
  dbQuestions: Array<{
    id: string;
    order_index: number;
    correct_option_id: number;
    points: number;
  }>;
  answerSubmissions: Array<{
    questionId: string | number;
    selectedOptionId: number | string;
  }>;
}) {
  const questionById = new Map<string, any>();
  const questionByOrder = new Map<string, any>();

  dbQuestions.forEach((q, idx) => {
    questionById.set(String(q.id), q);
    questionByOrder.set(String(q.order_index ?? idx + 1), q);
    questionByOrder.set(String(idx + 1), q);
  });

  let score = 0;
  let correctCount = 0;

  const breakdown = answerSubmissions.map((ans, idx) => {
    const qIdStr = String(ans.questionId);
    const qData =
      questionById.get(qIdStr) ||
      questionByOrder.get(qIdStr) ||
      questionByOrder.get(String(idx + 1));

    const isCorrect = qData
      ? String(ans.selectedOptionId) === String(qData.correct_option_id)
      : false;

    const points = qData?.points || 100;
    if (isCorrect) {
      score += points;
      correctCount += 1;
    }

    return {
      questionId: qData?.id || qIdStr,
      selectedOptionId: ans.selectedOptionId,
      isCorrect,
    };
  });

  return {
    score,
    xp: score,
    correctCount,
    totalQuestions: dbQuestions.length,
    percentage: Math.round((correctCount / Math.max(1, dbQuestions.length)) * 100),
    breakdown,
  };
}

describe("Quiz Submission & Grading Engine", () => {
  const mockDbQuestions = [
    {
      id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      order_index: 1,
      correct_option_id: 0,
      points: 100,
    },
    {
      id: "b1ffcd88-8d0c-4fa9-cc7e-7cc8ce491b22",
      order_index: 2,
      correct_option_id: 1,
      points: 100,
    },
  ];

  it("correctly grades when frontend sends numeric string IDs ('1', '2') matching order_index", () => {
    const submissions = [
      { questionId: "1", selectedOptionId: 0 },
      { questionId: "2", selectedOptionId: 1 },
    ];

    const result = gradeSubmission({
      dbQuestions: mockDbQuestions,
      answerSubmissions: submissions,
    });

    expect(result.correctCount).toBe(2);
    expect(result.score).toBe(200);
    expect(result.xp).toBe(200);
    expect(result.percentage).toBe(100);
    expect(result.breakdown[0].questionId).toBe(mockDbQuestions[0].id);
    expect(result.breakdown[1].questionId).toBe(mockDbQuestions[1].id);
  });

  it("handles mixed correct and incorrect answers", () => {
    const submissions = [
      { questionId: "1", selectedOptionId: 0 }, // Correct
      { questionId: "2", selectedOptionId: 3 }, // Incorrect
    ];

    const result = gradeSubmission({
      dbQuestions: mockDbQuestions,
      answerSubmissions: submissions,
    });

    expect(result.correctCount).toBe(1);
    expect(result.score).toBe(100);
    expect(result.percentage).toBe(50);
    expect(result.breakdown[0].isCorrect).toBe(true);
    expect(result.breakdown[1].isCorrect).toBe(false);
  });

  it("matches directly by UUID when frontend passes database question UUIDs", () => {
    const submissions = [
      { questionId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11", selectedOptionId: 0 },
      { questionId: "b1ffcd88-8d0c-4fa9-cc7e-7cc8ce491b22", selectedOptionId: 1 },
    ];

    const result = gradeSubmission({
      dbQuestions: mockDbQuestions,
      answerSubmissions: submissions,
    });

    expect(result.score).toBe(200);
    expect(result.correctCount).toBe(2);
  });

  it("returns 0 points when all selected options are wrong", () => {
    const submissions = [
      { questionId: "1", selectedOptionId: 3 },
      { questionId: "2", selectedOptionId: 3 },
    ];

    const result = gradeSubmission({
      dbQuestions: mockDbQuestions,
      answerSubmissions: submissions,
    });

    expect(result.score).toBe(0);
    expect(result.correctCount).toBe(0);
    expect(result.percentage).toBe(0);
  });
});

