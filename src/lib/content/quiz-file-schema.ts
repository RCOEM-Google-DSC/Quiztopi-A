import { z } from "zod";
import { GAME_CONFIG } from "@/config/game";

/** Must equal the category rows inserted by supabase/migrations/20261103000100_core_tables.sql. */
export const CATEGORY_IDS = [
  "mobs",
  "biomes",
  "redstone",
  "crafting",
  "enchanting-brewing",
  "nether-end",
  "history-updates",
  "speedrun-trivia",
] as const;

export const OPTION_IDS = ["a", "b", "c", "d"] as const;
export const COVER_KEYS = ["grass", "dirt", "stone", "planks", "obsidian"] as const;
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

const { quiz: limits, timer } = GAME_CONFIG;

/** Shared by content files and the Quiz Builder (src/features/builder/schemas.ts). */
export const QUESTION_RULES = {
  minOptions: limits.minOptions,
  maxOptions: limits.maxOptions,
  minQuestions: limits.minQuestions,
  maxQuestions: limits.maxQuestions,
} as const;

export const QuestionOptionSchema = z.object({
  id: z.enum(OPTION_IDS),
  text: z.string().trim().min(1, "Option text is required.").max(limits.optionMaxLength),
});

/** 2-4 options whose ids are "a", "b", "c", "d" in order. */
export const OptionsSchema = z
  .array(QuestionOptionSchema)
  .min(QUESTION_RULES.minOptions, `Give at least ${QUESTION_RULES.minOptions} options.`)
  .max(QUESTION_RULES.maxOptions, `Give at most ${QUESTION_RULES.maxOptions} options.`)
  .superRefine((options, ctx) => {
    options.forEach((option, index) => {
      if (option.id !== OPTION_IDS[index]) {
        ctx.addIssue({
          code: "custom",
          message: `Option ${index + 1} must have id "${OPTION_IDS[index]}".`,
          path: [index, "id"],
        });
      }
    });
  });

export const TimeLimitSchema = z.number().int().min(timer.minSec).max(timer.maxSec).nullable();

const ContentQuestionSchema = z
  .object({
    prompt: z.string().trim().min(1).max(limits.promptMaxLength),
    options: OptionsSchema,
    correct: z.enum(OPTION_IDS),
    timeLimitSec: TimeLimitSchema.default(null),
    explanation: z.string().trim().max(limits.explanationMaxLength).nullable().default(null),
  })
  .refine((question) => question.options.some((option) => option.id === question.correct), {
    message: "`correct` must be one of this question's option ids.",
    path: ["correct"],
  });

const ContentQuizSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens.")
    .max(80),
  title: z.string().trim().min(3).max(limits.titleMaxLength),
  description: z.string().trim().max(limits.descriptionMaxLength).default(""),
  difficulty: z.enum(DIFFICULTIES),
  cover: z.enum(COVER_KEYS).default("grass"),
  defaultTimeLimitSec: TimeLimitSchema.default(null),
  questions: z
    .array(ContentQuestionSchema)
    .min(QUESTION_RULES.minQuestions)
    .max(QUESTION_RULES.maxQuestions),
});

export const QuizFileSchema = z.object({
  category: z.enum(CATEGORY_IDS),
  quizzes: z.array(ContentQuizSchema).min(1),
});

export type QuizFile = z.infer<typeof QuizFileSchema>;
export type ContentQuiz = QuizFile["quizzes"][number];

export interface ContentFileInput {
  fileName: string; // e.g. "mobs.json"
  json: unknown;
}

/** Validates every content file plus the cross-file rules. Pure, so tests and scripts share it. */
export function validateContentFiles(files: ContentFileInput[]): {
  errors: string[];
  parsed: QuizFile[];
} {
  const errors: string[] = [];
  const parsed: QuizFile[] = [];
  const slugOwners = new Map<string, string>();

  for (const file of files) {
    const result = QuizFileSchema.safeParse(file.json);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`${file.fileName}: ${issue.path.map(String).join(".")}: ${issue.message}`);
      }
      continue;
    }
    if (file.fileName !== `${result.data.category}.json`) {
      errors.push(`${file.fileName}: file name must be "${result.data.category}.json".`);
    }
    for (const quiz of result.data.quizzes) {
      const owner = slugOwners.get(quiz.slug);
      if (owner) errors.push(`${file.fileName}: slug "${quiz.slug}" is already used in ${owner}.`);
      else slugOwners.set(quiz.slug, file.fileName);
    }
    parsed.push(result.data);
  }
  return { errors, parsed };
}
