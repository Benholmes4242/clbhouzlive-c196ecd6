// supabase/functions/connect-whs/index.ts
//
// Phase 4 — connects a logged-in Clbhouz user to their England Golf account.
//
// Flow:
//   1. Verify the calling user is logged in to Clbhouz (JWT check)
//   2. Take their membership_number + password from the request body
//   3. Authenticate against EG to validate the credentials
//   4. Encrypt the password into Supabase Vault
//   5. Insert a whs_connections row
//   6. Run the initial sync (handicap snapshot + recent scores + friends)
//   7. Return summary so the UI can immediately render the user's handicap
//
// On failure at any step, returns a clean error object the UI can render.

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  egAuth,
  deleteVaultSecret,
  egGetUserDetails,
  insertHandicapSnapshotIfChanged,
  syncProfileHandicapIndex,
  EgApiError,
} from "../_shared/eg-api.ts";
import { fetchAndUpsertRounds, coerceHandicapIndex } from "../_shared/whs-fetch-core.ts";
import { readConsentRecord, linkConsentRecord, findPendingConsent } from "../_shared/whsConsent.ts";
import { adoptConnectAttempt, noteAttemptReachedDetails } from "../_shared/whsConnectAttempt.ts";
import { ladderOf, rungLabel } from "../_shared/whsConnectRungs.ts";
import { recordPasswordDeletion } from "../_shared/vaultDeletion.ts";
import { consentRowRefusal } from "../_shared/whsConsentRules.ts";

// =============================================================================
// Structured logging — mirrors sync-whs-due. Every run prints an ATTEMPT line at
// entry and exactly one OUTCOME line as its final statement, so a run that logs
// nothing at all is itself a diagnosis (the function never entered the handler).
// Credentials NEVER appear in a log line: only the user id, the EG status and a
// classified reason.
// =============================================================================

type Level = "info" | "warn" | "error";

function logLine(level: Level, runId: string, event: string, fields: Record<string, unknown>) {
  const payload = JSON.stringify({ fn: "connect-whs", run: runId, event, ...fields });
  if (level === "error") console.error(payload);
  else if (level === "warn") console.warn(payload);
  else console.log(payload);
}

/** Classify a thrown error into a stable reason + upstream status for logs. */
function classify(err: unknown): { kind: string; status: number | null; detail: string } {
  if (err instanceof EgApiError) {
    return { kind: err.kind, status: err.status ?? null, detail: err.message };
  }
  if (err instanceof Error) {
    const isAbort = err.name === "AbortError" || /timeout|timed out/i.test(err.message);
    return { kind: isAbort ? "timeout" : "unknown_error", status: null, detail: err.message };
  }
  return { kind: "unknown_error", status: null, detail: String(err) };
}

import { membershipShape, withSessionLadder, type MembershipShape } from "./attemptRules.ts";

// =============================================================================
// Request / response shapes
// =============================================================================


// =============================================================================
// CORS
// =============================================================================

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Max-Age": "86400",
};

const CONSENT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface ConnectRequest {
  membership_number: string;
  password: string;
  /** The consent row whs-record-consent wrote when Connect was tapped. Read
   *  back and checked here; never trusted as sent. Absent on "Sign in again". */
  consent_id?: unknown;
  /** The attempt row whs-record-consent opened for the same tap. Carried on
   *  here when it is the member's own and still open; otherwise ignored. */
  attempt_id?: unknown;
}

interface ConnectSuccess {
  ok: true;
  connection_id: string;
  passport_id: number;
  name: string;
  handicap_index: number;
  home_club: string | null;
  scores_imported: number;
  friends_imported: number;
}

interface ConnectError {
  ok: false;
  error_code:
    | "not_authenticated"        // Clbhouz user not logged in
    | "invalid_request"           // missing/malformed body
    | "already_connected"         // retired: signing in again now replaces the saved password
    | "account_mismatch"          // signed in as a different golfer than the one connected
    | "consent_required"          // no recordable consent came with a new connection
    | "consent_documents_changed" // a linked document changed after the member was shown it
    | "eg_auth_failed"            // EG rejected the credentials
    | "eg_connection_refreshing"  // our pre-auth token has lapsed — NOT the member's credentials
    | "eg_unavailable"            // EG returned 5xx / network error
    | "internal_error";           // something else broke
  message: string;
}

