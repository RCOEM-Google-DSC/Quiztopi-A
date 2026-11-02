import type { Metadata } from "next";
import { Suspense } from "react";
import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";
import { QuizFilters } from "@/features/quizzes/components/QuizFilters";
import { QuizGrid } from "@/features/quizzes/components/QuizGrid";
import { listCategories, listQuizzes } from "@/features/quizzes/queries";
import type { Difficulty } from "@/types/domain";

export const metadata: Metadata = { title: "Quizzes" };

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

function one(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

export default async function QuizzesPage({ searchParams }: PageProps<"/quizzes">) {
  const params = await searchParams;
  const difficulty = one(params.difficulty);
  const tab = one(params.tab) === "community" ? "community" : "library";
  const page = Number(one(params.page) ?? "1") || 1;

  const [categories, result] = await Promise.all([
    listCategories(),
    listQuizzes({
      categoryId: one(params.category),
      difficulty: DIFFICULTIES.includes(difficulty as Difficulty)
        ? (difficulty as Difficulty)
        : undefined,
      search: one(params.q),
      tab,
      page,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize));

  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === "string" && key !== "page") query.set(key, value);
    }
    query.set("page", String(target));
    return `${routes.quizzes}?${query.toString()}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-pixel text-lg text-shadow-pixel sm:text-2xl">Choose a quiz</h1>
          <p className="mt-2 font-body text-sm opacity-80">
            {result.total} {tab === "library" ? "library" : "community"} quizzes
          </p>
        </div>
        <PixelButton href={routes.builderNew} variant="gold" size="sm">
          Build your own
        </PixelButton>
      </div>
      <Suspense>
        <QuizFilters categories={categories} />
      </Suspense>
      <QuizGrid quizzes={result.items} />
      {pages > 1 ? (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3">
          {result.page > 1 ? (
            <PixelButton href={pageHref(result.page - 1)} size="sm">
              Previous
            </PixelButton>
          ) : null}
          <span className="text-xs">
            Page {result.page} of {pages}
          </span>
          {result.page < pages ? (
            <PixelButton href={pageHref(result.page + 1)} size="sm">
              Next
            </PixelButton>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
