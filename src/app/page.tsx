"use client";

import { useLayoutEffect, useRef } from "react";
import { HeroIntro } from "@/components/hero/HeroIntro";
import { Headline } from "@/components/hero/Headline";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import { FloatingHeader } from "@/components/FloatingHeader";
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

      <section className="relative w-screen h-[100svh] min-h-[600px] flex flex-col justify-start pt-36 pb-12 sm:pb-16 overflow-hidden">
        <HeroIntro />

        <div className="relative z-30 w-full max-w-7xl mx-auto px-6 sm:px-12 flex flex-col flex-1 pointer-events-none">
          <Headline />
        </div>
      </section>
    </main>
  );
}
