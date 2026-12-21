import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * DELETE /api/user/account
 *
 * Permanently deletes the signed-in user. The schema cascades do the rest:
 *   auth.users  ->  profiles (on delete cascade)
 *   profiles    ->  quiz_attempts (on delete cascade)  ->  quiz_answers (cascade)
 *   profiles    ->  quizzes.creator_id (on delete set null)  [created quizzes survive]
 */
export async function DELETE() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(user.id);

    if (error) {
      console.error("account deletion failed:", error.message);
      return NextResponse.json(
        { error: "Could not delete the account. Please try again." },
        { status: 500 }
      );
    }

    // Clear the now-dead session cookies.
    await supabase.auth.signOut().catch(() => undefined);

    return NextResponse.json({ success: true, message: "Account deleted." }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
