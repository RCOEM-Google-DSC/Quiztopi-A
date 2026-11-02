import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "inventory" | "dark" | "planks" | "stone";

const variantClasses: Record<Variant, string> = {
  inventory: "bg-panel text-ink",
  dark: "bg-obsidian/90 text-white",
  planks: "texture-planks text-ink",
  stone: "texture-stone text-white",
};

interface PixelPanelProps {
  title?: ReactNode;
  actions?: ReactNode;
  variant?: Variant;
  as?: "section" | "div" | "article";
  className?: string;
  children: ReactNode;
}

/** Bevelled container in the style of an inventory window. */
export function PixelPanel({
  title,
  actions,
  variant = "inventory",
  as: Tag = "section",
  className,
  children,
}: PixelPanelProps) {
  return (
    <Tag
      className={cn(
        "p-4 shadow-pixel pixel-bevel pixel-outline sm:p-5",
        variantClasses[variant],
        className,
      )}
    >
      {title || actions ? (
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title ? (
            <h2 className="font-pixel text-sm leading-relaxed sm:text-base">{title}</h2>
          ) : null}
          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </header>
      ) : null}
      {children}
    </Tag>
  );
}
