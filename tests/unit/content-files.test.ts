import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORY_IDS, validateContentFiles } from "@/lib/content/quiz-file-schema";

const dir = join(process.cwd(), "content", "quizzes");
// content/quizzes may not exist yet (each category file arrives in its own PR).
const files = (existsSync(dir) ? readdirSync(dir) : [])
  .filter((name) => name.endsWith(".json"))
  .map((fileName) => ({
    fileName,
    json: JSON.parse(readFileSync(join(dir, fileName), "utf8")) as unknown,
  }));

describe("quiz content files", () => {
  it("are all valid, with unique slugs across files", () => {
    const { errors } = validateContentFiles(files);
    expect(errors).toEqual([]);
  });

  it("only uses known category file names", () => {
    const allowed = new Set(CATEGORY_IDS.map((id) => `${id}.json`));
    for (const file of files) expect(allowed.has(file.fileName), file.fileName).toBe(true);
  });

  it("rejects a broken file (sanity check of the validator)", () => {
    const { errors } = validateContentFiles([
      {
        fileName: "mobs.json",
        json: {
          category: "mobs",
          quizzes: [
            {
              slug: "Bad Slug",
              title: "Hi",
              difficulty: "extreme",
              questions: [{ prompt: "?", options: [{ id: "b", text: "x" }], correct: "z" }],
            },
          ],
        },
      },
    ]);
    expect(errors.length).toBeGreaterThan(0);
  });

  it("detects a slug used twice", () => {
    const quiz = {
      slug: "same-slug",
      title: "Three questions",
      difficulty: "easy",
      questions: Array.from({ length: 3 }, () => ({
        prompt: "Pick b",
        options: [
          { id: "a", text: "A" },
          { id: "b", text: "B" },
        ],
        correct: "b",
      })),
    };
    const { errors } = validateContentFiles([
      { fileName: "mobs.json", json: { category: "mobs", quizzes: [quiz] } },
      { fileName: "biomes.json", json: { category: "biomes", quizzes: [quiz] } },
    ]);
    expect(errors.some((error) => error.includes("same-slug"))).toBe(true);
  });
});
