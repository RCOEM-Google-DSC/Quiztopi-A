"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
};

export function ElasticButton({ children, tone = "light", className = "", onClick, type = "button" }: Props) {
  const ref = useRef<HTMLButtonElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-18, Math.min(18, (event.clientX - cx) * 0.35));
    const dy = Math.max(-12, Math.min(12, (event.clientY - cy) * 0.35));
    node.style.setProperty("--pull-x", `${dx}px`);
    node.style.setProperty("--pull-y", `${dy}px`);
    node.dataset.active = "true";
  };

  const onPointerLeave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--pull-x", "0px");
    node.style.setProperty("--pull-y", "0px");
    node.dataset.active = "false";
  };

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-cursor="CLICK"
      className={`elastic group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-6 text-sm font-medium select-none ${
        tone === "light"
          ? "bg-white text-black shadow-[0_1px_12px_rgba(255,255,255,0.25)]"
          : "border border-white/10 bg-white/5 text-white backdrop-blur-md hover:border-white/30"
      } ${className}`}
    >
      <span className="scrim pointer-events-none absolute inset-0 bg-black/15" />
      <span className="relative flex items-center gap-2">
        <span className="label inline-block">{children}</span>
        <span className="arrow inline-block text-base">→</span>
      </span>
    </button>
  );
}
