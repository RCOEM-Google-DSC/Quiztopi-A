"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface HeadlineProps {
  isSignUp: boolean;
}

export function Headline({ isSignUp }: HeadlineProps) {
  return (
    <div className="w-full flex flex-col justify-center select-none text-left">
      <h1 className="font-semibold tracking-[-0.06em] leading-[0.88] text-[clamp(42px,6.2vw,104px)] text-[#f2f0ea]">
        <span className="block overflow-hidden relative">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={isSignUp ? "signup-line1" : "signin-line1"}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
              className="block"
            >
              {isSignUp ? "Start" : "Pick up"}
            </motion.span>
          </AnimatePresence>
        </span>

        <span className="block overflow-hidden relative mt-1 sm:mt-2">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={isSignUp ? "signup-line2" : "signin-line2"}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1], delay: 0.05 }}
              className="block"
            >
              {isSignUp ? (
                <>
                  your <span className="text-[#4FB3D4]">streak.</span>
                </>
              ) : (
                "where you left off."
              )}
            </motion.span>
          </AnimatePresence>
        </span>
      </h1>

      <p className="mt-6 md:mt-8 font-mono text-[11px] sm:text-xs tracking-wider text-white/50">
        Quizzes for developers. No account needed to browse.
      </p>
    </div>
  );
}
