"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelInput } from "@/components/ui/PixelInput";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { PixelSelect } from "@/components/ui/PixelSelect";
import { GAME_CONFIG } from "@/config/game";
import { routes } from "@/config/routes";
import { fromZodError, type ActionError } from "@/lib/action-result";
import { COVER_KEYS } from "@/lib/content/quiz-file-schema";
import type {
  Category,
  QuestionDraft,
  QuizDraftInput,
  QuizForEdit,
  QuizStatus,
} from "@/types/domain";
import { saveQuiz } from "../actions";
import { quizDraftSchema } from "../schemas";
import { PublishToggle } from "./PublishToggle";
import { QuestionEditor } from "./QuestionEditor";

function blankQuestion(): QuestionDraft {
  return {
    prompt: "",
    options: [
      { id: "a", text: "" },
      { id: "b", text: "" },
      { id: "c", text: "" },
      { id: "d", text: "" },
    ],
    correctOptionId: "a",
    timeLimitSec: null,
    explanation: null,
  };
}

/** Errors for question i, with the "questions.i." prefix removed. */
function questionErrors(all: Record<string, string[]>, index: number): Record<string, string[]> {
  const prefix = `questions.${index}.`;
  return Object.fromEntries(
    Object.entries(all)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => [key.slice(prefix.length), value]),
  );
}

export function QuizEditor({
  initial,
  categories,
}: {
  initial: QuizForEdit;
  categories: Category[];
}) {
  const [draft, setDraft] = useState<QuizDraftInput>(() => ({
    quizId: initial.quizId,
    title: initial.title,
    description: initial.description,
    categoryId: initial.categoryId,
    difficulty: initial.difficulty,
    cover: initial.cover,
    defaultTimeLimitSec: initial.defaultTimeLimitSec,
    questions: initial.questions,
  }));
  const [status, setStatus] = useState<QuizStatus>(initial.status);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<ActionError | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fieldErrors = error?.fieldErrors ?? {};

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(changes: Partial<QuizDraftInput>) {
    setDraft((current) => ({ ...current, ...changes }));
    setDirty(true);
  }

  function updateQuestion(index: number, question: QuestionDraft) {
    update({ questions: draft.questions.map((q, i) => (i === index ? question : q)) });
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= draft.questions.length) return;
    const questions = [...draft.questions];
    [questions[index], questions[target]] = [questions[target], questions[index]];
    update({ questions });
  }

  function save() {
    const parsed = quizDraftSchema.safeParse(draft);
    if (!parsed.success) {
      setError(fromZodError(parsed.error).error);
      return;
    }
    startTransition(async () => {
      const result = await saveQuiz(parsed.data);
      if (result.ok) {
        setError(null);
        setDirty(false);
        setSavedAt(new Date().toLocaleTimeString());
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-pixel text-sm text-shadow-pixel sm:text-lg">Quiz builder</h1>
          <Badge tone={status === "published" ? "published" : "draft"}>{status}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {status === "published" ? (
            <PixelButton href={routes.quiz(draft.quizId)} size="sm">
              View
            </PixelButton>
          ) : null}
          <PublishToggle
            quizId={draft.quizId}
            status={status}
            disabled={dirty || pending}
            onChanged={(next) => {
              setStatus(next);
              setError(null);
            }}
            onError={setError}
          />
          <PixelButton variant="grass" onClick={save} loading={pending} disabled={!dirty && !error}>
            {dirty ? "Save" : "Saved"}
          </PixelButton>
        </div>
      </div>
      {dirty ? (
        <p className="text-xs text-gold">You have unsaved changes. Save before publishing.</p>
      ) : savedAt ? (
        <p className="text-xs text-xp">Saved at {savedAt}.</p>
      ) : null}
      <FormMessage error={error} />

      <PixelPanel variant="dark" title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PixelInput
              id="title"
              label="Title"
              value={draft.title}
              maxLength={GAME_CONFIG.quiz.titleMaxLength}
              onChange={(event) => update({ title: event.target.value })}
              errors={fieldErrors.title}
            />
          </div>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs uppercase">Description</span>
            <textarea
              rows={2}
              value={draft.description}
              maxLength={GAME_CONFIG.quiz.descriptionMaxLength}
              onChange={(event) => update({ description: event.target.value })}
              className="w-full bg-ink px-3 py-2 font-body text-base text-white pixel-bevel-pressed"
            />
          </label>
          <PixelSelect
            id="category"
            label="Category"
            value={draft.categoryId}
            onChange={(event) => update({ categoryId: event.target.value })}
            options={categories.map((category) => ({ value: category.id, label: category.name }))}
          />
          <PixelSelect
            id="difficulty"
            label="Difficulty"
            value={draft.difficulty}
            onChange={(event) =>
              update({ difficulty: event.target.value as QuizDraftInput["difficulty"] })
            }
            options={[
              { value: "easy", label: "Easy (10 pts)" },
              { value: "medium", label: "Medium (20 pts)" },
              { value: "hard", label: "Hard (30 pts)" },
            ]}
          />
          <PixelSelect
            id="cover"
            label="Cover"
            value={draft.cover}
            onChange={(event) => update({ cover: event.target.value })}
            options={COVER_KEYS.map((key) => ({ value: key, label: key }))}
          />
          <PixelInput
            id="defaultTimer"
            type="number"
            label="Default timer (seconds)"
            hint="Empty = untimed in Normal mode."
            min={GAME_CONFIG.timer.minSec}
            max={GAME_CONFIG.timer.maxSec}
            value={draft.defaultTimeLimitSec ?? ""}
            onChange={(event) =>
              update({
                defaultTimeLimitSec: event.target.value === "" ? null : Number(event.target.value),
              })
            }
            errors={fieldErrors.defaultTimeLimitSec}
          />
        </div>
      </PixelPanel>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-pixel text-xs sm:text-sm">
            Questions ({draft.questions.length}/{GAME_CONFIG.quiz.maxQuestions})
          </h2>
          <span className="text-[10px] opacity-70">
            At least {GAME_CONFIG.quiz.minQuestions} to publish
          </span>
        </div>
        {draft.questions.map((question, index) => (
          <QuestionEditor
            key={question.id ?? `new-${index}`}
            index={index}
            total={draft.questions.length}
            question={question}
            errors={questionErrors(fieldErrors, index)}
            onChange={(next) => updateQuestion(index, next)}
            onRemove={() => update({ questions: draft.questions.filter((_, i) => i !== index) })}
            onMove={(direction) => moveQuestion(index, direction)}
          />
        ))}
        {draft.questions.length < GAME_CONFIG.quiz.maxQuestions ? (
          <PixelButton
            onClick={() => update({ questions: [...draft.questions, blankQuestion()] })}
            className="self-start"
          >
            Add question
          </PixelButton>
        ) : null}
      </section>
      <Link href={routes.builder} className="text-xs underline">
        ← Back to my quizzes
      </Link>
    </div>
  );
}
