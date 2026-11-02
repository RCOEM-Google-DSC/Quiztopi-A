import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { QuizSummary } from "@/types/domain";
import { QuizCard } from "./QuizCard";

export function QuizGrid({ quizzes, empty }: { quizzes: QuizSummary[]; empty?: ReactNode }) {
  if (quizzes.length === 0) {
    return (
      empty ?? (
        <EmptyState title="No quizzes here yet" description="Try another category or difficulty." />
      )
    );
  }
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {quizzes.map((quiz) => (
        <li key={quiz.id}>
          <QuizCard quiz={quiz} />
        </li>
      ))}
    </ul>
  );
}

export function QuizGridSkeleton() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i}>
          <Skeleton className="h-56" />
        </li>
      ))}
    </ul>
  );
}
