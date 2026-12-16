"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Loader2,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Bookmark,
  Copy,
  Eye,
  FileJson,
  X,
  Clock,
} from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { CursorSpotlight } from "@/components/hero/CursorSpotlight";

interface QuestionDraft {
  questionText: string;
  options: [string, string, string, string];
  correctOptionId: number;
  points: number;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

interface FancySliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  badgeText?: string;
  ticks: readonly number[];
  onChange: (val: number) => void;
}

function FancySlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  badgeText,
  ticks,
  onChange,
}: FancySliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="space-y-2 py-1">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-white/75">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {badgeText && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/60">
              {badgeText}
            </span>
          )}
          <span className="rounded-full border border-orange-300/45 bg-orange-300/15 px-3 py-0.5 font-mono text-xs font-bold text-orange-300 tabular-nums">
            {value}
            {unit}
          </span>
        </div>
      </div>

      {/* Jelly Track + Interactive Range */}
      <div className="relative flex items-center h-6">
        <div className="relative w-full h-3 rounded-full border border-white/15 bg-[#09090b] overflow-hidden shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)]">
          <div
            className="h-full rounded-full bg-orange-300 shadow-[inset_0_2px_4px_rgba(255,255,255,0.65),0_0_12px_rgba(253,186,116,0.35)] transition-[width] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Jelly Orb Thumb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-6 rounded-full border-2 border-[#09090b] bg-orange-200 shadow-[inset_0_2px_3px_rgba(255,255,255,0.9),0_2px_10px_rgba(253,186,116,0.5)] transition-all duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{ left: `${pct}%` }}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>

      <div className="flex items-center justify-between">
        {ticks.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange(t)}
            className={`font-mono text-[11px] transition-colors ${
              value === t
                ? "text-orange-300 font-bold"
                : "text-white/45 hover:text-white/85"
            }`}
          >
            {t}
            {unit}
          </button>
        ))}
      </div>
    </div>
  );
}

const createEmptyQuestion = (): QuestionDraft => ({
  questionText: "",
  options: ["", "", "", ""],
  correctOptionId: 0,
  points: 100,
});

function isQuestionReady(q: QuestionDraft): boolean {
  const filledCount = q.options.filter((opt) => opt.trim().length > 0).length;
  return (
    q.questionText.trim().length > 0 &&
    filledCount >= 2 &&
    Boolean(q.options[q.correctOptionId]?.trim())
  );
}

