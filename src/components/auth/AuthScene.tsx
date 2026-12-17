"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Headline } from "./Headline";
import { MemberCard } from "./MemberCard";
import { BackgroundCards } from "./BackgroundCards";
import { sanitizeRedirectUrl } from "@/lib/auth/safeRedirect";

interface AuthSceneProps {
  initialFace: "signin" | "signup";
  nextDestination?: string;
  isDemoConfigured?: boolean;
}

export function AuthScene({
  initialFace,
  nextDestination = "/dashboard",
  isDemoConfigured = true,
}: AuthSceneProps) {
  const router = useRouter();
  const [face, setFace] = useState<"signin" | "signup">(initialFace);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setFace(initialFace);
  }, [initialFace]);

  const setCardFace = useCallback((newFace: "signin" | "signup") => {
    setFace(newFace);
    if (typeof window !== "undefined") {
      const targetPath = newFace === "signup" ? "/signup" : "/login";
      const search = window.location.search;
      window.history.replaceState(null, "", `${targetPath}${search}`);
    }
  }, []);

  const toggleFace = useCallback(() => {
    setCardFace(face === "signin" ? "signup" : "signin");
  }, [face, setCardFace]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === "input" || activeTag === "textarea") {
        return;
      }

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFace();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleFace]);

  const handleSuccess = useCallback(
    (dest: string) => {
      setIsSuccess(true);
      const safeTarget = sanitizeRedirectUrl(dest, "/dashboard");
      setTimeout(() => {
        router.replace(safeTarget);
        router.refresh();
      }, 900);
    },
    [router]
  );

  return (
    <div className="relative min-h-screen w-full bg-[#0a0a0a] text-[#f2f0ea] overflow-x-hidden flex flex-col justify-between selection:bg-[#4FB3D4] selection:text-black">
      <motion.div
        animate={{ opacity: isSuccess ? 0 : 1 }}
        transition={{ duration: 0.7 }}
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <BackgroundCards />
      </motion.div>

      <header className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-8 sm:pt-10 flex items-center justify-between z-20">
        <Link
          href="/"
          data-cursor="HOME"
          className="flex items-center gap-2.5 group focus:outline-none focus:ring-1 focus:ring-[#4FB3D4] rounded-[8px] p-1 -ml-1 transition-opacity hover:opacity-80"
        >
          <div className="w-6 h-6 rounded-[5px] bg-[#f2f0ea] text-[#0a0a0a] flex items-center justify-center font-mono font-bold text-[11px] shrink-0">
            QC
          </div>
          <span className="font-mono text-sm tracking-widest uppercase text-[#f2f0ea]">
            quizcraft
          </span>
        </Link>
      </header>

      <main className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-8 lg:py-16 my-auto z-10">
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            role="status"
            className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-6"
          >
            <div className="rounded-2xl border border-[#4FB3D4]/40 bg-[#121215]/95 px-6 py-4 text-center shadow-2xl backdrop-blur-md">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#4FB3D4]">
                Signed in
              </p>
              <p className="mt-1 text-sm text-[#f2f0ea]">
                Opening your workspace…
              </p>
            </div>
          </motion.div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <motion.div
            animate={
              isSuccess
                ? { opacity: 0, y: -16 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
            className="lg:col-span-7"
          >
            <Headline isSignUp={face === "signup"} />
          </motion.div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <MemberCard
              face={face}
              onFlip={toggleFace}
              onSelectFace={setCardFace}
              nextDestination={nextDestination}
              isDemoConfigured={isDemoConfigured}
              isSuccess={isSuccess}
              onSuccess={handleSuccess}
            />
          </div>
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pb-6 sm:pb-8 flex items-center justify-between text-white/30 font-mono text-[10px] uppercase tracking-wider z-20">
        <span>AUTHENTICATION PROTOCOL</span>
        <span>256-BIT ENCRYPTION</span>
      </footer>
    </div>
  );
}
