import { cn } from "@/lib/utils";

interface XpBarProps {
  value: number;
  max: number;
  label: string; // read by screen readers, e.g. "Question progress"
  showText?: boolean;
  className?: string;
}

/** Green XP-style progress bar. */
export function XpBar({ value, max, label, showText = true, className }: XpBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="relative h-4 flex-1 bg-ink outline outline-2 outline-black"
      >
        <div
          className="h-full bg-xp shadow-[inset_0_-4px_0_0_var(--color-xp-dark)] transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      {showText ? (
        <span className="min-w-12 text-right text-xs text-xp text-shadow-pixel">
          {value}/{max}
        </span>
      ) : null}
    </div>
  );
}
