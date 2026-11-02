import { cn } from "@/lib/utils";
import type { AnswerResult } from "@/types/domain";

/** Short right/wrong banner after an answer. It never shows which option was correct. */
export function AnswerFeedback({
  result,
  heartLost,
}: {
  result: AnswerResult;
  heartLost: boolean;
}) {
  const text = result.isCorrect ? "Correct!" : result.timedOut ? "Too slow!" : "Wrong!";
  return (
    <div
      role="status"
      aria-live="assertive"
      className={cn(
        "flex flex-wrap items-center justify-center gap-3 px-4 py-3 text-center outline outline-3 outline-black",
        result.isCorrect ? "bg-grass" : "bg-redstone",
      )}
    >
      <span className="font-pixel text-sm text-shadow-pixel">{text}</span>
      {result.pointsAwarded > 0 ? (
        <span className="text-sm text-xp text-shadow-pixel">+{result.pointsAwarded} XP</span>
      ) : null}
      {heartLost ? <span className="text-sm text-shadow-pixel">-1 heart</span> : null}
    </div>
  );
}
