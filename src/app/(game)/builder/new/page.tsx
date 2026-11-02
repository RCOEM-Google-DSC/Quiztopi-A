import type { Metadata } from "next";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelInput } from "@/components/ui/PixelInput";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { PixelSelect } from "@/components/ui/PixelSelect";
import { createQuiz } from "@/features/builder/actions";
import { listCategories } from "@/features/quizzes/queries";

export const metadata: Metadata = { title: "New quiz" };

export default async function NewQuizPage({ searchParams }: PageProps<"/builder/new">) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const categories = await listCategories();

  return (
    <div className="mx-auto max-w-xl">
      <PixelPanel variant="dark" title="New quiz">
        <form action={createQuiz} className="flex flex-col gap-4">
          {error ? <FormMessage error={{ code: "VALIDATION", message: error }} /> : null}
          <PixelInput id="title" name="title" label="Title" required minLength={3} maxLength={80} />
          <PixelSelect
            id="categoryId"
            name="categoryId"
            label="Category"
            options={categories.map((category) => ({ value: category.id, label: category.name }))}
          />
          <PixelSelect
            id="difficulty"
            name="difficulty"
            label="Difficulty"
            options={[
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
            ]}
          />
          <PixelButton type="submit" variant="grass" size="lg">
            Create and add questions
          </PixelButton>
        </form>
      </PixelPanel>
    </div>
  );
}
