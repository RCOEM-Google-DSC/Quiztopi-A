import { cn } from "@/lib/utils";

/** Grey placeholder block shown while content loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse bg-stone-dark/70", className)} />;
}
