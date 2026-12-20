"use client";

interface YouFloatingPillProps {
  rank: number | null;
  totalXp?: number | null;
  isVisible: boolean;
  onClick: () => void;
}

export function YouFloatingPill({
  rank,
  totalXp = null,
  isVisible,
  onClick,
}: YouFloatingPillProps) {
  if (!rank) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      style={{
        transform: isVisible ? "translate3d(-50%, 0, 0)" : "translate3d(-50%, 24px, 0)",
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? "auto" : "none",
      }}
    >
      <button
        type="button"
        onClick={onClick}
        data-cursor="SCROLL"
        className="inline-flex items-center gap-2 rounded-full border border-[#c9893a]/50 bg-[var(--bg)]/95 px-4 py-2 text-xs font-mono text-[var(--fg)] backdrop-blur-md transition-colors duration-300 hover:border-[#c9893a] hover:bg-[#c9893a]/15 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c9893a] shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
      >
        <span>
          Your rank: #{rank}
          {totalXp !== null && totalXp !== undefined
            ? ` · ${totalXp.toLocaleString()} XP`
            : ""}
        </span>
        <span className="text-[11px] text-[#c9893a]">↑</span>
      </button>
    </div>
  );
}
