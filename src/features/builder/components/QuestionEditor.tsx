"use client";

import { PixelButton } from "@/components/ui/PixelButton";
import { GAME_CONFIG } from "@/config/game";
import { OPTION_IDS } from "@/lib/content/quiz-file-schema";
import { cn } from "@/lib/utils";
import type { OptionId, QuestionDraft } from "@/types/domain";

interface QuestionEditorProps {
  index: number;
  total: number;
  question: QuestionDraft;
  errors: Record<string, string[]>; // field errors for this question ("prompt", "options.1.text", ...)
  onChange: (question: QuestionDraft) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

const inputClass =
  "w-full bg-ink px-3 py-2 font-body text-base text-white pixel-bevel-pressed placeholder:text-stone-light";

/** One question: prompt, 2-4 options, which one is correct, an optional timer and explanation. */
export function QuestionEditor({
  index,
  total,
  question,
  errors,
  onChange,
  onRemove,
  onMove,
}: QuestionEditorProps) {
  const prefix = `q${index}`;
  const { maxOptions, minOptions } = GAME_CONFIG.quiz;

  function setOption(position: number, text: string) {
    onChange({
      ...question,
      options: question.options.map((option, i) => (i === position ? { ...option, text } : option)),
    });
  }

  function addOption() {
    if (question.options.length >= maxOptions) return;
    const id = OPTION_IDS[question.options.length];
    onChange({ ...question, options: [...question.options, { id, text: "" }] });
  }

  function removeOption(position: number) {
    if (question.options.length <= minOptions) return;
    // Re-letter the remaining options so ids stay a, b, c, d in order.
    const kept = question.options.filter((_, i) => i !== position);
    const relabelled = kept.map((option, i) => ({ ...option, id: OPTION_IDS[i] }));
    const oldCorrectIndex = question.options.findIndex((o) => o.id === question.correctOptionId);
    let correctIndex = oldCorrectIndex > position ? oldCorrectIndex - 1 : oldCorrectIndex;
    if (oldCorrectIndex === position || correctIndex < 0) correctIndex = 0;
    onChange({ ...question, options: relabelled, correctOptionId: OPTION_IDS[correctIndex] });
  }

  const fieldError = (key: string) => errors[key]?.join(" ");

  return (
    <fieldset className="flex flex-col gap-4 bg-ink/50 p-4 outline outline-2 outline-black">
      <legend className="sr-only">Question {index + 1}</legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-pixel text-xs">Question {index + 1}</span>
        <div className="flex gap-2">
          <PixelButton
            size="sm"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Move up"
          >
            ↑
          </PixelButton>
          <PixelButton
            size="sm"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Move down"
          >
            ↓
          </PixelButton>
          <PixelButton size="sm" variant="danger" onClick={onRemove}>
            Remove
          </PixelButton>
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs uppercase">Question</span>
        <textarea
          rows={2}
          value={question.prompt}
          maxLength={GAME_CONFIG.quiz.promptMaxLength}
          onChange={(event) => onChange({ ...question, prompt: event.target.value })}
          className={inputClass}
          placeholder="What do you want to ask?"
        />
        {fieldError("prompt") ? (
          <span role="alert" className="font-body text-xs text-redstone">
            {fieldError("prompt")}
          </span>
        ) : null}
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs uppercase">Options (choose the correct one)</span>
        {question.options.map((option, position) => (
          <div key={option.id} className="flex items-center gap-2">
            <input
              type="radio"
              name={`${prefix}-correct`}
              aria-label={`Option ${option.id.toUpperCase()} is correct`}
              checked={question.correctOptionId === option.id}
              onChange={() => onChange({ ...question, correctOptionId: option.id as OptionId })}
              className="size-5 accent-grass"
            />
            <span className="w-4 text-xs uppercase">{option.id}</span>
            <input
              value={option.text}
              maxLength={GAME_CONFIG.quiz.optionMaxLength}
              onChange={(event) => setOption(position, event.target.value)}
              aria-label={`Option ${option.id.toUpperCase()}`}
              className={cn(
                inputClass,
                fieldError(`options.${position}.text`) && "outline outline-2 outline-redstone",
              )}
            />
            <PixelButton
              size="sm"
              onClick={() => removeOption(position)}
              disabled={question.options.length <= minOptions}
              aria-label={`Remove option ${option.id.toUpperCase()}`}
            >
              ✕
            </PixelButton>
          </div>
        ))}
        {question.options.length < maxOptions ? (
          <PixelButton size="sm" onClick={addOption} className="self-start">
            Add option
          </PixelButton>
        ) : null}
        {fieldError("options") || fieldError("correctOptionId") ? (
          <span role="alert" className="font-body text-xs text-redstone">
            {fieldError("options") ?? fieldError("correctOptionId")}
          </span>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs uppercase">Timer (seconds)</span>
          <input
            type="number"
            min={GAME_CONFIG.timer.minSec}
            max={GAME_CONFIG.timer.maxSec}
            value={question.timeLimitSec ?? ""}
            placeholder="Quiz default"
            onChange={(event) =>
              onChange({
                ...question,
                timeLimitSec: event.target.value === "" ? null : Number(event.target.value),
              })
            }
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs uppercase">Explanation (shown on results)</span>
          <input
            value={question.explanation ?? ""}
            maxLength={GAME_CONFIG.quiz.explanationMaxLength}
            onChange={(event) => onChange({ ...question, explanation: event.target.value || null })}
            className={inputClass}
            placeholder="Optional"
          />
        </label>
      </div>
      {fieldError("timeLimitSec") ? (
        <span role="alert" className="font-body text-xs text-redstone">
          Timer: {fieldError("timeLimitSec")}
        </span>
      ) : null}
    </fieldset>
  );
}
