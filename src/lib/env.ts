import { z } from "zod";

// NEXT_PUBLIC_* values are inlined into the browser bundle at BUILD time, so each one must be read
// with its full literal name (process.env.NEXT_PUBLIC_...) for Next.js to replace it.
const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.url(),
});

const parsedPublic = publicSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
});

if (!parsedPublic.success) {
  throw new Error(
    `Missing or invalid public environment variables. Copy .env.example to .env.local and fill it in.\n${z.prettifyError(parsedPublic.error)}`,
  );
}

export const publicEnv = {
  supabaseUrl: parsedPublic.data.NEXT_PUBLIC_SUPABASE_URL,
  supabasePublishableKey: parsedPublic.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  siteUrl: parsedPublic.data.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""),
};

/**
 * Server-only values, read at RUN time (never baked into the image).
 * The secret key is only used by src/lib/supabase/admin.ts, which is guarded by `import "server-only"`.
 */
export function serverEnv() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("SUPABASE_SECRET_KEY is not set. Add it to .env.local (server only).");
  }
  return {
    supabaseSecretKey: secretKey,
    appVersion: process.env.APP_VERSION ?? "0.0.0-local",
    gitCommitSha: process.env.GIT_COMMIT_SHA ?? "local",
    instanceId: process.env.INSTANCE_ID ?? "local",
  };
}
