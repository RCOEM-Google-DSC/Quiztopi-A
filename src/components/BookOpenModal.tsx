"use client";

import { useEffect, useState, useCallback, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { X, CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { TimelineScrubber } from "@/components/TimelineScrubber";
import type { Quiz } from "@/lib/quizzes";

type Props = {
  activeBook: { quiz: Quiz; element: HTMLElement } | null;
  onClose: () => void;
};

export function BookOpenModal({ activeBook, onClose }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [seconds, setSeconds] = useState(300);

  const stageRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const hingeShadowRef = useRef<HTMLDivElement>(null);
  const lightingRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const timerTapeRef = useRef<HTMLDivElement>(null);
  const leftPageRef = useRef<HTMLDivElement>(null);
  const rightPageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const activeElementRef = useRef<HTMLElement | null>(null);
  const isClosingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const quiz = activeBook?.quiz ?? null;
  const spineEl = activeBook?.element ?? null;

  useEffect(() => {
    if (activeBook?.element) {
      activeElementRef.current = activeBook.element;
    }
  }, [activeBook]);

  const restoreSpine = useCallback(() => {
    if (activeElementRef.current) {
      activeElementRef.current.style.visibility = "";
      try {
        activeElementRef.current.focus();
      } catch {
      }
      activeElementRef.current = null;
    }
    if (bookRef.current) bookRef.current.style.willChange = "";
    if (coverRef.current) coverRef.current.style.willChange = "";
    document.body.classList.remove("book-modal-open");
    document.body.style.overflow = "";
    isClosingRef.current = false;
  }, []);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    if (bookRef.current) bookRef.current.style.willChange = "transform";
    if (coverRef.current) coverRef.current.style.willChange = "transform";
    if (timelineRef.current) {
      timelineRef.current.timeScale(1.4).reverse();
    } else {
      restoreSpine();
      onClose();
    }
  }, [onClose, restoreSpine]);

  useEffect(() => {
    if (!quiz) return;
    const interval = setInterval(() => {
      setSeconds((prev) => (prev > 0.1 ? prev - 0.1 : 0));
    }, 100);
    return () => clearInterval(interval);
  }, [quiz]);

  useLayoutEffect(() => {
    if (!quiz || !spineEl) {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      return;
    }

    isClosingRef.current = false;
    document.body.classList.add("book-modal-open");
    document.body.style.overflow = "hidden";

    setCurrentIndex(0);
    setSelectedAnswers({});
    setSeconds(quiz.timeMinutes * 60);

    const rect = spineEl.getBoundingClientRect();
    spineEl.style.visibility = "hidden";

    const vWidth = window.innerWidth;
    const vHeight = window.innerHeight;
    const isMobile = vWidth < 768;
    const spreadWidth = isMobile
      ? Math.min(vWidth * 0.92, 540)
      : Math.min(1080, Math.max(760, vWidth * 0.61));
    const spreadHeight = Math.min(740, Math.max(520, vHeight * 0.65));
    const closedHeight = spreadHeight;

    const spineCenterX = rect.left + rect.width / 2;
    const spineCenterY = rect.top + rect.height / 2;
    const viewportCenterX = vWidth / 2;
    const viewportCenterY = vHeight / 2;

    const deltaX = spineCenterX - viewportCenterX;
    const deltaY = spineCenterY - viewportCenterY;
    const spineScale = rect.height / closedHeight;

    const bookNode = bookRef.current;
    const coverNode = coverRef.current;
    const backdropNode = backdropRef.current;
    const shadowNode = shadowRef.current;
    const hingeShadowNode = hingeShadowRef.current;
    const lightingNode = lightingRef.current;
    const closeBtnNode = closeBtnRef.current;
    const timerTapeNode = timerTapeRef.current;
    const leftPageNode = leftPageRef.current;
    const rightPageNode = rightPageRef.current;

    if (!bookNode || !coverNode || !backdropNode) return;

    bookNode.style.willChange = "transform";
    coverNode.style.willChange = "transform";

    gsap.ticker.lagSmoothing(0);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const leftElements = leftPageNode ? leftPageNode.querySelectorAll(".toc-anim") : [];
      const rightElements = rightPageNode ? rightPageNode.querySelectorAll(".q-anim") : [];

      if (prefersReducedMotion) {
        gsap.set(backdropNode, { opacity: 0 });
        gsap.set(closeBtnNode, { opacity: 0 });
        gsap.set(bookNode, {
          x: isMobile ? 0 : spreadWidth * 0.25,
          y: 0,
          z: 0,
          xPercent: -50,
          yPercent: -50,
          scale: 1,
          rotateY: 0,
          opacity: 0,
          transformOrigin: "center center",
          transformStyle: "preserve-3d",
        });
        gsap.set(coverNode, {
          rotateY: -180,
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
        });
        gsap.set([leftElements, rightElements], { opacity: 1, y: 0 });
        if (timerTapeNode) gsap.set(timerTapeNode, { scaleX: 1 });

        const tl = gsap.timeline({
          paused: true,
          onComplete: () => {
            if (bookNode) bookNode.style.willChange = "";
            if (coverNode) coverNode.style.willChange = "";
          },
          onReverseComplete: () => {
            restoreSpine();
            onClose();
          },
        });
        tl.to(backdropNode, { opacity: 0.85, duration: 0.25 }, 0);
        tl.to([bookNode, closeBtnNode], { opacity: 1, duration: 0.25 }, 0);
        timelineRef.current = tl;
        tl.play();
        return;
      }

      gsap.set(backdropNode, { opacity: 0 });
      gsap.set(closeBtnNode, { opacity: 0, scale: 0.8 });
      if (shadowNode) gsap.set(shadowNode, { opacity: 0 });
      if (hingeShadowNode) gsap.set(hingeShadowNode, { opacity: 0 });
      if (lightingNode) gsap.set(lightingNode, { opacity: 0 });
      if (timerTapeNode) gsap.set(timerTapeNode, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(leftElements, { opacity: 0, y: 12 });
      gsap.set(rightElements, { opacity: 0, y: 12 });

      gsap.set(bookNode, {
        x: deltaX,
        y: deltaY,
        z: 0,
        xPercent: -50,
        yPercent: -50,
        scale: spineScale,
        rotateY: -90,
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
        force3D: true,
      });

      gsap.set(coverNode, {
        rotateY: 0,
        transformOrigin: "left center",
        transformStyle: "preserve-3d",
        force3D: true,
      });

      const tl = gsap.timeline({
        paused: true,
        force3D: true,
        onComplete: () => {
          if (bookNode) bookNode.style.willChange = "";
          if (coverNode) coverNode.style.willChange = "";
        },
        onReverseStart: () => {
          if (bookNode) bookNode.style.willChange = "transform";
          if (coverNode) coverNode.style.willChange = "transform";
        },
        onReverseComplete: () => {
          restoreSpine();
          onClose();
        },
      });

      tl.to(
        bookNode,
        {
          z: 140,
          duration: 0.45,
          ease: "power2.out",
        },
        0
      );

      tl.to(
        bookNode,
        {
          y: deltaY - 14,
          duration: 0.25,
          ease: "power2.out",
        },
        0
      );

      if (shadowNode) {
        tl.to(
          shadowNode,
          {
            opacity: 0.5,
            scale: 1.2,
            duration: 0.4,
            ease: "power2.out",
          },
          0
        );
        tl.to(
          shadowNode,
          {
            opacity: 0,
            scale: 0.8,
            duration: 0.4,
            ease: "power2.in",
          },
          0.4
        );
      }

      tl.to(
        backdropNode,
        {
          opacity: 0.85,
          duration: 0.8,
          ease: "power2.out",
        },
        0.15
      );

      tl.to(
        bookNode,
        {
          rotateY: 0,
          scale: 1,
          x: 0,
          y: 0,
          duration: 0.85,
          ease: "power3.inOut",
        },
        0.25
      );

      tl.to(
        bookNode,
        {
          z: 0,
          duration: 0.75,
          ease: "power2.inOut",
        },
        0.45
      );

      tl.to(
        coverNode,
        {
          rotateY: -180,
          duration: 0.9,
          ease: "power3.inOut",
        },
        1.15
      );

      tl.to(
        bookNode,
        {
          x: isMobile ? 0 : spreadWidth * 0.25,
          duration: 0.9,
          ease: "power3.inOut",
        },
        1.15
      );

      if (lightingNode) {
        tl.fromTo(
          lightingNode,
          { opacity: 0 },
          { opacity: 0.4, duration: 0.45, ease: "power2.inOut" },
          1.15
        );
        tl.to(
          lightingNode,
          { opacity: 0, duration: 0.45, ease: "power2.inOut" },
          1.6
        );
      }

      if (hingeShadowNode) {
        tl.to(
          hingeShadowNode,
          {
            opacity: 0.7,
            duration: 0.6,
            ease: "power2.out",
          },
          1.35
        );
      }

      if (closeBtnNode) {
        tl.to(
          closeBtnNode,
          {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: "power2.out",
          },
          1.5
        );
      }

      if (timerTapeNode) {
        tl.to(
          timerTapeNode,
          {
            scaleX: 1,
            duration: 0.45,
            ease: "power2.out",
          },
          1.65
        );
      }

      if (leftElements.length > 0) {
        tl.to(
          leftElements,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.04,
            ease: "power2.out",
          },
          1.75
        );
      }

      if (rightElements.length > 0) {
        tl.to(
          rightElements,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.04,
            ease: "power2.out",
          },
          1.8
        );
      }

      timelineRef.current = tl;
      tl.play();
    }, stageRef);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentIndex((prev) => Math.min(quiz.questions.length - 1, prev + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      ctx.revert();
    };
  }, [quiz, spineEl, handleClose, onClose, restoreSpine]);

  const handleSelectAnswer = (optIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optIndex,
    }));
  };

  const handleFinish = async () => {
    if (!quiz) return;
    let correct = 0;
    quiz.questions.forEach((q, qIndex) => {
      if (selectedAnswers[qIndex] === q.correctAnswer) correct += 1;
    });
    const timeSpent = Math.max(1, Math.round(quiz.timeMinutes * 60 - seconds));
    let earnedXp = Math.round((correct / Math.max(1, quiz.questions.length)) * quiz.xp);
    let attemptId = "";
    let saved = false;
    let saveError = "";

    try {
      const response = await fetch(`/api/quizzes/${encodeURIComponent(quiz.id)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: quiz.questions.map((q, qIndex) => {
            const chosenIdx = selectedAnswers[qIndex];
            return {
              questionId: q.rawId ?? String(q.id),
              selectedOptionId:
                chosenIdx !== undefined
                  ? q.optionIds
                    ? q.optionIds[chosenIdx] ?? chosenIdx
                    : chosenIdx
                  : null,
            };
          }),
          timeTakenSeconds: timeSpent,
        }),
      });

      if (response.status === 401) {
        handleClose();
        setTimeout(() => {
          router.push(`/login?next=${encodeURIComponent(`/quizzes/${quiz.id}`)}`);
        }, 250);
        return;
      }

      const data = await response.json().catch(() => null);
      if (response.ok) {
        if (data?.xp !== undefined) earnedXp = data.xp;
        if (data?.correctCount !== undefined) correct = data.correctCount;
        if (data?.attemptId) attemptId = data.attemptId;
        saved = Boolean(data?.saved);
        if (!saved && typeof data?.saveError === "string") {
          saveError = data.saveError;
        }
      } else {
        saveError =
          response.status === 401
            ? "Please sign in to save your XP and appear on the leaderboard."
            : typeof data?.error === "string"
            ? data.error
            : `Could not save score (${response.status}).`;
      }
    } catch {
      saveError = "Could not reach the server to save your score.";
    }

    const attemptQuery = attemptId
      ? `&attemptId=${encodeURIComponent(attemptId)}`
      : "";
    const savedQuery = saved
      ? "&saved=1"
      : `&saved=0${saveError ? `&saveError=${encodeURIComponent(saveError)}` : ""}`;

    handleClose();
    setTimeout(() => {
      router.push(
        `/quizzes/${quiz.id}/result?score=${correct}&total=${quiz.questions.length}&xp=${earnedXp}&time=${timeSpent}${attemptQuery}${savedQuery}`
      );
    }, 400);
  };

  if (!mounted || !quiz || !activeBook) return null;

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;

  return createPortal(
    <div
      ref={stageRef}
      role="dialog"
      aria-modal="true"
      aria-label={quiz.title}
      className="stage fixed inset-0 z-[80] w-screen h-[100svh] overflow-hidden select-none"
      style={{ perspective: "2200px" }}
    >
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="backdrop absolute inset-0 bg-black pointer-events-auto"
      />

      <div
        ref={shadowRef}
        className="shelf-shadow pointer-events-none absolute left-1/2 top-1/2 h-16 w-32 -translate-x-1/2 rounded-full bg-black/60 blur-xl"
      />

      <button
        ref={closeBtnRef}
        type="button"
        onClick={handleClose}
        aria-label="Put book back onto shelf"
        data-cursor="CLOSE"
        className="fixed top-6 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-2xl transition-transform hover:scale-110 active:scale-95 border border-black/10 cursor-pointer"
      >
        <X className="h-5 w-5" />
      </button>

      <div
        ref={bookRef}
        className="book absolute left-1/2 top-1/2 pointer-events-auto"
        style={{
          width: "calc(min(1080px, max(760px, 61vw)) / 2)",
          height: "min(740px, max(520px, 65vh))",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="spine-face absolute inset-y-0 left-0 flex flex-col justify-between p-2 text-center border shadow-xl rounded-sm"
          style={{
            width: "44px",
            transformOrigin: "left center",
            transform: "rotateY(90deg) translateZ(0px)",
            backgroundColor: quiz.bgHex,
            color: quiz.textHex,
            borderColor: quiz.borderHex,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <span className="font-mono text-[10px] font-bold opacity-80 border-b border-current/40 pb-0.5 w-full">
            {quiz.number}
          </span>
          <div className="my-auto py-1">
            <h3
              className="font-bold text-xs tracking-tight leading-none"
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                transform: "rotate(180deg)",
                margin: "0 auto",
              }}
            >
              {quiz.spineTitle}
            </h3>
            <span
              className="block mt-2 font-mono text-[8px] opacity-75 tracking-wider"
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                transform: "rotate(180deg)",
                margin: "0 auto",
              }}
            >
              {quiz.spineSubtitle}
            </span>
          </div>
          <span className="text-[8px] font-mono opacity-80 border-t border-current/30 pt-0.5">
            {quiz.difficulty.slice(0, 3)}
          </span>
        </div>

        <div
          ref={rightPageRef}
          className="right-page book-page-scroll absolute inset-0 rounded-r-2xl border border-white/10 bg-[#121010] p-8 text-[#f5f5f7] flex flex-col justify-between shadow-2xl"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "translateZ(0)",
          }}
        >
          <div
            ref={hingeShadowRef}
            className="hinge-shadow pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/80 to-transparent z-20"
          />

          <div className="flex items-center justify-between text-xs text-white/50 font-mono q-anim">
            <span>
              QUESTION {String(currentIndex + 1).padStart(2, "0")} OF {String(quiz.questions.length).padStart(2, "0")}
            </span>
            <span
              className={
                quiz.difficulty === "Easy"
                  ? "text-emerald-400 font-bold"
                  : quiz.difficulty === "Hard"
                  ? "text-red-400 font-bold"
                  : "text-amber-400 font-bold"
              }
            >
              {quiz.difficulty}
            </span>
          </div>

          <div ref={timerTapeRef} className="w-full">
            <TimelineScrubber
              total={quiz.questions.length}
              index={currentIndex}
              seconds={seconds}
              onSelect={(idx) => setCurrentIndex(idx)}
            />
          </div>

          <div className="my-auto py-2">
            <h4 className="text-[22px] leading-snug font-medium text-white mb-5 q-anim">
              {currentQuestion?.question}
            </h4>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQuestion?.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentIndex] === optIdx;
                const letter = String.fromCharCode(65 + optIdx);
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectAnswer(optIdx)}
                    className={`q-anim w-full rounded-xl border p-3.5 flex items-center gap-3.5 text-left transition-colors outline-none focus-visible:ring-1 focus-visible:ring-white ${
                      isSelected
                        ? "border-white bg-white/10 text-white shadow-sm ring-1 ring-white/50"
                        : "border-white/10 bg-white/[0.03] text-white/80 hover:border-white/30 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold transition-colors ${
                        isSelected ? "bg-white text-black" : "bg-white/10 text-white/70"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1 text-sm font-medium leading-tight text-white/90">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-white/40 pt-4 border-t border-white/10 q-anim">
            <span>Esc to put back</span>
            {currentIndex < quiz.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(quiz.questions.length - 1, prev + 1))}
                className="flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black transition-all hover:bg-neutral-200 shadow-sm"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center gap-1.5 rounded-full bg-emerald-400 px-5 py-2 text-xs font-bold text-black transition-all hover:bg-emerald-300 shadow-sm"
              >
                <span>Submit Cartridge</span>
                <CheckCircle2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div
          ref={coverRef}
          className="cover absolute inset-0 rounded-2xl"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "left center",
          }}
        >
          <div
            ref={lightingRef}
            className="cover-lighting pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/30 via-white/10 to-transparent z-40"
          />

          <div
            className="cover-front absolute inset-0 rounded-2xl p-8 flex flex-col justify-between shadow-2xl border border-white/10"
            style={{
              backgroundColor: quiz.bgHex,
              color: quiz.textHex,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(0)",
            }}
          >
            <div className="flex items-center justify-between border-b border-current/20 pb-4">
              <span className="font-mono text-xs uppercase tracking-widest opacity-80">
                VOL. {quiz.number} · {quiz.category}
              </span>
              <span className="font-mono text-xs font-semibold">{quiz.difficulty}</span>
            </div>
            <div className="my-auto py-6">
              <span className="font-mono text-sm uppercase tracking-widest opacity-75">
                {quiz.spineSubtitle}
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight leading-tight">
                {quiz.title}
              </h2>
              <p className="mt-4 text-xs leading-relaxed opacity-80 line-clamp-3">{quiz.description}</p>
            </div>
            <div className="flex items-center justify-between border-t border-current/20 pt-4 text-xs font-mono opacity-80">
              <span>{quiz.timeMinutes} mins</span>
              <span className="font-bold">+{quiz.xp} XP</span>
            </div>
          </div>

          <div
            ref={leftPageRef}
            className="cover-back absolute inset-0 rounded-l-2xl border border-white/10 bg-[#121010] p-8 text-white flex flex-col justify-between shadow-2xl"
            style={{
              transform: "rotateY(180deg) translateZ(0)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-purple-400 uppercase tracking-widest toc-anim">
                <Sparkles className="h-3.5 w-3.5" />
                <span>TABLE OF CONTENTS</span>
              </div>
              <h3 className="mt-2 text-[28px] font-medium leading-tight text-white toc-anim">{quiz.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/60 line-clamp-2 toc-anim">
                {quiz.description}
              </p>
            </div>

            <div className="space-y-3 my-auto">
              <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider toc-anim">
                CHAPTER OVERVIEW
              </span>
              <div className="space-y-2">
                {quiz.questions.map((q, qIndex) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(qIndex)}
                    className={`toc-anim flex w-full items-center justify-between rounded-lg p-2.5 text-xs transition-colors ${
                      currentIndex === qIndex ? "bg-white/15 text-white font-medium" : "text-white/50 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="font-mono">Chapter {String(qIndex + 1).padStart(2, "0")}</span>
                    {selectedAnswers[qIndex] !== undefined && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-center text-xs text-white/40 font-mono toc-anim">
              {answeredCount}/{quiz.questions.length} questions completed
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
