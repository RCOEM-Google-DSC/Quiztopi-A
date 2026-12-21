import { z } from "zod";
import { passwordError } from "@/lib/auth/password";

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .email("Invalid email format"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),
});

export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(40, "Name must be at most 40 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .email("Invalid email format"),
  password: z.string().superRefine((password, ctx) => {
    const problem = passwordError(password);
    if (problem) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["password"], message: problem });
    }
  }),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

export const updateProfileSchema = z.object({
  displayName: signUpSchema.shape.displayName,
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface AuthActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  needsConfirmation?: boolean;
  emailUnconfirmed?: boolean;
  email?: string;
}
