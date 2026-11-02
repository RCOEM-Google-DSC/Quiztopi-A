import { formatScore } from "@/lib/utils";
import type { PlayerStats } from "@/types/domain";

export function StatsGrid({ stats }: { stats: PlayerStats }) {
  const tiles = [
    { label: "Total XP", value: formatScore(stats.totalPoints), tone: "text-gold" },
    { label: "Quizzes completed", value: stats.quizzesCompleted, tone: "text-xp" },
    { label: "Attempts", value: stats.attemptsPlayed, tone: "text-diamond" },
    { label: "Hard mode deaths", value: stats.hardDeaths, tone: "text-redstone" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="bg-ink/70 p-4 text-center outline outline-2 outline-black">
          <dt className="text-[10px] uppercase opacity-70">{tile.label}</dt>
          <dd className={`mt-2 font-pixel text-base ${tile.tone}`}>{tile.value}</dd>
        </div>
      ))}
    </dl>
  );
}
