import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizEditor } from "@/features/builder/components/QuizEditor";
import { getQuizForEdit } from "@/features/builder/queries";
import { listCategories } from "@/features/quizzes/queries";

export const metadata: Metadata = { title: "Edit quiz" };

/** Only the author (or an admin) can open the editor; everyone else gets a 404. */
export default async function EditQuizPage({ params }: PageProps<"/builder/[quizId]">) {
  const { quizId } = await params;
  const [quiz, categories] = await Promise.all([getQuizForEdit(quizId), listCategories()]);
  if (!quiz) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <QuizEditor initial={quiz} categories={categories} />
    </div>
  );
}
