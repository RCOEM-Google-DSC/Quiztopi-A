"use client";

import { useMemo, useState } from "react";
import { Download, Loader2, Search, ClipboardList } from "lucide-react";

export interface AttendeeSubmission {
  attemptId: string;
  quizId: string;
  quizTitle: string;
  userId: string;
  displayName: string;
  gameId: string;
  score: number;
  xp: number;
  totalQuestions: number;
  correctCount: number;
  timeTakenSeconds: number | null;
  completedAt: string;
}

function escapeCsvCell(value: string | number | null): string {
  const str = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function AttendeesTable({
  attendees,
  loading,
}: {
  attendees: AttendeeSubmission[];
  loading: boolean;
}) {
  const [search, setSearch] = useState("");
  const [selectedQuiz, setSelectedQuiz] = useState<string>("all");

  const quizOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of attendees) {
      if (!map.has(row.quizId)) {
        map.set(row.quizId, row.quizTitle);
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [attendees]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendees.filter((row) => {
      if (selectedQuiz !== "all" && row.quizId !== selectedQuiz) {
        return false;
      }
      if (!q) return true;
      return (
        row.displayName.toLowerCase().includes(q) ||
        row.gameId.toLowerCase().includes(q) ||
        row.quizTitle.toLowerCase().includes(q)
      );
    });
  }, [attendees, search, selectedQuiz]);

  const handleExportCsv = () => {
    const headers = [
      "Player",
      "Game ID",
      "Quiz",
      "Correct",
      "Total Questions",
      "Accuracy (%)",
      "XP",
      "Time (s)",
      "Completed At",
    ];
    const lines = [
      headers.map(escapeCsvCell).join(","),
      ...filtered.map((row) => {
        const acc =
          row.totalQuestions > 0
            ? Math.round((row.correctCount / row.totalQuestions) * 100)
            : 0;
        return [
          row.displayName,
          row.gameId,
          row.quizTitle,
          row.correctCount,
          row.totalQuestions,
          acc,
          row.xp,
          row.timeTakenSeconds ?? "",
          row.completedAt,
        ]
          .map(escapeCsvCell)
          .join(",");
      }),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quizcraft-attempts.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mt-12">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-orange-300" />
            <span>Recent Quiz Submissions</span>
          </h2>
          <p className="text-xs text-white/45 font-mono mt-0.5">
            Latest attendee attempts · showing {filtered.length} of {attendees.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player or Game ID..."
              className="rounded-full border border-white/15 bg-[#121215] pl-8 pr-3.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-orange-300/60 focus:outline-none"
            />
          </div>

          <select
            value={selectedQuiz}
            onChange={(e) => setSelectedQuiz(e.target.value)}
            aria-label="Filter submissions by quiz"
            className="rounded-full border border-white/15 bg-[#121215] px-3.5 py-1.5 font-mono text-xs text-white/85 focus:border-orange-300/60 focus:outline-none"
          >
            <option value="all">All Quizzes</option>
            {quizOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/35 bg-orange-300/15 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-orange-200 hover:bg-orange-300 hover:text-black transition-colors disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10 text-white/50 text-xs font-mono gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-orange-300" />
          <span>Loading submissions...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-[#121215] py-10 px-6 text-center">
          <p className="font-mono text-xs text-white/55">
            {attendees.length === 0
              ? "No quiz submissions recorded yet."
              : "No submissions match your search or filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#121215]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-white/45">
                <th className="py-3.5 px-4">Player</th>
                <th className="py-3.5 px-4">Quiz</th>
                <th className="py-3.5 px-4">Accuracy</th>
                <th className="py-3.5 px-4">XP</th>
                <th className="py-3.5 px-4">Time</th>
                <th className="py-3.5 px-4">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs">
              {filtered.map((row) => {
                const acc =
                  row.totalQuestions > 0
                    ? Math.round((row.correctCount / row.totalQuestions) * 100)
                    : 0;
                const formattedDate = row.completedAt
                  ? new Date(row.completedAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—";

                return (
                  <tr
                    key={row.attemptId}
                    className="hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white">{row.displayName}</div>
                      <div className="font-mono text-[10px] text-white/45">
                        {row.gameId}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-white/85 max-w-[220px] truncate">
                      {row.quizTitle}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span
                        className={
                          acc >= 70
                            ? "text-emerald-300"
                            : acc >= 40
                            ? "text-amber-300"
                            : "text-rose-300"
                        }
                      >
                        {row.correctCount}/{row.totalQuestions} ({acc}%)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-orange-300 font-semibold">
                      +{row.xp}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-white/60">
                      {row.timeTakenSeconds !== null ? `${row.timeTakenSeconds}s` : "—"}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-white/50 whitespace-nowrap">
                      {formattedDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
