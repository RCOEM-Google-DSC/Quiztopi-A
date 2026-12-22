"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { RollingWord } from "./RollingWord";

export function Headline() {
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    if (document.documentElement.classList.contains("intro")) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        [line1Ref.current, line2Ref.current],
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          delay: 0.3,
          ease: "power2.out",
          stagger: 0.08,
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="hero-headline font-pixel-display flex flex-col md:flex-row w-full items-start justify-between gap-6 text-white pointer-events-none">
      <div
        ref={line1Ref}
        className="hero-headline-line text-left font-semibold tracking-tighter leading-[0.88] text-[clamp(3.5rem,9.5vw,8.5rem)] drop-shadow-md"
      >
        <span className="block">Mastered</span>
        <span className="block">already</span>
      </div>

      <div
        ref={line2Ref}
        className="hero-headline-line text-left md:text-right font-semibold tracking-tighter leading-[0.88] text-[clamp(3.5rem,9.5vw,8.5rem)] drop-shadow-md"
      >
        <span className="block">Now test</span>
        <RollingWord />
      </div>
    </div>
  );
}
