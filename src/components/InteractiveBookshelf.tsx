"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Clock, Award, Flame, BookOpen, Volume2, VolumeX, Menu, Search } from "lucide-react";
import { quizzes, categories, type Quiz } from "@/lib/quizzes";
import { PullCordThemeToggle } from "@/components/PullCordThemeToggle";

const lowerShelfBooks = [
  { title: "DEPTH", height: "h-28 sm:h-32", width: "w-8 sm:w-9", bg: "bg-[#1f2824]", gold: true },
  { title: "MASKS", height: "h-30 sm:h-34", width: "w-9 sm:w-10", bg: "bg-[#45271d]", gold: true },
  { title: "DRAG & DROP", height: "h-26 sm:h-30", width: "w-8 sm:w-9", bg: "bg-[#28221d]", gold: false },
  { title: "SNAP", height: "h-28 sm:h-31", width: "w-7 sm:w-8", bg: "bg-[#2d2a26]", gold: false },
  { title: "BLUR", height: "h-26 sm:h-29", width: "w-8 sm:w-9", bg: "bg-[#3e342a]", gold: true },
  { title: "LAYERS", height: "h-32 sm:h-36", width: "w-9 sm:w-10", bg: "bg-[#1e2329]", gold: true },
  { title: "VELOCITY", height: "h-28 sm:h-32", width: "w-8 sm:w-9", bg: "bg-[#4a3424]", gold: false },
  { title: "KINETIC", height: "h-28 sm:h-31", width: "w-8 sm:w-9", bg: "bg-[#27322d]", gold: true },
  { title: "SHADOW", height: "h-30 sm:h-34", width: "w-9 sm:w-10", bg: "bg-[#382622]", gold: false },
  { title: "PHYSICS", height: "h-26 sm:h-30", width: "w-8 sm:w-9", bg: "bg-[#20272b]", gold: true },
  { title: "PARTICLES", height: "h-28 sm:h-32", width: "w-8 sm:w-9", bg: "bg-[#3b2d23]", gold: true },
  { title: "TENSOR", height: "h-32 sm:h-36", width: "w-9 sm:w-10", bg: "bg-[#2b2734]", gold: true },
];

type Props = {
  onSelectBook: (quiz: Quiz, element?: HTMLElement) => void;
};

