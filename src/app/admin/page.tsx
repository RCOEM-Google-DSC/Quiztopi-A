import { requireAdmin } from "@/lib/auth/guards";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  return <AdminDashboard adminId={admin.id} adminName={admin.displayName} />;
}
