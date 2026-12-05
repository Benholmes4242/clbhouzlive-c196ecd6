// supabase/functions/_shared/course-analytics-push.ts
//
// The course_analytics_updated notification (Addendum 13). Touches no rounds,
// so it is not a second fetch core. Sole caller: the legacy sweep
// (sync-whs-due), for rounds it releases inline. whs-release must NOT call it:
// at 07:00 the member receives exactly one push, rounds_released.

import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { courseAnalyticsUpdated } from "./pushCopy.ts";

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
  conn: { id: string; user_id: string },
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
