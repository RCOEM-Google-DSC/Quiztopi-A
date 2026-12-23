import { redirect } from "next/navigation";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { ProfileView } from "@/components/profile/ProfileView";
import { DeleteAccountButton } from "@/components/account/DeleteAccountButton";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentAuthenticatedUser();
  if (!user) {
    redirect("/login?next=%2Fprofile");
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#07130d] text-[#f7f3e8] pb-16">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <img
          src="/images/profile-study-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-55"
          style={{ imageRendering: "pixelated" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07130d]/75 via-[#07130d]/45 to-[#07130d]/90" />
      </div>
      <ProfileView />
      <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
        <DeleteAccountButton />
      </div>
    </div>
  );
}
