"use client";

import { useEffect, useRef } from "react";

export function MagneticCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (document.getElementById("cursor-well-active")) return;
    const node = ref.current;
    const text = label.current;
    if (!node || !text) return;
    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      const source = event.target instanceof HTMLElement ? event.target : null;
      const value = source?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
      text.textContent = value;
      node.dataset.state = value ? "label" : "dot";
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.38;
      current.y += (target.y - current.y) * 0.38;
      node.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-state="dot"
      className="pointer-events-none fixed left-0 top-0 z-[999999] hidden items-center justify-center rounded-full transition-[width,height,background-color,border-color,box-shadow] duration-200 cubic-bezier(0.16,1,0.3,1) data-[state=dot]:h-3 data-[state=dot]:w-3 data-[state=dot]:bg-white data-[state=dot]:shadow-[0_0_10px_rgba(255,255,255,0.9),0_0_0_1.5px_rgba(0,0,0,0.3)] data-[state=label]:h-12 data-[state=label]:w-12 data-[state=label]:bg-black/65 dark:data-[state=label]:bg-white/25 data-[state=label]:backdrop-blur-md data-[state=label]:border data-[state=label]:border-white/40 data-[state=label]:text-white data-[state=label]:shadow-[0_10px_25px_rgba(0,0,0,0.35)] [@media(pointer:fine)]:flex"
    >
      <span ref={label} className="text-[9px] font-mono font-bold uppercase tracking-wider select-none" />
    </div>
  );
}
