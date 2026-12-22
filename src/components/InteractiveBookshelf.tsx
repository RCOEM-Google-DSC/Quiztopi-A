"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Clock,
  Award,
  Gift,
  Search,
  ArrowUpRight,
  BookOpen,
  LayoutGrid,
  List,
  ArrowUpDown,
} from "lucide-react";
import { categories, type Quiz } from "@/lib/quizzes";
import { fetchUserAttempts, getBestQuizScores } from "@/lib/user-activity";

type Props = {
  onSelectBook: (quiz: Quiz, element?: HTMLElement) => void;
};

type DifficultyFilter = "All" | Quiz["difficulty"];
type SortOption = "default" | "xp-desc" | "time-asc";
type ViewMode = "grid" | "list";

const DIFFICULTIES: readonly DifficultyFilter[] = ["All", "Easy", "Medium", "Hard"];

const DIFFICULTY_STYLES: Record<Quiz["difficulty"], string> = {
  Easy: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  Medium: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  Hard: "border-rose-500/30 bg-rose-500/15 text-rose-300",
};

export function InteractiveBookshelf({ onSelectBook }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dbQuizzes, setDbQuizzes] = useState<Quiz[]>([]);
  const [bestScores, setBestScores] = useState<Record<string, { correct: number; total: number }>>({});

  useEffect(() => {
    let active = true;
    fetchUserAttempts()
      .then((attempts) => {
        if (!active) return;
        setBestScores(getBestQuizScores(attempts));
      })
      .catch(() => {
        // Logged out or attempts endpoint unavailable — keep catalog clean.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/quizzes")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.quizzes)) return;
        const mapped: Quiz[] = data.quizzes.map(
          (
            row: {
              id: string;
              title: string;
              description: string | null;
              time_per_question: number;
            },
            idx: number
          ) => {
            const isCherry = idx % 2 === 1;
            return {
              id: row.id,
              number: String(idx + 1).padStart(2, "0"),
              spineTitle: row.title.slice(0, 12),
              spineSubtitle: "Community Quiz",
              title: row.title,
              category: "Systems",
              difficulty: "Medium",
              xp: 300,
              questionCount: 1,
              timeMinutes: Math.max(1, Math.round((row.time_per_question || 30) / 10)),
              accentColor: isCherry
                ? "from-[#7c1d2b] via-[#5a131e] to-transparent"
                : "from-[#123524] via-[#0b1c13] to-transparent",
              description: row.description || "Custom quiz created in Admin Studio.",
              bgHex: isCherry ? "#7c1d2b" : "#112a1d",
              textHex: "#f7f3e8",
              borderHex: "#f3cf68",
              questions: [],
            };
          }
        );
        setDbQuizzes(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allQuizzes = dbQuizzes;

  const handleOpenQuiz = useCallback(
    async (quiz: Quiz, element: HTMLElement) => {
      if (quiz.questions.length > 0) {
        onSelectBook(quiz, element);
        return;
      }

      try {
        const res = await fetch(`/api/quizzes/${encodeURIComponent(quiz.id)}`);
        if (res.ok) {
          const data = await res.json();
          const rawQuestions = Array.isArray(data?.questions) ? data.questions : [];
          if (rawQuestions.length > 0) {
            const hydrated: Quiz = {
              ...quiz,
              questionCount: rawQuestions.length,
              timeMinutes: Math.max(
                1,
                Math.round(
                  (rawQuestions.length * (data.quiz?.time_per_question || 30)) / 60
                )
              ),
              xp: rawQuestions.reduce(
                (sum: number, q: { points?: number }) => sum + (q.points || 100),
                0
              ),
              questions: rawQuestions.map(
                (
                  q: {
                    id: string;
                    question_text: string;
                    options: Array<string | { id: number; text: string }>;
                  },
                  idx: number
                ) => {
                  const opts = Array.isArray(q.options) ? q.options : [];
                  return {
                    id: idx + 1,
                    rawId: q.id,
                    optionIds: opts.map((o, i) =>
                      typeof o === "string" ? i : o.id ?? i
                    ),
                    question: q.question_text,
                    options: opts.map((o) => (typeof o === "string" ? o : o.text)),
                    correctAnswer: 0,
                    explanation: "Submitted and graded on server.",
                  };
                }
              ),
            };
            onSelectBook(hydrated, element);
            return;
          }
        }
      } catch {
        // fallback below
      }
      onSelectBook(quiz, element);
    },
    [onSelectBook]
  );

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedDifficulty !== "All" ||
    sortBy !== "default" ||
    searchQuery.trim() !== "";

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedDifficulty("All");
    setSortBy("default");
    setSearchQuery("");
  };

  const filteredQuizzes = useMemo(() => {
    const filtered = allQuizzes.filter((quiz) => {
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

      const matchesDifficulty =
        selectedDifficulty === "All" || quiz.difficulty === selectedDifficulty;

      const matchesQuery =
        !searchQuery.trim() ||
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.spineTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.spineSubtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesDifficulty && matchesQuery;
    });

    if (sortBy === "xp-desc") {
      return [...filtered].sort((a, b) => b.xp - a.xp);
    }
    if (sortBy === "time-asc") {
      return [...filtered].sort((a, b) => a.timeMinutes - b.timeMinutes);
    }
    return filtered;
  }, [allQuizzes, selectedCategory, selectedDifficulty, sortBy, searchQuery]);

  return (
    <section className="relative w-full pt-28 sm:pt-32 pb-16 px-4 sm:px-8 select-none">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-2">
          <span className="font-pixel text-xs uppercase tracking-[0.18em] text-[#f3cf68]">
            Quiz Library
          </span>
          <h1 className="font-pixel-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#f7f3e8]">
            Unwrap a quiz parcel
          </h1>
          <p className="text-sm text-[#f7f3e8]/65 max-w-xl">
            Pick any wrapped parcel below to open the quiz and test your mastery.
          </p>
        </div>

        <div className="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#f3cf68]/70 pointer-events-none" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quizzes..."
                className="font-pixel w-56 sm:w-64 rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] pl-9 pr-4 py-2 text-xs text-[#f7f3e8] placeholder:text-[#f7f3e8]/45 outline-none focus:border-[#f7dc84] transition-colors"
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
                    className={`font-pixel rounded-none border px-3.5 py-2 text-[11px] uppercase tracking-wider transition-colors ${
                      isActive
                        ? "border-[#f7dc84]/85 bg-metallic-gold text-[#0b1911] font-semibold shadow-[2px_2px_0_0_#7c1d2b]"
                        : "border-[#f3cf68]/20 bg-[#0b1c13]/80 text-[#f7f3e8]/70 hover:border-[#f3cf68]/50 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 font-pixel text-xs text-[#f7f3e8]/65">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-none bg-[#f3cf68] animate-pulse" />
              <span>
                {filteredQuizzes.length} of {allQuizzes.length} Parcels
              </span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#f3cf68] hover:text-white underline text-[11px] transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Difficulty Filters, Sort Control & View Toggle */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-[#f3cf68]/25 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-pixel text-[11px] uppercase tracking-wider text-[#f3cf68]/75">
              Difficulty:
            </span>
            {DIFFICULTIES.map((diff) => {
              const isActive = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`font-pixel rounded-none border px-3 py-1 text-[11px] uppercase tracking-wider transition-colors ${
                    isActive
                      ? diff === "All"
                        ? "border-[#f7dc84]/75 bg-[#7c1d2b] text-[#f7dc84] font-semibold"
                        : `${DIFFICULTY_STYLES[diff]} font-semibold`
                      : "border-[#f3cf68]/20 bg-transparent text-[#f7f3e8]/65 hover:border-[#f3cf68]/50 hover:text-white"
                  }`}
                >
                  {diff}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#f3cf68]/75" />
              <select
                aria-label="Sort quizzes"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="font-pixel appearance-none rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] pl-8 pr-7 py-1.5 text-[11px] text-[#f7f3e8]/90 outline-none focus:border-[#f7dc84] cursor-pointer"
              >
                <option value="default">Sort: Default</option>
                <option value="xp-desc">Sort: Highest XP</option>
                <option value="time-asc">Sort: Shortest Time</option>
              </select>
            </div>

            <div className="flex items-center rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`rounded-none p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-metallic-gold text-[#0b1911]"
                    : "text-[#f7f3e8]/60 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={`rounded-none p-1.5 transition-colors ${
                  viewMode === "list"
                    ? "bg-metallic-gold text-[#0b1911]"
                    : "text-[#f7f3e8]/60 hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {filteredQuizzes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-none border border-[#f3cf68]/30 bg-[#0b1c13] py-16 px-6 text-center">
            <p className="font-pixel text-xs text-[#f7f3e8]/65">
              No quiz parcels match the current filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="font-pixel mt-4 rounded-none border border-[#f7dc84]/75 bg-metallic-gold px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#0b1911] shadow-[2px_2px_0_0_#7c1d2b] hover:brightness-105 transition"
            >
              Show all parcels
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredQuizzes.map((quiz, idx) => {
              const isCherryWrap = idx % 2 === 1;
              return (
                <div
                  key={quiz.id}
                  data-cursor="OPEN"
                  data-snow-surface
                  role="button"
                  tabIndex={0}
                  onClick={(e) => handleOpenQuiz(quiz, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenQuiz(quiz, e.currentTarget);
                    }
                  }}
                  className="group relative flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-1 focus:outline-none"
                >
                  {/* Pixel Bow & Gift Tag */}
                  <div className="flex items-end justify-between gap-2 px-1">
                    <div className="inline-flex items-center gap-2 rounded-none border border-b-0 border-[#f7dc84]/85 bg-metallic-gold px-3 py-1.5 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#0b1911] shadow-[2px_-1px_0_0_rgba(0,0,0,0.4)]">
                      <Gift className="h-3.5 w-3.5" />
                      <span>#{quiz.number}</span>
                      <span className="opacity-75">· {quiz.category}</span>
                    </div>
                    {bestScores[quiz.id] && (
                      <span className="mb-1 inline-flex items-center rounded-none border border-[#f3cf68]/50 bg-[#0b1c13] px-2.5 py-0.5 font-pixel text-[10px] font-semibold text-[#f7dc84]">
                        Best: {bestScores[quiz.id].correct}/{bestScores[quiz.id].total}
                      </span>
                    )}
                  </div>

                  {/* Gift Parcel Box */}
                  <div
                    className={`relative flex flex-1 flex-col justify-between overflow-hidden rounded-none border-2 p-5 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] transition-all duration-200 group-hover:border-[#f7dc84]/85 group-hover:shadow-[6px_6px_0_0_rgba(243,207,104,0.28),0_0_22px_rgba(243,207,104,0.16)] ${
                      isCherryWrap
                        ? "border-[#f3cf68]/50 bg-[#4c131d] group-hover:bg-[#5c1723]"
                        : "border-[#f3cf68]/50 bg-[#0f291c] group-hover:bg-[#143525]"
                    }`}
                  >
                    {/* Horizontal & Vertical Metallic Gold Gift Ribbon */}
                    <div
                      aria-hidden="true"
                      className="bg-metallic-gold pointer-events-none absolute inset-x-0 top-0 h-2 border-b border-[#0b1911]/40"
                    />
                    <div
                      aria-hidden="true"
                      className="bg-metallic-gold pointer-events-none absolute bottom-0 right-6 top-2 w-2.5 opacity-80"
                    />

                    <div className="relative z-10 pr-5 pt-2">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-pixel inline-flex items-center border border-[#f3cf68]/45 bg-[#07130d]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#f7dc84]">
                          {quiz.spineTitle}
                        </span>
                        <span
                          className={`font-pixel rounded-none border px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold ${DIFFICULTY_STYLES[quiz.difficulty]}`}
                        >
                          {quiz.difficulty}
                        </span>
                      </div>

                      <h2 className="font-pixel-display text-lg font-semibold text-[#f7f3e8] leading-snug">
                        {quiz.title}
                      </h2>
                      <p className="mt-2 text-xs text-[#f7f3e8]/75 leading-relaxed line-clamp-2">
                        {quiz.description}
                      </p>
                    </div>

                    <div className="relative z-10 mt-5 flex items-center justify-between border-t border-[#f3cf68]/25 pt-3.5 pr-4 font-pixel text-[11px] text-[#f7f3e8]/70">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5 text-[#f3cf68]/70" />
                          {quiz.questionCount} Qs
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#f3cf68]/70" />
                          {quiz.timeMinutes}m
                        </span>
                        <span className="flex items-center gap-1 text-[#f7dc84]">
                          <Award className="h-3.5 w-3.5" />
                          +{quiz.xp} XP
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[#f7dc84] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white">
                        <span>Unwrap</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredQuizzes.map((quiz, idx) => {
              const isCherryWrap = idx % 2 === 1;
              return (
                <div
                  key={quiz.id}
                  data-cursor="OPEN"
                  data-snow-surface
                  role="button"
                  tabIndex={0}
                  onClick={(e) => handleOpenQuiz(quiz, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenQuiz(quiz, e.currentTarget);
                    }
                  }}
                  className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-none border-2 border-l-4 px-5 py-4 cursor-pointer shadow-[3px_3px_0_0_rgba(0,0,0,0.65)] transition-all duration-200 hover:border-[#f7dc84]/75 focus:outline-none ${
                    isCherryWrap
                      ? "border-[#f3cf68]/40 border-l-[#f3cf68] bg-[#4c131d] hover:bg-[#5c1723]"
                      : "border-[#f3cf68]/40 border-l-[#f3cf68] bg-[#0f291c] hover:bg-[#143525]"
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none border border-[#f7dc84]/85 bg-metallic-gold font-pixel text-xs font-bold text-[#0b1911]">
                      <Gift className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-pixel-display text-sm sm:text-base font-semibold text-[#f7f3e8] truncate">
                          {quiz.title}
                        </h2>
                        <span className="font-pixel text-[10px] uppercase tracking-wider text-[#f3cf68]/75">
                          · {quiz.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#f7f3e8]/65 line-clamp-1">
                        {quiz.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 font-pixel text-[11px] text-[#f7f3e8]/75">
                    {bestScores[quiz.id] && (
                      <span className="rounded-none border border-[#f3cf68]/50 bg-[#07130d] px-2.5 py-0.5 text-[10px] font-semibold text-[#f7dc84]">
                        Best: {bestScores[quiz.id].correct}/{bestScores[quiz.id].total}
                      </span>
                    )}
                    <span
                      className={`rounded-none border px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold ${DIFFICULTY_STYLES[quiz.difficulty]}`}
                    >
                      {quiz.difficulty}
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#f3cf68]/70" />
                      {quiz.questionCount} Qs
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#f3cf68]/70" />
                      {quiz.timeMinutes}m
                    </span>
                    <span className="flex items-center gap-1 text-[#f7dc84]">
                      <Award className="h-3.5 w-3.5" />
                      +{quiz.xp} XP
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#f7dc84] group-hover:text-white">
                      <span>Unwrap</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