// =============================================================================
// Supabase client setup
// =============================================================================

function adminClient(): SupabaseClient {
  // service_role bypasses RLS — needed because users can't INSERT via RLS
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

async function getAuthenticatedUser(req: Request): Promise<{ id: string } | null> {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const userJwt = auth.slice(7);

  // Verify the JWT against Supabase Auth
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: `Bearer ${userJwt}` } } },
  );

  const { data, error } = await userClient.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id };
}

// =============================================================================
// Vault helpers — store and reference encrypted secrets
// =============================================================================

async function storeVaultSecret(
  client: SupabaseClient,
  secret: string,
  description: string,
): Promise<string> {
  // vault.create_secret returns the new secret's UUID
  const { data, error } = await client.rpc("vault_create_secret", {
    new_secret: secret,
    new_name: null,
    new_description: description,
  });
  if (error) {
    // Fallback: use raw SQL if the RPC alias isn't installed
    const { data: rawData, error: rawErr } = await client
      .from("vault.secrets")
      .insert({ secret, description })
      .select("id")
      .single();
    if (rawErr) throw new Error(`Vault store failed: ${rawErr.message}`);
    return rawData.id as string;
  }
  return data as string;
}

// =============================================================================
// Initial sync — handicap snapshot + first page of scores + friends
// =============================================================================

interface SyncResult {
  scoresImported: number;
  friendsImported: number;
  scoresRejected: number;
  firstRejectedUid: string | null;
}

// Caller policy only (Addendum 13): fetch, parse, storage, friends, holes and
// the profile index (released inline) are _shared/whs-fetch-core.ts. The new
// connection has initial_sync_complete false, so the core fetches the 300-score
// history page.
async function runInitialSync(
  client: SupabaseClient,
  conn: { id: string; user_id: string; passport_id: number },
  egToken: string,
): Promise<SyncResult> {
  const core = await fetchAndUpsertRounds(
    client, { ...conn, initial_sync_complete: false }, egToken, true,
  );

  // Initial handicap snapshot: only a finite (coerced) index, otherwise the
  // INSERT silently fails (NOT NULL constraint) and we lose the baseline.
  if (core.handicapIndex != null) {
    try {
      await insertHandicapSnapshotIfChanged(client, conn.id, core.handicapIndex);
    } catch (err) {
      console.error("[connect-whs] initial snapshot insert failed (non-fatal):", err);
    }
  } else {
    console.warn("[connect-whs] skipping initial snapshot: handicap index not a finite number");
  }
  if (!core.scoresFetched) console.error("[connect-whs] initial score sync failed");
  if (!core.friendsFetched) console.error("[connect-whs] initial friends sync failed");

  const scoresRejected = core.scoreUpsert.rejected;
  const firstRejectedUid = core.scoreUpsert.failures[0]?.whsScoreUid ?? null;

  //    If the import rejected any rows we must NOT report a clean success —
  //    a first import that silently dropped rounds is the worst version of
  //    this bug. Mirror sync-whs-due: status "partial", count and first
  //    offending WHSScoreUID in last_sync_error. consecutive_failures stays
  //    at 0: the connection authenticated and synced fine.
  const isPartial = scoresRejected > 0;
  const partialError = isPartial
    ? `initial import rejected ${scoresRejected} score row(s); first uid=${firstRejectedUid ?? "unknown"}`.slice(0, 500)
    : null;

  await client
    .from("whs_connections")
    .update({
      // Addendum 13 condition one: complete only after a successful scores
      // fetch; otherwise the worker retries the 300-score history page.
      ...(core.scoresFetched ? { initial_sync_complete: true } : {}),
      last_synced_at: new Date().toISOString(),
      last_sync_status: isPartial ? "partial" : "ok",
      last_sync_error: partialError,
      consecutive_failures: 0,
    })
    .eq("id", conn.id);

  if (isPartial) console.warn(`[connect-whs] partial initial import for ${conn.id}: ${partialError}`);

  return { scoresImported: core.scoreUpsert.written, friendsImported: core.friendsUpserted, scoresRejected, firstRejectedUid };
}

