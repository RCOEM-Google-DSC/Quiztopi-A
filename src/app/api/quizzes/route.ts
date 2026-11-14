import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/**
 * GET /api/quizzes - Fetch all active, published quizzes
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: quizzes, error } = await supabase
      .from("quizzes")
      .select("id, title, description, time_per_question, is_published, created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ quizzes: quizzes ?? [] }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch quizzes" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/quizzes - Admin creates a new quiz
 */
export async function POST(request: Request) {
  try {
    const auth = await getAdminApiUser();
    if (auth.errorResponse) return auth.errorResponse;
    const admin = auth.admin;

    const body = await request.json();
    const { title, description, timePerQuestion, questions } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Quiz title is required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        creator_id: admin.id,
        title,
        description: description || null,
        time_per_question: timePerQuestion || 30,
        is_published: true,
      })
      .select()
      .single();

    if (quizError) {
      return NextResponse.json({ error: quizError.message }, { status: 500 });
    }

    // Insert questions if provided and check for errors
    if (Array.isArray(questions) && questions.length > 0) {
      const qRows = questions.map((q: any, idx: number) => ({
        quiz_id: quiz.id,
        question_text: q.questionText,
        options: q.options,
        correct_option_id: q.correctOptionId,
        order_index: idx + 1,
        points: q.points || 100,
      }));

      const { error: questionsError } = await supabase
        .from("questions")
        .insert(qRows);

      if (questionsError) {
        // Rollback created quiz to prevent empty orphaned quizzes
        await supabase.from("quizzes").delete().eq("id", quiz.id);
        return NextResponse.json(
          { error: `Failed to insert quiz questions: ${questionsError.message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { message: "Quiz created successfully", quiz },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to create quiz" },
      { status: 500 }
    );
  }
}
