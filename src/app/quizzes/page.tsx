"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import { FloatingHeader } from "@/components/FloatingHeader";
import { InteractiveBookshelf } from "@/components/InteractiveBookshelf";
import { PixelSnow } from "@/components/hero/PixelSnow";
import type { Quiz } from "@/lib/quizzes";

const BookOpenModal = dynamic(
  () => import("@/components/BookOpenModal").then((mod) => mod.BookOpenModal),
  { ssr: false }
);

export default function QuizzesPage() {
  const router = useRouter();
  const [activeBook, setActiveBook] = useState<{ quiz: Quiz; element: HTMLElement } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setIsAuthenticated(Boolean(data?.authenticated));
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectBook = useCallback(
    async (quiz: Quiz, element?: HTMLElement) => {
      let authed = isAuthenticated;
      if (authed === null) {
        try {
          const res = await fetch("/api/auth");
          const data = res.ok ? await res.json() : null;
          authed = Boolean(data?.authenticated);
          setIsAuthenticated(authed);
        } catch {
          authed = false;
        }
      }

      if (!authed) {
        router.push(`/login?next=${encodeURIComponent(`/quizzes/${quiz.id}`)}`);
        return;
      }

      if (element) {
        setActiveBook({ quiz, element });
      }
    },
    [isAuthenticated, router]
  );

  const handleCloseModal = useCallback(() => {
    setActiveBook(null);
  }, []);

  return (
    <main
      suppressHydrationWarning
      className="relative min-h-screen w-full overflow-x-hidden bg-[#07130d] text-[#f7f3e8] select-none transition-colors duration-500"
    >
      <CursorSpotlight />
      <PixelSnow />
      <FloatingHeader />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] overflow-hidden" aria-hidden="true">
        <img
          src="/images/christmas-quiz-bg.jpg?v=3"
          alt=""
          className="h-full w-full object-cover object-center opacity-50"
          style={{ imageRendering: "pixelated" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07130d]/55 via-[#07130d]/45 to-[#07130d]" />
      </div>

      <div id="shelf-section" className="relative z-10">
        <InteractiveBookshelf onSelectBook={handleSelectBook} />
      </div>

      <BookOpenModal activeBook={activeBook} onClose={handleCloseModal} />
    </main>
  );
}
