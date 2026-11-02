import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileCard } from "@/features/profile/components/ProfileCard";
import { StatsGrid } from "@/features/profile/components/StatsGrid";
import { getPublicPlayer } from "@/features/profile/queries";

export async function generateMetadata({
  params,
}: PageProps<"/players/[gameId]">): Promise<Metadata> {
  return { title: decodeURIComponent((await params).gameId) };
}

/** Read-only profile of another player (opened from a leaderboard row). Shows no private data. */
export default async function PlayerPage({ params }: PageProps<"/players/[gameId]">) {
  const { gameId } = await params;
  const result = await getPublicPlayer(decodeURIComponent(gameId));
  if (!result) notFound();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <ProfileCard player={result.player} />
      <StatsGrid stats={result.stats} />
    </div>
  );
}
