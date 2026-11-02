import type { Metadata } from "next";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { GAME_CONFIG } from "@/config/game";
import { LiveLeaderboard } from "@/features/leaderboard/components/LiveLeaderboard";
import { getGlobalLeaderboard, getMyRank } from "@/features/leaderboard/queries";
import { requireUser } from "@/lib/auth/guards";
import { formatScore } from "@/lib/utils";

export const metadata: Metadata = { title: "Leaderboard" };

export default async function LeaderboardPage() {
  const user = await requireUser();
  const [rows, myRank] = await Promise.all([
    getGlobalLeaderboard(GAME_CONFIG.leaderboard.topN),
    getMyRank({ kind: "global" }, user.id),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-pixel text-lg text-shadow-pixel sm:text-2xl">Global leaderboard</h1>
        <p className="mt-2 font-body text-sm opacity-80">
          Total points = your best score on every official quiz, in each mode. Updates live.
        </p>
      </div>
      <PixelPanel variant="planks" as="div" className="flex items-center justify-between">
        <span className="text-xs uppercase">Your rank</span>
        <span className="font-pixel text-sm">
          {myRank ? `#${myRank.rank} · ${formatScore(myRank.score)} XP` : "Play a quiz to rank!"}
        </span>
      </PixelPanel>
      <LiveLeaderboard
        scope={{ kind: "global" }}
        initialRows={rows}
        title={`Top ${GAME_CONFIG.leaderboard.topN}`}
        currentUserId={user.id}
      />
    </div>
  );
}
