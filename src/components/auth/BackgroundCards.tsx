"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function BackgroundCards() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 90, damping: 20 });
  const y = useSpring(rawY, { stiffness: 90, damping: 20 });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(media.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, []);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -16;
      const ny = (e.clientY / window.innerHeight - 0.5) * -16;
      rawX.set(Math.max(-8, Math.min(8, nx)));
      rawY.set(Math.max(-8, Math.min(8, ny)));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [reducedMotion, rawX, rawY]);

  return (
    <div
      aria-hidden="true"
      className="hidden lg:block pointer-events-none absolute inset-0 overflow-hidden z-0 select-none"
    >
      <motion.div
        style={{ x, y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.28 }}
        transition={{ duration: 0.9, delay: 0.08 }}
        className="absolute left-[-40px] bottom-[10%] w-[190px] h-[250px] rounded-[24px] bg-gradient-to-tr from-[#e11d48] to-[#fb7185] rotate-8"
      >
        <div className="absolute inset-[8px] rounded-[16px] border border-white/20" />
        <div className="p-4 font-mono text-[9px] uppercase tracking-widest text-white/70">
          C++20 · CONCEPTS
        </div>
      </motion.div>

      <motion.div
        style={{ x, y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.28 }}
        transition={{ duration: 0.9, delay: 0.16 }}
        className="absolute right-[-40px] top-[14%] w-[200px] h-[260px] rounded-[24px] bg-gradient-to-t from-[#ea580c] via-[#f97316] to-[#fde047] rotate-6"
      >
        <div className="absolute inset-[8px] rounded-[16px] border border-white/20" />
        <div className="p-4 font-mono text-[9px] uppercase tracking-widest text-white/70">
          RAFT · CONSENSUS
        </div>
      </motion.div>

      <motion.div
        style={{ x, y }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.28 }}
        transition={{ duration: 0.9, delay: 0.24 }}
        className="absolute right-[8%] bottom-[-50px] w-[190px] h-[240px] rounded-[24px] bg-[#18181b] border border-white/10 -rotate-8"
      >
        <div className="absolute inset-[8px] rounded-[16px] border border-white/10" />
        <div className="p-4 font-mono text-[9px] uppercase tracking-widest text-white/50">
          HTTP/3 · QUIC
        </div>
      </motion.div>
    </div>
  );
}
