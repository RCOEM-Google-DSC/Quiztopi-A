"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import type { OptionId, PublicQuestion } from "@/types/domain";

interface QuestionCardProps {
  question: PublicQuestion;
  selected: OptionId | null;
  locked: boolean;
  verdict: "correct" | "wrong" | null; // shown only on the option the player picked
  onAnswer: (optionId: OptionId) => void;
}

/** The prompt and 2-4 answer buttons. Keys 1-4 answer too. */
export function QuestionCard({ question, selected, locked, verdict, onAnswer }: QuestionCardProps) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (locked || event.metaKey || event.ctrlKey || event.altKey) return;
      const option = question.options[Number(event.key) - 1];
      if (option) onAnswer(option.id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, question.options, onAnswer]);

  return (
    <div className="flex flex-col gap-5">
      <h2 className="font-body text-lg leading-snug font-semibold sm:text-2xl">
        {question.prompt}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const isSelected = selected === option.id;
          return (
            <li key={option.id}>
              <button
                type="button"
                disabled={locked}
                onClick={() => onAnswer(option.id)}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-4 text-left font-body text-base pixel-bevel pixel-outline transition-colors disabled:cursor-not-allowed",
                  !isSelected && "bg-stone text-white enabled:hover:bg-stone-light",
                  isSelected && verdict === null && "bg-gold text-ink",
                  isSelected && verdict === "correct" && "bg-grass text-white",
                  isSelected && verdict === "wrong" && "bg-redstone text-white",
                  locked && !isSelected && "opacity-60",
                )}
              >
                <span className="font-ui text-xs opacity-80">{index + 1}</span>
                <span>{option.text}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
