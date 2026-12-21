/**
 * Brief 165 §4 — MESSAGE MEDIA SWEEP.
 *
 * SQL cannot delete bucket objects, so the work is split:
 *   · public.message_media_sweep_batch(p_limit) — what to remove, with reason
 *       'deleted' (from a deleted message or group) or 'unsent' (uploaded over
 *       7 days ago and named by no message)
 *   · this function                               — removes the objects
 *   · public.message_media_sweep_done(...)        — records the outcome
 *
 * Auth: x-internal-secret (requireInternalSecret; the nightly cron), or a full
 * admin bearer checked as verification-document-purge does. Anything else 401.
 *
 * LIVE only when MESSAGE_MEDIA_SWEEP_LIVE === '1' and the body is not
 * { dry: true }. Otherwise a DRY RUN: one batch of 500, nothing removed.
 * Logs carry counts only — never file names or contents.
 */
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

import { corsFor } from "../_shared/cors.ts";
import { requireInternalSecret } from "../_shared/internalAuth.ts";
import { liveFullAdmin } from "../_shared/adminLive.ts";

const BUCKET = "message-media";
const DRY_LIMIT = 500;
const LIVE_LIMIT = 200;
const LIVE_ROUNDS = 10;
const CHUNK = 100;

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

type Row = { path: string; reason: string };

async function isFullAdmin(req: Request): Promise<boolean> {
  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace("Bearer ", "");
  if (!token) return false;
  const { data: userData } = await supabaseAdmin.auth.getUser(token);
  if (!userData?.user) return false;
  const { data: m } = await supabaseAdmin
    .from("admin_memberships")
    .select("role, expires_at")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  // Brief 233: full and not expired.
  return liveFullAdmin(m);
}

serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get("Origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });

  try {
    let authorised = false;
    if (req.headers.get("x-internal-secret") !== null) {
      authorised = requireInternalSecret(req, corsHeaders) === null;
    }
    if (!authorised) authorised = await isFullAdmin(req);
    if (!authorised) return json({ error: "Unauthorized" }, 401);

    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const live = Deno.env.get("MESSAGE_MEDIA_SWEEP_LIVE") === "1" && body?.dry !== true;

    if (!live) {
      const { data, error } = await supabaseAdmin.rpc("message_media_sweep_batch", { p_limit: DRY_LIMIT });
      if (error) throw error;
      const rows = (data ?? []) as Row[];
      const deleted = rows.filter((r) => r.reason === "deleted").length;
      const unsent = rows.filter((r) => r.reason === "unsent").length;
      console.log(`[message-media-sweep] dry run: deleted=${deleted} unsent=${unsent}`);
      return json({ live: false, deleted, unsent, sample: rows.slice(0, 20).map((r) => ({ path: r.path, reason: r.reason })) });
    }

    let removedTotal = 0;
    let failedTotal = 0;
    let rounds = 0;
    for (let i = 0; i < LIVE_ROUNDS; i++) {
      const { data, error } = await supabaseAdmin.rpc("message_media_sweep_batch", { p_limit: LIVE_LIMIT });
      if (error) throw error;
      const rows = (data ?? []) as Row[];
      if (rows.length === 0) break;
      rounds++;
      const removed: string[] = [];
      const failed: string[] = [];
      let firstError: string | null = null;
      for (let j = 0; j < rows.length; j += CHUNK) {
        const paths = rows.slice(j, j + CHUNK).map((r) => r.path);
        const { error: rmError } = await supabaseAdmin.storage.from(BUCKET).remove(paths);
        if (!rmError || /not found/i.test(rmError.message)) {
          removed.push(...paths);
        } else {
          failed.push(...paths);
          if (!firstError) firstError = rmError.message;
        }
      }
      const { error: doneError } = await supabaseAdmin.rpc("message_media_sweep_done", {
        p_removed: removed,
        p_failed: failed,
        p_error: firstError,
      });
      if (doneError) throw doneError;
      removedTotal += removed.length;
      failedTotal += failed.length;
      console.log(`[message-media-sweep] round ${rounds}: removed=${removed.length} failed=${failed.length}`);
    }
    console.log(`[message-media-sweep] live: removed=${removedTotal} failed=${failedTotal} rounds=${rounds}`);
    return json({ live: true, removed: removedTotal, failed: failedTotal, rounds });
  } catch (_e) {
    console.error("[message-media-sweep] failed");
    return json({ error: "Sweep failed" }, 500);
  }
});
