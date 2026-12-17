import { redirect } from "next/navigation";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { ProfileClient } from "@/components/account/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/profile");
  }

  return (
    <ProfileClient
      userId={user.id}
      initialDisplayName={user.displayName}
      initialEmail={user.email ?? ""}
    />
  );
}
