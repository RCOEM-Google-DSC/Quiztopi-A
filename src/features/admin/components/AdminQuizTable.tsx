"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";
import type { ActionError, ActionResult } from "@/lib/action-result";
import type { QuizSummary } from "@/types/domain";
import { adminDeleteQuiz, adminSetOfficial, adminSetQuizStatus } from "../actions";

type Row = QuizSummary & { updatedAt: string };

export function AdminQuizTable({ quizzes }: { quizzes: Row[] }) {
  const router = useRouter();
  const [error, setError] = useState<ActionError | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult<unknown>>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    startTransition(async () => {
      const result = await action();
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
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-y-1.5 text-left">
          <thead className="text-[10px] uppercase opacity-70">
            <tr>
              <th className="px-3">Quiz</th>
              <th className="px-3">Author</th>
              <th className="px-3">Status</th>
              <th className="px-3">Questions</th>
              <th className="px-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => (
              <tr key={quiz.id} className="bg-ink/60">
                <td className="px-3 py-2">
                  <Link
                    href={routes.builderEdit(quiz.id)}
                    className="font-body font-semibold hover:underline"
                  >
                    {quiz.title}
                  </Link>
                  {quiz.isOfficial ? (
                    <Badge tone="official" className="ml-2">
                      Official
                    </Badge>
                  ) : null}
                </td>
                <td className="px-3 py-2 text-xs">{quiz.author?.displayName ?? "Library"}</td>
                <td className="px-3 py-2">
                  <Badge tone={quiz.status === "published" ? "published" : "draft"}>
                    {quiz.status}
                  </Badge>
                </td>
                <td className="px-3 py-2 text-xs">{quiz.questionCount}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1.5">
                    <PixelButton
                      size="sm"
                      disabled={pending}
                      onClick={() =>
                        run(() =>
                          adminSetQuizStatus({
                            quizId: quiz.id,
                            status: quiz.status === "published" ? "draft" : "published",
                          }),
                        )
                      }
                    >
                      {quiz.status === "published" ? "Unpublish" : "Publish"}
                    </PixelButton>
                    <PixelButton
                      size="sm"
                      variant="gold"
                      disabled={pending}
                      onClick={() =>
                        run(() =>
                          adminSetOfficial({ quizId: quiz.id, isOfficial: !quiz.isOfficial }),
                        )
                      }
                    >
                      {quiz.isOfficial ? "Unmark official" : "Mark official"}
                    </PixelButton>
                    <PixelButton
                      size="sm"
                      variant="danger"
                      disabled={pending}
                      onClick={() =>
                        run(() => adminDeleteQuiz({ quizId: quiz.id }), `Delete "${quiz.title}"?`)
                      }
                    >
                      Delete
                    </PixelButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
