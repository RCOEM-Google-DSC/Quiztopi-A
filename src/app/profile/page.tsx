import { requireUser } from "@/lib/auth/guards";
import { ProfileView } from "@/components/profile/ProfileView";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  await requireUser("/profile");
  return <ProfileView />;
}
