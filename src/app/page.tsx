"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HeroIntro } from "@/components/hero/HeroIntro";
import { Headline } from "@/components/hero/Headline";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import { FloatingHeader } from "@/components/FloatingHeader";
import { LandingSections } from "@/components/hero/LandingSections";
import { shouldPlayCarouselIntro } from "@/lib/carousel-intro";

export default function Home() {
  const mainRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (shouldPlayCarouselIntro()) {
      mainRef.current?.setAttribute("inert", "");
    }
  }, []);

  return (
    <main
      ref={mainRef}
      suppressHydrationWarning
      className="relative min-h-screen w-full overflow-x-hidden bg-[#0a0a0a] text-white select-none transition-colors duration-500"
    >
      <CursorSpotlight />
      <FloatingHeader />

      <section className="relative w-screen h-[100svh] min-h-[600px] flex flex-col justify-start pt-36 pb-10 sm:pb-12 overflow-hidden">
        <HeroIntro />

        <div className="relative z-30 w-full max-w-7xl mx-auto px-6 sm:px-12 flex flex-col flex-1 justify-between pointer-events-none">
          <Headline />

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 pointer-events-auto">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/quizzes"
                data-cursor="SHELF"
                className="inline-flex items-center gap-2 rounded-full bg-[#f2f0ea] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#111113] transition hover:bg-white"
              >
                <span>Explore quizzes</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-2.5 text-xs sm:text-sm font-medium text-white/80 backdrop-blur-sm transition hover:border-white/35 hover:text-white"
              >
                Sign in
              </Link>
            </div>

            <a
              href="#about"
              className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <LandingSections />
    </main>
  );
}
