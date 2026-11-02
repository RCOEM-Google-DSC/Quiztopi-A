import { Hotbar } from "@/components/layout/Hotbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getMyProfile } from "@/features/profile/queries";
import { requireUser } from "@/lib/auth/guards";

/** Shell for every logged-in page. Layer 2 of auth: no session, no game. */
export default async function GameLayout({ children }: LayoutProps<"/">) {
  await requireUser();
  const profile = await getMyProfile();

  return (
    <>
      <SiteHeader profile={profile} />
      <div className="px-4 pt-4 sm:pt-5">
        <Hotbar isAdmin={profile.role === "admin"} />
      </div>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-28 sm:pb-10">{children}</main>
      <SiteFooter />
    </>
  );
}
