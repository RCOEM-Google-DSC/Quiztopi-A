"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { CAROUSEL_CARDS } from "@/lib/carousel-config";
import { createCarouselEngine } from "@/lib/carousel-engine";
import {
  shouldPlayCarouselIntro,
  markCarouselIntroPlayed,
  notifyCarouselIntroDone,
} from "@/lib/carousel-intro";
import { CarouselCard } from "./CarouselCard";

export function HeroIntro() {
  const worldRef = useRef<HTMLDivElement>(null);
  const markOverlayRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const tailRef = useRef<SVGLineElement>(null);
  const skipHintRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const engineRef = useRef<ReturnType<typeof createCarouselEngine> | null>(null);

  useLayoutEffect(() => {
    if (!worldRef.current) return;

    if (!shouldPlayCarouselIntro()) {
      document.documentElement.classList.remove("intro");
      notifyCarouselIntroDone();
      const engine = createCarouselEngine(worldRef.current, CAROUSEL_CARDS);
      engine.startIdleFloat();
      return;
    }

    markCarouselIntroPlayed();
    gsap.ticker.lagSmoothing(500, 33);

    let handoffDone = false;
    const handoff = () => {
      if (handoffDone) return;
      handoffDone = true;
      clearTimeout(failsafeTimer);

      requestAnimationFrame(() => {
        document.documentElement.classList.remove("intro");
        const mainWrapper = document.querySelector("main");
        if (mainWrapper) {
          mainWrapper.removeAttribute("inert");
        }
        requestAnimationFrame(() => {
          if (engineRef.current) {
            engineRef.current.startIdleFloat();
          }
          if (skipHintRef.current) {
            skipHintRef.current.remove();
          }
          notifyCarouselIntroDone();
        });
      });

      const idleCb =
        typeof window !== "undefined" && "requestIdleCallback" in window
          ? window.requestIdleCallback
          : (cb: () => void) => setTimeout(cb, 50);

      setTimeout(() => {
        idleCb(() => {
          const entranceEls = document.querySelectorAll<HTMLElement>(".card-entrance");
          const headlineEls = document.querySelectorAll<HTMLElement>(".hero-headline-line");
          const faceEls = document.querySelectorAll<HTMLElement>(".card-face");
          const navEl = document.querySelector<HTMLElement>("#nav");
          entranceEls.forEach((el) => (el.style.willChange = ""));
          headlineEls.forEach((el) => (el.style.willChange = ""));
          faceEls.forEach((el) => {
            el.style.willChange = "";
            el.style.opacity = "";
          });
          if (navEl) navEl.style.willChange = "";
        });
      }, 800);
    };

    const failsafeTimer = setTimeout(handoff, 5500);

    const handleSkip = () => {
      if (tlRef.current && tlRef.current.timeScale() < 4) {
        tlRef.current.timeScale(4);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (engineRef.current && tlRef.current) {
          engineRef.current.P.p = 1;
          engineRef.current.P.f = 1;
          engineRef.current.layout();
          tlRef.current.progress(1);
        }
        handoff();
      }
    };

    const handleResize = () => {
      if (engineRef.current && tlRef.current) {
        engineRef.current.P.p = 1;
        engineRef.current.P.f = 1;
        engineRef.current.layout();
        tlRef.current.progress(1);
      }
      handoff();
    };

    window.addEventListener("click", handleSkip);
    window.addEventListener("touchstart", handleSkip, { passive: true });
    window.addEventListener("keydown", handleSkip);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("resize", handleResize);

    const ctx = gsap.context(() => {
      if (!worldRef.current) return;
      const engine = createCarouselEngine(worldRef.current, CAROUSEL_CARDS);
      engineRef.current = engine;
      engine.enableWillChange();

      const headlineEls = document.querySelectorAll<HTMLElement>(".hero-headline-line");
      headlineEls.forEach((el) => (el.style.willChange = "transform, opacity"));
      const navEl = document.querySelector<HTMLElement>("#nav");
      if (navEl) navEl.style.willChange = "transform, opacity";

      engine.layout();

      const tl = gsap.timeline();
      tlRef.current = tl;
      if (typeof window !== "undefined") {
        (window as unknown as { __carouselTimeline?: gsap.core.Timeline }).__carouselTimeline = tl;
        (window as unknown as { __carouselEngine?: typeof engine }).__carouselEngine = engine;
      }

      tl.eventCallback("onUpdate", engine.layout);

      if (ringRef.current) {
        tl.fromTo(
          ringRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: "power2.out" },
          0.00
        );
        tl.fromTo(
          ringRef.current,
          { strokeDashoffset: 164 },
          { strokeDashoffset: 0, duration: 0.85, ease: "power3.inOut" },
          0.00
        );
      }

      if (tailRef.current) {
        tl.fromTo(
          tailRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.10, ease: "power2.out" },
          0.60
        );
        tl.fromTo(
          tailRef.current,
          { strokeDashoffset: 27 },
          { strokeDashoffset: 0, duration: 0.28, ease: "power3.out" },
          0.60
        );
      }

      tl.to(engine.P, { f: 1, duration: 0.7, ease: "power2.inOut" }, 0.80);

      tl.to(engine.P, { th: -330, duration: 2.5, ease: "power3.inOut" }, 1.00);

      if (markOverlayRef.current) {
        tl.to(
          markOverlayRef.current,
          { scale: 0.5, opacity: 0, duration: 0.5, ease: "power2.inOut" },
          1.25
        );
      }

      if (skipHintRef.current) {
        tl.fromTo(
          skipHintRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: "power2.out" },
          1.25
        );
      }

      const curVw = typeof window !== "undefined" ? window.innerWidth : 1440;
      tl.to(
        engine.P,
        { zc: -200, R: 0.30 * curVw, duration: 1.2, ease: "power3.inOut" },
        1.60
      );

      tl.to(engine.P, { p: 1, duration: 1.4, ease: "power3.inOut" }, 2.25);

      tl.fromTo(
        "#nav",
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out" },
        3.15
      );
      tl.fromTo(
        ".hero-headline-line",
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.06 },
        3.15
      );

      tl.call(handoff, undefined, ">");
    });

    return () => {
      clearTimeout(failsafeTimer);
      window.removeEventListener("click", handleSkip);
      window.removeEventListener("touchstart", handleSkip);
      window.removeEventListener("keydown", handleSkip);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      if (engineRef.current) {
        engineRef.current.stopIdleFloat();
      }
      ctx.revert();
    };
  }, []);

  return (
    <>
      <div
        className="hero-wrapper absolute inset-0 z-20 overflow-hidden pointer-events-none select-none"
        style={{
          perspective: "900px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          ref={worldRef}
          className="card-world absolute inset-0 w-full h-full"
          style={{
            transformStyle: "preserve-3d",
          }}
        >
          {CAROUSEL_CARDS.map((card) => (
            <CarouselCard key={card.id} card={card} />
          ))}
        </div>
      </div>

      <div
        ref={markOverlayRef}
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none select-none"
        aria-hidden="true"
      >
        <span className="sr-only" role="status">
          Loading quizcraft
        </span>
        <svg
          viewBox="-40 -40 80 80"
          className="w-24 h-24 md:w-28 md:h-28 overflow-visible"
        >
          <circle
            ref={ringRef}
            r="26"
            fill="none"
            stroke="#f2f0ea"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="164 164"
            strokeDashoffset="164"
            transform="rotate(70)"
            style={{ opacity: 0 }}
          />
          <line
            ref={tailRef}
            x1="8"
            y1="8"
            x2="27"
            y2="27"
            stroke="#4FB3D4"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="27 27"
            strokeDashoffset="27"
            style={{ opacity: 0 }}
          />
        </svg>
      </div>

      <div
        ref={skipHintRef}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 text-[11px] font-mono tracking-wider text-[#f2f0ea]/40 select-none opacity-0 pointer-events-none"
      >
        <span className="hidden md:inline">click to skip</span>
        <span className="inline md:hidden">tap to skip</span>
      </div>
    </>
  );
}
