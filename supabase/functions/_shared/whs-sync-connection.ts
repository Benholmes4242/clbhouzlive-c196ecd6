// supabase/functions/_shared/whs-sync-connection.ts
//
// THE single-connection England Golf sync, extracted from sync-whs-due so the
// legacy sweep and the nightly worker share one copy (WHS daily queue brief,
// Phase B). Behaviour for release "now" is byte-for-byte the old sweep path.

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { courseAnalyticsUpdated } from "./pushCopy.ts";
import {
  egAuth,
  egGetUserDetails,
  egListScores,
  egListFriends,
  EgApiError,
  type EgErrorKind,
  insertHandicapSnapshotIfChanged,
  syncProfileHandicapIndex,
  upsertScores,
  upsertFriends,
  decryptVaultSecret,
  enrichScoresWithHoles,
  preAuthExpiry,
} from "./eg-api.ts";
import { snapshotCounterFlags, requeueCounterFlips } from "./counter-requeue.ts";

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

/**
 * Sync a single connection. Used by sync-whs-due (legacy sweep, fallback) and
 * whs-sync-worker (nightly queue).
 *
 * release "now" (default): new rounds are released inline, current behaviour.
 * release "defer" (nightly worker): new rounds are written with
 * released_at null, so the score triggers return early and nothing
 * downstream runs; the member's own notification is left to whs-release.
 */
