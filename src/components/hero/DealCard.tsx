"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RotateCcw, CheckCircle2, AlertCircle } from "lucide-react";
import { motion, useReducedMotion, useMotionValue, useSpring } from "framer-motion";
import type { CardMotionItem } from "@/lib/motion-config";
import { DEAL_SPRING, MOTION_TIMINGS } from "@/lib/motion-config";

interface DealCardProps {
  card: CardMotionItem;
}

export function DealCard({ card }: DealCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isTabActive, setIsTabActive] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showXpGlow, setShowXpGlow] = useState(false);

  const parallaxRawX = useMotionValue(0);
  const parallaxRawY = useMotionValue(0);
  const parallaxX = useSpring(parallaxRawX, { stiffness: 90, damping: 20 });
  const parallaxY = useSpring(parallaxRawY, { stiffness: 90, damping: 20 });

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabActive(!document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || !window.matchMedia("(pointer: fine)").matches) return;

    let frameId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * -1;
        const ny = (e.clientY / window.innerHeight - 0.5) * -1;
        parallaxRawX.set(nx * MOTION_TIMINGS.maxParallax * card.depth);
        parallaxRawY.set(ny * MOTION_TIMINGS.maxParallax * card.depth);
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(frameId);
    };
  }, [card.depth, parallaxRawX, parallaxRawY, shouldReduceMotion]);

  const floatAmplitude = 6 + (card.dealOrder % 4) * 2;
  const floatPeriod = 5 + (card.dealOrder % 5) * 0.8;
  const floatDelay = card.dealOrder * 0.35;
  const wobbleAngle = 0.8 + (card.dealOrder % 3) * 0.25;

  const cardVariants = {
    initial: {
      x: card.dealFrom.x,
      y: card.dealFrom.y,
      scale: 0.65,
      opacity: 0,
      rotate: card.dealFrom.rotate,
      boxShadow: "0 0 0 rgba(0,0,0,0)",
    },
    dealt: {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      rotate: card.restingTransform.rotate,
      boxShadow: `0 20px 45px ${card.shadowColor}`,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : {
            ...DEAL_SPRING,
            boxShadow: { delay: 0.45, duration: 0.35 },
          },
    },
  };

  const hoverRotate = card.restingTransform.rotate * 0.7;

  const handleAnswer = (index: number) => {
    setSelectedAnswer(index);
    setIsAnswered(true);

    if (index === card.miniQuiz.correctAnswer) {
      setIsCorrect(true);
      setShowXpGlow(true);
      setTimeout(() => {
        setIsFlipped(false);
        setTimeout(() => {
          setShowXpGlow(false);
          setIsAnswered(false);
          setSelectedAnswer(null);
          setIsCorrect(false);
        }, 600);
      }, 1400);
    } else {
      setIsCorrect(false);
      setTimeout(() => {
        setIsAnswered(false);
        setSelectedAnswer(null);
      }, 900);
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      className={`absolute ${card.responsiveVisibility} will-change-transform pointer-events-auto`}
      style={{
        left: card.position.left,
        right: card.position.right,
        top: card.position.top,
        bottom: card.position.bottom,
        zIndex: isFlipped ? 60 : 20 + card.dealOrder,
        perspective: "1400px",
      }}
    >
      <motion.div
        style={{
          x: parallaxX,
          y: parallaxY,
          transformStyle: "preserve-3d",
        }}
      >
        <motion.div
          animate={
            shouldReduceMotion || !isTabActive
              ? {}
              : {
                  y: [0, -floatAmplitude, floatAmplitude * 0.7, 0],
                  rotate: [0, wobbleAngle, -wobbleAngle, 0],
                }
          }
          transition={{
            duration: floatPeriod,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
            delay: floatDelay,
          }}
          whileHover={{
            scale: 1.05,
            rotate: hoverRotate,
            boxShadow: `0 30px 60px ${card.shadowColor}, 0 0 35px ${card.accentGlow}44`,
            transition: { duration: 0.25, ease: "easeOut" },
          }}
          className="rounded-2xl"
          style={{ transformStyle: "preserve-3d" }}
        >
          <motion.div
            data-cursor={isFlipped ? "BACK" : "FLIP"}
            animate={{
              rotateY: isFlipped ? 180 : 0,
            }}
            transition={{
              duration: 0.55,
              ease: [0.23, 1, 0.32, 1],
            }}
            style={{
              width: card.position.width,
              height: card.position.height,
              transformStyle: "preserve-3d",
              boxShadow: `0 20px 45px ${card.shadowColor}`,
            }}
            className="relative block rounded-2xl select-none"
          >
            <div
              tabIndex={0}
              role="button"
              onClick={() => {
                if (!isFlipped) setIsFlipped(true);
              }}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !isFlipped) {
                  e.preventDefault();
                  setIsFlipped(true);
                }
              }}
              className={`group absolute inset-0 w-full h-full rounded-2xl ${card.bgClass} ${card.textClass} p-4 overflow-hidden cursor-pointer ${
                isFlipped ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
              }`}
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(0deg)",
                transition: "opacity 0.2s ease-out",
              }}
            >
              <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent z-30" />

              {card.id === "java" && (
                <div className="flex h-full flex-col justify-between rounded-xl border border-white/25 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-white/80">{card.vol}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <div>
                    <div className="text-3xl sm:text-5xl font-black tracking-tighter">{card.title}</div>
                    <div className="mt-1 text-[9px] font-mono leading-tight tracking-wider text-white/90">
                      {card.subtitle}
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/20 pt-2 text-[8px] font-mono text-white/70">
                    <span>{card.tag}</span>
                    <span className="text-amber-200 font-semibold">{card.xp} XP</span>
                  </div>
                </div>
              )}

              {card.id === "modern-essentials" && (
                <div className="flex h-full flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="h-4 w-9 bg-[#dc2626] rounded-sm" />
                      <h4 className="text-xs sm:text-sm font-bold uppercase tracking-tight">{card.title}</h4>
                      <p className="text-[9px] text-neutral-500">{card.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-neutral-200 hover:bg-neutral-300 px-2 py-0.5 text-[8px] font-bold text-neutral-800 cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <div className="my-2 flex-1 rounded-lg bg-neutral-100 p-2 flex items-center justify-center border border-neutral-200/60">
                    <div className="font-mono text-xs text-neutral-600 font-bold">{card.badge}</div>
                  </div>
                  <div className="border-t border-neutral-200 pt-2 text-[8px] font-mono text-neutral-500 flex justify-between">
                    <span>{card.tag}</span>
                    <span className="font-bold text-emerald-600">{card.xp} XP</span>
                  </div>
                </div>
              )}

              {card.id === "cpp20" && (
                <div className="flex h-full flex-col justify-between border-2 border-white/30 rounded-xl p-2.5">
                  <div className="flex justify-between items-center text-[9px] font-mono">
                    <span>{card.tag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <span className="font-mono text-3xl sm:text-4xl font-extrabold leading-none">{card.title}</span>
                  <div className="flex justify-between items-center text-[8px] font-mono tracking-wider text-white/80">
                    <span>{card.subtitle}</span>
                    <span className="text-amber-200 font-bold">{card.xp} XP</span>
                  </div>
                </div>
              )}

              {card.id === "prism" && (
                <div className="flex h-full flex-col justify-between rounded-xl bg-black/20 p-2.5 backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-[8px] font-mono uppercase text-white/80">{card.tag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <span className="text-lg sm:text-xl font-bold tracking-tight">{card.title}</span>
                  <span className="text-[7px] font-mono text-white/60">{card.subtitle}</span>
                </div>
              )}

              {card.id === "raft" && (
                <div className="flex h-full flex-col justify-between rounded-xl bg-black/30 p-2.5 backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[8px] text-white/70">{card.tag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black">{card.title}</div>
                    <div className="text-[8px] font-mono text-white/80">{card.subtitle}</div>
                  </div>
                  <span className="text-[7px] font-mono text-white/60">{card.xp} XP</span>
                </div>
              )}

              {card.id === "http3" && (
                <div className="flex h-full flex-col justify-between border border-white/10 rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[8px] text-orange-400">{card.tag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <div>
                    <div className="h-8 w-full bg-gradient-to-r from-orange-600 to-transparent rounded opacity-60 mb-2" />
                    <h5 className="text-xl sm:text-2xl font-bold tracking-tight">{card.title}</h5>
                    <p className="text-[8px] font-mono text-white/60">{card.subtitle}</p>
                  </div>
                  <div className="text-[8px] font-mono text-white/40 border-t border-white/10 pt-2 flex justify-between">
                    <span>RSC & QUIC</span>
                    <span className="text-orange-400 font-bold">{card.xp} XP</span>
                  </div>
                </div>
              )}

              {card.id === "rust" && (
                <div className="flex h-full flex-col justify-between border-l-2 border-white/40 pl-3">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs text-purple-400">{card.tag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <div>
                    <div className="text-2xl font-black tracking-tighter">{card.title}</div>
                    <div className="text-[8px] font-mono text-white/60">{card.subtitle}</div>
                  </div>
                  <div className="text-[7px] font-mono text-white/40">ZERO ALLOCATION</div>
                </div>
              )}

              {card.id === "system-design" && (
                <div className="flex h-full flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="text-4xl sm:text-5xl font-black text-[#dc2626] leading-none">{card.title}</div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="flex items-center gap-1 rounded-full bg-neutral-200 hover:bg-neutral-300 px-2 py-0.5 text-[8px] font-bold text-neutral-800 cursor-pointer transition-colors"
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>
                  <div className="border-t border-neutral-300 pt-2">
                    <span className="font-mono text-[8px] text-neutral-500">{card.tag}</span>
                    <div className="text-[11px] font-bold">{card.subtitle}</div>
                  </div>
                </div>
              )}
            </div>

            <div
              className={`absolute inset-0 w-full h-full flex flex-col justify-between rounded-2xl p-4 overflow-hidden border border-white/20 bg-[#0d0d0f] text-white shadow-[0_25px_60px_rgba(0,0,0,0.8)] ${
                isFlipped ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
              } ${showXpGlow ? "ring-2 ring-amber-400" : ""}`}
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                transition: "opacity 0.2s ease-out",
              }}
            >
              {showXpGlow && (
                <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm">
                  <span className="text-2xl">✨</span>
                  <span className="font-mono text-lg sm:text-xl font-black text-amber-400 animate-bounce">
                    +{card.xp} XP
                  </span>
                  <span className="text-[9px] font-mono tracking-widest text-emerald-400 uppercase mt-1">
                    Concept Mastered
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-mono text-[9px] uppercase tracking-wider text-cyan-400 font-bold">
                  {card.title} QUIZ
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(false);
                  }}
                  className="text-white/60 hover:text-white transition-colors p-1 cursor-pointer"
                  aria-label="Flip back"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="my-auto py-1">
                <p className="text-[10px] sm:text-[11px] font-semibold leading-snug tracking-tight text-white/95">
                  {card.miniQuiz.question}
                </p>

                <div className="mt-2.5 flex flex-col gap-1.5">
                  {card.miniQuiz.options.map((opt, idx) => {
                    const isChosen = selectedAnswer === idx;
                    const isRightOpt = idx === card.miniQuiz.correctAnswer;
                    let btnStyle = "bg-white/5 border-white/10 text-white/80 hover:bg-white/15 hover:border-white/30 cursor-pointer";
                    if (isAnswered) {
                      if (isRightOpt) {
                        btnStyle = "bg-emerald-600/30 border-emerald-500 text-emerald-200";
                      } else if (isChosen && !isCorrect) {
                        btnStyle = "bg-rose-600/30 border-rose-500 text-rose-200";
                      } else {
                        btnStyle = "opacity-40 border-transparent bg-white/5";
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isAnswered}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAnswer(idx);
                        }}
                        className={`flex items-center justify-between rounded-lg border px-2 py-1.5 text-left text-[9px] font-mono transition-all ${btnStyle}`}
                      >
                        <span className="truncate pr-1">{opt}</span>
                        {isAnswered && isRightOpt && (
                          <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                        )}
                        {isAnswered && isChosen && !isCorrect && (
                          <AlertCircle className="h-3 w-3 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[8px] font-mono text-white/60">
                <span>VOL. MINI</span>
                <Link
                  href={card.href}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <span>Full Quiz</span>
                  <ArrowUpRight className="h-2.5 w-2.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
