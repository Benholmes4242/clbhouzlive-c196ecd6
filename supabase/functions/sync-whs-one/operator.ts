// supabase/functions/sync-whs-one/operator.ts
//
// The operator path of sync-whs-one (Ben, 23 Dec 2026).
//
// Reached ONLY when index.ts found no member session. A caller presenting the
// secret held in Supabase Vault (name sync_whs_one_secret) may name a member in
// the body, and that member's connection is synced straight away, with no
// one-hour rule. This is the one ruled exception to "the member comes from the
// verified session, never the request", and it is bounded here:
//  - the secret is read from the vault on every call, through the database
//    function get_sync_whs_one_secret; it is in no file and no environment;
//  - it is compared whole, in constant time (both sides hashed first);
//  - a wrong secret gets a log line and the same 401 as no sign-in;
//  - every call with a right secret is written to whs_operator_sync_log before
//    anything else happens, and no record means no sync;
//  - a parked, deleted or missing connection says so and fetches nothing.
//  - what the operator sent is never stored as it came: any long unbroken run of
//    letters, digits, + / _ or = (a key, a token, a hash) is replaced before the
//    record is written. A length cap alone would let a 64-character secret through.
// This file has no Deno or URL import so the tests can run it as it is.

import { createHash, timingSafeEqual } from "node:crypto";
import { isParked } from "../_shared/whsSyncParking.ts";

export const SECRET_HEADER = "x-sync-secret";
export const SECRET_READ = "get_sync_whs_one_secret";
export const LOG_TABLE = "whs_operator_sync_log";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CONNECTION_COLUMNS =
  "id, user_id, passport_id, membership_number, vault_secret_id, consecutive_failures, initial_sync_complete, last_sync_status, last_synced_at, last_attempted_at";

export interface SyncRunResult {
  status: number;
  body: Record<string, unknown>;
  /** Rounds not held before this run; null when the fetch did not finish. */
  newRounds: number | null;
}
// deno-lint-ignore no-explicit-any
type Admin = any;
// deno-lint-ignore no-explicit-any
export type RunSync = (admin: Admin, conn: any) => Promise<SyncRunResult>;

/** Whole-string, constant-time: both sides become 32-byte digests first. */
export function sameSecret(provided: string, expected: string): boolean {
  return timingSafeEqual(
    createHash("sha256").update(provided).digest(),
    createHash("sha256").update(expected).digest(),
  );
}

const OUTCOME_BY_ERROR: Record<string, string> = {
  eg_connection_refreshing: "token_refreshing",
  credentials_invalid: "credentials_invalid",
  eg_unavailable: "eg_unavailable",
  decrypt_failed: "decrypt_failed",
  sync_failed: "sync_failed",
};
const MESSAGE: Record<string, string> = {
  invalid_user_id: "user_id is missing or is not a member id. Nothing was done.",
  no_connection: "That member has no England Golf connection. Nothing was fetched.",
  deleted: "That member's England Golf connection has been deleted. Nothing was fetched.",
  parked: "That member's connection is parked (sync stopped until they reconnect). Nothing was fetched.",
  token_refreshing: "England Golf did not accept our token yet. Nothing was written; try again shortly.",
  credentials_invalid: "England Golf refused this member's stored details. The connection is now marked auth_failed.",
  eg_unavailable: "England Golf did not answer. Nothing was written.",
  decrypt_failed: "The member's stored password could not be read. Nothing was fetched.",
  sync_failed: "The sync started but did not finish. The connection was not marked ok.",
};

/** A run this long with no break is a key or token, not a mistyped member id
 *  (the longest unbroken run in a member id is 12). */
const LONG_RUN = /[A-Za-z0-9+/_=]{20,}/g;
export const REDACTED = "[redacted]";
export function redactLongRuns(text: string): string {
  return text.replace(LONG_RUN, REDACTED);
}

