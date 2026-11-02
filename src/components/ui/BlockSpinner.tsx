import { cn } from "@/lib/utils";

/** Loading indicator: three bouncing blocks. */
export function BlockSpinner({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div role="status" className={cn("flex flex-col items-center gap-3", className)}>
      <div className="flex gap-2" aria-hidden>
        <span className="size-4 animate-block-bounce bg-grass outline outline-2 outline-black" />
        <span className="size-4 animate-block-bounce bg-dirt outline outline-2 outline-black [animation-delay:150ms]" />
        <span className="size-4 animate-block-bounce bg-stone outline outline-2 outline-black [animation-delay:300ms]" />
      </div>
      <span className="text-xs tracking-wider uppercase text-shadow-pixel">{label}…</span>
    </div>
  );
}
