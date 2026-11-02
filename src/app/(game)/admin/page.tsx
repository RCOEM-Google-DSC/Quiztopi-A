import type { Metadata } from "next";
import { PixelButton } from "@/components/ui/PixelButton";
import { routes } from "@/config/routes";
import { AdminStats } from "@/features/admin/components/AdminStats";
import { getAdminStats } from "@/features/admin/queries";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const stats = await getAdminStats();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-pixel text-lg text-shadow-pixel sm:text-2xl">Admin</h1>
      <AdminStats stats={stats} />
      <PixelButton href={routes.adminQuizzes} variant="gold" className="self-start">
        Moderate quizzes
      </PixelButton>
    </div>
  );
}
