import { cn } from "@/lib/utils";
import type { RealtimeStatus } from "@/types/domain";

const labels: Record<RealtimeStatus, string> = {
  connecting: "Connecting…",
  live: "Live",
  reconnecting: "Reconnecting…",
  offline: "Offline – refreshing every 15 s",
};

const colours: Record<RealtimeStatus, string> = {
  connecting: "bg-stone",
  live: "bg-xp",
  reconnecting: "bg-gold",
  offline: "bg-redstone",
};

/** Shows whether the board is receiving live updates. */
export function ConnectionBadge({ status }: { status: RealtimeStatus }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-[10px] uppercase">
      <span
        aria-hidden
        className={cn(
          "size-2.5 outline outline-2 outline-black",
          colours[status],
          status === "live" && "animate-pulse",
        )}
      />
      {labels[status]}
    </span>
  );
}
