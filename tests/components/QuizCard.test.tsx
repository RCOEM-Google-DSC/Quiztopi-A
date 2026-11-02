// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QuizCard } from "@/features/quizzes/components/QuizCard";
import type { QuizSummary } from "@/types/domain";

const quiz: QuizSummary = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "mob-basics",
  title: "Mob Basics",
  description: "Friendly, neutral or hostile?",
  categoryId: "mobs",
  categoryName: "Mobs",
  difficulty: "easy",
  cover: "grass",
  status: "published",
  isOfficial: true,
  questionCount: 8,
  author: null,
};

describe("QuizCard", () => {
  it("shows the title, difficulty, category and question count", () => {
    render(<QuizCard quiz={quiz} />);
    expect(screen.getByRole("heading", { name: "Mob Basics" })).toBeInTheDocument();
    expect(screen.getByText("easy")).toBeInTheDocument();
    expect(screen.getByText("Mobs")).toBeInTheDocument();
    expect(screen.getByText(/8 questions/)).toBeInTheDocument();
  });

  it("marks official quizzes and links to the quiz page", () => {
    render(<QuizCard quiz={quiz} />);
    expect(screen.getByText("Official")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", `/quizzes/${quiz.id}`);
  });

  it("credits the author of community quizzes", () => {
    render(
      <QuizCard
        quiz={{ ...quiz, isOfficial: false, author: { gameId: "EMBER-4F2A", displayName: "Ana" } }}
      />,
    );
    expect(screen.queryByText("Official")).not.toBeInTheDocument();
    expect(screen.getByText(/by Ana/)).toBeInTheDocument();
  });
});
