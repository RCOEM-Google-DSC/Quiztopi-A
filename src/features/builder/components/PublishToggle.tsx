"use client";

import { useTransition } from "react";
import { PixelButton } from "@/components/ui/PixelButton";
import type { ActionError } from "@/lib/action-result";
import type { QuizStatus } from "@/types/domain";
import { setQuizStatus } from "../actions";

interface PublishToggleProps {
  quizId: string;
  status: QuizStatus;
  disabled?: boolean;
  onChanged: (status: QuizStatus) => void;
  onError: (error: ActionError) => void;
}

/** Publish or unpublish, with a confirmation. The database also refuses to publish incomplete quizzes. */
export function PublishToggle({
  quizId,
  status,
  disabled,
  onChanged,
  onError,
}: PublishToggleProps) {
  const [pending, startTransition] = useTransition();
  const next: QuizStatus = status === "published" ? "draft" : "published";

  function toggle() {
    const question =
      next === "published"
        ? "Publish this quiz? Everyone will be able to play it."
        : "Unpublish this quiz? Players won't be able to start it any more.";
    if (!window.confirm(question)) return;
    startTransition(async () => {
      const result = await setQuizStatus({ quizId, status: next });
      if (result.ok) onChanged(result.data.status);
      else onError(result.error);
    });
  }

  return (
    <PixelButton
      variant={next === "published" ? "gold" : "stone"}
      onClick={toggle}
      loading={pending}
      disabled={disabled}
    >
      {next === "published" ? "Publish" : "Unpublish"}
    </PixelButton>
  );
}