// =============================================================================
// Main handler
// =============================================================================

function errResponse(error: ConnectError, status = 400): Response {
  return Response.json(error, { status, headers: CORS_HEADERS });
}

/**
 * Record the attempt so support can read the failure reason WITHOUT log access —
 * edge logs retain roughly an hour, which is shorter than the time it takes a
 * member to report a problem.
 */
async function recordAttempt(
  admin: SupabaseClient,
  userId: string,
  retry?: { of: string; rung: number },
): Promise<string | null> {
  try {
    // A retry row names the member's own attempt it belongs to and the rung it
    // ran on, so a retry is never mistaken for a fresh tap. A member's own tap
    // is written exactly as before.
    const row = retry
      ? { user_id: userId, provider: "england_golf", outcome: "started", retry_of: retry.of, ladder: ladderOf(retry.rung), rung: rungLabel(retry.rung) }
      : { user_id: userId, provider: "england_golf", outcome: "started" };
    const { data, error } = await admin
      .from("whs_connect_attempts")
      .insert(row)
      .select("id")
      .single();
    if (error) throw error;
    return data.id as string;
  } catch (err) {
    console.error(JSON.stringify({ fn: "connect-whs", event: "attempt_insert_failed", detail: String(err) }));
    return null;
  }
}

async function finishAttempt(
  admin: SupabaseClient,
  attemptId: string | null,
  fields: {
    outcome: "success" | "failure";
    error_code?: string | null;
    failure_reason?: string | null;
    eg_status?: number | null;
    connection_id?: string | null;
    duration_ms: number;
  },
): Promise<void> {
  if (!attemptId) return;
  try {
    await admin
      .from("whs_connect_attempts")
      .update({
        outcome: fields.outcome,
        error_code: fields.error_code ?? null,
        failure_reason: fields.failure_reason ? String(fields.failure_reason).slice(0, 500) : null,
        eg_status: fields.eg_status ?? null,
        connection_id: fields.connection_id ?? null,
        duration_ms: fields.duration_ms,
        finished_at: new Date().toISOString(),
      })
      .eq("id", attemptId);
  } catch (err) {
    console.error(JSON.stringify({ fn: "connect-whs", event: "attempt_update_failed", detail: String(err) }));
  }
}

