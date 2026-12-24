"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Headline } from "./Headline";
import { MemberCard } from "./MemberCard";
import { sanitizeRedirectUrl } from "@/lib/auth/safeRedirect";
import { PixelSnow } from "@/components/hero/PixelSnow";

interface AuthSceneProps {
  initialFace: "signin" | "signup";
  nextDestination?: string;
  isDemoConfigured?: boolean;
}

export function AuthScene({
  initialFace,
  nextDestination = "/quizzes",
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
      const safeTarget = sanitizeRedirectUrl(dest, "/quizzes");
      setTimeout(() => {
        router.replace(safeTarget);
        router.refresh();
      }, 900);
    },
    [router]
  );

  return (
    <div
      className={`winter-auth relative min-h-screen w-full overflow-x-hidden text-[#f7f3e8] selection:bg-[#f3cf68] selection:text-[#0b1911] flex flex-col justify-between ${
        face === "signup" ? "winter-auth-camp" : "winter-auth-lantern"
      }`}
    >
      <div className="winter-scene absolute inset-0 z-0 pointer-events-none" aria-hidden="true" />
      <PixelSnow />
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-7 sm:pt-9 flex items-center justify-between z-20">
        <Link
          href="/"
          data-cursor="HOME"
          className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-[#f3cf68] p-1 -ml-1 transition-opacity hover:opacity-80"
        >
          <div className="w-8 h-8 bg-metallic-gold border border-[#f7dc84] text-[#0b1911] flex items-center justify-center font-pixel font-bold text-[11px] shrink-0 shadow-[2px_2px_0_#7c1d2b]">
            QC
          </div>
          <span className="font-pixel text-base tracking-tight text-[#f7f3e8]">
            Quiz<span className="text-[#f3cf68]">Craft</span>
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
            <div className="winter-status-panel px-6 py-4 text-center shadow-2xl">
              <p className="font-pixel text-xs uppercase tracking-[0.16em] text-[#f3cf68]">
                Signed in
              </p>
              <p className="mt-1 text-sm text-[#f7f3e8]">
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

    </div>
  );
}
