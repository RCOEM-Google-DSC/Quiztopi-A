"use client";

import { useEffect, useRef, useState } from "react";

export function CursorWell() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [shockwaves, setShockwaves] = useState<{ id: number; x: number; y: number }[]>([]);

  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    let frameId = 0;
    let isTicking = false;

    const tick = () => {
      const dx = mousePos.current.x - ringPos.current.x;
      const dy = mousePos.current.y - ringPos.current.y;

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        ringPos.current.x += dx * 0.35;
        ringPos.current.y += dy * 0.35;
        ring.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
        frameId = requestAnimationFrame(tick);
      } else {
        ringPos.current.x = mousePos.current.x;
        ringPos.current.y = mousePos.current.y;
        ring.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
        isTicking = false;
      }
    };

    const startTick = () => {
      if (isTicking) return;
      isTicking = true;
      frameId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (mousePos.current.x < 0) {
        ringPos.current.x = e.clientX;
        ringPos.current.y = e.clientY;
      }
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;

      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      startTick();

      const rawTarget = e.target as Element | null;
      const target =
        rawTarget instanceof Element
          ? rawTarget
          : (rawTarget as Node | null)?.parentElement instanceof Element
          ? ((rawTarget as unknown as Node).parentElement as Element)
          : null;

      const cursorEl = target?.closest?.("[data-cursor]") ?? null;
      const cursorVal = cursorEl?.getAttribute("data-cursor") ?? "";

      if (label.textContent !== cursorVal) {
        label.textContent = cursorVal;
        ring.dataset.state = cursorVal ? "label" : "default";
      }
    };

    const handleShockwaveEvent = () => {
      const id = Date.now();
      const x = mousePos.current.x > 0 ? mousePos.current.x : window.innerWidth / 2;
      const y = mousePos.current.y > 0 ? mousePos.current.y : window.innerHeight / 2;
      setShockwaves((prev) => [...prev, { id, x, y }]);
      setTimeout(() => {
        setShockwaves((prev) => prev.filter((s) => s.id !== id));
      }, 1200);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerover", onPointerMove, { passive: true });
    window.addEventListener("quizcraft:shockwave", handleShockwaveEvent);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerover", onPointerMove);
      window.removeEventListener("quizcraft:shockwave", handleShockwaveEvent);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div id="cursor-well-active">
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[999999] hidden rounded-full bg-white [@media(pointer:fine)]:block w-2.5 h-2.5 shadow-[0_0_12px_#ffffff,0_0_24px_#4FB3D4,0_0_0_1px_rgba(0,0,0,0.6)] will-change-transform"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />

      <div
        ref={ringRef}
        data-state="default"
        className="pointer-events-none fixed left-0 top-0 z-[999998] hidden items-center justify-center rounded-full w-14 h-14 border border-white/50 bg-[#0d0d0f]/90 backdrop-blur-md shadow-[0_12px_30px_rgba(0,0,0,0.5)] transition-opacity duration-150 ease-out [@media(pointer:fine)]:flex data-[state=default]:opacity-0 data-[state=label]:opacity-100 will-change-transform"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <span
          ref={labelRef}
          className="text-[9px] font-mono font-black uppercase tracking-wider text-white select-none"
        />
      </div>

      {shockwaves.map((s) => (
        <div
          key={s.id}
          className="pointer-events-none fixed z-[999990] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4FB3D4] animate-[shockwave_1.2s_cubic-bezier(0.16,1,0.3,1)_forwards]"
          style={{ left: s.x, top: s.y }}
        />
      ))}
    </div>
  );
}