export function QuizCreatorBook({ adminName }: { adminName: string }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timePerQuestion, setTimePerQuestion] = useState(30);
  const [isPublished, setIsPublished] = useState(true);
  const [questions, setQuestions] = useState<QuestionDraft[]>([createEmptyQuestion()]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [showImportModal, setShowImportModal] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);

  const [showPreview, setShowPreview] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewAnswers, setPreviewAnswers] = useState<Record<number, number>>({});

  const safeIndex = Math.min(activeIndex, questions.length - 1);
  const activeQuestion = questions[safeIndex];

  const updateQuestion = (index: number, patch: Partial<QuestionDraft>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const nextOptions = [...q.options] as [string, string, string, string];
        nextOptions[optIndex] = value;
        return { ...q, options: nextOptions };
      })
    );
  };

  const handleAddQuestion = () => {
    const nextIdx = questions.length;
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
    setActiveIndex(nextIdx);
  };

  const handleDuplicateQuestion = (index: number) => {
    const source = questions[index];
    const copy: QuestionDraft = {
      questionText: source.questionText,
      options: [...source.options] as [string, string, string, string],
      correctOptionId: source.correctOptionId,
      points: source.points,
    };
    setQuestions((prev) => [
      ...prev.slice(0, index + 1),
      copy,
      ...prev.slice(index + 1),
    ]);
    setActiveIndex(index + 1);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index));
    setActiveIndex((prev) => Math.max(0, prev >= index ? prev - 1 : prev));
  };

  const handleLoadSampleJson = () => {
    setJsonError(null);
    setJsonInput(
      JSON.stringify(
        {
          title: "Distributed Systems Fundamentals",
          description: "Consensus, replication, and partitioning concepts.",
          timePerQuestion: 30,
          questions: [
            {
              questionText: "Which RPC initiates leader election in Raft?",
              options: ["RequestVote", "AppendEntries", "InstallSnapshot", "Heartbeat"],
              correctOptionId: 0,
              points: 100,
            },
            {
              questionText: "Which theorem states a distributed store cannot guarantee Consistency, Availability, and Partition Tolerance simultaneously?",
              options: ["ACID", "CAP", "BASE", "PACELC"],
              correctOptionId: 1,
              points: 150,
            },
          ],
        },
        null,
        2
      )
    );
  };

  const handleImportJson = () => {
    setJsonError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonInput);
    } catch {
      setJsonError("Invalid JSON syntax. Please check commas, quotes, and brackets.");
      return;
    }

    let rawQuestions: unknown[] = [];
    if (Array.isArray(parsed)) {
      rawQuestions = parsed;
    } else if (parsed && typeof parsed === "object") {
      const obj = parsed as Record<string, unknown>;
      if (typeof obj.title === "string" && obj.title.trim()) {
        setTitle(obj.title.trim());
      }
      if (typeof obj.description === "string") {
        setDescription(obj.description.trim());
      }
      if (typeof obj.timePerQuestion === "number" && obj.timePerQuestion > 0) {
        setTimePerQuestion(Math.round(obj.timePerQuestion));
      }
      if (Array.isArray(obj.questions)) {
        rawQuestions = obj.questions;
      }
    }

    if (rawQuestions.length === 0) {
      setJsonError("Provide a non-empty questions array (either `[...]` or `{ questions: [...] }`).");
      return;
    }

    const mapped: QuestionDraft[] = [];
    for (let i = 0; i < rawQuestions.length; i++) {
      const item = rawQuestions[i] as Record<string, unknown> | null;
      if (!item || typeof item !== "object") {
        setJsonError(`Item ${i + 1} is not an object.`);
        return;
      }

      const qText =
        typeof item.questionText === "string"
          ? item.questionText
          : typeof item.question === "string"
          ? item.question
          : "";

      const rawOpts = Array.isArray(item.options) ? item.options : [];
      const optStrings = rawOpts
        .slice(0, 4)
        .map((o) =>
          typeof o === "string"
            ? o
            : o && typeof o === "object" && "text" in o
            ? String((o as { text: unknown }).text)
            : ""
        );

      if (!qText.trim() || optStrings.filter((s) => s.trim()).length < 2) {
        setJsonError(
          `Question ${i + 1} must include questionText (or question) and at least 2 options.`
        );
        return;
      }

      const padded: [string, string, string, string] = [
        optStrings[0] || "",
        optStrings[1] || "",
        optStrings[2] || "",
        optStrings[3] || "",
      ];

      const rawCorrect =
        typeof item.correctOptionId === "number"
          ? item.correctOptionId
          : typeof item.correctAnswer === "number"
          ? item.correctAnswer
          : 0;

      const safeCorrect =
        rawCorrect >= 0 && rawCorrect < 4 && padded[rawCorrect].trim()
          ? rawCorrect
          : 0;

      const pts =
        typeof item.points === "number" && item.points > 0
          ? Math.round(item.points)
          : 100;

      mapped.push({
        questionText: qText.trim(),
        options: padded,
        correctOptionId: safeCorrect,
        points: pts,
      });
    }

    setQuestions(mapped);
    setActiveIndex(0);
    setShowImportModal(false);
    setJsonInput("");
    setErrorMsg(null);
    setSuccessMsg(`Imported ${mapped.length} ${mapped.length === 1 ? "question" : "questions"} from JSON.`);
  };

  const handleOpenPreview = () => {
    setPreviewIndex(0);
    setPreviewAnswers({});
    setShowPreview(true);
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setErrorMsg("Quiz title is required.");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setActiveIndex(i);
        setErrorMsg(`Question ${i + 1} text is required.`);
        return;
      }
      const filledOptions = q.options.filter((opt) => opt.trim().length > 0);
      if (filledOptions.length < 2) {
        setActiveIndex(i);
        setErrorMsg(`Question ${i + 1} needs at least 2 options.`);
        return;
      }
      if (!q.options[q.correctOptionId]?.trim()) {
        setActiveIndex(i);
        setErrorMsg(`Question ${i + 1}: select a non-empty option as the correct answer.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        timePerQuestion,
        isPublished,
        questions: questions.map((q) => {
          const validEntries = q.options
            .map((text, idx) => ({ text: text.trim(), origIdx: idx }))
            .filter((item) => item.text.length > 0);

          const mappedCorrect = validEntries.findIndex(
            (item) => item.origIdx === q.correctOptionId
          );

          return {
            questionText: q.questionText.trim(),
            options: validEntries.map((item) => item.text),
            correctOptionId: mappedCorrect >= 0 ? mappedCorrect : 0,
            points: q.points,
          };
        }),
      };

      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create quiz.");
        return;
      }

      setSuccessMsg(`Saved "${data.quiz?.title || title.trim()}" successfully.`);
      setTitle("");
      setDescription("");
      setTimePerQuestion(30);
      setIsPublished(true);
      setQuestions([createEmptyQuestion()]);
      setActiveIndex(0);
    } catch {
      setErrorMsg("Network error while creating quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const readyCount = questions.filter(isQuestionReady).length;
  const estMinutes = Math.max(
    1,
    Math.ceil((questions.length * timePerQuestion) / 60)
  );

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#09090b] text-white">
      <CursorSpotlight />
      <FloatingHeader />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8 pt-28 sm:pt-32 pb-24">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/40 bg-orange-300/15 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-orange-300">
              <BookOpen className="h-3 w-3" />
              <span>Authoring Desk</span>
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Bind a New Quiz Book
            </h1>
            <p className="mt-1 text-sm text-white/55">
              Author: <span className="text-orange-200 font-medium">{adminName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setJsonError(null);
                setShowImportModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-orange-300/35 bg-orange-300/10 px-4 py-2 font-mono text-xs text-orange-200 hover:bg-orange-300 hover:text-black transition-colors"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>Import JSON</span>
            </button>

            <button
              type="button"
              onClick={handleOpenPreview}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-4 py-2 font-mono text-xs text-white/85 hover:border-orange-300/50 hover:text-orange-200 transition-colors"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>

            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-4 py-2 font-mono text-xs text-white/85 hover:border-orange-300/50 hover:text-orange-200 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Admin</span>
            </Link>
          </div>
        </div>

        {/* Open Book Spread */}
        <form
          onSubmit={handleCreateQuiz}
          className="relative rounded-3xl border border-orange-300/25 bg-[#121215] p-2.5 sm:p-4 shadow-[0_32px_80px_rgba(0,0,0,0.8)]"
        >
          {/* Bookmark Ribbon */}
          <button
            type="button"
            role="switch"
            aria-checked={isPublished}
            onClick={() => setIsPublished((prev) => !prev)}
            className={`absolute right-8 -top-2 z-20 flex items-center gap-1.5 rounded-b-xl border border-t-0 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider shadow-lg transition-all cursor-pointer ${
              isPublished
                ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                : "border-amber-400/40 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
            }`}
          >
            <Bookmark className="h-3 w-3 fill-current" />
            <span>{isPublished ? "Published" : "Draft"}</span>
          </button>

          {/* Two-Page Spread */}
          <div className="relative grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden border border-white/10 bg-[#16161a]">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-black/80 z-10"
            />

            {/* LEFT PAGE: Front Matter + Table of Contents */}
            <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:pr-10 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#16161a]">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] uppercase tracking-widest text-white/45">
                  <span>Front Matter · Metadata</span>
                  <span className="text-orange-300">QuizCraft Press</span>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-white/70 mb-2">
                    Chapter / Quiz Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Distributed Caching & Redis"
                    className="w-full rounded-xl border border-white/20 bg-[#0b0b0e] px-4 py-3 text-base sm:text-lg font-semibold text-white placeholder:text-white/35 outline-none transition-colors focus:border-orange-300 focus:ring-1 focus:ring-orange-300/40"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-white/70 mb-2">
                    Synopsis / Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write a brief overview of what readers will be tested on..."
                    className="w-full rounded-xl border border-white/20 bg-[#0b0b0e] px-4 py-2.5 text-sm leading-relaxed text-white placeholder:text-white/35 outline-none transition-colors focus:border-orange-300 focus:ring-1 focus:ring-orange-300/40 resize-none"
                  />
                </div>

                <FancySlider
                  label="Reading Pace (Seconds / Question)"
                  value={timePerQuestion}
                  min={5}
                  max={120}
                  step={5}
                  unit="s"
                  badgeText={
                    timePerQuestion <= 15
                      ? "Blitz"
                      : timePerQuestion <= 45
                      ? "Standard"
                      : "Deep Dive"
                  }
                  ticks={[15, 30, 60, 90, 120]}
                  onChange={setTimePerQuestion}
                />

                {/* Table of Contents */}
                <div className="pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                      Table of Contents
                    </span>
                    <span className="font-mono text-[10px] text-white/45">
                      {readyCount}/{questions.length} ready
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {questions.map((q, idx) => {
                      const isCurrent = idx === safeIndex;
                      const ready = isQuestionReady(q);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                            isCurrent
                              ? "border-orange-300/60 bg-orange-300/15 text-white"
                              : "border-white/10 bg-[#0b0b0e] text-white/65 hover:border-white/25 hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`h-2 w-2 rounded-full shrink-0 ${
                                ready ? "bg-emerald-400" : "bg-white/25"
                              }`}
                            />
                            <span className="font-mono text-[10px] text-white/50 shrink-0">
                              Ch.{String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="truncate">
                              {q.questionText.trim() || "Untitled question"}
                            </span>
                          </span>
                          <span className="font-mono text-[10px] text-orange-200 shrink-0">
                            {q.points} XP
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] text-white/45">
                <span>Page i · ~{estMinutes}m read</span>
                <span className="font-semibold text-white/80">
                  {questions.length} {questions.length === 1 ? "Question" : "Questions"} ·{" "}
                  <span className="text-orange-300">{totalPoints} XP</span>
                </span>
              </div>
            </div>

            {/* RIGHT PAGE: Active Question Editor */}
            <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:pl-10 bg-[#16161a]">
              <div className="space-y-5">
                {/* Chapter Page Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {questions.map((q, idx) => {
                      const isCurrent = idx === safeIndex;
                      const ready = isQuestionReady(q);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full border px-2 font-mono text-[11px] font-bold transition-all ${
                            isCurrent
                              ? "border-orange-300 bg-orange-300 text-black"
                              : ready
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                              : "border-white/15 bg-[#0b0b0e] text-white/60 hover:text-white"
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleAddQuestion}
                    className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/45 bg-orange-300/15 px-3.5 py-1 font-mono text-[11px] font-semibold text-orange-200 hover:bg-orange-300 hover:text-black transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Page</span>
                  </button>
                </div>

                {/* Active Question Card */}
                <div className="rounded-2xl border border-white/15 bg-[#101013] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-orange-300 font-mono text-xs font-bold text-black">
                        {safeIndex + 1}
                      </span>
                      <span className="font-mono text-xs uppercase tracking-wider text-white/75">
                        Question {safeIndex + 1} of {questions.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDuplicateQuestion(safeIndex)}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#09090b] text-white/55 hover:border-white/30 hover:text-white transition-colors"
                        title="Duplicate question"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(safeIndex)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#09090b] text-white/55 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
                          title="Delete question"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <FancySlider
                    label="Question Reward"
                    value={activeQuestion.points}
                    min={25}
                    max={500}
                    step={25}
                    unit=" XP"
                    badgeText={
                      activeQuestion.points <= 100
                        ? "Standard"
                        : activeQuestion.points <= 250
                        ? "Bonus"
                        : "Boss"
                    }
                    ticks={[50, 100, 250, 500]}
                    onChange={(pts) => updateQuestion(safeIndex, { points: pts })}
                  />

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-white/55 mb-1.5">
                      Question Prompt *
                    </label>
                    <textarea
                      rows={3}
                      value={activeQuestion.questionText}
                      onChange={(e) =>
                        updateQuestion(safeIndex, { questionText: e.target.value })
                      }
                      placeholder="Write the question prompt..."
                      className="w-full rounded-xl border border-white/20 bg-[#0b0b0e] px-4 py-3 text-sm font-medium text-white placeholder:text-white/35 outline-none transition-colors focus:border-orange-300 focus:ring-1 focus:ring-orange-300/40 resize-none"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-white/55">
                      Options · Click letter circle to mark correct answer
                    </span>
                    <div className="space-y-2.5">
                      {activeQuestion.options.map((opt, optIdx) => {
                        const isCorrect = activeQuestion.correctOptionId === optIdx;
                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                              isCorrect
                                ? "border-emerald-400/60 bg-emerald-500/15"
                                : "border-white/20 bg-[#0b0b0e] focus-within:border-orange-300/70"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestion(safeIndex, { correctOptionId: optIdx })
                              }
                              aria-label={`Mark option ${OPTION_LETTERS[optIdx]} as correct`}
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                                isCorrect
                                  ? "bg-emerald-400 text-black"
                                  : "bg-white/10 text-white/75 hover:bg-orange-300 hover:text-black"
                              }`}
                            >
                              {isCorrect ? (
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              ) : (
                                OPTION_LETTERS[optIdx]
                              )}
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                updateOption(safeIndex, optIdx, e.target.value)
                              }
                              placeholder={`Option ${OPTION_LETTERS[optIdx]}${
                                optIdx < 2 ? " *" : " (optional)"
                              }`}
                              className="w-full bg-transparent text-sm font-medium text-white placeholder:text-white/35 outline-none"
                            />
                            {isCorrect && (
                              <span className="hidden sm:inline-block rounded-full bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 shrink-0">
                                Correct
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
                {errorMsg && (
                  <div className="flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="flex items-center justify-between gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs text-emerald-300">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{successMsg}</span>
                    </span>
                    <Link href="/admin" className="underline font-mono text-[11px]">
                      View in Admin
                    </Link>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeIndex === 0}
                      onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#09090b] px-3 py-1.5 font-mono text-[11px] text-white/75 hover:border-white/35 hover:text-white disabled:opacity-35 transition-colors"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={safeIndex >= questions.length - 1}
                      onClick={() =>
                        setActiveIndex((i) => Math.min(questions.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#09090b] px-3 py-1.5 font-mono text-[11px] text-white/75 hover:border-white/35 hover:text-white disabled:opacity-35 transition-colors"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-300 px-7 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-orange-200 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Binding...</span>
                      </>
                    ) : (
                      <span>{isPublished ? "Publish Book →" : "Save Draft →"}</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Bulk JSON Import Modal */}
      {showImportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import Quiz JSON"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-2xl rounded-3xl border border-orange-300/30 bg-[#121215] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileJson className="h-4 w-4 text-orange-300" />
                <h2 className="text-base font-semibold text-white">Bulk Import from JSON</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded-full p-1 text-white/55 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Close JSON import"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-white/60 leading-relaxed">
              Paste a full quiz object (<code className="text-orange-200">{`{ title, description, timePerQuestion, questions }`}</code>) or a plain array of questions (<code className="text-orange-200">{`[{ questionText, options, correctOptionId, points }]`}</code>).
            </p>

            <textarea
              rows={11}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='{"title":"My Quiz","questions":[{"questionText":"...","options":["A","B"],"correctOptionId":0}]}'
              className="w-full rounded-2xl border border-white/20 bg-[#09090b] p-4 font-mono text-xs text-white placeholder:text-white/30 outline-none focus:border-orange-300 resize-none"
            />

            {jsonError && (
              <div className="flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{jsonError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleLoadSampleJson}
                className="rounded-full border border-white/15 bg-[#09090b] px-4 py-2 font-mono text-xs text-white/75 hover:border-orange-300/40 hover:text-orange-200 transition-colors"
              >
                Load Sample JSON
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-white/70 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="rounded-full bg-orange-300 px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-black hover:bg-orange-200 transition-colors"
                >
                  Populate Book
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Player Preview Modal */}
      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quiz Player Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="w-full max-w-2xl rounded-3xl border border-orange-300/30 bg-[#121215] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/35 bg-orange-300/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-orange-300">
                  <Eye className="h-3 w-3" />
                  <span>Player Preview</span>
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl font-semibold text-white">
                  {title.trim() || "Untitled Quiz Book"}
                </h2>
                {description.trim() && (
                  <p className="mt-1 text-xs text-white/55">{description.trim()}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-full border border-white/15 p-1.5 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(() => {
              const pIdx = Math.min(previewIndex, questions.length - 1);
              const pq = questions[pIdx];
              const pOpts = pq.options
                .map((text, idx) => ({ text: text.trim(), origIdx: idx }))
                .filter((o) => o.text.length > 0);
              const chosen = previewAnswers[pIdx];

              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono text-xs text-white/55">
                    <span>
                      Question {pIdx + 1} of {questions.length}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-orange-300" />
                        {timePerQuestion}s
                      </span>
                      <span className="text-orange-300">{pq.points} XP</span>
                    </span>
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-[#09090b] p-5">
                    <p className="text-base font-medium text-white leading-relaxed">
                      {pq.questionText.trim() || "No question text entered yet."}
                    </p>

                    <div className="mt-4 space-y-2">
                      {pOpts.length === 0 ? (
                        <p className="font-mono text-xs text-white/40">
                          No options added for this question yet.
                        </p>
                      ) : (
                        pOpts.map((opt, idx) => {
                          const isSelected = chosen === opt.origIdx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setPreviewAnswers((prev) => ({
                                  ...prev,
                                  [pIdx]: opt.origIdx,
                                }))
                              }
                              className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                                isSelected
                                  ? "border-orange-300 bg-orange-300/15 text-white"
                                  : "border-white/15 bg-[#121215] text-white/80 hover:border-white/35"
                              }`}
                            >
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                                  isSelected
                                    ? "bg-orange-300 text-black"
                                    : "bg-white/10 text-white/75"
                                }`}
                              >
                                {OPTION_LETTERS[idx]}
                              </span>
                              <span>{opt.text}</span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={pIdx === 0}
                      onClick={() => setPreviewIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-white/75 hover:border-white/35 disabled:opacity-35"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPreview(false)}
                      className="rounded-full border border-orange-300/35 bg-orange-300/10 px-4 py-2 font-mono text-xs text-orange-200 hover:bg-orange-300 hover:text-black transition-colors"
                    >
                      Back to Editor
                    </button>

                    <button
                      type="button"
                      disabled={pIdx >= questions.length - 1}
                      onClick={() =>
                        setPreviewIndex((i) => Math.min(questions.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-white/75 hover:border-white/35 disabled:opacity-35"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </main>
  );
}
