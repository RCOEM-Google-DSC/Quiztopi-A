"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface HeadlineProps {
  isSignUp: boolean;
}

export function Headline({ isSignUp }: HeadlineProps) {
  return (
    <div className="w-full flex flex-col justify-center select-none text-left max-w-3xl">
      <h1 className="font-pixel-display font-bold tracking-[-0.035em] leading-[1.1] text-[clamp(42px,6.2vw,92px)] text-[#f7f3e8]">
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
              {isSignUp ? "Sign up" : "Sign in"}
            </motion.span>
          </AnimatePresence>
        </span>
      </h1>
    </div>
  );
}
