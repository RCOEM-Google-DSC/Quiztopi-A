import { redirect } from "next/navigation";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { ProfileView } from "@/components/profile/ProfileView";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentAuthenticatedUser();
  if (!user) {
    redirect("/login?next=%2Fprofile");
  }

  return <ProfileView />;
}
