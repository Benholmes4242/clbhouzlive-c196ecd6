// supabase/functions/sync-whs-one/index.ts
//
// Phase 5 companion — manual sync trigger for a single user.
// Auth via Clbhouz JWT. Resolves to the calling user's connection, runs same
// sync as the cron, returns the result.
//
// Two ways in (Ben, 23 Dec 2026), both for the signed-in member only:
//  - "Sync now" on the manage screen: as before.
//  - Opening the handicap screen (header x-whs-trigger: open): runs only when
//    _shared/whsOpenRefresh.ts says "go" AND this call wins the one-hour claim
//    on last_attempted_at, so the cooldown holds whatever the screen does.
// Either way: a deleted connection is never the one read, and a parked
// connection makes no request to England Golf.
//
// Operator path (Ben, 23 Dec 2026): when NO member session is established, a
// caller presenting the vault-held secret may name a member. That lives wholly
// in ./operator.ts; this file never reads the request body, and a signed-in
// member never reaches that code.

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  egAuth,
  EgApiError,
  insertHandicapSnapshotIfChanged,
  decryptVaultSecret,
} from "../_shared/eg-api.ts";
import { fetchAndUpsertRounds } from "../_shared/whs-fetch-core.ts";
import { isParked } from "../_shared/whsSyncParking.ts";
import { OPEN_TRIGGER, OPEN_REFRESH_AFTER_MS, openRefreshDecision } from "../_shared/whsOpenRefresh.ts";
import { operatorSync, type SyncRunResult } from "./operator.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-whs-trigger",
};
function reply(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: CORS_HEADERS });
}


function adminClient(): SupabaseClient {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

async function getAuthenticatedUser(req: Request): Promise<{ id: string } | null> {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const userJwt = auth.slice(7);
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: `Bearer ${userJwt}` } } },
  );
  const { data, error } = await userClient.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (req.method !== "POST") {
    return reply({ ok: false, error: "POST only" }, 405);
  }
  const onOpen = req.headers.get("x-whs-trigger") === OPEN_TRIGGER;

  const user = await getAuthenticatedUser(req);
  if (!user) {
    // No member is established, so there is no member to act for. Only here
    // may the operator secret be looked at; null means it was absent or wrong.
    const operator = await operatorSync(req, adminClient, runSync);
    if (operator) return operator;
    return reply({ ok: false, error: "not_authenticated" }, 401);
  }

  const admin = adminClient();
  const { data: conn, error: fetchErr } = await admin
    .from("whs_connections")
    .select("id, user_id, passport_id, membership_number, vault_secret_id, consecutive_failures, initial_sync_complete, last_sync_status, last_synced_at, last_attempted_at")
    .eq("user_id", user.id)
    .eq("provider", "england_golf")
    .is("deleted_at", null)
    .maybeSingle();

  if (fetchErr || !conn) {
    return reply({ ok: false, error: "no_connection" }, 404);
  }

  if (isParked(conn.last_sync_status)) {
    return reply({ ok: false, error: "parked" }, 409);
  }

  if (onOpen) {
    const decision = openRefreshDecision(conn);
    if (decision !== "go") return reply({ ok: true, skipped: decision });
    // The claim: only one caller in any hour gets past this line.
    const cutoff = new Date(Date.now() - OPEN_REFRESH_AFTER_MS).toISOString();
    const { count, error: claimErr } = await admin
      .from("whs_connections")
      .update({ last_attempted_at: new Date().toISOString() }, { count: "exact" })
      .eq("id", conn.id)
      .or(`last_attempted_at.is.null,last_attempted_at.lt.${cutoff}`);
    if (claimErr) return reply({ ok: false, error: "sync_failed" }, 500);
    if (!count) return reply({ ok: true, skipped: "cooldown" });
  }

  const result = await runSync(admin, conn);
  return reply(result.body, result.status);
});