export function InteractiveBookshelf({ onSelectBook }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [hoveredQuiz, setHoveredQuiz] = useState<Quiz | null>(null);
  const [isLampOn, setIsLampOn] = useState(true);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [clockTime, setClockTime] = useState({ hours: 10, minutes: 8, seconds: 35 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameId = useRef<number | null>(null);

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

  useEffect(() => {
    const checkTheme = () => {
      const isMidnight = document.documentElement.classList.contains("theme-midnight");
      setIsLampOn(!isMidnight);
    };
    checkTheme();

    const onThemeChange = (e: Event) => {
      const custom = e as CustomEvent<{ isDark: boolean }>;
      setIsLampOn(!custom.detail.isDark);
    };
    window.addEventListener("quizcraft_theme_change", onThemeChange);
    return () => window.removeEventListener("quizcraft_theme_change", onThemeChange);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setClockTime({
        hours: now.getHours() % 12,
        minutes: now.getMinutes(),
        seconds: now.getSeconds(),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderCanvasPreview = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hoveredQuiz) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let tick = 0;
    const width = (canvas.width = 320);
    const height = (canvas.height = 180);

    const drawFrame = () => {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, width, height);

      tick += 0.035;

      if (hoveredQuiz.spineTitle === "Draw") {
        const count = 14;
        for (let i = 0; i < count; i++) {
          const t = i / count;
          const px = 40 + t * 240 + Math.sin(tick + i * 0.4) * 15;
          const py = 150 - t * 110 + Math.cos(tick + i * 0.5) * 20;
          const rot = Math.sin(tick * 0.8 + i * 0.3) * 0.35;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(rot);
          ctx.fillStyle = `hsl(${290 + i * 6}, 85%, ${55 + i * 1.5}%)`;
          ctx.shadowColor = "rgba(236, 72, 153, 0.7)";
          ctx.shadowBlur = 12;
          ctx.fillRect(-12, -15, 24, 30);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
          ctx.lineWidth = 1;
          ctx.strokeRect(-12, -15, 24, 30);
          ctx.restore();
        }
      } else if (hoveredQuiz.spineTitle === "Drag") {
        const rows = 4;
        const cols = 7;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const bx = 45 + c * 38;
            const by = 35 + r * 35;
            const dist = Math.hypot(bx - (width / 2 + Math.sin(tick * 2) * 40), by - (height / 2 + Math.cos(tick * 2) * 30));
            const lift = Math.max(0, 18 - dist * 0.2);

            ctx.beginPath();
            ctx.arc(bx, by - lift, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = "#f59e0b";
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = lift > 5 ? 12 : 2;
            ctx.fill();

            if (c < cols - 1) {
              ctx.beginPath();
              ctx.moveTo(bx, by - lift);
              ctx.lineTo(bx + 38, by);
              ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      } else if (hoveredQuiz.spineTitle === "Repel") {
        const cx = width / 2 + Math.sin(tick) * 30;
        const cy = height / 2 + Math.cos(tick) * 20;
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 15;
        ctx.fill();

        for (let i = 0; i < 40; i++) {
          const angle = (i / 40) * Math.PI * 2 + tick * 0.5;
          const dist = 35 + ((i * 7) % 55) + Math.sin(tick * 2 + i) * 10;
          const px = cx + Math.cos(angle) * dist;
          const py = cy + Math.sin(angle) * dist;

          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
          ctx.fill();
        }
      } else {
        const points = 30;
        ctx.beginPath();
        for (let i = 0; i < points; i++) {
          const x = (i / (points - 1)) * width;
          const y = height / 2 + Math.sin(tick * 2 + i * 0.3) * 35;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 14;
        ctx.stroke();

        ctx.beginPath();
        for (let i = 0; i < points; i++) {
          const x = (i / (points - 1)) * width;
          const y = height / 2 + Math.cos(tick * 1.5 + i * 0.25) * 28;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 10;
        ctx.stroke();
      }

      animFrameId.current = requestAnimationFrame(drawFrame);
    };

    drawFrame();
  }, [hoveredQuiz]);

  useEffect(() => {
    if (hoveredQuiz) {
      renderCanvasPreview();
    } else {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    }
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [hoveredQuiz, renderCanvasPreview]);

  return (
    <section className="relative w-full pt-20 sm:pt-24 pb-10 sm:pb-14 px-2 sm:px-6 select-none overflow-hidden">
      <div className="mx-auto max-w-[1380px]">
        <div className="mb-3 sm:mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3 px-2 sm:px-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40 pointer-events-none" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quizzes..."
                className="w-48 sm:w-64 rounded-full border border-white/10 bg-white/5 pl-9 pr-4 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-white/30 backdrop-blur-md transition-colors"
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

          <div className="flex items-center gap-3 font-mono text-xs text-white/40">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{filteredQuizzes.length} of {quizzes.length} Cartridges</span>
            </span>
            {(selectedCategory !== "All" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="text-purple-300 hover:text-white underline text-[11px] transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="library-room-stage relative w-full rounded-[28px] sm:rounded-[32px] border border-black/20 dark:border-white/10 bg-[#e4d8c8] dark:bg-[#15110e] shadow-[0_50px_120px_rgba(0,0,0,0.55)] overflow-hidden transition-colors duration-700 min-h-[580px] sm:min-h-[620px] flex flex-col justify-between p-3 sm:p-6">

          <div
            className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-700 ${
              isLampOn ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background:
                "radial-gradient(ellipse 75% 70% at 60% 8%, rgba(255, 224, 150, 0.52) 0%, rgba(255, 185, 95, 0.22) 42%, rgba(0, 0, 0, 0) 80%)",
            }}
          />

          <div
            className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-700 ${
              !isLampOn ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background:
                "linear-gradient(115deg, rgba(90, 130, 220, 0.24) 0%, rgba(45, 75, 150, 0.1) 45%, rgba(0, 0, 0, 0) 80%)",
            }}
          />

          <div
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            style={{ transform: "translateZ(0)" }}
          >
            {[...Array(14)].map((_, i) => (
              <span
                key={i}
                className="absolute h-1.5 w-1.5 rounded-full bg-amber-200/50 shadow-[0_0_8px_rgba(251,191,36,0.8)] [animation:dust-float_7s_infinite_ease-in-out] will-change-transform"
                style={{
                  left: `${46 + (i * 3.8)}%`,
                  top: `${14 + (i * 3.6)}%`,
                  animationDelay: `${i * 0.5}s`,
                  animationDuration: `${5.2 + (i % 4)}s`,
                }}
              />
            ))}
          </div>

          <div className="relative z-20 flex items-center justify-between px-2 sm:px-6 text-xs font-mono tracking-wider text-[#3d332a] dark:text-white/60">
            <div className="flex items-center gap-6">
              <span className="hover:text-black dark:hover:text-white cursor-pointer transition-colors">About</span>
              <span className="hover:text-black dark:hover:text-white cursor-pointer transition-colors">Contact</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setIsAudioMuted(!isAudioMuted)}
                aria-label="Toggle ambient room audio"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 transition-all text-[#2e261f] dark:text-white shadow-sm"
              >
                {isAudioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                aria-label="Library navigation menu"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 transition-all text-[#2e261f] dark:text-white shadow-sm"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 mt-2 sm:mt-3 flex-1 items-start">

            <div className="hidden lg:flex lg:col-span-3 flex-col justify-between items-start h-full pt-1 pb-4">
              <div
                className="relative w-56 sm:w-60 h-[430px] sm:h-[460px] rounded-t-xl border-[6px] sm:border-[8px] border-[#342419] bg-gradient-to-b from-[#060a17] via-[#091124] to-[#121c33] shadow-[inset_0_0_40px_rgba(0,0,0,0.9),0_25px_50px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col justify-between"
                style={{ transform: "translateZ(0)" }}
              >

                <div className="absolute top-10 left-10 h-16 w-16 rounded-full bg-gradient-to-tr from-[#fffde0] to-[#ffffff] shadow-[0_0_40px_rgba(255,255,240,0.95)] z-10" />

                <div className="absolute inset-0 z-0">
                  {[
                    { t: 15, l: 68, s: 2, d: "0s" },
                    { t: 25, l: 30, s: 1.5, d: "1.2s" },
                    { t: 38, l: 82, s: 2.5, d: "0.5s" },
                    { t: 48, l: 48, s: 1.5, d: "2.1s" },
                    { t: 60, l: 74, s: 2, d: "1.7s" },
                    { t: 20, l: 88, s: 1.5, d: "0.8s" },
                    { t: 34, l: 18, s: 2, d: "2.5s" },
                    { t: 55, l: 24, s: 1.5, d: "1.9s" },
                  ].map((star, idx) => (
                    <span
                      key={idx}
                      className="absolute rounded-full bg-white [animation:star-twinkle_3s_infinite_ease-in-out]"
                      style={{
                        top: `${star.t}%`,
                        left: `${star.l}%`,
                        width: `${star.s}px`,
                        height: `${star.s}px`,
                        animationDelay: star.d,
                      }}
                    />
                  ))}
                </div>

                <div className="absolute bottom-16 inset-x-0 h-36 pointer-events-none z-10">
                  <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="w-full h-full fill-[#0a1122]/90">
                    <path d="M0 100 L0 50 Q40 20 90 55 T200 45 L200 100 Z" />
                  </svg>
                  <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full fill-[#050811]/95">
                    <path d="M0 100 L0 70 Q60 40 120 75 T200 65 L200 100 Z" />
                  </svg>
                </div>

                <div className="absolute bottom-20 inset-x-0 flex justify-around px-4 z-20 pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.9)] animate-pulse"
                      style={{ animationDuration: `${2 + (i % 3)}s`, animationDelay: `${i * 0.4}s` }}
                    />
                  ))}
                </div>

                <div className="absolute inset-0 pointer-events-none z-30 grid grid-cols-2 grid-rows-3 border-4 border-[#342419]">
                  <div className="border-r-2 border-b-2 border-[#342419]/90" />
                  <div className="border-b-2 border-[#342419]/90" />
                  <div className="border-r-2 border-b-2 border-[#342419]/90" />
                  <div className="border-b-2 border-[#342419]/90" />
                  <div className="border-r-2 border-b-2 border-[#342419]/90" />
                  <div />
                </div>

                <div className="relative z-40 h-5 w-[116%] -left-[8%] bg-[#422e20] rounded-sm shadow-[0_8px_18px_rgba(0,0,0,0.7)] border-t-2 border-[#5c412e]" />
              </div>

              <div className="mt-4 text-left w-56 sm:w-60 font-mono text-[11px] text-[#4d4034] dark:text-white/40">
                <span className="block font-bold tracking-wider text-black dark:text-white text-sm">Interaction</span>
                <span className="tracking-widest uppercase">Library Archive</span>
              </div>
            </div>

            <div className="col-span-1 lg:col-span-9 flex flex-col items-center w-full">

              <div className="relative w-full max-w-4xl flex items-end justify-between px-4 sm:px-8 h-14 sm:h-18 z-20 mb-1">

                <div className="relative flex flex-col items-center origin-top [animation:mobile-float-left_6s_infinite_ease-in-out]">
                  <div className="w-px h-6 sm:h-8 bg-neutral-600/70 dark:bg-white/40" />
                  <div className="relative w-24 sm:w-30 h-px bg-neutral-600/70 dark:bg-white/40">
                    <div className="absolute -left-1 -top-1 h-1.5 w-1.5 rounded-full bg-neutral-700 dark:bg-neutral-300" />
                    <div className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-neutral-700 dark:bg-neutral-300" />
                  </div>
                  <div className="flex w-24 sm:w-30 justify-between items-start -mt-px">
                    <div className="flex flex-col items-center">
                      <div className="w-px h-5 sm:h-6 bg-neutral-600/60 dark:bg-white/30" />
                      <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-[#d97746] shadow-md border border-amber-900/40" />
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-px h-3 sm:h-4 bg-neutral-600/60 dark:bg-white/30" />
                      <div className="h-4 w-4 rounded-full bg-[#eee7d6] shadow-sm border border-neutral-400" />
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-px h-7 sm:h-8 bg-neutral-600/60 dark:bg-white/30" />
                      <div className="h-3.5 w-3.5 rounded-full bg-[#2a221b] shadow-sm" />
                    </div>
                  </div>
                </div>

                <div className="relative flex flex-col items-center -mb-1">
                  <div className="w-1.5 sm:w-2 h-4 sm:h-5 bg-gradient-to-b from-neutral-800 to-amber-950 shadow-md" />
                  <div
                    className="w-14 sm:w-16 h-7 sm:h-8 bg-gradient-to-b from-[#2a1e16] via-[#3d2c20] to-[#1e150f] rounded-t-lg shadow-2xl border-t border-amber-600/40 flex items-end justify-center pb-1 relative"
                    style={{
                      clipPath: "polygon(18% 0%, 82% 0%, 100% 100%, 0% 100%)",
                    }}
                  >
                    <div
                      className={`h-2 w-7 sm:w-8 rounded-full transition-all duration-500 ${
                        isLampOn
                          ? "bg-amber-300 shadow-[0_0_20px_rgba(252,211,77,1)]"
                          : "bg-neutral-600/60 shadow-none"
                      }`}
                    />
                  </div>

                  <div className="absolute top-9 sm:top-10 flex flex-col items-center z-40">
                    <PullCordThemeToggle />
                  </div>
                </div>

                <div className="flex items-end gap-4 sm:gap-6 pb-1">
                  <div className="relative flex flex-col items-center">
                    <div className="h-7 sm:h-9 w-1.5 sm:w-2 bg-gradient-to-t from-[#2c4035] to-[#476051] rounded-t-full shadow-sm" />
                    <div className="h-8 sm:h-11 w-7 sm:h-9 rounded-b-2xl rounded-t-xl bg-gradient-to-br from-[#3d5547] via-[#2d3f34] to-[#1c2921] shadow-[0_10px_22px_rgba(0,0,0,0.45)] border-t border-emerald-400/20" />
                  </div>

                  <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full border-[3px] sm:border-4 border-[#bca270] bg-[#faf6ed] shadow-[0_12px_30px_rgba(0,0,0,0.4)] flex items-center justify-center p-0.5 overflow-hidden">
                    <svg viewBox="0 0 100 100" className="w-full h-full select-none pointer-events-none">
                      <circle cx="50" cy="50" r="46" fill="#faf6ed" stroke="#d5c7a5" strokeWidth="1" />
                      {[...Array(12)].map((_, i) => (
                        <line
                          key={i}
                          x1="50"
                          y1="9"
                          x2="50"
                          y2={i % 3 === 0 ? "17" : "13.5"}
                          stroke="#26211c"
                          strokeWidth={i % 3 === 0 ? "2.6" : "1.5"}
                          strokeLinecap="round"
                          transform={`rotate(${i * 30} 50 50)`}
                        />
                      ))}
                      {[...Array(60)].map((_, i) => (
                        i % 5 !== 0 && (
                          <line
                            key={`m-${i}`}
                            x1="50"
                            y1="9"
                            x2="50"
                            y2="11.5"
                            stroke="#8c7e6b"
                            strokeWidth="0.8"
                            transform={`rotate(${i * 6} 50 50)`}
                          />
                        )
                      ))}
                      <line
                        x1="50"
                        y1="50"
                        x2="50"
                        y2="28"
                        stroke="#1f1a16"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        transform={`rotate(${clockTime.hours * 30 + clockTime.minutes * 0.5} 50 50)`}
                      />
                      <line
                        x1="50"
                        y1="50"
                        x2="50"
                        y2="19"
                        stroke="#2a231d"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        transform={`rotate(${clockTime.minutes * 6 + clockTime.seconds * 0.1} 50 50)`}
                      />
                      <line
                        x1="50"
                        y1="58"
                        x2="50"
                        y2="14"
                        stroke="#dc2626"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        transform={`rotate(${clockTime.seconds * 6} 50 50)`}
                      />
                      <circle cx="50" cy="50" r="3.5" fill="#dc2626" />
                      <circle cx="50" cy="50" r="1.5" fill="#faf6ed" />
                    </svg>
                  </div>
                </div>
              </div>

              {hoveredQuiz && (
                <div className="preview-tile-appear absolute top-2 z-50 w-72 sm:w-84 h-48 sm:h-52 rounded-2xl bg-[#09090b]/95 border border-white/20 p-2.5 shadow-[0_30px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl flex flex-col justify-between left-1/2 -translate-x-1/2">
                  <div className="flex items-center justify-between px-3 pt-1 text-xs font-mono text-white/70">
                    <span className="text-amber-400 uppercase font-bold">{hoveredQuiz.spineTitle} Preview</span>
                    <span>{hoveredQuiz.spineSubtitle}</span>
                  </div>
                  <canvas ref={canvasRef} className="w-full h-32 rounded-lg bg-black" />
                  <div className="flex items-center justify-between px-3 pb-1 text-[10px] font-mono text-white/50 border-t border-white/10 pt-1.5">
                    <span>Hardware Accelerated Canvas</span>
                    <span className="text-emerald-400 font-semibold">60 FPS Live</span>
                  </div>
                </div>
              )}

              <div className="relative w-full max-w-4xl bg-[#2a1d15] dark:bg-[#18120e] rounded-xl border-x-8 border-t-8 border-[#3b2a1e] shadow-[0_35px_80px_rgba(0,0,0,0.75)] pt-2 pb-0">

                <div className="h-6 w-full bg-gradient-to-r from-[#3e2c21] via-[#563e2e] to-[#3e2c21] border-b border-[#241912] shadow-sm flex items-center justify-between px-4">
                  <div className="h-1.5 w-full bg-[#6a4c37]/70 rounded-full" />
                </div>

                <div className="shelf-scene relative w-full pt-3 sm:pt-4 pb-1 px-1 sm:px-3">
                  <div className="shelf-track relative z-10 flex items-end justify-center gap-1 sm:gap-1.5 min-h-[240px] sm:min-h-[270px]">

                    <div className="flex items-end gap-1 pr-1.5 sm:pr-2.5 border-r border-[#423125]">
                      <div className="book-spine-item flex flex-col justify-between w-7 sm:w-8 h-48 sm:h-56 bg-[#1b1918] border border-[#2e2a28] text-white/80 rounded-sm p-1 text-center shadow-lg cursor-pointer">
                        <span className="font-mono text-[9px] text-amber-500 font-bold">20</span>
                        <span
                          className="my-auto font-serif text-xs tracking-wider"
                          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", margin: "0 auto" }}
                        >
                          Overshoot
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mx-auto" />
                      </div>
                      <div className="book-spine-item flex flex-col justify-between w-6 sm:w-7 h-44 sm:h-52 bg-[#242120] border border-[#3b3633] text-white/70 rounded-sm p-1 text-center shadow-lg cursor-pointer">
                        <span className="font-mono text-[9px] text-amber-400">18</span>
                        <span
                          className="my-auto font-serif text-[11px] tracking-wider"
                          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", margin: "0 auto" }}
                        >
                          Friction
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400 mx-auto" />
                      </div>
                    </div>

                    <div className="flex items-end gap-1 sm:gap-1.5 justify-center">
                      {filteredQuizzes.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-6 text-center w-64">
                          <p className="font-mono text-xs text-white/50">
                            No cartridges found in &quot;{selectedCategory}&quot;.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCategory("All");
                              setSearchQuery("");
                            }}
                            className="mt-3 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white hover:bg-white/20 transition-colors"
                          >
                            Show all cartridges
                          </button>
                        </div>
                      ) : (
                        filteredQuizzes.map((quiz, idx) => {
                          const isHovered = hoveredQuiz?.id === quiz.id;

                          return (
                            <div
                              key={quiz.id}
                              data-cursor="OPEN"
                              onClick={(e) => onSelectBook(quiz, e.currentTarget)}
                              onMouseEnter={() => setHoveredQuiz(quiz)}
                              onMouseLeave={() => setHoveredQuiz(null)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") onSelectBook(quiz, e.currentTarget);
                              }}
                              className="book-spine-item group relative flex flex-col justify-between rounded-sm cursor-pointer p-1 sm:p-1.5 text-center border shadow-[0_12px_24px_rgba(0,0,0,0.35)] w-8 sm:w-10 md:w-11 h-48 sm:h-56 md:h-60 flex-shrink-0 transition-transform duration-200 hover:-translate-y-2"
                              style={{
                                backgroundColor: quiz.bgHex,
                                color: quiz.textHex,
                                borderColor: quiz.borderHex,
                              }}
                            >
                              <div className="flex flex-col items-center">
                                <span className="font-mono text-[10px] font-bold opacity-80 border-b border-current/40 pb-0.5 w-full">
                                  {quiz.number}
                                </span>
                              </div>

                              <div className="my-auto py-1">
                                <h3
                                  className="font-bold text-xs sm:text-sm tracking-tight leading-none"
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
                                  className="block mt-2 font-mono text-[8px] sm:text-[9px] opacity-75 tracking-wider"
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

                              <div className="flex flex-col items-center border-t border-current/30 pt-0.5 text-[8px] font-mono opacity-80">
                                <span>{quiz.difficulty.slice(0, 3)}</span>
                              </div>

                              <div className="tether pointer-events-none absolute left-1/2 top-full h-8 w-px -translate-x-1/2 bg-white/70 z-30" />

                              <div
                                className={`detail pointer-events-auto absolute top-[calc(100%+32px)] z-40 w-64 sm:w-76 md:w-80 rounded-xl bg-black/85 dark:bg-[#120f0d]/95 border border-white/20 p-3.5 text-left shadow-[0_20px_45px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all ${
                                  idx <= 1
                                    ? "left-0 translate-x-0"
                                    : idx >= filteredQuizzes.length - 2
                                    ? "right-0 translate-x-0"
                                    : "left-1/2 -translate-x-1/2"
                                } ${
                                  isHovered ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
                                }`}
                              >
                                <div className="flex items-center justify-between text-[10px] font-mono text-white/60 mb-1">
                                  <span className="uppercase text-amber-400 font-bold">{quiz.category}</span>
                                  <span className="text-white/75 font-semibold">
                                    {quiz.difficulty} · {quiz.timeMinutes}m · +{quiz.xp} XP
                                  </span>
                                </div>

                                <h4 className="text-sm sm:text-base font-bold text-white leading-tight">
                                  {quiz.title}
                                </h4>
                                <p className="mt-1 text-xs text-white/75 leading-relaxed line-clamp-2">
                                  {quiz.description}
                                </p>

                                <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] font-mono text-purple-300 font-semibold">
                                  <span className="flex items-center gap-1">
                                    <BookOpen className="h-3 w-3" />
                                    <span>Click book to swing cover open</span>
                                  </span>
                                  <span>→</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}

                      <div
                        data-cursor="LEAN"
                        className="book-leaning flex flex-col justify-between w-8 sm:w-10 h-48 sm:h-58 bg-[#323d4f] border border-[#232b38] text-white/90 rounded-sm p-1 text-center shadow-2xl cursor-pointer ml-1"
                      >
                        <span className="font-mono text-[9px] text-amber-300">✦</span>
                        <span
                          className="my-auto font-serif text-xs tracking-widest font-semibold"
                          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", margin: "0 auto" }}
                        >
                          Light
                        </span>
                        <div className="h-1 w-full bg-amber-400/80 rounded-full" />
                      </div>
                    </div>

                    <div className="hidden sm:flex items-end gap-2.5 pl-2.5 sm:pl-3.5 border-l border-[#423125]">
                      <div className="relative w-14 sm:w-16 h-22 sm:h-26 bg-white rounded-sm border-2 border-[#1f1a16] p-1 shadow-md flex flex-col justify-between">
                        <div className="w-full h-14 bg-gradient-to-tr from-[#1e3a8a] to-[#3b82f6] rounded-xs flex items-center justify-center relative overflow-hidden">
                          <span className="h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]" />
                        </div>
                        <span className="text-[7px] font-mono text-center text-neutral-800 font-semibold">Window Seat</span>
                      </div>

                      <div className="relative h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-gradient-to-br from-white via-[#dedede] to-[#8c8c8c] shadow-[0_8px_16px_rgba(0,0,0,0.5)] border border-white/60 mb-1" />

                      <div className="flex flex-col gap-0.5 mb-1">
                        <div className="w-20 sm:w-24 h-4 rounded-xs bg-[#5a211b] border-y border-[#3d1410] shadow-sm flex items-center justify-center">
                          <span className="font-mono text-[7px] text-amber-200 tracking-wider">THE GRID</span>
                        </div>
                        <div className="w-22 sm:w-26 h-4 rounded-xs bg-[#30261f] border-y border-[#1e1713] shadow-sm flex items-center justify-center">
                          <span className="font-mono text-[7px] text-amber-300 tracking-wider">DAMPING</span>
                        </div>
                        <div className="w-24 sm:w-28 h-5 rounded-xs bg-[#856b50] border-y border-[#574431] shadow-sm flex items-center justify-center">
                          <span className="font-serif text-[8px] text-[#241a12] font-bold">Type in Motion</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative z-20 h-5 w-full rounded-sm bg-gradient-to-r from-[#201812] via-[#3d2b20] to-[#201812] shadow-[0_15px_30px_rgba(0,0,0,0.6)] border-t-2 border-[#543b2c]" />
                </div>

                <div className="relative w-full px-3 sm:px-6 py-2 bg-[#1e1610] border-t border-[#3b2a1e]">
                  <div className="flex items-end justify-center gap-1 sm:gap-2 overflow-x-hidden">
                    {lowerShelfBooks.map((item, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col justify-between ${item.width} ${item.height} ${item.bg} rounded-sm p-1 text-center shadow-md border border-black/30 cursor-pointer hover:-translate-y-2 transition-transform`}
                      >
                        <div className="flex justify-center">
                          {item.gold && <div className="h-1 w-full bg-amber-400/60 rounded-full" />}
                        </div>
                        <span
                          className="font-serif text-[10px] text-white/70 tracking-widest"
                          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", margin: "0 auto" }}
                        >
                          {item.title}
                        </span>
                        <div className="flex justify-center">
                          {item.gold && <div className="h-1 w-full bg-amber-400/60 rounded-full" />}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="h-3 sm:h-4 w-full bg-[#140e0a] rounded-b-md mt-1 border-t border-[#2e2016]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#1d1d1f]/60 dark:text-white/40 px-3">
          <span>Click any book to swing open 3D cover · Pull lamp cord above shelf to switch room lighting</span>
          <span className="mt-2 sm:mt-0 uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold">120 FPS Pure Hardware Accelerated</span>
        </div>
      </div>
    </section>
  );
}
