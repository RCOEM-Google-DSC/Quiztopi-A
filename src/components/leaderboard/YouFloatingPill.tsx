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
        className="inline-flex items-center gap-2 rounded-none border-2 border-[#f3cf68] bg-[#46151d] px-4 py-2.5 text-[10px] font-pixel uppercase tracking-[0.14em] text-[#f3cf68] backdrop-blur-md transition-colors duration-300 hover:border-[#f7dc84] hover:bg-[#46151d] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f7dc84] shadow-[3px_3px_0_0_rgba(0,0,0,0.6)]"
      >
        <span>
          Your rank: #{rank}
          {totalXp !== null && totalXp !== undefined
            ? ` · ${totalXp.toLocaleString()} XP`
            : ""}
        </span>
        <span className="text-[11px] text-[#f7dc84]">↑</span>
      </button>
    </div>
  );
}
