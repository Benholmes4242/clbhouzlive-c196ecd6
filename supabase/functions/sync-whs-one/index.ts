// supabase/functions/sync-whs-one/index.ts
//
// Phase 5 companion — manual sync trigger for a single user.
// Auth via Clbhouz JWT. Resolves to the calling user's connection, runs same
// sync as the cron, returns the result.

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  egAuth,
  EgApiError,
  insertHandicapSnapshotIfChanged,
  decryptVaultSecret,
} from "../_shared/eg-api.ts";
import { fetchAndUpsertRounds } from "../_shared/whs-fetch-core.ts";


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
  if (req.method !== "POST") {
    return Response.json({ ok: false, error: "POST only" }, { status: 405 });
  }

  const user = await getAuthenticatedUser(req);
  if (!user) {
    return Response.json({ ok: false, error: "not_authenticated" }, { status: 401 });
  }

  const admin = adminClient();
  const { data: conn, error: fetchErr } = await admin
    .from("whs_connections")
    .select("id, user_id, passport_id, membership_number, vault_secret_id, consecutive_failures, initial_sync_complete")
    .eq("user_id", user.id)
    .eq("provider", "england_golf")
    .maybeSingle();

  if (fetchErr || !conn) {
    return Response.json({ ok: false, error: "no_connection" }, { status: 404 });
  }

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
    return Response.json({ ok: false, error: "decrypt_failed" }, { status: 500 });
  }

  let token: string;
  try {
    const auth = await egAuth(conn.membership_number, password);
    token = auth.token;
  } catch (err) {
    // A lapsed pre-auth token is OURS, not the member's: skip, write nothing.
    if (err instanceof EgApiError && err.kind === "preauth_expired") {
      console.error(`[sync-whs-one] SKIP preauth_expired conn=${conn.id} — row left untouched: ${err.message}`);
      return Response.json({ ok: false, error: "eg_connection_refreshing" }, { status: 503 });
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
      return Response.json({
        ok: false,
        error: "credentials_invalid",
        message: "Your stored England Golf password no longer works. Please disconnect and reconnect.",
      }, { status: 401 });
    }
    return Response.json({ ok: false, error: "eg_unavailable" }, { status: 503 });
  }

  try {
    // A manual sync releases inline: the member is looking at the app.
    const core = await fetchAndUpsertRounds(admin, conn, token, true);
    // App-facing contract unchanged: a scores or friends fetch failure is a
    // failed manual sync (500 sync_failed), and the connection is not marked ok.
    if (!core.scoresFetched || !core.friendsFetched) {
      return Response.json({ ok: false, error: "sync_failed" }, { status: 500 });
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

    return Response.json({
      ok: true,
      handicap_index: core.handicapIndex,
      handicap_changed: handicapChanged,
      scores_upserted: scoresUpserted,
      friends_upserted: friendsUpserted,
      holes_enriched: holesEnriched,
    });
  } catch (err) {
    console.error("[sync-whs-one] sync failed:", err);
    return Response.json({ ok: false, error: "sync_failed" }, { status: 500 });
  }
});
