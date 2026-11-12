"use client";

interface YouFloatingPillProps {
  rank: number | null;
  isVisible: boolean;
  onClick: () => void;
}

export function YouFloatingPill({ rank, isVisible, onClick }: YouFloatingPillProps) {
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
        onClick={onClick}
        data-cursor="SCROLL"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--fg)]/15 bg-[var(--bg)]/90 px-4 py-1.5 text-xs font-mono text-[var(--fg)]/75 backdrop-blur-md transition-colors duration-300 hover:border-[var(--fg)]/35 hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--fg)]/50 shadow-sm"
      >
        <span>You are #{String(rank).padStart(2, "0")}</span>
        <span className="text-[10px] text-[#c9893a]">↑</span>
      </button>
    </div>
  );
}
