// supabase/functions/sync-whs-due/syncConnection.ts
//
// Legacy sweep per-connection POLICY (Addendum 13). Round fetch and storage
// are _shared/whs-fetch-core.ts and nothing else; this file owns only what the
// caller is entitled to decide: credential decryption and sign-in, the
// preauth_expired rule (row left exactly as it was), error-to-status mapping,
// backoff (markFailure / computeNextSyncAfter, deliberately a separate copy in
// whs-sync-worker), partial detection, the handicap snapshot,
// the drain hole pass, the course_analytics_updated push,
// and initial_sync_complete, set only after a successful scores fetch.

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  egAuth,
  EgApiError,
  type EgErrorKind,
  insertHandicapSnapshotIfChanged,
  decryptVaultSecret,
} from "../_shared/eg-api.ts";
import { fetchAndUpsertRounds, enrichPendingHoles, HISTORY_PAGE } from "../_shared/whs-fetch-core.ts";
import { maybeEnqueueAnalyticsPush } from "../_shared/course-analytics-push.ts";

const TAG = "sync-whs-due";
const DRAIN_HOLES = 50;

// Configuration
const DEFAULT_SYNC_INTERVAL_HOURS = 4;    // defer < cron tick (6h) so it cannot drift past the due window
export const MAX_CONSECUTIVE_FAILURES = 50;      // give up after this many in a row.
                                          // High because pre-auth token expiry
                                          // causes simultaneous failures on all
                                          // connections, and the 6h cron cadence
                                          // means we can accrue 4 failures/day.

export interface ConnectionRow {
  id: string;
  user_id: string;
  passport_id: number;
  membership_number: string;
  vault_secret_id: string;
  consecutive_failures: number;
  initial_sync_complete: boolean | null;
}

export interface SyncResult {
  historyFetch?: boolean;
  connectionId: string;
  ok: boolean;
  status: string;
  scoresUpserted?: number;
  scoresRejected?: number;
  friendsUpserted?: number;
  handicapChanged?: boolean;
  holesEnriched?: number;
  newRoundsImported?: number;
  analyticsPushEnqueued?: boolean;
  error?: string;
}


/**
 * Compute the next sync time given current state.
 * - On success: now + 6h
 * - On any failure: exponential backoff, capped at 24h
 *
 * NOTE: All failure modes (including auth_failed) use the same backoff.
 * This is intentional: the most common cause of auth_failed is our shared
 * EG_PREAUTH_TOKEN being expired (a system issue, not a user-credential
 * issue) — when that happens, every connection 401s simultaneously, and
 * they all need to retry on the next cron run after we refresh the token.
 * A long exile would block automatic recovery.
 *
 * If a user's stored credentials are genuinely invalid (rare), they'll
 * plateau at 24h retries and the MAX_CONSECUTIVE_FAILURES gate will
 * eventually stop them.
 */
export function computeNextSyncAfter(
  status: "ok" | Exclude<EgErrorKind, "preauth_expired">,
  consecutiveFailures: number,
): string {
  const now = Date.now();
  if (status === "ok") {
    return new Date(now + DEFAULT_SYNC_INTERVAL_HOURS * 3600_000).toISOString();
  }
  // All failure modes: exp backoff in minutes — 5, 10, 20, 40, 80, 160, 320 → cap at 1440 (24h)
  const minutes = Math.min(5 * Math.pow(2, consecutiveFailures), 24 * 60);
  return new Date(now + minutes * 60_000).toISOString();
}

