// One rounds_released notification builder, called by the daytime worker and
// the quiet-hours release job. The notification ledger insert remains the only
// push entry point; auto_queue_push_notification owns device fan-out.

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { roundsReleased } from "./pushCopy.ts";
import { syncProfileHandicapIndex, insertHandicapSnapshotIfChanged } from "./eg-api.ts";
import { coerceHandicapIndex } from "./whs-fetch-core.ts";

export interface ReleasedRoundRow {
  id: string;
  upstream_score_id: unknown;
  course_id: string | null;
  play_date: string | null;
}

export interface ReleaseQueueRow {
  id: number;
  connection_id: string;
  user_id: string;
  rounds_new: number;
  handicap_index_pending: number | null;
}

/** Insert exactly one member notification for a run with genuinely new rounds. */
export async function notifyRoundsReleased(
  admin: SupabaseClient,
  conn: { id: string; user_id: string },
  rows: ReleasedRoundRow[],
): Promise<boolean> {
  if (rows.length === 0) return false;
  const latest = rows.find((row) => !!row.course_id) ?? rows[0];
  let courseName = "this course";
  if (latest.course_id) {
    const { data: course, error } = await admin
      .from("whs_courses")
      .select("name")
      .eq("id", latest.course_id)
      .maybeSingle();
    if (error) {
      console.error(`[rounds-released] course read failed conn=${conn.id}:`, error.message);
      return false;
    }
    courseName = (course as { name?: string | null } | null)?.name?.trim() || courseName;
  }

  const single = rows.length === 1 ? rows[0] : null;
  const route = single ? `/round/${encodeURIComponent(single.id)}` : "/profile?tab=rounds";
  const copy = roundsReleased(rows.length, courseName);
  const { error } = await admin.from("notifications").insert({
    user_id: conn.user_id,
    type: "rounds_released",
    recipient_actor_type: "personal",
    recipient_actor_id: conn.user_id,
    actor_id: null,
    entity_type: single ? "score" : null,
    entity_id: single?.id ?? null,
    title: copy.title,
    message: copy.body,
    data: {
      course_id: latest.course_id,
      course_name: courseName,
      rounds_new: rows.length,
      ...(single ? { whs_score_id: single.id } : {}),
      link: route,
      route,
    },
  });
  if (error) {
    console.error(`[rounds-released] insert failed conn=${conn.id}:`, error.message);
    return false;
  }
  return true;
}

/**
 * Release one claimed quiet-hours queue row. The queue stamp precedes the
 * notification so a retry can never emit a duplicate for the same run.
 */
export async function releaseDeferredRow(
  admin: SupabaseClient,
  row: ReleaseQueueRow,
  stampedAt: string,
): Promise<{ ok: boolean; roundsReleased: number; handicapApplied: boolean; notified: boolean }> {
  const { data: scores, error: scoreError } = await admin
    .from("whs_scores")
    .update({ released_at: stampedAt })
    .eq("connection_id", row.connection_id)
    .is("released_at", null)
    .select("id, upstream_score_id, course_id, play_date");
  if (scoreError) {
    console.error(`[whs-release] score stamp failed conn=${row.connection_id}:`, scoreError.message);
    return { ok: false, roundsReleased: 0, handicapApplied: false, notified: false };
  }

  let handicapApplied = false;
  const pending = coerceHandicapIndex(row.handicap_index_pending);
  if (pending != null) {
    try {
      await syncProfileHandicapIndex(admin, row.connection_id, pending);
      await insertHandicapSnapshotIfChanged(admin, row.connection_id, pending);
      handicapApplied = true;
    } catch (error) {
      console.error(`[whs-release] handicap apply failed conn=${row.connection_id}:`, error);
    }
  }

  const { error: queueError } = await admin
    .from("whs_sync_queue")
    .update({ released_at: stampedAt })
    .eq("id", row.id)
    .is("released_at", null);
  if (queueError) {
    console.error(`[whs-release] queue stamp failed id=${row.id}:`, queueError.message);
    return { ok: false, roundsReleased: scores?.length ?? 0, handicapApplied, notified: false };
  }

  const notified = row.rounds_new > 0 && (scores?.length ?? 0) > 0
    ? await notifyRoundsReleased(admin, { id: row.connection_id, user_id: row.user_id }, (scores ?? []) as ReleasedRoundRow[])
    : false;
  return { ok: true, roundsReleased: scores?.length ?? 0, handicapApplied, notified };
}
