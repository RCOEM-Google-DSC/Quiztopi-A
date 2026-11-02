import { formatScore } from "@/lib/utils";

export function AdminStats({
  stats,
}: {
  stats: { players: number; quizzes: number; attemptsToday: number };
}) {
  const tiles = [
    { label: "Players", value: stats.players },
    { label: "Quizzes", value: stats.quizzes },
    { label: "Attempts today (UTC)", value: stats.attemptsToday },
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="bg-ink/70 p-5 text-center outline outline-2 outline-black">
          <dt className="text-[10px] uppercase opacity-70">{tile.label}</dt>
          <dd className="mt-2 font-pixel text-xl text-gold">{formatScore(tile.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
