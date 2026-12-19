import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser } from "@/lib/auth/guards";

const patchQuizSchema = z.object({
  isPublished: z.boolean(),
});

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
 * PATCH /api/quizzes/[id] - Admin toggles quiz publish status
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAdminApiUser();
    if (auth.errorResponse) return auth.errorResponse;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = patchQuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Body must include { isPublished: boolean }." },
        { status: 400 }
      );
    }

    const { id } = await params;
    const supabase = await createClient();

    const { data: quiz, error } = await supabase
      .from("quizzes")
      .update({ is_published: parsed.data.isPublished })
      .eq("id", id)
      .select("id, title, description, time_per_question, is_published, created_at")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }

    return NextResponse.json({ quiz }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update quiz." },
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
