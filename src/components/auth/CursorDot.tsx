"use client";

import React, { useEffect, useRef } from "react";

export function CursorDot() {
  const dotRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const dot = dotRef.current;
    const label = textRef.current;
    if (!dot || !label) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let frameId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const targetElement = e.target instanceof HTMLElement ? e.target : null;
      const cursorVal =
        targetElement?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor || "";

      label.textContent = cursorVal;
      dot.dataset.state = cursorVal ? "badge" : "dot";
    };

    const render = () => {
      currentX += (targetX - currentX) * 0.35;
      currentY += (targetY - currentY) * 0.35;
      dot.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      frameId = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    frameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      data-state="dot"
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-150 data-[state=dot]:h-2.5 data-[state=dot]:w-2.5 data-[state=dot]:bg-white data-[state=badge]:h-11 data-[state=badge]:w-11 data-[state=badge]:bg-[#121216] data-[state=badge]:border data-[state=badge]:border-[#4FB3D4] data-[state=badge]:text-[#4FB3D4] [@media(pointer:fine)]:flex"
    >
      <span
        ref={textRef}
        className="font-mono text-[9px] font-bold uppercase tracking-wider select-none"
      />
    </div>
  );
}
