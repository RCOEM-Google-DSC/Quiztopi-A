// Loads content/quizzes/*.json into Supabase. Safe to run again (upserts by slug and position).
// Run: npm run content:seed   (needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY, e.g. in .env.local)
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database.types";
import { validateContentFiles } from "../src/lib/content/quiz-file-schema";
import { readContentFiles } from "./check-content";

try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local (e.g. in CI): use the real environment.
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!url || !secretKey) {
  console.error("✖ Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (see .env.example).");
  process.exit(1);
}

const supabase = createClient<Database>(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const { errors, parsed } = validateContentFiles(readContentFiles());
  if (errors.length) {
    console.error("✖ Content is invalid. Run `npm run content:check` for details.");
    process.exit(1);
  }

  let quizCount = 0;
  let questionCount = 0;
  for (const file of parsed) {
    for (const quiz of file.quizzes) {
      // 1. Quiz (new quizzes start as drafts; publishing happens after the questions exist).
      const { data: quizRow, error: quizError } = await supabase
        .from("quizzes")
        .upsert(
          {
            slug: quiz.slug,
            title: quiz.title,
            description: quiz.description,
            category_id: file.category,
            difficulty: quiz.difficulty,
            cover: quiz.cover,
            default_time_limit_sec: quiz.defaultTimeLimitSec,
            is_official: true,
            created_by: null,
          },
          { onConflict: "slug" },
        )
        .select("id, status")
        .single();
      if (quizError || !quizRow) throw new Error(`${quiz.slug}: ${quizError?.message}`);

      // 2. Questions, matched by (quiz, position) so ids stay stable for old results.
      const { data: questionRows, error: questionError } = await supabase
        .from("questions")
        .upsert(
          quiz.questions.map((question, position) => ({
            quiz_id: quizRow.id,
            position,
            prompt: question.prompt,
            options: question.options,
            time_limit_sec: question.timeLimitSec,
          })),
          { onConflict: "quiz_id,position" },
        )
        .select("id, position");
      if (questionError || !questionRows)
        throw new Error(`${quiz.slug}: ${questionError?.message}`);

      // 3. Answer keys.
      const idByPosition = new Map(questionRows.map((row) => [row.position, row.id]));
      const { error: answerError } = await supabase.from("question_answers").upsert(
        quiz.questions.map((question, position) => ({
          question_id: idByPosition.get(position)!,
          correct_option_id: question.correct,
          explanation: question.explanation,
        })),
        { onConflict: "question_id" },
      );
      if (answerError) throw new Error(`${quiz.slug}: ${answerError.message}`);

      // 4. Publish (the database checks the quiz is complete).
      if (quizRow.status !== "published") {
        const { error: publishError } = await supabase
          .from("quizzes")
          .update({ status: "published" })
          .eq("id", quizRow.id);
        if (publishError) throw new Error(`${quiz.slug}: ${publishError.message}`);
      }

      const { count } = await supabase
        .from("questions")
        .select("id", { count: "exact", head: true })
        .eq("quiz_id", quizRow.id);
      if ((count ?? 0) > quiz.questions.length) {
        console.warn(
          `! ${quiz.slug}: the database has ${count} questions but the file has ${quiz.questions.length}. Questions are never deleted by the seed.`,
        );
      }
      quizCount += 1;
      questionCount += quiz.questions.length;
    }
  }
  console.log(`✔ Seeded ${quizCount} quizzes with ${questionCount} questions.`);
}

main().catch((error: unknown) => {
  console.error("✖ Seeding failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
