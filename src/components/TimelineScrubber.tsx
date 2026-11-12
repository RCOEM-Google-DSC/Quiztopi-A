"use client";

import { useRef, type PointerEvent, type KeyboardEvent } from "react";

type Props = {
  total: number;
  index: number;
  seconds: number;
  onSelect: (index: number) => void;
  className?: string;
};

const formatTimer = (value: number) => {
  const totalSeconds = Math.max(0, value);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const tenths = Math.floor((totalSeconds % 1) * 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
};

export function TimelineScrubber({ total, index, seconds, onSelect, className = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const pick = (clientX: number) => {
    const node = track.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (clientX - rect.left) / rect.width));
    const snapIndex = Math.min(total - 1, Math.max(0, Math.floor(ratio * total)));
    onSelect(snapIndex);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    pick(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) pick(event.clientX);
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onSelect(Math.max(0, index - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      onSelect(Math.min(total - 1, index + 1));
    }
  };

  return (
    <div
      ref={track}
      data-cursor="SCRUB"
      role="slider"
      aria-label="Question Timeline"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={index + 1}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`tape relative h-12 w-full touch-none select-none rounded-lg border border-white/10 bg-white/[0.02] my-3 flex items-center outline-none focus-visible:ring-1 focus-visible:ring-white/50 cursor-pointer ${className}`}
    >
      <div className="absolute inset-x-0 h-px bg-white/10" />

      {Array.from({ length: total }).map((_, i) => {
        const leftPercent = ((i + 0.5) / Math.max(1, total)) * 100;
        const isCurrent = i === index;
        return (
          <div
            key={i}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
            style={{ left: `${leftPercent}%` }}
          >
            <div
              className={`w-1 rounded-full transition-all duration-200 ${
                isCurrent ? "h-4 bg-white" : "h-2 bg-white/25"
              }`}
            />
            <span
              className={`text-[9px] font-mono mt-1 transition-opacity ${
                isCurrent ? "text-white opacity-100 font-bold" : "text-white/40 opacity-60"
              }`}
            >
              Q{i + 1}
            </span>
          </div>
        );
      })}

      <div
        className="absolute inset-y-0 w-px bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)] transition-[left] duration-200 pointer-events-none"
        style={{ left: `${((index + 0.5) / Math.max(1, total)) * 100}%` }}
      >
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-mono font-bold tabular-nums text-black shadow-md whitespace-nowrap">
          {formatTimer(seconds)}
        </span>
      </div>
    </div>
  );
}
