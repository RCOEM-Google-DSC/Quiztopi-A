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
    <div className="pb-16">
      <ProfileView />
      <div className="mx-auto w-full max-w-3xl px-6">
        <DeleteAccountButton />
      </div>
    </div>
  );
}
