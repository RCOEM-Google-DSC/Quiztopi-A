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
    card.textClass.includes("black") ||
    card.textClass.includes("#1d1d1f") ||
    card.textClass.includes("#141416") ||
    card.textClass.includes("#12090c") ||
    card.textClass.includes("#1a0e13") ||
    card.textClass.includes("#0b1911");

  const cardShadow = isHovered
    ? `4px 4px 0 0 rgba(243,207,104,0.45), 0 0 22px rgba(243,207,104,0.24), 0 20px 40px ${card.shadowColor}`
    : `3px 3px 0 0 rgba(0,0,0,0.6), 0 14px 32px ${card.shadowColor}`;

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
                className={`card-face card-front group absolute inset-0 w-full h-full rounded-none border ${
                  isLightCard ? "border-[#12090c]/25" : "border-[#f3cf68]/50"
                } ${card.bgClass} ${card.textClass} p-3.5 overflow-hidden cursor-pointer transition-shadow duration-300 ${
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
                  className={`flex h-full flex-col justify-between rounded-none border p-2.5 ${
                    isLightCard ? "border-[#12090c]/20" : "border-[#c49a45]/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-pixel text-[9px] uppercase tracking-widest ${
                        isLightCard ? "text-[#12090c]/70" : "text-[#f4efe6]/80"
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
                      className={`font-pixel flex items-center gap-1 rounded-none border px-2 py-0.5 text-[8px] font-bold cursor-pointer transition-colors ${
                        isLightCard
                          ? "border-[#12090c]/25 bg-[#12090c]/10 hover:bg-[#12090c]/20 text-[#12090c]"
                          : "border-[#f3cf68]/50 bg-[#12090c]/40 hover:bg-[#12090c]/65 text-[#f4efe6]"
                      }`}
                    >
                      <span>FLIP</span>
                      <RotateCcw className="h-2 w-2" />
                    </button>
                  </div>

                  <div>
                    <div className="font-pixel-display text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                      {card.title}
                    </div>
                    <div
                      className={`mt-1.5 text-[9px] font-pixel leading-tight tracking-wider uppercase ${
                        isLightCard ? "text-[#12090c]/70" : "text-[#f4efe6]/80"
                      }`}
                    >
                      {card.subtitle}
                    </div>
                  </div>

                  <div
                    className={`flex items-center justify-between border-t pt-2 text-[9px] font-pixel ${
                      isLightCard
                        ? "border-[#12090c]/20 text-[#12090c]/70"
                        : "border-[#c49a45]/25 text-[#f4efe6]/75"
                    }`}
                  >
                    <span className="truncate pr-1">{card.tag}</span>
                    <span
                      className={`font-semibold shrink-0 ${
                        isLightCard ? "text-[#38121d]" : "text-[#f7dc84]"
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
                className={`card-face card-back absolute inset-0 w-full h-full flex flex-col justify-between rounded-none p-3.5 overflow-hidden border border-[#f3cf68]/50 ${card.bgClass} ${card.textClass} cursor-pointer transition-shadow duration-300 ${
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
                  <span className={`font-pixel text-[9px] uppercase tracking-wider ${isLightCard ? "text-[#12090c]" : "text-[#f7dc84]"} font-bold`}>
                    {card.title} · {card.badge}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                    }}
                    className={`${isLightCard ? "text-[#12090c]/60 hover:text-[#12090c]" : "text-white/60 hover:text-white"} transition-colors p-0.5 cursor-pointer`}
                    aria-label="Flip back"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="my-auto py-1">
                  <div className={`font-pixel text-[8px] uppercase tracking-wider ${isLightCard ? "text-[#12090c]/55" : "text-white/45"} mb-1.5`}>
                    {card.subtitle}
                  </div>
                  <p className={`text-[10px] sm:text-[11px] leading-relaxed ${isLightCard ? "text-[#12090c]/85" : "text-white/85"}`}>
                    {card.description}
                  </p>
                </div>

                <div className={`flex items-center justify-between border-t pt-2 text-[8px] font-pixel ${isLightCard ? "border-[#12090c]/15 text-[#12090c]/65" : "border-white/10 text-white/60"}`}>
                  <span>
                    {card.vol} · {card.xp} XP
                  </span>
                  <Link
                    href={card.href}
                    onClick={(e) => e.stopPropagation()}
                    className={`inline-flex items-center gap-0.5 transition-colors ${isLightCard ? "text-[#12090c] hover:text-[#12090c]/70" : "text-[#f7dc84] hover:text-[#f4efe6]"}`}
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
