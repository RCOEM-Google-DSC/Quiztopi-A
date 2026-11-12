"use client";

import { useEffect, useRef } from "react";
import { MOTION_TIMINGS } from "@/lib/motion-config";

export function CursorSpotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = spotlightRef.current;
    if (!el) return;

    let frameId = 0;
    let isShown = false;

    const onPointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        if (!isShown) {
          el.style.opacity = "1";
          isShown = true;
        }
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      ref={spotlightRef}
      className="pointer-events-none fixed left-0 top-0 z-0 hidden rounded-full [@media(pointer:fine)]:block transition-opacity duration-500 opacity-0 will-change-transform"
      style={{
        width: `${MOTION_TIMINGS.spotlightRadius}px`,
        height: `${MOTION_TIMINGS.spotlightRadius}px`,
        background: "radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 45%, transparent 70%)",
        contain: "paint",
      }}
    />
  );
}
