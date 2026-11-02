import { describe, expect, it } from "vitest";
import { rowsFromSnapshot, sortRows, toRow, upsertRow } from "@/features/leaderboard/merge";
import type { LeaderboardRow, LeaderboardScope } from "@/types/domain";

const quizScope: LeaderboardScope = { kind: "quiz", quizId: "q1", mode: "normal" };

function row(userId: string, score: number, achievedAt = "2026-11-03T10:00:00Z"): LeaderboardRow {
  return {
    userId,
    gameId: `STONE-${userId.toUpperCase().padStart(4, "0").slice(0, 4)}`,
    displayName: userId,
    skinId: "default",
    skinSeed: userId,
    score,
    achievedAt,
  };
}

describe("upsertRow", () => {
  it("never duplicates a player when the same event arrives twice (reconnect)", () => {
    let rows = [row("a", 50), row("b", 40)];
    const event = row("b", 70);
    rows = upsertRow(rows, event, 10);
    rows = upsertRow(rows, event, 10);
    expect(rows.filter((r) => r.userId === "b")).toHaveLength(1);
    expect(rows.map((r) => r.userId)).toEqual(["b", "a"]);
  });

  it("adds a new player in the right place and cuts to the top N", () => {
    const rows = upsertRow([row("a", 50), row("b", 40)], row("c", 45), 2);
    expect(rows.map((r) => r.userId)).toEqual(["a", "c"]);
  });
});

describe("sortRows", () => {
  it("breaks ties by who got the score first", () => {
    const sorted = sortRows([
      row("late", 30, "2026-11-03T12:00:00Z"),
      row("early", 30, "2026-11-03T09:00:00Z"),
    ]);
    expect(sorted.map((r) => r.userId)).toEqual(["early", "late"]);
  });
});

describe("toRow", () => {
  const payload = {
    user_id: "u1",
    game_id: "EMBER-4F2A",
    display_name: "Ana",
    skin_id: "ember",
    skin_seed: "EMBER-4F2A",
    mode: "normal",
    best_score: 120,
    achieved_at: "2026-11-03T10:00:00Z",
  };

  it("maps a Realtime payload to a row", () => {
    expect(toRow(payload, quizScope)).toEqual({
      userId: "u1",
      gameId: "EMBER-4F2A",
      displayName: "Ana",
      skinId: "ember",
      skinSeed: "EMBER-4F2A",
      score: 120,
      achievedAt: "2026-11-03T10:00:00Z",
    });
  });

  it("ignores rows from the other mode and zero scores", () => {
    expect(toRow({ ...payload, mode: "hard" }, quizScope)).toBeNull();
    expect(toRow({ ...payload, best_score: 0 }, quizScope)).toBeNull();
  });

  it("reads total_points for the global board", () => {
    const globalRow = toRow(
      { ...payload, total_points: 900, updated_at: "2026-11-03T11:00:00Z" },
      { kind: "global" },
    );
    expect(globalRow?.score).toBe(900);
  });
});

describe("rowsFromSnapshot", () => {
  it("dedupes by player and sorts", () => {
    const rows = rowsFromSnapshot(
      [
        { user_id: "a", best_score: 10, mode: "normal", achieved_at: "x" },
        { user_id: "b", best_score: 20, mode: "normal", achieved_at: "x" },
        { user_id: "a", best_score: 30, mode: "normal", achieved_at: "x" },
      ],
      quizScope,
      10,
    );
    expect(rows.map((r) => [r.userId, r.score])).toEqual([
      ["a", 30],
      ["b", 20],
    ]);
  });
});
