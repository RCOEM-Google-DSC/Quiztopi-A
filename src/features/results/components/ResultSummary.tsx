import { Badge } from "@/components/ui/Badge";
import { HeartBar } from "@/components/ui/HeartBar";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { getMode } from "@/lib/game/modes";
import { formatScore } from "@/lib/utils";
import type { AttemptResult } from "@/types/domain";

const headline: Record<AttemptResult["status"], string> = {
  finished: "Quiz complete!",
  died: "You died!",
  abandoned: "Attempt abandoned",
};

export function ResultSummary({ result }: { result: AttemptResult }) {
  const mode = getMode(result.mode);
  const accuracy = result.answers.length
    ? Math.round((result.correctCount / result.answers.length) * 100)
    : 0;

  return (
    <PixelPanel variant="dark" className="flex flex-col gap-5 text-center">
      <div className="flex flex-col items-center gap-2">
        <p className="text-[10px] uppercase opacity-70">{result.quiz.title}</p>
        <h1 className="font-pixel text-lg text-shadow-pixel sm:text-2xl">
          {headline[result.status]}
        </h1>
        <div className="flex flex-wrap justify-center gap-2">
          <Badge tone={result.quiz.difficulty}>{result.quiz.difficulty}</Badge>
          <Badge tone={result.mode === "hard" ? "hard" : "neutral"}>
            {mode?.label ?? result.mode} mode
          </Badge>
          {result.isNewBest ? <Badge tone="official">New best!</Badge> : null}
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-3">
        <div className="bg-ink/60 p-3 outline outline-2 outline-black">
          <dt className="text-[10px] uppercase opacity-70">Score</dt>
          <dd className="mt-1 text-lg text-gold">{formatScore(result.score)}</dd>
        </div>
        <div className="bg-ink/60 p-3 outline outline-2 outline-black">
          <dt className="text-[10px] uppercase opacity-70">Correct</dt>
          <dd className="mt-1 text-lg text-xp">
            {result.correctCount}/{result.total}
          </dd>
        </div>
        <div className="bg-ink/60 p-3 outline outline-2 outline-black">
          <dt className="text-[10px] uppercase opacity-70">Accuracy</dt>
          <dd className="mt-1 text-lg">{accuracy}%</dd>
        </div>
      </dl>
      {result.livesRemaining !== null && mode?.rules.lives ? (
        <div className="flex justify-center">
          <HeartBar lives={result.livesRemaining} maxLives={mode.rules.lives} />
        </div>
      ) : null}
    </PixelPanel>
  );
}
