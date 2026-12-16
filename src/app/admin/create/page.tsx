import { requireAdmin } from "@/lib/auth/guards";
import { QuizCreatorBook } from "@/components/admin/QuizCreatorBook";

export const dynamic = "force-dynamic";

export default async function AdminCreateQuizPage() {
  const admin = await requireAdmin();
  return <QuizCreatorBook adminName={admin.displayName} />;
}