function say(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2) + "\n", {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
function log(event: string, extra: Record<string, unknown> = {}) {
  console.warn(JSON.stringify({ fn: "sync-whs-one", path: "operator", event, ...extra }));
}

/**
 * Returns null when the caller is not an operator (no secret header, or a
 * wrong one): index.ts then answers not_authenticated, exactly as before.
 * Otherwise returns the reply.
 */
export async function operatorSync(
  req: Request,
  makeAdmin: () => Admin,
  runSync: RunSync,
): Promise<Response | null> {
  const provided = req.headers.get(SECRET_HEADER);
  if (provided === null) return null;

  const admin = makeAdmin();
  const { data: expected, error: readErr } = await admin.rpc(SECRET_READ);
  if (readErr || typeof expected !== "string" || expected.length === 0) {
    log("secret_unreadable");
    return say({ ran: false, message: "The operator secret could not be read from the vault. Nothing was done." }, 500);
  }
  if (!sameSecret(provided, expected)) {
    log("secret_refused");
    return null;
  }

  // From here the caller is the operator. The body is read once, for one field.
  let raw: unknown;
  try {
    const parsed = await req.json();
    raw = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>).user_id : undefined;
  } catch {
    raw = undefined;
  }
  const requested = typeof raw === "string" && UUID.test(raw) ? raw.toLowerCase() : null;

  // The record comes first: no record, no sync.
  const { data: row, error: openErr } = await admin
    .from(LOG_TABLE)
    .insert({ requested_user_id: requested, outcome: "started" })
    .select("id")
    .single();
  if (openErr || !row?.id) {
    log("record_failed");
    return say({ ran: false, message: "This call could not be recorded, so nothing was done." }, 500);
  }

  const close = async (
    outcome: string,
    extra: { connection_id?: string | null; new_rounds?: number | null; last_sync_status?: string | null; detail?: string | null } = {},
  ) => {
    const { error } = await admin
      .from(LOG_TABLE)
      .update({ finished_at: new Date().toISOString(), outcome, ...extra })
      .eq("id", row.id);
    if (error) log("record_close_failed", { record: row.id, outcome });
  };
  const stop = async (outcome: string, status: number, extra: Parameters<typeof close>[1] = {}) => {
    await close(outcome, extra);
    return say({ ran: false, new_rounds: null, last_sync_status: extra.last_sync_status ?? null, outcome, message: MESSAGE[outcome] }, status);
  };

  if (!requested) {
    const sent = raw === undefined ? "(none)" : (typeof raw === "string" ? raw : JSON.stringify(raw)) ?? "(unreadable)";
    return stop("invalid_user_id", 400, { detail: redactLongRuns(String(sent)).slice(0, 200) });
  }

  const { data: conn, error: connErr } = await admin
    .from("whs_connections")
    .select(CONNECTION_COLUMNS)
    .eq("user_id", requested)
    .eq("provider", "england_golf")
    .is("deleted_at", null)
    .maybeSingle();
  if (connErr) return stop("sync_failed", 500, { detail: "connection read failed" });
  if (!conn) {
    const { data: gone, error: goneErr } = await admin
      .from("whs_connections")
      .select("id")
      .eq("user_id", requested)
      .eq("provider", "england_golf")
      .not("deleted_at", "is", null)
      .limit(1);
    if (goneErr) return stop("sync_failed", 500, { detail: "connection read failed" });
    return gone && gone.length > 0
      ? stop("deleted", 409, { connection_id: gone[0].id })
      : stop("no_connection", 404);
  }
  if (isParked(conn.last_sync_status)) {
    return stop("parked", 409, { connection_id: conn.id, last_sync_status: conn.last_sync_status });
  }

  // No one-hour rule here: this is a deliberate act straight after a new token.
  let result: SyncRunResult;
  try {
    result = await runSync(admin, conn);
  } catch {
    result = { status: 500, body: { ok: false, error: "sync_failed" }, newRounds: null };
  }

  // What the connection says now, read back rather than assumed.
  const { data: after } = await admin
    .from("whs_connections")
    .select("last_sync_status")
    .eq("id", conn.id)
    .maybeSingle();
  const lastSyncStatus: string | null = after?.last_sync_status ?? null;

  if (result.status === 200 && result.body.ok === true) {
    const n = result.newRounds ?? 0;
    await close("synced", { connection_id: conn.id, new_rounds: n, last_sync_status: lastSyncStatus });
    return say({
      ran: true,
      new_rounds: n,
      last_sync_status: lastSyncStatus,
      outcome: "synced",
      message: `Sync ran. ${n} new round${n === 1 ? "" : "s"}.`,
    });
  }
  const outcome = OUTCOME_BY_ERROR[String(result.body.error)] ?? "sync_failed";
  return stop(outcome, result.status >= 400 ? result.status : 500, { connection_id: conn.id, last_sync_status: lastSyncStatus });
}
