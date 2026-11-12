"use client";

import { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { HeroIntro } from "@/components/hero/HeroIntro";
import { Headline } from "@/components/hero/Headline";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import { InteractiveBookshelf } from "@/components/InteractiveBookshelf";
import type { Quiz } from "@/lib/quizzes";
import { shouldPlayCarouselIntro, onCarouselIntroDone } from "@/lib/carousel-intro";

const BookOpenModal = dynamic(
  () => import("@/components/BookOpenModal").then((mod) => mod.BookOpenModal),
  { ssr: false }
);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const [activeBook, setActiveBook] = useState<{ quiz: Quiz; element: HTMLElement } | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (shouldPlayCarouselIntro()) {
      mainRef.current?.setAttribute("inert", "");
    }
  }, []);
  const shelfRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const scrollToShelf = useCallback((e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    const target = document.getElementById("shelf-section");
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: 0,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    let lenis: Lenis | null = null;
    let updateRaf: ((time: number) => void) | null = null;
    let cleanIntroDone: (() => void) | null = null;

    const initLenis = () => {
      if (lenis) return;
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenisRef.current = lenis;

      lenis.on("scroll", ScrollTrigger.update);

      updateRaf = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(updateRaf);
      gsap.ticker.lagSmoothing(0);
    };

    if (!shouldPlayCarouselIntro()) {
      const timer = setTimeout(initLenis, 60);
      cleanIntroDone = () => clearTimeout(timer);
    } else {
      const unsub = onCarouselIntroDone(initLenis);
      const failsafe = setTimeout(initLenis, 4200);
      cleanIntroDone = () => {
        clearTimeout(failsafe);
        unsub();
      };
    }

    const ctx = gsap.context(() => {
      if (shelfRef.current) {
        gsap.fromTo(
          shelfRef.current,
          { opacity: 0.85, y: 40 },
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: shelfRef.current,
              start: "top 85%",
              end: "top 40%",
              scrub: 1,
            },
          }
        );
      }
    }, mainRef);

    return () => {
      if (cleanIntroDone) cleanIntroDone();
      ctx.revert();
      if (updateRaf) gsap.ticker.remove(updateRaf);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  const handleSelectBook = useCallback((quiz: Quiz, element?: HTMLElement) => {
    if (element) {
      setActiveBook({ quiz, element });
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveBook(null);
  }, []);

  return (
    <main
      ref={mainRef}
      suppressHydrationWarning
      className="relative min-h-screen w-full overflow-x-hidden bg-[#0a0a0a] text-white select-none transition-colors duration-500"
    >
      <CursorSpotlight />

      <header
        id="nav"
        className="fixed left-1/2 top-5 z-40 flex w-[calc(100%-3rem)] max-w-6xl -translate-x-1/2 items-center justify-between rounded-full border border-white/10 bg-[#0e0e10]/95 px-5 py-2.5 shadow-[0_4px_25px_rgba(0,0,0,0.5)]"
      >
        <Link href="/" className="flex items-center gap-2" data-cursor="HOME">
          <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white text-black overflow-hidden group">
            <span className="font-mono text-xs font-black">QC</span>
            <div className="absolute inset-0 border border-[#4FB3D4] rounded-lg animate-[spin_6s_linear_infinite]" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white font-mono">quizcraft</span>
        </Link>

        <nav className="flex items-center gap-6 sm:gap-8 text-xs sm:text-sm font-medium text-white/80">
          <a
            href="#shelf-section"
            onClick={scrollToShelf}
            data-cursor="SHELF"
            className="relative text-white/70 transition-colors hover:text-white group cursor-pointer"
          >
            Quizzes
            <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#4FB3D4] transition-transform duration-300 group-hover:scale-x-100" />
          </a>
          <Link
            href="/leaderboard"
            data-cursor="RANK"
            className="relative text-white/70 transition-colors hover:text-white group"
          >
            Leaderboard
            <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-[#4FB3D4] transition-transform duration-300 group-hover:scale-x-100" />
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden sm:inline-block text-xs font-medium text-white/70 hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            data-cursor="SIGNUP"
            className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-black shadow-sm transition-all hover:bg-neutral-200"
          >
            <span>Sign up</span>
            <span className="text-sm">→</span>
          </Link>
        </div>
      </header>

      <section className="relative w-screen h-[100svh] min-h-[600px] flex flex-col justify-start pt-36 pb-12 sm:pb-16 overflow-hidden">
        <HeroIntro />

        <div className="relative z-30 w-full max-w-7xl mx-auto px-6 sm:px-12 flex flex-col flex-1 pointer-events-none">
          <Headline />
        </div>
      </section>

      <div ref={shelfRef} id="shelf-section">
        <InteractiveBookshelf onSelectBook={handleSelectBook} />
      </div>

      <BookOpenModal activeBook={activeBook} onClose={handleCloseModal} />
    </main>
  );
}
