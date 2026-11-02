"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function RootError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="max-w-lg bg-obsidian/90 pixel-bevel pixel-outline">
        <ErrorState onRetry={reset} />
      </div>
    </main>
  );
}
