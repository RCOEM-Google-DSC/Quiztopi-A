"use server";

import { revalidatePath } from "next/cache";
import { fail, fromPostgrestError, fromZodError, ok, type ActionResult } from "@/lib/action-result";
import { getOptionalUser } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "./schemas";

export async function updateProfile(
  input: unknown,
): Promise<ActionResult<{ displayName: string; skinId: string }>> {
  const user = await getOptionalUser();
  if (!user) return fail("UNAUTHENTICATED", "Please log in again.");

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  const changes: { display_name?: string; skin_id?: string } = {};
  if (parsed.data.displayName !== undefined) changes.display_name = parsed.data.displayName;
  if (parsed.data.skinId !== undefined) changes.skin_id = parsed.data.skinId;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update(changes)
    .eq("id", user.id)
    .select("display_name, skin_id")
    .single();
  if (error || !data) return fromPostgrestError(error);

  revalidatePath("/", "layout");
  return ok({ displayName: data.display_name, skinId: data.skin_id });
}
