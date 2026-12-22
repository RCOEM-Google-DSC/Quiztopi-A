"use client";

import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";

const ROTATING_WORDS = ["code", "solve", "debug", "ship", "refactor", "ace"];

export function RollingWord() {
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const nextRef = useRef<HTMLSpanElement>(null);
  const isRollingRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const currentEl = currentRef.current;
    const nextEl = nextRef.current;
    const containerEl = containerRef.current;

    if (currentEl && nextEl) {
      gsap.set(currentEl, { y: 0, yPercent: 0, opacity: 1 });
      gsap.set(nextEl, { y: 0, yPercent: 100, opacity: 0 });
    }

    const handleRoll = () => {
      if (isRollingRef.current || document.hidden) return;
      if (!currentEl || !nextEl || !containerEl) return;

      isRollingRef.current = true;

      const nextIndex = (index + 1) % ROTATING_WORDS.length;
      const incomingWord = ROTATING_WORDS[nextIndex];
      const futureWord = ROTATING_WORDS[(nextIndex + 1) % ROTATING_WORDS.length];

      nextEl.textContent = incomingWord;
      gsap.set(nextEl, { y: 0, yPercent: 100, opacity: 0 });

      const startW = currentEl.offsetWidth;
      const endW = nextEl.offsetWidth;

      gsap.killTweensOf([currentEl, nextEl, containerEl]);

      const tl = gsap.timeline({
        onComplete: () => {
          currentEl.textContent = incomingWord;
          nextEl.textContent = futureWord;
          gsap.set(currentEl, { y: 0, yPercent: 0, opacity: 1 });
          gsap.set(nextEl, { y: 0, yPercent: 100, opacity: 0 });
          if (containerEl) containerEl.style.width = "auto";
          setIndex(nextIndex);
          isRollingRef.current = false;
        },
      });

      tl.fromTo(
        currentEl,
        { y: 0, yPercent: 0, opacity: 1 },
        {
          yPercent: -100,
          opacity: 0,
          duration: 0.45,
          ease: "power2.inOut",
        },
        0
      );

      tl.fromTo(
        nextEl,
        { y: 0, yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power2.inOut",
        },
        0
      );

      if (startW !== endW) {
        tl.fromTo(
          containerEl,
          { width: startW },
          { width: endW, duration: 0.45, ease: "power2.inOut" },
          0
        );
      }
    };

    timerRef.current = setInterval(handleRoll, 2400);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (currentEl && nextEl && containerEl) {
        gsap.killTweensOf([currentEl, nextEl, containerEl]);
      }
    };
  }, [index]);

  const currentWord = ROTATING_WORDS[index];
  const nextWord = ROTATING_WORDS[(index + 1) % ROTATING_WORDS.length];

  return (
    <span className="inline-flex items-baseline whitespace-nowrap select-none">
      <span className="inline-block">it&nbsp;(</span>
      <span
        ref={containerRef}
        className="relative inline-block h-[1.05em] overflow-hidden align-baseline text-left"
      >
        <span
          ref={currentRef}
          className="inline-block whitespace-nowrap font-bold tracking-tight text-[#f3cf68] will-change-transform"
          style={{
            textShadow: "0 0 18px rgba(243, 207, 104, 0.35)",
          }}
        >
          {currentWord}
        </span>

        <span
          ref={nextRef}
          aria-hidden="true"
          className="absolute left-0 top-0 inline-block whitespace-nowrap font-bold tracking-tight text-[#f3cf68] will-change-transform pointer-events-none"
          style={{
            textShadow: "0 0 18px rgba(243, 207, 104, 0.35)",
          }}
        >
          {nextWord}
        </span>
      </span>

      <span className="inline-block w-[10px] h-[0.72em] bg-[#f3cf68] ml-2 animate-[pulse_1s_infinite] align-baseline shadow-[0_0_10px_rgba(243,207,104,0.5)]" />
      <span className="inline-block">)</span>
    </span>
  );
}

