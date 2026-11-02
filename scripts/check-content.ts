// Validates content/quizzes/*.json without touching any database. Run: npm run content:check
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { validateContentFiles, type ContentFileInput } from "../src/lib/content/quiz-file-schema";

const dir = join(process.cwd(), "content", "quizzes");

export function readContentFiles(): ContentFileInput[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((fileName) => {
      const raw = readFileSync(join(dir, fileName), "utf8");
      try {
        return { fileName, json: JSON.parse(raw) as unknown };
      } catch (error) {
        return { fileName, json: { __invalidJson: String(error) } };
      }
    });
}

function main() {
  const files = readContentFiles();
  const { errors, parsed } = validateContentFiles(files);
  if (errors.length) {
    console.error(`✖ ${errors.length} problem(s) in quiz content:\n`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  const quizzes = parsed.reduce((sum, file) => sum + file.quizzes.length, 0);
  const questions = parsed.reduce(
    (sum, file) => sum + file.quizzes.reduce((n, quiz) => n + quiz.questions.length, 0),
    0,
  );
  console.log(`✔ ${files.length} files, ${quizzes} quizzes, ${questions} questions: all valid.`);
}

if (process.argv[1]?.endsWith("check-content.ts")) main();
