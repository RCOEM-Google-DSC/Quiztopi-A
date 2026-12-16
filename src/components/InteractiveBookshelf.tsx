"use client";

import { useState, useMemo } from "react";
import { Clock, Award, Folder, Search, ArrowUpRight, BookOpen } from "lucide-react";
import { quizzes, categories, type Quiz } from "@/lib/quizzes";

type Props = {
  onSelectBook: (quiz: Quiz, element?: HTMLElement) => void;
};

export function InteractiveBookshelf({ onSelectBook }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((quiz) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (selectedCategory === "DSA" &&
          (quiz.category === "DSA" ||
            quiz.title.toLowerCase().includes("dsa") ||
            quiz.title.toLowerCase().includes("graph") ||
            quiz.title.toLowerCase().includes("tree") ||
            quiz.title.toLowerCase().includes("algorithm"))) ||
        (selectedCategory === "C / C++" &&
          (quiz.category === "C / C++" ||
            quiz.title.toLowerCase().includes("c++") ||
            quiz.title.toLowerCase().includes("c systems") ||
            quiz.title.toLowerCase().includes("c lang"))) ||
        (selectedCategory === "Languages" &&
          (quiz.category === "Languages" || quiz.category === "C / C++")) ||
        (selectedCategory === "Web" && quiz.category === "Web") ||
        (selectedCategory === "Systems" && quiz.category === "Systems");

      const matchesQuery =
        !searchQuery.trim() ||
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.spineTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.spineSubtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section className="relative w-full pt-28 sm:pt-32 pb-16 px-4 sm:px-8 select-none">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#4FB3D4]">
            Quiz Library
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Choose a quiz folder
          </h1>
          <p className="text-sm text-white/55 max-w-xl">
            Pick any topic folder below to open the quiz and test your mastery.
          </p>
        </div>

        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40 pointer-events-none" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quizzes..."
                className="w-56 sm:w-64 rounded-full border border-white/10 bg-white/5 pl-9 pr-4 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-white/30 backdrop-blur-md transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-2 text-xs transition-colors ${
                      isActive
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs text-white/45">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {filteredQuizzes.length} of {quizzes.length} Folders
              </span>
            </span>
            {(selectedCategory !== "All" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="text-[#4FB3D4] hover:text-white underline text-[11px] transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {filteredQuizzes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] py-16 px-6 text-center">
            <p className="font-mono text-xs text-white/55">
              No quiz folders found for &quot;{selectedCategory}&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs text-white hover:bg-white/20 transition-colors"
            >
              Show all folders
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                data-cursor="OPEN"
                role="button"
                tabIndex={0}
                onClick={(e) => onSelectBook(quiz, e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectBook(quiz, e.currentTarget);
                  }
                }}
                className="group relative flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-1.5 focus:outline-none"
              >
                {/* Folder Tab */}
                <div className="flex items-end">
                  <div
                    className="inline-flex items-center gap-2 rounded-t-xl border border-b-0 px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider shadow-sm"
                    style={{
                      backgroundColor: quiz.bgHex,
                      color: quiz.textHex,
                      borderColor: quiz.borderHex,
                    }}
                  >
                    <Folder className="h-3.5 w-3.5" />
                    <span>{quiz.number}</span>
                    <span className="opacity-75">· {quiz.category}</span>
                  </div>
                </div>

                {/* Folder Body */}
                <div
                  className="relative flex flex-1 flex-col justify-between rounded-b-2xl rounded-tr-2xl border border-white/10 bg-[#121215] p-5 shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-colors duration-200 group-hover:border-white/25 group-hover:bg-[#17171b]"
                  style={{
                    borderTopWidth: "3px",
                    borderTopColor: quiz.bgHex,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className="inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: quiz.bgHex,
                          color: quiz.textHex,
                        }}
                      >
                        {quiz.spineTitle}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/65">
                        {quiz.difficulty}
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-white leading-snug group-hover:text-white">
                      {quiz.title}
                    </h2>
                    <p className="mt-2 text-xs text-white/60 leading-relaxed line-clamp-2">
                      {quiz.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 font-mono text-[11px] text-white/55">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-white/40" />
                        {quiz.questionCount} Qs
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-white/40" />
                        {quiz.timeMinutes}m
                      </span>
                      <span className="flex items-center gap-1 text-amber-300/90">
                        <Award className="h-3.5 w-3.5" />
                        +{quiz.xp} XP
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-white/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white">
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
