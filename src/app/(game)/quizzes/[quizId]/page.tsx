import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { GAME_CONFIG } from "@/config/game";
import { LiveLeaderboard } from "@/features/leaderboard/components/LiveLeaderboard";
import { getQuizLeaderboard } from "@/features/leaderboard/queries";
import { ModePicker } from "@/features/quizzes/components/ModePicker";
import { getQuiz } from "@/features/quizzes/queries";
import { requireUser } from "@/lib/auth/guards";
import { listModes } from "@/lib/game/modes";

export async function generateMetadata({
  params,
}: PageProps<"/quizzes/[quizId]">): Promise<Metadata> {
  const quiz = await getQuiz((await params).quizId);
  return { title: quiz?.title ?? "Quiz" };
}

export default async function QuizDetailPage({ params }: PageProps<"/quizzes/[quizId]">) {
  const { quizId } = await params;
  const user = await requireUser();
  const quiz = await getQuiz(quizId);
  if (!quiz) notFound();

  const modes = listModes();
  const boards = await Promise.all(
    modes.map((mode) => getQuizLeaderboard(quiz.id, mode.id, GAME_CONFIG.leaderboard.topN)),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-6">
        <PixelPanel variant="dark" className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge tone={quiz.difficulty}>{quiz.difficulty}</Badge>
            {quiz.isOfficial ? <Badge tone="official">Official</Badge> : null}
            <Badge>{quiz.categoryName}</Badge>
            {quiz.status === "draft" ? <Badge tone="draft">Draft</Badge> : null}
          </div>
          <h1 className="font-pixel text-base leading-relaxed text-shadow-pixel sm:text-xl">
            {quiz.title}
          </h1>
          {quiz.description ? <p className="font-body opacity-90">{quiz.description}</p> : null}
          <p className="text-xs uppercase opacity-70">
            {quiz.questionCount} questions
            {quiz.author ? ` · by ${quiz.author.displayName} (${quiz.author.gameId})` : ""}
          </p>
        </PixelPanel>
        {quiz.status === "published" ? (
          <PixelPanel variant="dark" title="Ready?">
            <ModePicker quizId={quiz.id} />
          </PixelPanel>
        ) : (
          <PixelPanel variant="dark">
            <p className="font-body text-sm">
              This quiz is a draft. Publish it in the builder to play it.
            </p>
          </PixelPanel>
        )}
      </div>
      <div className="flex flex-col gap-6">
        {modes.map((mode, index) => (
          <LiveLeaderboard
            key={mode.id}
            scope={{ kind: "quiz", quizId: quiz.id, mode: mode.id }}
            initialRows={boards[index]}
            title={`${mode.label} leaderboard`}
            currentUserId={user.id}
            compact
          />
        ))}
      </div>
    </div>
  );
}
