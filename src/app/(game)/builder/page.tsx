import type { Metadata } from "next";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { routes } from "@/config/routes";
import { MyQuizList } from "@/features/builder/components/MyQuizList";
import { getMyQuizzes } from "@/features/builder/queries";

export const metadata: Metadata = { title: "My quizzes" };

export default async function BuilderPage() {
  const quizzes = await getMyQuizzes();
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-pixel text-lg text-shadow-pixel sm:text-2xl">My quizzes</h1>
        <PixelButton href={routes.builderNew} variant="gold">
          New quiz
        </PixelButton>
      </div>
      <PixelPanel variant="dark">
        <MyQuizList quizzes={quizzes} />
      </PixelPanel>
    </div>
  );
}
