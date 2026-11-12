import { describe, it, expect } from "vitest";
import {
  sortAndRankLeaderboard,
  computeRankDeltas,
  formatXp,
  formatAccuracy,
  getInitials,
} from "../../src/lib/leaderboard/rank";
import { LeaderboardEntry } from "../../src/lib/leaderboard/types";

describe("sortAndRankLeaderboard", () => {
  it("sorts entries primarily by total_xp in descending order", () => {
    const entries: LeaderboardEntry[] = [
      {
        user_id: "user-1",
        display_name: "Alice",
        total_xp: 2000,
        accuracy: 90,
        quizzes_completed: 10,
        updated_at: "2026-11-01T10:00:00Z",
      },
      {
        user_id: "user-2",
        display_name: "Bob",
        total_xp: 5000,
        accuracy: 85,
        quizzes_completed: 20,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];

    const ranked = sortAndRankLeaderboard(entries);
    expect(ranked[0].user_id).toBe("user-2");
    expect(ranked[0].rank).toBe(1);
    expect(ranked[1].user_id).toBe("user-1");
    expect(ranked[1].rank).toBe(2);
  });

  it("breaks ties with accuracy descending when total_xp is identical", () => {
    const entries: LeaderboardEntry[] = [
      {
        user_id: "user-1",
        display_name: "Lower Accuracy",
        total_xp: 3000,
        accuracy: 88,
        quizzes_completed: 10,
        updated_at: "2026-11-01T10:00:00Z",
      },
      {
        user_id: "user-2",
        display_name: "Higher Accuracy",
        total_xp: 3000,
        accuracy: 95,
        quizzes_completed: 10,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];

    const ranked = sortAndRankLeaderboard(entries);
    expect(ranked[0].user_id).toBe("user-2");
    expect(ranked[1].user_id).toBe("user-1");
  });

  it("breaks ties with earliest updated_at when xp and accuracy are identical", () => {
    const entries: LeaderboardEntry[] = [
      {
        user_id: "user-later",
        display_name: "Later Achieved",
        total_xp: 4000,
        accuracy: 92,
        quizzes_completed: 15,
        updated_at: "2026-11-01T12:00:00Z",
      },
      {
        user_id: "user-earlier",
        display_name: "Earlier Achieved",
        total_xp: 4000,
        accuracy: 92,
        quizzes_completed: 15,
        updated_at: "2026-11-01T08:00:00Z",
      },
    ];

    const ranked = sortAndRankLeaderboard(entries);
    expect(ranked[0].user_id).toBe("user-earlier");
    expect(ranked[1].user_id).toBe("user-later");
  });

  it("flags current user correctly", () => {
    const entries: LeaderboardEntry[] = [
      {
        user_id: "current-user-id",
        display_name: "Me",
        total_xp: 1000,
        accuracy: 90,
        quizzes_completed: 5,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];

    const ranked = sortAndRankLeaderboard(entries, "current-user-id");
    expect(ranked[0].isCurrentUser).toBe(true);

    const rankedOther = sortAndRankLeaderboard(entries, "other-user-id");
    expect(rankedOther[0].isCurrentUser).toBe(false);
  });
});

describe("computeRankDeltas", () => {
  it("computes positive delta when a user moves up in rank", () => {
    const prev = [
      {
        user_id: "user-1",
        rank: 4,
        display_name: "Test",
        total_xp: 1000,
        accuracy: 90,
        quizzes_completed: 5,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];
    const curr = [
      {
        user_id: "user-1",
        rank: 2,
        display_name: "Test",
        total_xp: 1500,
        accuracy: 90,
        quizzes_completed: 6,
        updated_at: "2026-11-01T11:00:00Z",
      },
    ];

    const deltas = computeRankDeltas(prev, curr);
    expect(deltas.get("user-1")).toBe(2);
  });

  it("computes negative delta when a user falls in rank", () => {
    const prev = [
      {
        user_id: "user-1",
        rank: 2,
        display_name: "Test",
        total_xp: 1000,
        accuracy: 90,
        quizzes_completed: 5,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];
    const curr = [
      {
        user_id: "user-1",
        rank: 3,
        display_name: "Test",
        total_xp: 1000,
        accuracy: 90,
        quizzes_completed: 5,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];

    const deltas = computeRankDeltas(prev, curr);
    expect(deltas.get("user-1")).toBe(-1);
  });

  it("computes 0 delta when rank is unchanged", () => {
    const prev = [
      {
        user_id: "user-1",
        rank: 1,
        display_name: "Test",
        total_xp: 1000,
        accuracy: 90,
        quizzes_completed: 5,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];
    const curr = [
      {
        user_id: "user-1",
        rank: 1,
        display_name: "Test",
        total_xp: 1000,
        accuracy: 90,
        quizzes_completed: 5,
        updated_at: "2026-11-01T10:00:00Z",
      },
    ];

    const deltas = computeRankDeltas(prev, curr);
    expect(deltas.get("user-1")).toBe(0);
  });
});

describe("formatXp", () => {
  it("formats integer numbers with thousands separators", () => {
    expect(formatXp(4820)).toBe("4,820");
    expect(formatXp(0)).toBe("0");
    expect(formatXp(1234567)).toBe("1,234,567");
  });
});

describe("formatAccuracy", () => {
  it("formats accuracy percentage rounded to nearest integer", () => {
    expect(formatAccuracy(96)).toBe("96%");
    expect(formatAccuracy(93.4)).toBe("93%");
    expect(formatAccuracy(90.8)).toBe("91%");
  });
});

describe("getInitials", () => {
  it("extracts initials correctly", () => {
    expect(getInitials("Kanishk")).toBe("KA");
    expect(getInitials("Yash Kruplani")).toBe("YK");
    expect(getInitials("Yash (You)")).toBe("YA");
    expect(getInitials("")).toBe("?");
  });
});
