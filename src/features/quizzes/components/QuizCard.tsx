import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { QuizSummary } from "@/types/domain";

const coverClasses: Record<string, string> = {
  grass: "texture-grass",
  dirt: "texture-dirt",
  stone: "texture-stone",
  planks: "texture-planks",
  obsidian: "texture-obsidian",
};

export function QuizCard({ quiz }: { quiz: QuizSummary }) {
  return (
    <Link
      href={routes.quiz(quiz.id)}
      className="group flex h-full flex-col bg-panel text-ink shadow-pixel pixel-bevel pixel-outline transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
    >
      <div
        aria-hidden
        className={cn(
          "h-20 border-b-4 border-black",
          coverClasses[quiz.cover] ?? coverClasses.grass,
        )}
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={quiz.difficulty}>{quiz.difficulty}</Badge>
          {quiz.isOfficial ? <Badge tone="official">Official</Badge> : null}
          <Badge tone="neutral">{quiz.categoryName}</Badge>
        </div>
        <h3 className="font-pixel text-xs leading-relaxed group-hover:underline sm:text-sm">
          {quiz.title}
        </h3>
        {quiz.description ? (
          <p className="line-clamp-2 font-body text-sm text-stone-dark">{quiz.description}</p>
        ) : null}
        <p className="mt-auto text-[10px] text-stone-dark uppercase">
          {quiz.questionCount} questions
          {quiz.author ? ` · by ${quiz.author.displayName}` : ""}
        </p>
      </div>
    </Link>
  );
}
