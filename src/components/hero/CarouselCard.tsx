"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import type { CarouselCardData } from "@/lib/carousel-config";

interface CarouselCardProps {
  card: CarouselCardData;
}

export function CarouselCard({ card }: CarouselCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isLightCard =
    card.textClass.includes("black") || card.textClass.includes("#1d1d1f");

  const cardShadow = isHovered
    ? `0 22px 50px ${card.shadowColor}, 0 0 28px ${card.accentGlow}66`
    : `0 20px 45px ${card.shadowColor}`;

  return (
    <div
      data-card-id={card.id}
      data-cursor={isFlipped ? "BACK" : "FLIP"}
      className={`card-placement absolute pointer-events-auto select-none ${card.responsiveVisibility}`}
      style={{
        left: card.staticLeft,
        top: card.staticTop,
        width: card.width,
        height: card.height,
        transform: "translate(-50%, -50%)",
        transformStyle: "preserve-3d",
        WebkitTransformStyle: "preserve-3d",
        zIndex: isFlipped ? 60 : 20 + card.dealOrder,
      }}
    >
      <div
        className="card-entrance w-full h-full"
        style={{
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
        }}
      >
        <div
          className="card-tilt w-full h-full"
          style={{
            transform: `rotate(${card.finalRotation}deg)`,
            transformStyle: "preserve-3d",
            WebkitTransformStyle: "preserve-3d",
          }}
        >
          <div
            className="card-float w-full h-full"
            style={{
              transformStyle: "preserve-3d",
              WebkitTransformStyle: "preserve-3d",
            }}
          >
            <div
              data-cursor={isFlipped ? "BACK" : "FLIP"}
              className="card-flipper relative w-full h-full"
              style={{
                transformStyle: "preserve-3d",
                WebkitTransformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                transition: "transform 0.55s cubic-bezier(0.23, 1, 0.32, 1)",
              }}
            >
              {/* Uniform Front Face */}
              <div
                tabIndex={0}
                role="button"
                aria-label={`Flip ${card.title} card`}
                data-cursor={isFlipped ? "BACK" : "FLIP"}
                onClick={() => {
                  if (!isFlipped) setIsFlipped(true);
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !isFlipped) {
                    e.preventDefault();
                    setIsFlipped(true);
                  }
                }}
                className={`card-face card-front group absolute inset-0 w-full h-full rounded-2xl ${card.bgClass} ${card.textClass} p-3.5 overflow-hidden cursor-pointer transition-shadow duration-300 ${
                  isFlipped ? "pointer-events-none" : "pointer-events-auto"
                }`}
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(0deg)",
                  boxShadow: cardShadow,
                }}
              >
                <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent z-30" />

                <div
                  className={`flex h-full flex-col justify-between rounded-xl border p-2.5 ${
                    isLightCard ? "border-black/15" : "border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono text-[8px] uppercase tracking-widest ${
                        isLightCard ? "text-black/60" : "text-white/80"
                      }`}
                    >
                      {card.vol}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors ${
                        isLightCard
                          ? "bg-black/10 hover:bg-black/20 text-black/80"
                          : "bg-white/20 hover:bg-white/30 text-white"
                      }`}
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>

                  <div>
                    <div className="text-2xl sm:text-3xl font-black tracking-tighter leading-none">
                      {card.title}
                    </div>
                    <div
                      className={`mt-1.5 text-[8px] font-mono leading-tight tracking-wider uppercase ${
                        isLightCard ? "text-black/65" : "text-white/85"
                      }`}
                    >
                      {card.subtitle}
                    </div>
                  </div>

                  <div
                    className={`flex items-center justify-between border-t pt-2 text-[8px] font-mono ${
                      isLightCard
                        ? "border-black/15 text-black/60"
                        : "border-white/20 text-white/75"
                    }`}
                  >
                    <span className="truncate pr-1">{card.tag}</span>
                    <span
                      className={`font-semibold shrink-0 ${
                        isLightCard ? "text-emerald-700" : "text-amber-200"
                      }`}
                    >
                      {card.xp} XP
                    </span>
                  </div>
                </div>
              </div>

              {/* Uniform Back Face — Quiz Description Only */}
              <div
                onClick={() => setIsFlipped(false)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`card-face card-back absolute inset-0 w-full h-full flex flex-col justify-between rounded-2xl p-3.5 overflow-hidden border border-white/20 bg-[#0d0d0f] text-white cursor-pointer transition-shadow duration-300 ${
                  isFlipped ? "pointer-events-auto" : "pointer-events-none"
                }`}
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  boxShadow: cardShadow,
                }}
                data-cursor="BACK"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-cyan-400 font-bold">
                    {card.title} · {card.badge}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                    }}
                    className="text-white/60 hover:text-white transition-colors p-0.5 cursor-pointer"
                    aria-label="Flip back"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="my-auto py-1">
                  <div className="font-mono text-[8px] uppercase tracking-wider text-white/45 mb-1.5">
                    {card.subtitle}
                  </div>
                  <p className="text-[10px] sm:text-[11px] leading-relaxed text-white/85">
                    {card.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[8px] font-mono text-white/60">
                  <span>
                    {card.vol} · {card.xp} XP
                  </span>
                  <Link
                    href={card.href}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-0.5 text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
