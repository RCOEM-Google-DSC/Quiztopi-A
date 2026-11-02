"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";
import type { ActionError } from "@/lib/action-result";
import { formatDate } from "@/lib/utils";
import type { QuizSummary } from "@/types/domain";
import { deleteQuiz } from "../actions";

export function MyQuizList({ quizzes }: { quizzes: (QuizSummary & { updatedAt: string })[] }) {
  const router = useRouter();
  const [error, setError] = useState<ActionError | null>(null);
  const [pending, startTransition] = useTransition();

  if (quizzes.length === 0) {
    return (
      <EmptyState
        title="You haven't built a quiz yet"
        description="Make your own quiz, publish it, and get your own leaderboard."
        action={
          <PixelButton href={routes.builderNew} variant="gold" size="sm">
            New quiz
          </PixelButton>
        }
      />
    );
  }

  function remove(quizId: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    startTransition(async () => {
      const result = await deleteQuiz({ quizId });
      if (result.ok) {
        setError(null);
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <FormMessage error={error} />
      <ul className="flex flex-col gap-2">
        {quizzes.map((quiz) => (
          <li
            key={quiz.id}
            className="flex flex-wrap items-center gap-3 bg-ink/60 px-3 py-3 outline outline-2 outline-black"
          >
            <Link
              href={routes.builderEdit(quiz.id)}
              className="min-w-0 flex-1 truncate font-body font-semibold hover:underline"
            >
              {quiz.title}
            </Link>
            <Badge tone={quiz.status === "published" ? "published" : "draft"}>{quiz.status}</Badge>
            <span className="text-[10px] uppercase opacity-70">{quiz.questionCount} questions</span>
            <span className="text-[10px] opacity-70">Edited {formatDate(quiz.updatedAt)}</span>
            <div className="flex gap-2">
              <PixelButton href={routes.builderEdit(quiz.id)} size="sm">
                Edit
              </PixelButton>
              {quiz.status === "draft" ? (
                <PixelButton
                  size="sm"
                  variant="danger"
                  disabled={pending}
                  onClick={() => remove(quiz.id, quiz.title)}
                >
                  Delete
                </PixelButton>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
