import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

/**
 * GET /api/quizzes/[id] - Fetch quiz questions (cheat-proof, hides correct_option_id)
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id, title, description, time_per_question, is_published")
      .eq("id", id)
      .maybeSingle();

    if (quizError || !quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const { data: questions, error: qError } = await supabase
      .from("questions")
      .select("id, quiz_id, question_text, options, order_index, points")
      .eq("quiz_id", id)
      .order("order_index", { ascending: true });

    if (qError) {
      return NextResponse.json({ error: qError.message }, { status: 500 });
    }

    return NextResponse.json({ quiz, questions: questions ?? [] }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch quiz details" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/quizzes/[id] - Admin deletes a quiz
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAdminApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await params;
    const supabase = await createClient();

    const { error } = await supabase.from("quizzes").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Quiz deleted successfully" }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Forbidden: Admin required." },
      { status: 500 }
    );
  }
}