Deno.serve(async (req) => {
  const runId = crypto.randomUUID().slice(0, 8);
  const startedAt = Date.now();

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    logLine("warn", runId, "rejected", { reason: "method_not_allowed", method: req.method });
    return errResponse({ ok: false, error_code: "invalid_request", message: "POST only" }, 405);
  }

  // 1. Authenticate the Clbhouz user
  const user = await getAuthenticatedUser(req);
  if (!user) {
    logLine("error", runId, "outcome", { ok: false, error_code: "not_authenticated", ms: Date.now() - startedAt });
    return errResponse({ ok: false, error_code: "not_authenticated", message: "Sign in to clbhouz first" }, 401);
  }

  // ATTEMPT line — user id only, never the membership number or password.
  logLine("info", runId, "attempt", { user_id: user.id, provider: "england_golf" });


  const admin = adminClient();
  // The member's own attempt. While an in-session retry is running, attemptId
  // points at that retry's row and attemptStartedAt at when it began.
  // The body is read once, here, so the row the permission step opened for
  // this tap can be carried on rather than a second row written. An
  // unreadable body is still reported as before, at step 2.
  const rawBody = await req.text().catch(() => null);
  let sentAttemptId: unknown = null;
  try { sentAttemptId = (JSON.parse(rawBody ?? "") as { attempt_id?: unknown })?.attempt_id ?? null; } catch { /* reported at step 2 */ }
  const adoptedAttemptId = await adoptConnectAttempt(admin, user.id, sentAttemptId, Date.now());
  // The row opened at tap time carries a "waiting for details" note; the
  // details are here now, so the note comes off. It reads 'started' throughout.
  if (adoptedAttemptId) await noteAttemptReachedDetails(admin, adoptedAttemptId);
  const tapAttemptId = adoptedAttemptId ?? await recordAttempt(admin, user.id);
  let attemptId = tapAttemptId;
  let attemptStartedAt = startedAt;
  let sessionRetries = 0;

  /**
   * The single failure exit. Logs the OUTCOME line at error level and writes the
   * reason onto the attempt row before returning the member-facing error.
   */
  let submittedShape: MembershipShape | null = null;
  const fail = async (
    errorCode: ConnectError["error_code"],
    message: string,
    status: number,
    reason: string,
    egStatus: number | null = null,
  ): Promise<Response> => {
    const ms = Date.now() - startedAt;
    // Shape only — never the membership number itself, never the password.
    logLine("error", runId, "outcome", {
      ok: false,
      user_id: user.id,
      error_code: errorCode,
      reason,
      eg_status: egStatus,
      ms,
      ...(submittedShape ?? {}),
    });
    await finishAttempt(admin, attemptId, {
      outcome: "failure",
      error_code: errorCode,
      failure_reason: sessionRetries > 0 && attemptId === tapAttemptId
        ? `${reason} (after ${sessionRetries} in-session retries)`
        : reason,
      eg_status: egStatus,
      duration_ms: Date.now() - attemptStartedAt,
    });
    return errResponse({ ok: false, error_code: errorCode, message }, status);
  };

  // A password stored in the vault that no connection row holds yet. Set when
  // it is stored, cleared once a connection holds it or it has been destroyed,
  // so an unexpected throw in between cannot leave it behind.
  let unsavedSecretId: string | null = null;

  try {
    // 2. Parse request body
    let body: ConnectRequest;
    try {
      body = JSON.parse(rawBody ?? "");
    } catch {
      return await fail("invalid_request", "Invalid JSON body", 400, "malformed json body");
    }
    submittedShape = membershipShape(body?.membership_number);
    // Trim before anything uses it: a pasted trailing space is invisible to the member.
    if (typeof body.membership_number === "string") {
      body.membership_number = body.membership_number.trim();
    }
    if (!body.membership_number || !body.password) {
      return await fail(
        "invalid_request",
        "membership_number and password are required",
        400,
        "missing membership_number or password",
      );
    }

    // 3. Check the user isn't already actively connected. We use a soft-delete
    //    pattern (deleted_at timestamp) so disconnected users keep their scores
    //    for leaderboard preservation. Only an ACTIVE (deleted_at IS NULL) row
    //    counts as "already connected". A soft-deleted row will be revived in
    //    step 7 below.
    const { data: existing } = await admin
      .from("whs_connections")
      .select("id, passport_id, vault_secret_id")
      .eq("user_id", user.id)
      .eq("provider", "england_golf")
      .is("deleted_at", null)
      .maybeSingle();
    // An active connection is no longer refused. Signing in again is how a
    // member whose England Golf password changed gets syncing back, so the
    // saved password is replaced in place further down (step 6b) once England
    // Golf has accepted the new one for the SAME golfer.

    // Also check for a soft-deleted row we'll revive later
    const { data: softDeleted } = await admin
      .from("whs_connections")
      .select("id")
      .eq("user_id", user.id)
      .eq("provider", "england_golf")
      .not("deleted_at", "is", null)
      .maybeSingle();

    // 3b. Consent, for a NEW connection only (a first connect, or connecting
    //     again after a disconnect). The row was written when the member tapped
    //     Connect on the consent screen, before this request existed; it is read
    //     back and checked here, before the member's password goes anywhere.
    //     "Sign in again" on a live connection is the same connection and takes
    //     no new consent.
    //     WHS_CONSENT_REQUIRED=1 makes the row compulsory: no new connection is
    //     created without one. Until it is set, a request without a consent row
    //     connects as before. A request that DOES name a row is always held to
    //     the rules.
    let consentId: string | null = null;
    // True when the row was found for the member rather than named by the app.
    let consentFound = false;
    if (!existing) {
      const consentRequired = Deno.env.get("WHS_CONSENT_REQUIRED") === "1";
      if (body.consent_id != null) {
        const sentId = typeof body.consent_id === "string" && CONSENT_UUID.test(body.consent_id) ? body.consent_id : null;
        const refusal = sentId
          ? consentRowRefusal(await readConsentRecord(admin, sentId), user.id, Date.now())
          : "consent id unreadable";
        if (refusal) {
          return await fail("consent_required", "Please tick the box before connecting.", 400, `consent refused: ${refusal}`);
        }
        consentId = sentId;
      } else {
        // No row was named. If the member has one waiting (the app lost its id
        // between the two screens), it is the one this connection is tied to.
        consentId = await findPendingConsent(admin, user.id, Date.now());
        consentFound = consentId !== null;
        if (!consentId && consentRequired) {
          return await fail("consent_required", "Please tick the box before connecting.", 400, "consent refused: none recorded");
        }
      }
    }

    // 4. Authenticate with England Golf
    let egToken: string;
    let passportId: number;
    try {
      // In-session ladder: a transient/5xx sign-in failure is tried again after
      // 2s, 5s, 15s and 25s while the member watches. Never on 401/403 (a
      // refusal stops it at once) and never after this step, because later
      // steps write data. Each retry gets its own attempt row.
      const auth = await withSessionLadder(
        () => egAuth(body.membership_number, body.password),
        classify,
        {
          onRetry: async (rung, c) => {
            sessionRetries = rung;
            logLine("warn", runId, "eg_auth_retry", { user_id: user.id, rung, status: c.status, kind: c.kind });
            if (!tapAttemptId) return;
            const next = await recordAttempt(admin, user.id, { of: tapAttemptId, rung });
            // The retry row could not be written (logged as attempt_insert_failed):
            // keep writing to the row already open rather than lose the attempt.
            if (!next) return;
            await finishAttempt(admin, attemptId, {
              outcome: "failure",
              error_code: "eg_unavailable",
              failure_reason: `eg ${c.kind}: ${c.detail ?? ""}`,
              eg_status: c.status,
              duration_ms: Date.now() - attemptStartedAt,
            });
            attemptId = next;
            attemptStartedAt = Date.now();
          },
        },
      );
      egToken = auth.token;
      passportId = auth.decoded.passportId;
      logLine("info", runId, "eg_auth", { user_id: user.id, status: 200, kind: "ok" });
    } catch (err) {
      const c = classify(err);
      logLine("error", runId, "eg_auth", {
        user_id: user.id,
        status: c.status,
        kind: c.kind,
        detail: c.detail.slice(0, 300),
        // What EG returns on an auth 401 is unknown for client-token vs
        // credential rejection; logged so a second signal can be added later.
        // Not branched on.
        ...(c.kind === "auth_failed" && err instanceof EgApiError
          ? { upstream_body: (err.upstreamBody ?? "").slice(0, 500) }
          : {}),
      });
      if (c.kind === "preauth_expired") {
        return await fail(
          "eg_connection_refreshing",
          "We're doing some maintenance on the handicap connection. Please try again shortly.",
          503,
          `eg preauth expired: ${c.detail}`,
          c.status,
        );
      }
      if (c.kind === "auth_failed") {
        return await fail(
          "eg_auth_failed",
          "England Golf didn't accept those details. Check your membership number and password, then try again.",
          401,
          `eg auth rejected: ${c.detail}`,
          c.status,
        );
      }
      if (c.kind === "transient_error" || c.kind === "rate_limited" || c.kind === "timeout") {
        return await fail(
          "eg_unavailable",
          "England Golf is temporarily unreachable. Please try again in a few minutes.",
          503,
          `eg ${c.kind}: ${c.detail}`,
          c.status,
        );
      }
      return await fail(
        "internal_error",
        "Something went wrong connecting to England Golf",
        500,
        `eg auth ${c.kind}: ${c.detail}`,
        c.status,
      );
    }

    // 4b. Signing in again never moves a connection to another golfer.
    if (existing && Number(existing.passport_id) !== Number(passportId)) {
      return await fail(
        "account_mismatch",
        "Those details belong to a different England Golf account. Disconnect first to connect a different one.",
        409,
        `sign-in again reached a different golfer than connection ${existing.id}`,
      );
    }

    // 5. Fetch user details (handicap index, name, club)
    let userDetails;
    try {
      userDetails = await egGetUserDetails(egToken);
      logLine("info", runId, "eg_user_details", {
        user_id: user.id,
        status: 200,
        has_handicap: Number.isFinite(userDetails.HandicapIndex),
      });
    } catch (err) {
      const c = classify(err);
      logLine("error", runId, "eg_user_details", {
        user_id: user.id,
        status: c.status,
        kind: c.kind,
        detail: c.detail.slice(0, 300),
      });
      return await fail(
        "eg_unavailable",
        "Authenticated but couldn't fetch profile. Please try again.",
        503,
        `eg user-details ${c.kind}: ${c.detail}`,
        c.status,
      );
    }

    // 6. Store the password in Vault
    let vaultSecretId: string;
    try {
      vaultSecretId = await storeVaultSecret(
        admin,
        body.password,
        `WHS credential for Clbhouz user ${user.id} / passport ${passportId}`,
      );
    } catch (err) {
      const c = classify(err);
      return await fail(
        "internal_error",
        "Couldn't securely store credentials. Please try again.",
        500,
        `vault store failed: ${c.detail}`,
      );
    }

    unsavedSecretId = vaultSecretId;

    // 6b. Signing in again: point the live connection at the new password,
    //     clear the failure state so the next sweep picks it up, then destroy
    //     the old password. Nothing else about the connection changes and no
    //     import is re-run.
    if (existing) {
      const { error: swapErr } = await admin
        .from("whs_connections")
        .update({
          membership_number: body.membership_number,
          vault_secret_id: vaultSecretId,
          last_sync_status: null,
          last_sync_error: null,
          consecutive_failures: 0,
          next_sync_after: null,
        })
        .eq("id", existing.id)
        .eq("user_id", user.id);
      if (swapErr) {
        if (!(await deleteVaultSecret(admin, vaultSecretId, "connect-whs:swap-rollback"))) await recordPasswordDeletion(admin, { vaultSecretId, userId: user.id, source: "connect-rollback" });
        unsavedSecretId = null;
        return await fail(
          "internal_error",
          "Couldn't save your new sign-in. Please try again.",
          500,
          `credential swap failed: ${swapErr.message}`,
        );
      }
      unsavedSecretId = null;
      if (existing.vault_secret_id) {
        if (!(await deleteVaultSecret(admin, existing.vault_secret_id as string, "connect-whs:swap-old"))) await recordPasswordDeletion(admin, { vaultSecretId: existing.vault_secret_id as string, userId: user.id, source: "connect-swap" });
      }
      const ms = Date.now() - startedAt;
      await finishAttempt(admin, attemptId, { outcome: "success", connection_id: existing.id, duration_ms: Date.now() - attemptStartedAt });
      logLine("info", runId, "outcome", { ok: true, user_id: user.id, connection_id: existing.id, signed_in_again: true, ms });
      const again: ConnectSuccess = {
        ok: true,
        connection_id: existing.id,
        passport_id: passportId,
        name: userDetails.Name,
        handicap_index: userDetails.HandicapIndex,
        home_club: userDetails.Clubs?.[0]?.Name ?? null,
        scores_imported: 0,
        friends_imported: 0,
      };
      return Response.json(again, { status: 200, headers: CORS_HEADERS });
    }

    // 7. Insert or revive the connection row.
    //    - If a soft-deleted row exists (from a prior disconnect), revive it by
    //      clearing deleted_at and updating the credential fields. This keeps the
    //      same row id so historical whs_scores / whs_friends / whs_handicap_snapshots
    //      remain attached (no cascade-delete loss).
    //    - Otherwise insert a fresh row.
    let connection: { id: string } | null;
    let insertErr: { message: string } | null = null;

    if (softDeleted) {
      const { data, error } = await admin
        .from("whs_connections")
        .update({
          passport_id: passportId,
          membership_number: body.membership_number,
          vault_secret_id: vaultSecretId,
          deleted_at: null,
          last_sync_status: null,
          last_sync_error: null,
          consecutive_failures: 0,
          initial_sync_complete: false,
          next_sync_after: null,
        })
        .eq("id", softDeleted.id)
        .select("id")
        .single();
      connection = data;
      insertErr = error;
    } else {
      const { data, error } = await admin
        .from("whs_connections")
        .insert({
          user_id: user.id,
          provider: "england_golf",
          passport_id: passportId,
          membership_number: body.membership_number,
          vault_secret_id: vaultSecretId,
        })
        .select("id")
        .single();
      connection = data;
      insertErr = error;
    }

    if (insertErr || !connection) {
      // The connection was not saved, so nothing refers to the password just
      // stored: destroy it through the vault's own delete (three tries, logged
      // by id if it will not go). The vault schema is not reachable as a table
      // from here, so a table delete would do nothing and say nothing.
      if (!(await deleteVaultSecret(admin, vaultSecretId, "connect-whs:save-rollback"))) await recordPasswordDeletion(admin, { vaultSecretId, userId: user.id, source: "connect-rollback" });
      unsavedSecretId = null;
      return await fail(
        "internal_error",
        `Couldn't save the connection: ${insertErr?.message ?? "unknown"}`,
        500,
        `connection ${softDeleted ? "revive" : "insert"} failed: ${insertErr?.message ?? "no row returned"}`,
      );
    }

    unsavedSecretId = null;

    // 7b. Tie the recorded consent to this connection. A connection never
    //     stands without its record: if the link fails, the connection is put
    //     back as it was and the stored password destroyed, before anything is
    //     fetched. The consent row itself is never removed: the member consented,
    //     and a failed connection is a separate matter.
    if (consentId) {
      const consentErr = await linkConsentRecord(admin, consentId, user.id, connection.id);
      // A row the app did not name is tied on a best-effort basis while the
      // record is not compulsory: the connection stands as it would have
      // before, and the miss is logged.
      if (consentErr && consentFound && Deno.env.get("WHS_CONSENT_REQUIRED") !== "1") {
        logLine("error", runId, "consent_link_missed", { user_id: user.id, consent_id: consentId, detail: consentErr });
      } else if (consentErr) {
        if (softDeleted) {
          await admin
            .from("whs_connections")
            .update({ deleted_at: new Date().toISOString(), vault_secret_id: null })
            .eq("id", connection.id)
            .eq("user_id", user.id);
        } else {
          await admin.from("whs_connections").delete().eq("id", connection.id).eq("user_id", user.id);
        }
        if (!(await deleteVaultSecret(admin, vaultSecretId, "connect-whs:consent-rollback"))) await recordPasswordDeletion(admin, { vaultSecretId, userId: user.id, source: "connect-rollback" });
        return await fail(
          "internal_error",
          "Something went wrong on our side. Please try again in a moment.",
          500,
          `consent link failed: ${consentErr}`,
        );
      }
    }

    // 7c. The profile's connected flag. Disconnect clears it in code (a soft
    //     delete never reaches the database's own flag sync), so a revived
    //     connection sets it back here. Non-fatal.
    try {
      await admin.from("user_profiles").update({ eg_app_connected: true }).eq("id", user.id);
    } catch (_err) { /* the database's own sync still applies on a fresh row */ }

    // 8. Initial sync (handicap snapshot + scores + friends)
    let syncResult: SyncResult = { scoresImported: 0, friendsImported: 0, scoresRejected: 0, firstRejectedUid: null };
    try {
      syncResult = await runInitialSync(
        admin,
        { id: connection.id, user_id: user.id, passport_id: passportId },
        egToken,
      );
    } catch (err) {
      logLine("error", runId, "initial_sync_failed", {
        user_id: user.id,
        connection_id: connection.id,
        detail: classify(err).detail.slice(0, 300),
      });
      // Non-fatal — connection is saved, sync worker will retry. The core never
      // reached its index write, so keep the pre-Addendum-13 behaviour: the
      // profile still shows the index read at step 6.
      const idx = coerceHandicapIndex(userDetails.HandicapIndex);
      if (idx != null) {
        try {
          await syncProfileHandicapIndex(admin, connection.id, idx);
        } catch (e) {
          logLine("warn", runId, "profile_handicap_write_failed", {
            user_id: user.id, connection_id: connection.id, detail: classify(e).detail.slice(0, 300),
          });
        }
      }
    }

    // 8b. The profile index is written by the core inside runInitialSync
    //     (released inline), so there is no separate write here.

    // 9. Success payload
    const success: ConnectSuccess = {
      ok: true,
      connection_id: connection.id,
      passport_id: passportId,
      name: userDetails.Name,
      handicap_index: userDetails.HandicapIndex,
      home_club: userDetails.Clubs?.[0]?.Name ?? null,
      scores_imported: syncResult.scoresImported,
      friends_imported: syncResult.friendsImported,
    };

    // 10. Fire-and-forget: trigger backfill-whs-holes chain to populate hole
    //     data for the historical scores we just imported. Uses the calling
    //     user's JWT so backfill authenticates as them. Chain runs over the
    //     next 30-60s in the background; cron is the safety net.
    try {
      const projectUrl = Deno.env.get("SUPABASE_URL")!;
      const userAuthHeader = req.headers.get("Authorization");
      const apiKey = req.headers.get("apikey");
      if (userAuthHeader && apiKey) {
        fetch(`${projectUrl}/functions/v1/backfill-whs-holes`, {
          method: "POST",
          headers: {
            "Authorization": userAuthHeader,
            "apikey": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ chain_position: 0 }),
        }).catch((e) => {
          logLine("warn", runId, "backfill_spawn_failed", { user_id: user.id, detail: String(e).slice(0, 200) });
        });
      }
    } catch (e) {
      logLine("warn", runId, "backfill_setup_failed", { user_id: user.id, detail: String(e).slice(0, 200) });
    }

    const ms = Date.now() - startedAt;
    await finishAttempt(admin, attemptId, {
      outcome: "success",
      connection_id: connection.id,
      duration_ms: Date.now() - attemptStartedAt,
    });
    // OUTCOME line — final statement of the run.
    logLine("info", runId, "outcome", {
      ok: true,
      user_id: user.id,
      connection_id: connection.id,
      scores_imported: syncResult.scoresImported,
      scores_rejected: syncResult.scoresRejected,
      friends_imported: syncResult.friendsImported,
      ms,
    });
    return Response.json(success, { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    // Nothing may escape the handler unlogged — an unhandled throw was the exact
    // shape of the silent 18:35-18:40 failures.
    const c = classify(err);
    if (unsavedSecretId) {
      try { if (!(await deleteVaultSecret(admin, unsavedSecretId, "connect-whs:unhandled-rollback"))) await recordPasswordDeletion(admin, { vaultSecretId: unsavedSecretId, userId: null, source: "connect-rollback" }); } catch (_e) { /* logged by id inside */ }
    }
    return await fail("internal_error", "Something went wrong connecting to England Golf", 500, `unhandled ${c.kind}: ${c.detail}`);
  }
});
