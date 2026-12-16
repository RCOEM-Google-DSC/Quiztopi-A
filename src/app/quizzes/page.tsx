"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";
import { FloatingHeader } from "@/components/FloatingHeader";
import { InteractiveBookshelf } from "@/components/InteractiveBookshelf";
import type { Quiz } from "@/lib/quizzes";

const BookOpenModal = dynamic(
  () => import("@/components/BookOpenModal").then((mod) => mod.BookOpenModal),
  { ssr: false }
);

export default function QuizzesPage() {
  const [activeBook, setActiveBook] = useState<{ quiz: Quiz; element: HTMLElement } | null>(null);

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
      suppressHydrationWarning
      className="relative min-h-screen w-full overflow-x-hidden bg-[#0a0a0a] text-white select-none transition-colors duration-500"
    >
      <CursorSpotlight />
      <FloatingHeader />

      <div id="shelf-section">
        <InteractiveBookshelf onSelectBook={handleSelectBook} />
      </div>

      <BookOpenModal activeBook={activeBook} onClose={handleCloseModal} />
    </main>
  );
}
