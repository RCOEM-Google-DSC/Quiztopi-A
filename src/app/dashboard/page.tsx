import { redirect } from "next/navigation";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { DashboardClient } from "@/components/account/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  return (
    <DashboardClient
      userId={user.id}
      displayName={user.displayName}
      email={user.email ?? ""}
      role={user.role}
    />
  );
}
