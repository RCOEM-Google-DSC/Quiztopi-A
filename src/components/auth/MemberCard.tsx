"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SignInFace } from "./SignInFace";
import { SignUpFace } from "./SignUpFace";

interface MemberCardProps {
  face: "signin" | "signup";
  onFlip: () => void;
  onSelectFace?: (face: "signin" | "signup") => void;
  nextDestination: string;
  isDemoConfigured: boolean;
  isSuccess?: boolean;
  onSuccess?: (destination: string) => void;
}

export function MemberCard({
  face,
  onFlip,
  onSelectFace,
  nextDestination,
  isDemoConfigured,
  isSuccess = false,
  onSuccess,
}: MemberCardProps) {
  const isSignUp = face === "signup";
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [sheenCoords, setSheenCoords] = useState({ x: 50, y: 50 });
  const isFirstRender = useRef(true);
  const cardRef = useRef<HTMLDivElement>(null);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const springConfig = { stiffness: 180, damping: 22 };
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, springConfig);
  const tiltY = useSpring(rawTiltY, springConfig);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(media.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setIsFlipping(true);
  }, [face]);

  const handleAnimationComplete = () => {
    setIsFlipping(false);
    if (isSignUp) {
      nameInputRef.current?.focus({ preventScroll: true });
    } else {
      emailInputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleFocusChange = useCallback((focused: boolean) => {
    setIsInputFocused(focused);
    if (focused) {
      rawTiltX.set(0);
      rawTiltY.set(0);
    }
  }, [rawTiltX, rawTiltY]);

  const handleError = useCallback(() => {
    setShakeKey((prev) => prev + 1);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setSheenCoords({
      x: Math.max(0, Math.min(100, px * 100)),
      y: Math.max(0, Math.min(100, py * 100)),
    });

    if (!isInputFocused && !reducedMotion) {
      const normX = (px - 0.5) * 2;
      const normY = (py - 0.5) * 2;
      rawTiltX.set(-normY * 5);
      rawTiltY.set(normX * 5);
    }
  };

  const handlePointerLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const isMotionActive = isFlipping || isSuccess;

  return (
    <div className="relative select-none w-full max-w-[440px] [perspective:1200px]">
      <motion.div
        key={shakeKey}
        animate={
          isSuccess
            ? { y: "125%", opacity: 0 }
            : shakeKey > 0
            ? { x: [0, -6, 4, -2, 0], y: 0, opacity: 1 }
            : { x: 0, y: 0, opacity: 1 }
        }
        transition={
          isSuccess
            ? { duration: 0.85, ease: [0.32, 0, 0.67, 0] }
            : shakeKey > 0
            ? { duration: 0.42, ease: "easeOut" }
            : { duration: 0.2 }
        }
        style={{
          willChange: isSuccess ? "transform, opacity" : "auto",
        }}
        className="relative w-full"
      >
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={
            reducedMotion
              ? undefined
              : {
                  rotateX: isInputFocused ? 0 : tiltX,
                  rotateY: isInputFocused ? 0 : tiltY,
                  transformStyle: "preserve-3d",
                  WebkitTransformStyle: "preserve-3d",
                }
          }
          className="relative w-full"
        >
          <motion.div
            initial={{
              rotateY: isSignUp ? 180 : 0,
              rotateZ: -3,
              scale: 1,
            }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : {
                    rotateY: isSignUp ? 180 : 0,
                    rotateZ: -3,
                    scale: isFlipping ? [1, 1.04, 1] : 1,
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0.2 }
                : {
                    rotateY: { duration: 0.9, ease: [0.65, 0, 0.35, 1] },
                    scale: { duration: 0.9, ease: [0.65, 0, 0.35, 1], times: [0, 0.5, 1] },
                    rotateZ: { duration: 0 },
                  }
            }
            onAnimationComplete={handleAnimationComplete}
            className="relative w-full min-h-[600px]"
            style={{
              transformStyle: "preserve-3d",
              WebkitTransformStyle: "preserve-3d",
              willChange: isMotionActive ? "transform" : "auto",
            }}
          >
            <div
              className={`winter-member-card relative w-full min-h-[600px] p-6 sm:p-8 text-[#f7f3e8] flex flex-col justify-between transition-opacity duration-200 ${
                reducedMotion && isSignUp ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(1px)",
                WebkitTransform: "translateZ(1px)",
              }}
              inert={isSignUp ? true : undefined}
              aria-hidden={isSignUp}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[28px] pointer-events-none mix-blend-overlay opacity-[0.14] overflow-hidden"
                style={{
                  background: `radial-gradient(circle at ${sheenCoords.x}% ${sheenCoords.y}%, rgba(255,255,255,0.5) 0%, transparent 60%)`,
                }}
              />

              <div className="winter-card-snow" aria-hidden="true" />
              <div className="absolute inset-[10px] border border-[#f3cf68]/25 pointer-events-none" />

              <SignInFace
                isActive={!isSignUp}
                onFlip={onFlip}
                onSelectFace={onSelectFace}
                nextDestination={nextDestination}
                isDemoConfigured={isDemoConfigured}
                onFocusChange={handleFocusChange}
                onError={handleError}
                onSuccess={onSuccess}
                emailInputRef={emailInputRef}
              />
            </div>

            <div
              className={`winter-member-card absolute inset-0 w-full h-full p-6 sm:p-8 text-[#f7f3e8] flex flex-col justify-between transition-opacity duration-200 ${
                reducedMotion && !isSignUp ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: reducedMotion ? "none" : "rotateY(180deg) translateZ(1px)",
                WebkitTransform: reducedMotion ? "none" : "rotateY(180deg) translateZ(1px)",
              }}
              inert={!isSignUp ? true : undefined}
              aria-hidden={!isSignUp}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-[28px] pointer-events-none mix-blend-overlay opacity-[0.14] overflow-hidden"
                style={{
                  background: `radial-gradient(circle at ${sheenCoords.x}% ${sheenCoords.y}%, rgba(255,255,255,0.5) 0%, transparent 60%)`,
                }}
              />

              <div className="winter-card-snow" aria-hidden="true" />
              <div className="absolute inset-[10px] border border-[#f3cf68]/25 pointer-events-none" />

              <SignUpFace
                isActive={isSignUp}
                onFlip={onFlip}
                onSelectFace={onSelectFace}
                nextDestination={nextDestination}
                onFocusChange={handleFocusChange}
                onError={handleError}
                onSuccess={onSuccess}
                nameInputRef={nameInputRef}
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
