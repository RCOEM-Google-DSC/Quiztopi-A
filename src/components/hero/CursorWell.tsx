"use client";

import { useEffect, useRef, useState } from "react";

export function CursorWell() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [shockwaves, setShockwaves] = useState<{ id: number; x: number; y: number }[]>([]);

  const mousePos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const dot = dotRef.current;
    if (!dot) return;

    const onPointerMove = (e: PointerEvent) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;

      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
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
    };
  }, []);

  return (
    <div id="cursor-well-active">
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[999999] hidden rounded-full bg-white [@media(pointer:fine)]:block w-2.5 h-2.5 shadow-[0_0_12px_#ffffff,0_0_24px_#4FB3D4,0_0_0_1px_rgba(0,0,0,0.6)] will-change-transform"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      />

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
