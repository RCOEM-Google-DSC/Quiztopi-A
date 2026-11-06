import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // 1. Fetch the quiz metadata
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id, title, description, time_per_question, is_published")
      .eq("id", id)
      .maybeSingle();

    if (quizError || !quiz) {
      return NextResponse.json(
        { error: "Quiz not found" },
        { status: 404 }
      );
    }

    // 2. Fetch the questions (do not leak correct_option_id to prevent cheating)
    const { data: questions, error: qError } = await supabase
      .from("questions")
      .select("id, quiz_id, question_text, options, order_index, points")
      .eq("quiz_id", id)
      .order("order_index", { ascending: true });

    if (qError) {
      return NextResponse.json({ error: qError.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        quiz,
        questions: questions ?? [],
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch quiz details" },
      { status: 500 }
    );
  }
}
