import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminApiUser, getOptionalUser } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

interface QuestionPayload {
  questionText: string;
  options: Array<string | { id: number; text: string }>;
  correctOptionId: number;
  points?: number;
}

/**
 * GET /api/quizzes - Fetch published quizzes (or all quizzes for admin with ?all=true)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";

    const supabase = await createClient();
    let query = supabase
      .from("quizzes")
      .select("id, title, description, time_per_question, is_published, created_at")
      .order("created_at", { ascending: false });

    if (includeAll) {
      const user = await getOptionalUser();
      if (!user || user.role !== "admin") {
        query = query.eq("is_published", true);
      }
    } else {
      query = query.eq("is_published", true);
    }

    const { data: quizzes, error } = await query;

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
    const { title, description, timePerQuestion, isPublished, questions } = body as {
      title?: string;
      description?: string;
      timePerQuestion?: number;
      isPublished?: boolean;
      questions?: QuestionPayload[];
    };

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: "Quiz title is required." },
        { status: 400 }
      );
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "At least one question is required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        creator_id: admin.id,
        title: title.trim(),
        description: description?.trim() || null,
        time_per_question:
          typeof timePerQuestion === "number" && timePerQuestion > 0
            ? Math.round(timePerQuestion)
            : 30,
        is_published: typeof isPublished === "boolean" ? isPublished : true,
      })
      .select()
      .single();

    if (quizError || !quiz) {
      return NextResponse.json(
        { error: quizError?.message || "Failed to create quiz" },
        { status: 500 }
      );
    }

    const qRows = questions.map((q, idx) => ({
      quiz_id: quiz.id,
      question_text: q.questionText.trim(),
      options: q.options.map((opt, optIdx) =>
        typeof opt === "string"
          ? { id: optIdx, text: opt.trim() }
          : { id: opt.id ?? optIdx, text: String(opt.text).trim() }
      ),
      correct_option_id: Number(q.correctOptionId) || 0,
      order_index: idx + 1,
      points: typeof q.points === "number" && q.points > 0 ? Math.round(q.points) : 100,
    }));

    const { error: qError } = await supabase.from("questions").insert(qRows);
    if (qError) {
      await supabase.from("quizzes").delete().eq("id", quiz.id);
      return NextResponse.json({ error: qError.message }, { status: 500 });
    }

    return NextResponse.json(
      { message: "Quiz created successfully", quiz },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create quiz";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
