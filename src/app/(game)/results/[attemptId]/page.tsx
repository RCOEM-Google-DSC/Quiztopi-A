import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { routes } from "@/config/routes";
import { ModePicker } from "@/features/quizzes/components/ModePicker";
import { AnswerReviewList } from "@/features/results/components/AnswerReviewList";
import { ResultSummary } from "@/features/results/components/ResultSummary";
import { getAttemptResult } from "@/features/results/queries";

export const metadata: Metadata = { title: "Results" };

export default async function ResultsPage({ params }: PageProps<"/results/[attemptId]">) {
  const { attemptId } = await params;
  const result = await getAttemptResult(attemptId);
  if (!result) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <ResultSummary result={result} />
      <div className="flex flex-wrap justify-center gap-3">
        <PixelButton href={routes.quiz(result.quiz.id)} variant="gold">
          Quiz leaderboard
        </PixelButton>
        <PixelButton href={routes.quizzes}>More quizzes</PixelButton>
      </div>
      <PixelPanel title="Play again" variant="dark">
        <ModePicker quizId={result.quiz.id} defaultMode={result.mode} />
      </PixelPanel>
      <section className="flex flex-col gap-4">
        <h2 className="font-pixel text-sm text-shadow-pixel">Your answers</h2>
        <AnswerReviewList answers={result.answers} />
      </section>
    </div>
  );
}
