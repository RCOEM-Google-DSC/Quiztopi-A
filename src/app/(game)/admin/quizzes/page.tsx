import type { Metadata } from "next";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { AdminQuizTable } from "@/features/admin/components/AdminQuizTable";
import { adminListQuizzes } from "@/features/admin/queries";

export const metadata: Metadata = { title: "Moderate quizzes" };

export default async function AdminQuizzesPage() {
  const quizzes = await adminListQuizzes();
  return (
    <PixelPanel variant="dark" title={`All quizzes (${quizzes.length})`}>
      <AdminQuizTable quizzes={quizzes} />
    </PixelPanel>
  );
}