export async function syncOneConnection(
  admin: SupabaseClient,
  conn: ConnectionRow,
  drain = false,
  release: "now" | "defer" = "now",
): Promise<SyncResult> {
  const result: SyncResult = {
    connectionId: conn.id,
    ok: false,
    status: "unknown_error",
  };

  let password: string;
  try {
    password = await decryptVaultSecret(admin, conn.vault_secret_id);
  } catch (err) {
    console.error(`[sync] decrypt failed for ${conn.id}:`, err);
    result.status = "internal_error";
    result.error = err instanceof Error ? err.message : String(err);
    await markFailure(admin, conn, "unknown_error", result.error);
    return result;
  }

  let token: string;
  try {
    const auth = await egAuth(conn.membership_number, password);
    token = auth.token;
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
        console.warn(JSON.stringify({ fn: "sync-whs-due", event: "eg_auth", kind: "auth_failed", conn: conn.id, upstream_body: (err.upstreamBody ?? "").slice(0, 500) }));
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

  // Fetch user details for handicap + scores + friends in parallel where possible
  let handicapIndex: number | null = null;
  let scores: Awaited<ReturnType<typeof egListScores>> | null = null;
  let friends: Awaited<ReturnType<typeof egListFriends>> | null = null;

  try {
    const [user, scoresPage, friendsPage] = await Promise.all([
      egGetUserDetails(token),
      egListScores(token, conn.passport_id, 1, 30).catch((e) => {
        console.error(`[sync] list-scores failed for ${conn.id}:`, e);
        return null;
      }),
      egListFriends(token, 1, 100).catch((e) => {
        console.error(`[sync] list-friends failed for ${conn.id}:`, e);
        return null;
      }),
    ]);
    handicapIndex = user.HandicapIndex;
    scores = scoresPage;
    friends = friendsPage;
  } catch (err) {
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

  // Persist
  let handicapChanged = false;
  if (handicapIndex != null) {
    handicapChanged = await insertHandicapSnapshotIfChanged(admin, conn.id, handicapIndex);
    // Unconditional profile write — see syncProfileHandicapIndex.
    await syncProfileHandicapIndex(admin, conn.id, handicapIndex);
  }

  // Snapshot existing upstream_score_ids BEFORE upsert so we can detect
  // genuinely-new rounds (insert-only) after. upsertScores() may re-write
  // existing rows and its returned count cannot be trusted for newness —
  // this diff is the source of truth. See Phase D brief.
  let beforeIds = new Set<string>();
  try {
    const { data: beforeRows } = await admin
      .from("whs_scores")
      .select("upstream_score_id")
      .eq("connection_id", conn.id);
    beforeIds = new Set((beforeRows ?? []).map((r: any) => String(r.upstream_score_id)));
  } catch (err) {
    console.warn(`[sync] pre-upsert snapshot failed for ${conn.id} (non-fatal):`, err);
  }

  // is_counter snapshot around the upsert (ADDENDUM A §2). Uses conn.user_id —
  // the connection's owner — not the England Golf user details object.
  const counterBefore = scores ? await snapshotCounterFlags(admin, conn.id) : null;
  const scoreUpsert = scores
    ? await upsertScores(admin, conn.id, scores.Scores, { release })
    : { written: 0, rejected: 0, failures: [] as Array<{ whsScoreUid: string | null }> };
  if (counterBefore) {
    await requeueCounterFlips(admin, conn.id, conn.user_id, counterBefore);
  }

  const scoresUpserted = scoreUpsert.written;
  const friendsUpserted = friends ? await upsertFriends(admin, conn.id, friends.Friends) : 0;

  // Partial detection. A run is only "ok" when every upstream call succeeded AND
  // every score row stored. Previously any of these failed silently and the
  // connection still recorded "ok" — which is why two members went months with
  // no working score sync.
  const partialReasons: string[] = [];
  if (scores == null) partialReasons.push("list-scores failed");
  if (friends == null) partialReasons.push("list-friends failed");
  if (scoreUpsert.rejected > 0) {
    partialReasons.push(
      `${scoreUpsert.rejected} score row(s) rejected, first uid=${scoreUpsert.failures[0]?.whsScoreUid ?? "unknown"}`,
    );
  }

  // Enrich newly-imported scores with hole-by-hole detail. This mirrors what
  // sync-whs-one does. Without it, the cron leaves friend round detail sheets
  // stuck showing "Hole data is still syncing" indefinitely.
  //
  // We query for the most recent N scores that haven't been enriched yet.
  // Wrapped in try/catch because hole enrichment is non-critical to sync
  // success — a partial enrichment failure shouldn't roll back score upserts.
  let holesEnriched = 0;
  try {
    const { data: newScores } = await admin
      .from("whs_scores")
      .select("id, upstream_score_id, released_at")
      .eq("connection_id", conn.id)
      .eq("hole_by_hole_fetched", false)
      .order("play_date", { ascending: false })
      .limit(drain ? 50 : 5);
    if (newScores && newScores.length > 0) {
      const holeResults = await enrichScoresWithHoles(admin, token, newScores, 200);
      holesEnriched = holeResults.reduce((sum, r) => sum + r.holesUpserted, 0);
      // Re-evaluate rounds that were already evaluated before holes arrived.
      // Same race as backfill-whs-holes: evaluator can win before hole rows
      // exist and store null course_par forever. Non-fatal.
      // Unreleased rounds are evaluated at release (addendum 5), never here.
      const releasedIds = new Set(
        newScores.filter((r: any) => r.released_at != null).map((r: any) => r.id as string),
      );
      const enrichedIds = holeResults
        .filter((r) => r.fetched && r.holesUpserted > 0 && releasedIds.has(r.scoreId))
        .map((r) => r.scoreId);
      if (enrichedIds.length > 0) {
        try {
          await admin
            .from("gam_evaluation_queue")
            .upsert(
              enrichedIds.map((id) => ({
                // BRIEF_STREAKS_DERIVE_NOT_INCREMENT §6. Was `user.id`, which is
                // not in scope in this loop (the loop is over connections), so
                // this whole hole-arrival re-enqueue threw at runtime and the
                // cron path never requeued. Use the connection's owner, exactly
                // as _shared/counter-requeue.ts already does.
                user_id: conn.user_id,
                whs_score_id: id,
                evaluator_version: 1,
                status: "queued",
                attempts: 0,
                error: null,
                processed_at: null,
                enqueued_at: new Date().toISOString(),
              })),
              { onConflict: "user_id,whs_score_id,evaluator_version" },
            );
        } catch (e) {
          console.error("[sync-whs-due] re-evaluation enqueue failed (non-fatal):", e);
        }
      }
    }

  } catch (err) {
    console.warn(`[sync] hole enrichment partial-failed for ${conn.id} (non-fatal):`, err);
  }

  // Post-upsert newness diff. Insert-only rows are those whose
  // upstream_score_id is present now but was absent before.
  let newRoundsImported = 0;
  let analyticsPushEnqueued = false;
  try {
    const { data: afterRows } = await admin
      .from("whs_scores")
      .select("upstream_score_id, course_id, play_date")
      .eq("connection_id", conn.id)
      .order("play_date", { ascending: false });
    const newRows = (afterRows ?? []).filter(
      (r: any) => !beforeIds.has(String(r.upstream_score_id)),
    );
    newRoundsImported = newRows.length;
    // Skip the push entirely on the first-ever sync for this connection —
    // the user is already looking at their new analytics.
    // Deferred rounds notify at release (whs-release), not at fetch.
    if (release === "now" && newRows.length > 0 && conn.initial_sync_complete === true) {
      analyticsPushEnqueued = await maybeEnqueueAnalyticsPush(admin, conn, newRows);
    }
  } catch (err) {
    console.error(`[sync] analytics-push detection failed for ${conn.id} (non-fatal):`, err);
  }

  // Mark success or partial.
  //
  // A partial does NOT increment consecutive_failures (the connection is healthy;
  // the data is not — incrementing would eventually disable a working connection)
  // and does NOT hold back next_sync_after (a partial must still schedule the next
  // run, otherwise one bad row stops the connection entirely).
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
      initial_sync_complete: true,
    })
    .eq("id", conn.id);

  if (isPartial) {
    console.warn(`[sync] partial for ${conn.id}: ${partialError}`);
  }

  result.ok = true;
  result.status = isPartial ? "partial" : "ok";
  if (partialError) result.error = partialError;
  result.scoresUpserted = scoresUpserted;
  result.scoresRejected = scoreUpsert.rejected;
  result.friendsUpserted = friendsUpserted;
  result.handicapChanged = handicapChanged;
  result.holesEnriched = holesEnriched;
  result.newRoundsImported = newRoundsImported;
  result.analyticsPushEnqueued = analyticsPushEnqueued;
  return result;
}

