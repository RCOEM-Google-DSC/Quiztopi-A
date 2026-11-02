"use client";

import { PixelButton } from "@/components/ui/PixelButton";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { ErrorState } from "@/components/ui/ErrorState";
import { routes } from "@/config/routes";

export default function GameError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PixelPanel variant="dark" className="mx-auto max-w-xl">
      <ErrorState
        title="A creeper-sized bug"
        message="Something went wrong loading this page."
        onRetry={reset}
      />
      <div className="flex justify-center pb-2">
        <PixelButton href={routes.quizzes} size="sm">
          Back to quizzes
        </PixelButton>
      </div>
    </PixelPanel>
  );
}
