// supabase/functions/_shared/whs-fetch-core.ts
//
// THE shared England Golf fetch core (WHS Addendum 10, ruling 2). Every caller
// (connect-whs, sync-whs-one, sync-whs-due, whs-sync-worker) runs this and only
// this for round data, so parsing and storage can never fork between them.
// Addendum 13: this is the ONE upsertScores call site in supabase/functions
// (enforced across the whole tree by courseMappingOnSync.test.ts).
//
// Owns: user details, scores and friends fetch; parse; course mapping and score
// upsert (released_at stamped or left null); counter-flip requeue; friend
// upsert; hole enrichment of the newest unenriched rounds; and the profile
// handicap index, written ONLY when stampReleased is true, because the index
// moving before its rounds are visible is the release tell (ruling 2).
//
// Does NOT own (each caller's policy): credential decryption and sign-in
// (including the rule that preauth_expired leaves the row untouched), handicap
// snapshots, the deferred index (worker stores it on whs_sync_queue.
// handicap_index_pending; whs-release applies it), next_sync_after and
// backoff, the response/error codes the app reads, initial_sync_complete.
// rounds_released is shared by the worker and release job in whsRoundsReleased.
//
// Page size is a data rule, not a caller switch: a connection that has not
// completed its initial sync imports history (300), otherwise the latest 30.
// Throws EgApiError when user details fail (nothing written); a scores or
// friends fetch failure is reported via scoresFetched / friendsFetched.

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  egGetUserDetails,
  egListScores,
  egListFriends,
  syncProfileHandicapIndex,
  upsertScores,
  upsertFriends,
  enrichScoresWithHoles,
} from "./eg-api.ts";
import { snapshotCounterFlags, requeueCounterFlips } from "./counter-requeue.ts";

export interface CoreConnection {
  id: string;
  user_id: string;
  passport_id: number;
  initial_sync_complete: boolean | null;
}

export interface NewRoundRow { id: string; upstream_score_id: unknown; course_id: string | null; play_date: string | null }

export interface FetchCoreResult {
  /** Coerced, finite index or null (coerceHandicapIndex). Returned in both modes;
   *  written to user_profiles only when stampReleased is true. */
  handicapIndex: number | null;
  /** Score page size requested this run: HISTORY_PAGE or LATEST_PAGE. */
  pageSize: number;
  handicapWritten: boolean;
  scoresFetched: boolean;
  friendsFetched: boolean;
  scoreUpsert: { written: number; rejected: number; failures: Array<{ whsScoreUid: string | null }> };
  friendsUpserted: number;
  holesEnriched: number;
  /** Rows inserted by this run (absent before the upsert), newest first. */
  newRows: NewRoundRow[];
}

export const HISTORY_PAGE = 300;
export const LATEST_PAGE = 30;
export const HOLES_PER_RUN = 5;

/**
 * Addendum 13: coerce, then test. England Golf types HandicapIndex as a number
 * (EgUserDetails), but a string "5.4" must not be silently dropped, and null,
 * "" or NaN must never reach user_profiles. Number(null) is 0 and Number("")
 * is 0, hence the explicit guard before coercion.
 */
