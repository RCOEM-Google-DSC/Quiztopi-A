"use client";

import { useEffect, useState, useRef, type PointerEvent, CSSProperties } from "react";

type Props = {
  className?: string;
  style?: CSSProperties;
  onThemeChange?: (isDark: boolean) => void;
};

export function PullCordThemeToggle({ className, style, onThemeChange }: Props) {
  const [isDark, setIsDark] = useState(false);
  const [pullY, setPullY] = useState(0);
  const [isRebounding, setIsRebounding] = useState(false);
  const isDragging = useRef(false);
  const startY = useRef(0);
  const lastToggleTime = useRef(0);

  useEffect(() => {
    const checkDark = () => {
      const saved = localStorage.getItem("quizcraft_theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initialDark = saved ? saved === "dark" : prefersDark;
      setIsDark(initialDark);
      if (initialDark) {
        document.documentElement.classList.add("theme-midnight");
      } else {
        document.documentElement.classList.remove("theme-midnight");
      }
      if (onThemeChange) onThemeChange(initialDark);
    };

    checkDark();

    const onCustomChange = (e: Event) => {
      const custom = e as CustomEvent<{ isDark: boolean }>;
      setIsDark(custom.detail.isDark);
      if (onThemeChange) onThemeChange(custom.detail.isDark);
    };

    window.addEventListener("quizcraft_theme_change", onCustomChange);
    return () => window.removeEventListener("quizcraft_theme_change", onCustomChange);
  }, [onThemeChange]);

  const playClickSound = (toDark: boolean) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(toDark ? 320 : 640, ctx.currentTime);
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.14);
      }
    } catch {
      return;
    }
  };

  const triggerToggle = () => {
    const now = Date.now();
    if (now - lastToggleTime.current < 250) return;
    lastToggleTime.current = now;

    const nextDark = !document.documentElement.classList.contains("theme-midnight");
    if (nextDark) {
      document.documentElement.classList.add("theme-midnight");
      localStorage.setItem("quizcraft_theme", "dark");
    } else {
      document.documentElement.classList.remove("theme-midnight");
      localStorage.setItem("quizcraft_theme", "light");
    }

    setIsDark(nextDark);
    playClickSound(nextDark);
    window.dispatchEvent(new CustomEvent("quizcraft_theme_change", { detail: { isDark: nextDark } }));
    if (onThemeChange) onThemeChange(nextDark);

    setIsRebounding(true);
    setPullY(24);
    setTimeout(() => {
      setPullY(0);
      setTimeout(() => {
        setIsRebounding(false);
      }, 400);
    }, 120);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    startY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const dy = Math.max(0, Math.min(36, e.clientY - startY.current));
    setPullY(dy);
  };

  const onPointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (pullY > 6) {
      triggerToggle();
    } else {
      setIsRebounding(true);
      setPullY(0);
      setTimeout(() => setIsRebounding(false), 300);
    }
  };

  return (
    <div
      data-cursor="PULL"
      onClick={triggerToggle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="button"
      tabIndex={0}
      aria-label="Toggle light and dark theme pull rope"
      className={`group relative flex flex-col items-center select-none touch-none cursor-pointer [animation:cord-sway_7s_infinite_ease-in-out] ${className ?? ""}`}
      style={{
        ...style,
        transformOrigin: "top center",
        transform: `translateY(${pullY}px)`,
        transition: isRebounding
          ? "transform 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
          : isDragging.current
          ? "none"
          : "transform 0.25s ease-out",
      }}
    >
      <div className="w-[2px] h-16 sm:h-24 bg-[#1d1d1f]/50 dark:bg-amber-100/60 shadow-[0_0_3px_rgba(0,0,0,0.3)] transition-colors" />

      <div className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)] group-hover:scale-125 transition-transform" />

      <div className="relative -mt-0.5 flex flex-col items-center">
        <div className="w-1.5 h-1.5 bg-neutral-400 dark:bg-amber-200/80 rounded-t-sm" />
        <div className="h-6 w-4 rounded-b-md border border-black/20 dark:border-amber-300/30 bg-gradient-to-b from-[#e8d7c2] to-[#bfa382] dark:from-[#3a2d20] dark:to-[#1e1710] shadow-[0_6px_14px_rgba(0,0,0,0.4)] flex items-center justify-center transition-all group-hover:brightness-110">
          <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