export async function syncOneConnection(
  admin: SupabaseClient,
  conn: ConnectionRow,
  drain = false,
): Promise<SyncResult> {
  const stampReleased = true; // the sweep always releases inline
  const result: SyncResult = { connectionId: conn.id, ok: false, status: "unknown_error" };

  let password: string;
  try {
    password = await decryptVaultSecret(admin, conn.vault_secret_id);
  } catch (err) {
    console.error(`[${TAG}] decrypt failed for ${conn.id}:`, err);
    result.status = "internal_error";
    result.error = err instanceof Error ? err.message : String(err);
    await markFailure(admin, conn, "unknown_error", result.error);
    return result;
  }

  let token: string;
  try {
    token = (await egAuth(conn.membership_number, password)).token;
  } catch (err) {
    // A lapsed pre-auth token is OURS: no markFailure, no consecutive_failures,
    // no last_sync_status, no last_synced_at. The row stays exactly as it was.
    if (err instanceof EgApiError && err.kind === "preauth_expired") {
      result.status = "preauth_expired";
      result.error = err.message;
      return result;
    }
    if (err instanceof EgApiError) {
      if (err.kind === "auth_failed") {
        console.warn(JSON.stringify({ fn: TAG, event: "eg_auth", kind: "auth_failed", conn: conn.id, upstream_body: (err.upstreamBody ?? "").slice(0, 500) }));
      }
      result.status = err.kind;
      result.error = err.message;
      await markFailure(admin, conn, err.kind as Exclude<EgErrorKind, "preauth_expired">, err.message);
      return result;
    }
    result.status = "unknown_error";
    result.error = err instanceof Error ? err.message : String(err);
    await markFailure(admin, conn, "unknown_error", result.error);
    return result;
  }

  let core: Awaited<ReturnType<typeof fetchAndUpsertRounds>>;
  try {
    core = await fetchAndUpsertRounds(admin, conn, token, stampReleased);
  } catch (err) {
    // User details failed: nothing was written.
    if (err instanceof EgApiError) {
      result.status = err.kind;
      result.error = err.message;
      await markFailure(admin, conn, err.kind as Exclude<EgErrorKind, "preauth_expired">, err.message);
      return result;
    }
    result.status = "transient_error";
    result.error = err instanceof Error ? err.message : String(err);
    await markFailure(admin, conn, "transient_error", result.error);
    return result;
  }

  const historyFetch = core.pageSize === HISTORY_PAGE;
  result.historyFetch = historyFetch;
  console.log(JSON.stringify({ fn: TAG, event: historyFetch ? "scores_fetch_history" : "scores_fetch_latest", page_size: core.pageSize, conn: conn.id }));

  // Snapshot only when the index is visible now. Deferred: the worker's caller
  // parks the index on the queue row and whs-release writes profile + snapshot.
  let handicapChanged = false;
  if (stampReleased && core.handicapIndex != null) {
    handicapChanged = await insertHandicapSnapshotIfChanged(admin, conn.id, core.handicapIndex);
  }

  let holesEnriched = core.holesEnriched;
  if (drain) holesEnriched += await enrichPendingHoles(admin, conn, token, DRAIN_HOLES);

  let analyticsPushEnqueued = false;
  // Skip on the first-ever sync: the member is already looking at their analytics.
  if (core.newRows.length > 0 && conn.initial_sync_complete === true) {
    try {
      analyticsPushEnqueued = await maybeEnqueueAnalyticsPush(admin, conn, core.newRows);
    } catch (err) {
      console.error(`[${TAG}] analytics push failed for ${conn.id} (non-fatal):`, err);
    }
  }

  // Partial: a run is "ok" only when every upstream call succeeded AND every
  // score row stored. A partial does NOT increment consecutive_failures and
  // does NOT hold back next_sync_after.
  const scoreUpsert = core.scoreUpsert;
  const partialReasons: string[] = [];
  if (!core.scoresFetched) partialReasons.push("list-scores failed");
  if (!core.friendsFetched) partialReasons.push("list-friends failed");
  if (scoreUpsert.rejected > 0) {
    partialReasons.push(`${scoreUpsert.rejected} score row(s) rejected, first uid=${scoreUpsert.failures[0]?.whsScoreUid ?? "unknown"}`);
  }
  const isPartial = partialReasons.length > 0;
  const partialError = isPartial ? partialReasons.join("; ").slice(0, 500) : null;

  await admin
    .from("whs_connections")
    .update({
      last_synced_at: new Date().toISOString(),
      last_sync_status: isPartial ? "partial" : "ok",
      last_sync_error: partialError,
      consecutive_failures: 0,
      next_sync_after: computeNextSyncAfter("ok", 0),
      // Addendum 13 condition one: only a successful scores fetch completes the
      // initial import, so a failed history page is retried at 300 next run.
      ...(core.scoresFetched ? { initial_sync_complete: true } : {}),
    })
    .eq("id", conn.id);

  if (isPartial) console.warn(`[${TAG}] partial for ${conn.id}: ${partialError}`);

  result.ok = true;
  result.status = isPartial ? "partial" : "ok";
  if (partialError) result.error = partialError;
  result.scoresUpserted = scoreUpsert.written;
  result.scoresRejected = scoreUpsert.rejected;
  result.friendsUpserted = core.friendsUpserted;
  result.handicapChanged = handicapChanged;
  result.holesEnriched = holesEnriched;
  result.newRoundsImported = core.newRows.length;
  result.analyticsPushEnqueued = analyticsPushEnqueued;
  return result;
}

export async function markFailure(
  admin: SupabaseClient,
  conn: ConnectionRow,
  status: Exclude<EgErrorKind, "preauth_expired">,
  errorMessage: string,
): Promise<void> {
  const newFailureCount = conn.consecutive_failures + 1;
  await admin
    .from("whs_connections")
    .update({
      last_sync_status: status,
      last_sync_error: errorMessage.slice(0, 500),
      consecutive_failures: newFailureCount,
      next_sync_after: computeNextSyncAfter(status, newFailureCount),
    })
    .eq("id", conn.id);
}