export function coerceHandicapIndex(raw: unknown): number | null {
  if (raw == null) return null;
  if (typeof raw === "string" && raw.trim() === "") return null;
  if (typeof raw !== "number" && typeof raw !== "string") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function scorePageSize(conn: Pick<CoreConnection, "initial_sync_complete">): number {
  return conn.initial_sync_complete === true ? LATEST_PAGE : HISTORY_PAGE;
}

/**
 * Enrich up to `limit` of the newest unenriched rounds with hole detail and
 * re-queue evaluation for the RELEASED ones only (unreleased rounds are
 * evaluated at release). Non-fatal. Exported so sync-whs-due's drain can run a
 * larger pass with the same rule.
 */
export async function enrichPendingHoles(
  sb: SupabaseClient,
  conn: Pick<CoreConnection, "id" | "user_id">,
  token: string,
  limit: number,
): Promise<number> {
  try {
    const { data: pending } = await sb
      .from("whs_scores")
      .select("id, upstream_score_id, released_at")
      .eq("connection_id", conn.id)
      .eq("hole_by_hole_fetched", false)
      .order("play_date", { ascending: false })
      .limit(limit);
    if (!pending || pending.length === 0) return 0;
    const results = await enrichScoresWithHoles(sb, token, pending, 200);
    const released = new Set(pending.filter((r: any) => r.released_at != null).map((r: any) => r.id as string));
    const ids = results.filter((r) => r.fetched && r.holesUpserted > 0 && released.has(r.scoreId)).map((r) => r.scoreId);
    if (ids.length > 0) {
      const at = new Date().toISOString();
      const { error } = await sb.from("gam_evaluation_queue").upsert(
        ids.map((id) => ({
          user_id: conn.user_id, whs_score_id: id, evaluator_version: 1, status: "queued",
          attempts: 0, error: null, processed_at: null, enqueued_at: at,
        })),
        { onConflict: "user_id,whs_score_id,evaluator_version" },
      );
      if (error) console.error("[whs-fetch-core] re-evaluation enqueue failed (non-fatal):", error.message);
    }
    return results.reduce((sum, r) => sum + r.holesUpserted, 0);
  } catch (err) {
    console.warn(`[whs-fetch-core] hole enrichment partial-failed for ${conn.id} (non-fatal):`, err);
    return 0;
  }
}

export async function fetchAndUpsertRounds(
  sb: SupabaseClient,
  conn: CoreConnection,
  token: string,
  stampReleased: boolean,
): Promise<FetchCoreResult> {
  const pageSize = scorePageSize(conn);
  const [user, scores, friends] = await Promise.all([
    egGetUserDetails(token),
    egListScores(token, conn.passport_id, 1, pageSize).catch((e) => {
      console.error(`[whs-fetch-core] list-scores failed for ${conn.id}:`, e);
      return null;
    }),
    egListFriends(sb, token, 1, 100).catch((e) => {
      // Message only: an error object must never carry the friends payload into logs.
      console.error(`[whs-fetch-core] list-friends failed for ${conn.id}:`, e instanceof Error ? e.message : 'unknown error');
      return null;
    }),
  ]);

  const handicapIndex = coerceHandicapIndex((user as { HandicapIndex?: unknown }).HandicapIndex);
  let handicapWritten = false;
  if (stampReleased && handicapIndex != null) {
    await syncProfileHandicapIndex(sb, conn.id, handicapIndex);
    handicapWritten = true;
  }

  // Newness is the before/after id diff, never upsertScores' count.
  let beforeIds = new Set<string>();
  try {
    const { data } = await sb.from("whs_scores").select("upstream_score_id").eq("connection_id", conn.id);
    beforeIds = new Set((data ?? []).map((r: any) => String(r.upstream_score_id)));
  } catch (err) {
    console.warn(`[whs-fetch-core] pre-upsert snapshot failed for ${conn.id} (non-fatal):`, err);
  }

  const counterBefore = scores ? await snapshotCounterFlags(sb, conn.id) : null;
  const scoreUpsert = scores
    ? await upsertScores(sb, conn.id, scores.Scores, { release: stampReleased ? "now" : "defer" })
    : { written: 0, rejected: 0, failures: [] as Array<{ whsScoreUid: string | null }> };
  if (counterBefore) await requeueCounterFlips(sb, conn.id, conn.user_id, counterBefore);

  const friendsUpserted = friends ? await upsertFriends(sb, conn.id, friends.Friends) : 0;
  const holesEnriched = await enrichPendingHoles(sb, conn, token, HOLES_PER_RUN);

  let newRows: NewRoundRow[] = [];
  try {
    const { data } = await sb
      .from("whs_scores")
      .select("id, upstream_score_id, course_id, play_date")
      .eq("connection_id", conn.id)
      .order("play_date", { ascending: false });
    newRows = (data ?? []).filter((r: any) => !beforeIds.has(String(r.upstream_score_id)));
  } catch (err) {
    console.error(`[whs-fetch-core] newness diff failed for ${conn.id} (non-fatal):`, err);
  }

  return {
    handicapIndex, pageSize, handicapWritten,
    scoresFetched: scores != null, friendsFetched: friends != null,
    scoreUpsert, friendsUpserted, holesEnriched, newRows,
  };
}
