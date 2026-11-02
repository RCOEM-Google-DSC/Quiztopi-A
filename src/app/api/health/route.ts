import type { HealthResponse } from "@/types/domain";

// Never prerender or cache: the ALB must always reach the live process.
export const dynamic = "force-dynamic";

/**
 * Liveness check for the ALB target group, the Docker HEALTHCHECK and the deploy smoke test.
 * Shallow on purpose: it does not call Supabase. If Supabase were down, every instance would fail together,
 * and the ALB routes to all targets anyway when none are healthy (it "fails open").
 */
export function GET() {
  const body: HealthResponse = {
    status: "ok",
    version: process.env.APP_VERSION ?? "0.0.0-local",
    commit: (process.env.GIT_COMMIT_SHA ?? "local").slice(0, 7),
    instanceId: process.env.INSTANCE_ID ?? "local",
    uptimeSec: Math.round(process.uptime()),
    time: new Date().toISOString(),
  };
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
