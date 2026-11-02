import { z } from "zod";
import { GAME_CONFIG } from "@/config/game";
import {
  CATEGORY_IDS,
  COVER_KEYS,
  DIFFICULTIES,
  OPTION_IDS,
  OptionsSchema,
  QUESTION_RULES,
  TimeLimitSchema,
} from "@/lib/content/quiz-file-schema";

const { quiz: limits } = GAME_CONFIG;

export const questionDraftSchema = z
  .object({
    id: z.uuid().optional(),
    prompt: z.string().trim().min(1, "Write the question.").max(limits.promptMaxLength),
    options: OptionsSchema,
    correctOptionId: z.enum(OPTION_IDS),
    timeLimitSec: TimeLimitSchema,
    explanation: z.string().trim().max(limits.explanationMaxLength).nullable(),
  })
  .refine((question) => question.options.some((option) => option.id === question.correctOptionId), {
    message: "Pick which option is correct.",
    path: ["correctOptionId"],
  });

export const quizDraftSchema = z.object({
  quizId: z.uuid(),
  title: z.string().trim().min(3, "Use at least 3 characters.").max(limits.titleMaxLength),
  description: z.string().trim().max(limits.descriptionMaxLength),
  categoryId: z.enum(CATEGORY_IDS),
  difficulty: z.enum(DIFFICULTIES),
  cover: z.enum(COVER_KEYS),
  defaultTimeLimitSec: TimeLimitSchema,
  questions: z
    .array(questionDraftSchema)
    .max(
      QUESTION_RULES.maxQuestions,
      `A quiz can have at most ${QUESTION_RULES.maxQuestions} questions.`,
    ),
});

/** Stricter than a draft: what a quiz needs before it can be published. */
export const publishableQuizSchema = quizDraftSchema.extend({
  questions: quizDraftSchema.shape.questions.min(
    QUESTION_RULES.minQuestions,
    `Add at least ${QUESTION_RULES.minQuestions} questions before publishing.`,
  ),
});

export const createQuizSchema = z.object({
  title: z.string().trim().min(3, "Use at least 3 characters.").max(limits.titleMaxLength),
  categoryId: z.enum(CATEGORY_IDS),
  difficulty: z.enum(DIFFICULTIES),
});

export const quizIdSchema = z.object({ quizId: z.uuid() });
export const setStatusSchema = z.object({
  quizId: z.uuid(),
  status: z.enum(["draft", "published"]),
});
