import { z } from "zod";
import { SKIN_PRESETS } from "@/lib/identity/skin";

export const displayNameSchema = z
  .string()
  .trim()
  .min(3, "Use at least 3 characters.")
  .max(20, "Use at most 20 characters.")
  .regex(/^[A-Za-z0-9_ ]+$/, "Use letters, numbers, spaces or _ only.");

const skinIds = SKIN_PRESETS.map((preset) => preset.id) as [string, ...string[]];

export const updateProfileSchema = z
  .object({
    displayName: displayNameSchema.optional(),
    skinId: z.enum(skinIds).optional(),
  })
  .refine((value) => value.displayName !== undefined || value.skinId !== undefined, {
    message: "Nothing to update.",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