/**
 * Enqueue at most ONE course_analytics_updated notification per sync run.
 * Chooses the course of the most recent new round by play_date. Respects
 * a 24h rolling per-user cap read from the notifications ledger. Skips
 * silently if the course cannot be resolved to a golf_courses row — an
 * un-tappable push is worse than none. Returns true iff a row was inserted.
 *
 * Wrapped by the caller in try/catch: any failure here MUST NOT roll back
 * the sync run.
 */
export async function maybeEnqueueAnalyticsPush(
  admin: SupabaseClient,
  conn: ConnectionRow,
  newRows: Array<{ upstream_score_id: unknown; course_id: string | null; play_date: string | null }>,
): Promise<boolean> {
  // Pick the most recent new round with a resolved course_id. newRows is
  // already ordered by play_date desc.
  const latest = newRows.find((r) => !!r.course_id);
  if (!latest || !latest.course_id) {
    console.warn(
      `[analytics-push] skip: no mapped course_id among ${newRows.length} new rows conn=${conn.id}`,
    );
    return false;
  }

  // 24h cap via the notifications ledger — cheap, indexed by user_id.
  const dayAgo = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { data: recent } = await admin
    .from("notifications")
    .select("id")
    .eq("user_id", conn.user_id)
    .eq("type", "course_analytics_updated")
    .gte("created_at", dayAgo)
    .limit(1)
    .maybeSingle();
  if (recent) return false;

  const { data: course } = await admin
    .from("golf_courses")
    .select("name")
    .eq("id", latest.course_id)
    .maybeSingle();
  const courseName = (course as any)?.name?.toString().trim();
  if (!courseName) {
    console.warn(
      `[analytics-push] skip: unresolved course name conn=${conn.id} course=${latest.course_id}`,
    );
    return false;
  }

  const route = `/courses/${latest.course_id}?tab=holes`;
  const { error } = await admin.from("notifications").insert({
    user_id: conn.user_id,
    type: "course_analytics_updated",
    recipient_actor_type: "personal",
    recipient_actor_id: conn.user_id,
    actor_id: null,
    entity_type: "course",
    entity_id: latest.course_id,
    title: courseAnalyticsUpdated(courseName).title,
    message: courseAnalyticsUpdated(courseName).body,
    data: {
      course_id: latest.course_id,
      course_name: courseName,
      link: route,
      route,
    },
  });
  if (error) {
    console.error(`[analytics-push] insert failed conn=${conn.id}:`, error.message);
    return false;
  }
  return true;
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


/* SWEEP MARGIN. Deliberately wider than eg-api.ts's PREAUTH_EXPIRY_MARGIN_MS:
   the opening guard runs before any connection, so it needs room for the
   token not to die between the guard and the first connection's request.
   Two margins over ONE decoder (preAuthExpiry) is correct; two decoders is not. */
const TOKEN_EXPIRY_MARGIN_S = 120;
export function preAuthTokenProblem(): { reason: "missing" | "expired"; expiredAt?: string } | null {
  const tok = Deno.env.get("EG_PREAUTH_TOKEN");
  if (!tok || !tok.trim()) return { reason: "missing" };
  const expiresAt = preAuthExpiry(tok);
  if (expiresAt != null && expiresAt - TOKEN_EXPIRY_MARGIN_S * 1000 <= Date.now()) {
    return { reason: "expired", expiredAt: new Date(expiresAt).toISOString() };
  }
  return null;
}

