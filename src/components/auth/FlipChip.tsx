"use client";

import React from "react";

interface FlipChipProps {
  label: string;
  onClick: () => void;
  ariaLabel?: string;
}

export function FlipChip({ label, onClick, ariaLabel }: FlipChipProps) {
  return (
    <button
      type="button"
      data-cursor="FLIP"
      onClick={onClick}
      aria-label={ariaLabel || label}
      className="flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-0.5 text-[10px] font-mono font-bold tracking-wider text-white transition-colors focus:outline-none focus:ring-1 focus:ring-[#4FB3D4]"
    >
      <span>{label}</span>
    </button>
  );
}
