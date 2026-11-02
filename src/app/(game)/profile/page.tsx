import type { Metadata } from "next";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { AttemptHistory } from "@/features/profile/components/AttemptHistory";
import { ProfileCard } from "@/features/profile/components/ProfileCard";
import { SkinPicker } from "@/features/profile/components/SkinPicker";
import { StatsGrid } from "@/features/profile/components/StatsGrid";
import { getAttemptHistory, getMyProfile, getMyStats } from "@/features/profile/queries";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const params = await searchParams;
  const page = Number(typeof params.page === "string" ? params.page : "1") || 1;
  const [profile, stats, history] = await Promise.all([
    getMyProfile(),
    getMyStats(),
    getAttemptHistory(page),
  ]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <ProfileCard player={profile} memberSince={profile.createdAt} editable />
      <StatsGrid stats={stats} />
      <PixelPanel variant="dark" title="Skin">
        <SkinPicker seed={profile.skinSeed} current={profile.skinId} />
      </PixelPanel>
      <PixelPanel variant="dark" title="Attempt history">
        <AttemptHistory
          items={history.items}
          page={page}
          total={history.total}
          pageSize={history.pageSize}
        />
      </PixelPanel>
    </div>
  );
}
