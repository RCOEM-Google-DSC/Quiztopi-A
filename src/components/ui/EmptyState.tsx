import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/** Friendly "nothing here yet" panel. */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 border-4 border-dashed border-stone-light/50 px-6 py-10 text-center",
        className,
      )}
    >
      <div aria-hidden className="size-10 texture-grass outline outline-2 outline-black" />
      <p className="font-pixel text-xs leading-relaxed sm:text-sm">{title}</p>
      {description ? <p className="max-w-md font-body text-sm opacity-80">{description}</p> : null}
      {action}
    </div>
  );
}
