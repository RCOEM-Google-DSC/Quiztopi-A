import { cn, formatDuration } from "@/lib/utils";
import type { AnswerReview } from "@/types/domain";

/** Every answered question with the player's choice and the correct one. */
export function AnswerReviewList({ answers }: { answers: AnswerReview[] }) {
  if (answers.length === 0) {
    return <p className="text-center font-body text-sm opacity-80">No questions were answered.</p>;
  }
  return (
    <ol className="flex flex-col gap-4">
      {answers.map((answer) => (
        <li
          key={answer.questionId}
          className={cn(
            "bg-panel p-4 text-ink pixel-bevel pixel-outline",
            answer.isCorrect ? "border-l-8 border-grass" : "border-l-8 border-redstone",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="font-body font-semibold">
              {answer.index + 1}. {answer.prompt}
            </p>
            <span className="text-[10px] text-stone-dark uppercase">
              {answer.isCorrect
                ? `+${answer.pointsAwarded} XP`
                : answer.timedOut
                  ? "Too slow"
                  : "Wrong"}
              {" · "}
              {formatDuration(answer.timeTakenMs)}
            </span>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {answer.options.map((option) => {
              const isCorrect = option.id === answer.correctOptionId;
              const isPicked = option.id === answer.selectedOptionId;
              return (
                <li
                  key={option.id}
                  className={cn(
                    "px-3 py-2 font-body text-sm outline outline-2 outline-black",
                    isCorrect && "bg-grass text-white",
                    isPicked && !isCorrect && "bg-redstone text-white",
                    !isCorrect && !isPicked && "bg-panel-light",
                  )}
                >
                  {option.text}
                  {isCorrect ? <span className="sr-only"> (correct answer)</span> : null}
                  {isPicked ? <span className="ml-2 text-[10px] uppercase">your pick</span> : null}
                </li>
              );
            })}
          </ul>
          {answer.explanation ? (
            <p className="mt-3 font-body text-sm text-stone-dark">{answer.explanation}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