function done(body: Record<string, unknown>, status = 200, newRounds: number | null = null): SyncRunResult {
  return { body, status, newRounds };
}

/** The one sync, shared by the member path above and the operator path. */
// deno-lint-ignore no-explicit-any
async function runSync(admin: SupabaseClient, conn: any): Promise<SyncRunResult> {
  // A manual sync is ADDITIVE: it fetches sooner, it never reschedules. This
  // path must NEVER write next_sync_after - that field is owned solely by the
  // sweep (sync-whs-due). Stamping it here pushed the member past the next
  // cron tick, so the member who synced by hand most often was the one whose
  // data went stale.
  await admin
    .from("whs_connections")
    .update({ last_attempted_at: new Date().toISOString() })
    .eq("id", conn.id);

  // Caller policy only; round fetch/storage is _shared/whs-fetch-core.ts.
  let password: string;
  try {
    password = await decryptVaultSecret(admin, conn.vault_secret_id);
  } catch (err) {
    return done({ ok: false, error: "decrypt_failed" }, 500);
  }

  let token: string;
  try {
    const auth = await egAuth(conn.membership_number, password);
    token = auth.token;
  } catch (err) {
    // A lapsed pre-auth token is OURS, not the member's: skip, write nothing.
    if (err instanceof EgApiError && err.kind === "preauth_expired") {
      console.error(`[sync-whs-one] SKIP preauth_expired conn=${conn.id} — row left untouched: ${err.message}`);
      return done({ ok: false, error: "eg_connection_refreshing" }, 503);
    }
    if (err instanceof EgApiError && err.kind === "auth_failed") {
      console.warn(JSON.stringify({ fn: "sync-whs-one", event: "eg_auth", kind: "auth_failed", conn: conn.id, upstream_body: (err.upstreamBody ?? "").slice(0, 500) }));
      await admin
        .from("whs_connections")
        .update({
          last_sync_status: "auth_failed",
          last_sync_error: "Stored credentials no longer valid — reconnect required",
          consecutive_failures: conn.consecutive_failures + 1,
        })
        .eq("id", conn.id);
      return done({
        ok: false,
        error: "credentials_invalid",
        message: "Your stored England Golf password no longer works. Please disconnect and reconnect.",
      }, 401);
    }
    return done({ ok: false, error: "eg_unavailable" }, 503);
  }

  try {
    // A manual sync releases inline: the member is looking at the app.
    const core = await fetchAndUpsertRounds(admin, conn, token, true);
    // App-facing contract unchanged: a scores or friends fetch failure is a
    // failed manual sync (500 sync_failed), and the connection is not marked ok.
    if (!core.scoresFetched || !core.friendsFetched) {
      return done({ ok: false, error: "sync_failed" }, 500);
    }
    const handicapChanged = core.handicapIndex != null
      ? await insertHandicapSnapshotIfChanged(admin, conn.id, core.handicapIndex)
      : false;
    const scoresUpserted = core.scoreUpsert.written;
    const friendsUpserted = core.friendsUpserted;
    const holesEnriched = core.holesEnriched;

    await admin
      .from("whs_connections")
      .update({
        last_synced_at: new Date().toISOString(),
        last_sync_status: "ok",
        last_sync_error: null,
        consecutive_failures: 0,
        // Scores were fetched (checked above), so the initial import is done.
        initial_sync_complete: true,
        // next_sync_after intentionally NOT written here - sweep-owned field.
      })
      .eq("id", conn.id);

    return done({
      ok: true,
      handicap_index: core.handicapIndex,
      handicap_changed: handicapChanged,
      scores_upserted: scoresUpserted,
      friends_upserted: friendsUpserted,
      holes_enriched: holesEnriched,
    }, 200, core.newRows.length);
  } catch (err) {
    console.error("[sync-whs-one] sync failed:", err);
    return done({ ok: false, error: "sync_failed" }, 500);
  }
}
