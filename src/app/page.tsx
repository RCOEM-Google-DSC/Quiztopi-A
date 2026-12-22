"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HeroIntro } from "@/components/hero/HeroIntro";
import { Headline } from "@/components/hero/Headline";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import { FloatingHeader } from "@/components/FloatingHeader";
import { LandingSections } from "@/components/hero/LandingSections";
import { PixelMoon } from "@/components/hero/PixelMoon";
import { PixelSnow } from "@/components/hero/PixelSnow";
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
      className="relative min-h-screen w-full overflow-x-hidden bg-[#07130d] text-[#f7f3e8] select-none transition-colors duration-500"
    >
      <CursorSpotlight />
      <PixelSnow />
      <FloatingHeader />

      <section className="relative w-screen h-[100svh] min-h-[600px] flex flex-col justify-start pt-36 pb-10 sm:pb-12 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <img
            src="/images/christmas-hero-bg.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-55"
            style={{ imageRendering: "pixelated" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07130d]/70 via-[#07130d]/40 to-[#07130d]/90" />
        </div>
        <PixelMoon />
        <HeroIntro />

        <div className="relative z-30 w-full max-w-7xl mx-auto px-6 sm:px-12 flex flex-col flex-1 justify-between pointer-events-none">
          <Headline />

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-[#f3cf68]/35 pt-5 pointer-events-auto">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/quizzes"
                data-cursor="SHELF"
                data-snow-surface
                className="font-pixel inline-flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b,0_0_20px_rgba(243,207,104,0.28)] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <span>Explore quizzes</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                data-snow-surface
                className="font-pixel inline-flex items-center gap-2 rounded-none border border-[#a32b3e]/75 bg-[#7c1d2b]/90 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.65)] transition hover:border-[#f3cf68]/70 hover:bg-[#8e2233] hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                Sign in
              </Link>
            </div>

            <a
              href="#about"
              className="font-pixel hidden sm:inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#f3cf68]/85 transition hover:text-[#f7dc84]"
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
