import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  "easy" | "medium" | "hard" | "official" | "draft" | "published" | "danger" | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  easy: "bg-grass text-white",
  medium: "bg-gold text-ink",
  hard: "bg-redstone text-white",
  official: "bg-diamond text-ink",
  draft: "bg-stone-dark text-white",
  published: "bg-xp-dark text-white",
  danger: "bg-redstone-dark text-white",
  neutral: "bg-stone text-white",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] leading-4 tracking-wider uppercase outline outline-2 outline-black",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
