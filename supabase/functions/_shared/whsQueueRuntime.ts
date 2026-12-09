// Shared runtime for the scheduled WHS queue functions: cron auth, the service
// client and the single-row whs_sync_config read.
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export interface WhsSyncConfig {
  release_hour: number;
  quiet_start_hour: number;
  window_open_hour: number;
  claim_batch: number;
  drain_window_minutes: number;
  concurrency: number;
  max_attempts: number;
  stale_after_minutes: number;
}

export function adminClient(): SupabaseClient {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
}

/** null when the caller presented CRON_SECRET; otherwise the response to return. */
export function cronAuthFailure(req: Request): Response | null {
  const secret = Deno.env.get("CRON_SECRET");
  if (!secret) return Response.json({ ok: false, error: "CRON_SECRET not configured" }, { status: 500 });
  const provided = req.headers.get("x-cron-secret") ?? new URL(req.url).searchParams.get("secret");
  if (provided !== secret) return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function readConfig(admin: SupabaseClient): Promise<WhsSyncConfig> {
  const { data, error } = await admin.from("whs_sync_config").select("*").limit(1).maybeSingle();
  if (error || !data) throw new Error(`whs_sync_config unreadable: ${error?.message ?? "no row"}`);
  return data as WhsSyncConfig;
}
