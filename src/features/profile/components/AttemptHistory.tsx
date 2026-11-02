import Link from "next/link";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";
import { getMode } from "@/lib/game/modes";
import { formatDate, formatScore } from "@/lib/utils";
import type { AttemptHistoryItem, AttemptStatus } from "@/types/domain";

const statusTone: Record<AttemptStatus, BadgeTone> = {
  in_progress: "medium",
  finished: "published",
  died: "danger",
  abandoned: "draft",
};
const statusLabel: Record<AttemptStatus, string> = {
  in_progress: "Playing",
  finished: "Finished",
  died: "Died",
  abandoned: "Abandoned",
};

interface AttemptHistoryProps {
  items: AttemptHistoryItem[];
  page: number;
  total: number;
  pageSize: number;
}

export function AttemptHistory({ items, page, total, pageSize }: AttemptHistoryProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No attempts yet"
        description="Your quiz history shows up here."
        action={
          <PixelButton href={routes.quizzes} variant="grass" size="sm">
            Find a quiz
          </PixelButton>
        }
      />
    );
  }
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.attemptId}>
            <Link
              href={
                item.status === "in_progress"
                  ? routes.play(item.attemptId)
                  : routes.results(item.attemptId)
              }
              className="flex flex-wrap items-center gap-3 bg-ink/60 px-3 py-2.5 outline outline-2 outline-black hover:bg-ink"
            >
              <span className="min-w-0 flex-1 truncate font-body text-sm font-semibold">
                {item.quizTitle}
              </span>
              <Badge tone={item.mode === "hard" ? "hard" : "neutral"}>
                {getMode(item.mode)?.label ?? item.mode}
              </Badge>
              <Badge tone={statusTone[item.status]}>{statusLabel[item.status]}</Badge>
              <span className="w-16 text-right text-sm text-gold">{formatScore(item.score)}</span>
              <span className="w-24 text-right text-[10px] opacity-70">
                {formatDate(item.startedAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 ? (
        <nav aria-label="History pages" className="flex items-center justify-center gap-3">
          {page > 1 ? (
            <PixelButton href={`${routes.profile}?page=${page - 1}`} size="sm">
              Newer
            </PixelButton>
          ) : null}
          <span className="text-xs">
            {page} / {pages}
          </span>
          {page < pages ? (
            <PixelButton href={`${routes.profile}?page=${page + 1}`} size="sm">
              Older
            </PixelButton>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
