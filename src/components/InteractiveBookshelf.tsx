"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Clock,
  Award,
  Folder,
  Search,
  ArrowUpRight,
  BookOpen,
  LayoutGrid,
  List,
  ArrowUpDown,
} from "lucide-react";
import { quizzes, categories, type Quiz } from "@/lib/quizzes";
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
  const [hideHardcoded, setHideHardcoded] = useState(false);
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
    const syncFlag = () => {
      try {
        setHideHardcoded(localStorage.getItem("qc_hide_hardcoded_quizzes") === "true");
      } catch {
        setHideHardcoded(false);
      }
    };
    syncFlag();
    window.addEventListener("storage", syncFlag);
    return () => window.removeEventListener("storage", syncFlag);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/quizzes")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.quizzes)) return;
        const staticIds = new Set(quizzes.map((q) => q.id));
        const mapped: Quiz[] = data.quizzes
          .filter((row: { id: string }) => !staticIds.has(row.id))
          .map(
            (
              row: {
                id: string;
                title: string;
                description: string | null;
                time_per_question: number;
              },
              idx: number
            ) => ({
              id: row.id,
              number: String(quizzes.length + idx + 1).padStart(2, "0"),
              spineTitle: row.title.slice(0, 12),
              spineSubtitle: "Community Quiz",
              title: row.title,
              category: "Systems",
              difficulty: "Medium",
              xp: 300,
              questionCount: 1,
              timeMinutes: Math.max(1, Math.round((row.time_per_question || 30) / 10)),
              accentColor: "from-cyan-400 via-sky-300 to-transparent",
              description: row.description || "Custom quiz created in Admin Studio.",
              bgHex: "#4FB3D4",
              textHex: "#0a0a0a",
              borderHex: "#3898b8",
              questions: [],
            })
          );
        setDbQuizzes(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allQuizzes = useMemo(
    () => (hideHardcoded ? dbQuizzes : [...quizzes, ...dbQuizzes]),
    [hideHardcoded, dbQuizzes]
  );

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

        <div className="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                {filteredQuizzes.length} of {allQuizzes.length} Folders
              </span>
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#4FB3D4] hover:text-white underline text-[11px] transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Difficulty Filters, Sort Control & View Toggle */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-white/40">
              Difficulty:
            </span>
            {DIFFICULTIES.map((diff) => {
              const isActive = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                    isActive
                      ? diff === "All"
                        ? "border-white/40 bg-white/15 text-white font-semibold"
                        : `${DIFFICULTY_STYLES[diff]} font-semibold`
                      : "border-white/10 bg-transparent text-white/55 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {diff}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-white/45" />
              <select
                aria-label="Sort quizzes"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none rounded-full border border-white/10 bg-[#121215] pl-8 pr-7 py-1.5 font-mono text-[11px] text-white/80 outline-none focus:border-white/30 cursor-pointer"
              >
                <option value="default">Sort: Default</option>
                <option value="xp-desc">Sort: Highest XP</option>
                <option value="time-asc">Sort: Shortest Time</option>
              </select>
            </div>

            <div className="flex items-center rounded-full border border-white/10 bg-white/5 p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`rounded-full p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-white text-black"
                    : "text-white/55 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={`rounded-full p-1.5 transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-black"
                    : "text-white/55 hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {filteredQuizzes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] py-16 px-6 text-center">
            <p className="font-mono text-xs text-white/55">
              No quiz folders match the current filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs text-white hover:bg-white/20 transition-colors"
            >
              Show all folders
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                data-cursor="OPEN"
                role="button"
                tabIndex={0}
                onClick={(e) => handleOpenQuiz(quiz, e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenQuiz(quiz, e.currentTarget);
                  }
                }}
                className="group relative flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-1.5 focus:outline-none"
              >
                {/* Folder Tab */}
                <div className="flex items-end justify-between gap-2">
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
                  {bestScores[quiz.id] && (
                    <span className="mb-1 inline-flex items-center rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      Best: {bestScores[quiz.id].correct}/{bestScores[quiz.id].total}
                    </span>
                  )}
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
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-semibold ${DIFFICULTY_STYLES[quiz.difficulty]}`}
                      >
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
        ) : (
          <div className="flex flex-col gap-3">
            {filteredQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                data-cursor="OPEN"
                role="button"
                tabIndex={0}
                onClick={(e) => handleOpenQuiz(quiz, e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenQuiz(quiz, e.currentTarget);
                  }
                }}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121215] px-5 py-4 cursor-pointer transition-all duration-200 hover:border-white/25 hover:bg-[#17171b] focus:outline-none"
                style={{
                  borderLeftWidth: "4px",
                  borderLeftColor: quiz.bgHex,
                }}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold"
                    style={{
                      backgroundColor: quiz.bgHex,
                      color: quiz.textHex,
                    }}
                  >
                    {quiz.number}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm sm:text-base font-semibold text-white truncate">
                        {quiz.title}
                      </h2>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                        · {quiz.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-white/55 line-clamp-1">
                      {quiz.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 font-mono text-[11px] text-white/60">
                  {bestScores[quiz.id] && (
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Best: {bestScores[quiz.id].correct}/{bestScores[quiz.id].total}
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold ${DIFFICULTY_STYLES[quiz.difficulty]}`}
                  >
                    {quiz.difficulty}
                  </span>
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
                  <span className="inline-flex items-center gap-1 text-white/75 group-hover:text-white">
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
