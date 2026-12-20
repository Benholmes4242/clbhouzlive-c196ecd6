// gam-notifications-dispatcher — drains gam_notification_outbox into push_notification_queue.
// Cron: every 1 minute. Applies quiet hours (21:00–07:00 local) and dedup bundling.

import { createClient } from "npm:@supabase/supabase-js@2";
import { crownLost, crownTaken, legendLost } from "../_shared/pushCopy.ts";

import { corsFor } from '../_shared/cors.ts';
import { isRetiredNotifType } from '../_shared/retiredNotifTypes.ts';
export const FUNCTION_VERSION = '2026-12-20T14:40:00Z-v4-honours-stage-b';

/** Honours Phase 1 (Brief 224): an outbox row of a retired type is never
 * pushed. The outbox has no "skipped" status today (pending, sent, bundled),
 * so the row takes `bundled`, the existing never-sent status, with no sent_at.
 * Their push templates and the badge preload went in Stage B (Brief 226). */
export const RETIRED_OUTBOX_STATUS = 'bundled';

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } }
);

const BATCH = 500;
const MAX_TYPES_PER_CYCLE = 3;

type OutboxRow = {
  id: string;
  user_id: string;
  notification_type: string;
  template_id: string;
  template_payload: any;
  deduplication_key: string | null;
  urgency: string | null;
  scheduled_for: string;
};

Deno.serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // Ping — surfaces the deployed version without draining the outbox.
  if (req.method === 'GET') {
    return json({ version: FUNCTION_VERSION }, 200, corsHeaders);
  }
  if (req.method === 'POST') {
    try {
      const body = await req.clone().json();
      if (body?.action === 'ping') return json({ version: FUNCTION_VERSION }, 200, corsHeaders);
    } catch { /* fall through to drain */ }
  }

  try {

    const result = await runOnce();
    return json(result, 200, corsHeaders);
  } catch (e) {
    console.error("[dispatcher] fatal", e);
    return json({ error: (e as Error).message }, 500, corsHeaders);
  }
});

function json(body: any, status = 200, corsHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status,
  });
}


async function runOnce() {
  const now = new Date();
  const { data: pending, error } = await supabase
    .from("gam_notification_outbox")
    .select("id,user_id,notification_type,template_id,template_payload,deduplication_key,urgency,scheduled_for")
    .eq("status", "pending")
    .lte("scheduled_for", now.toISOString())
    .order("urgency", { ascending: false })
    .order("scheduled_for", { ascending: true })
    .limit(BATCH);
  if (error) throw error;
  const allPending = (pending ?? []) as OutboxRow[];

  let sent = 0, bundled = 0, deferred = 0;

  // Retired types first, before the device filter, so one is never marked
  // sent and never reaches the push queue whatever still enqueues it.
  const retiredIds = allPending.filter((r) => isRetiredNotifType(r.notification_type)).map((r) => r.id);
  if (retiredIds.length > 0) {
    await supabase
      .from("gam_notification_outbox")
      .update({ status: RETIRED_OUTBOX_STATUS })
      .in("id", retiredIds);
  }
  const skipped = retiredIds.length;
  const rows = allPending.filter((r) => !isRetiredNotifType(r.notification_type));

  // Device filter — do not enqueue for users without a subscribed device.
  // Bulk lookup, then any row for an unsubscribed user is marked sent so it
  // never retries and the queue insert is skipped. Stops the daily
  // "All included players are not subscribed" error rows at their source.
  const allUserIds = [...new Set(rows.map((r) => r.user_id))];
  const subscribed = new Set<string>();
  if (allUserIds.length > 0) {
    const { data: devices } = await supabase
      .from("user_push_devices")
      .select("user_id")
      .in("user_id", allUserIds)
      .eq("enabled", true);
    for (const d of devices ?? []) subscribed.add((d as any).user_id);
  }

  const unsubscribedRowIds = rows.filter((r) => !subscribed.has(r.user_id)).map((r) => r.id);
  if (unsubscribedRowIds.length > 0) {
    await supabase
      .from("gam_notification_outbox")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .in("id", unsubscribedRowIds);
  }

  const deliverableRows = rows.filter((r) => subscribed.has(r.user_id));

  // Group by user
  const byUser = new Map<string, OutboxRow[]>();
  for (const r of deliverableRows) {
    const arr = byUser.get(r.user_id) ?? [];
    arr.push(r);
    byUser.set(r.user_id, arr);
  }


  for (const [userId, userRows] of byUser) {
    // Dedup within user: newest wins per dedup_key
    const byDedup = new Map<string, OutboxRow>();
    const nodedup: OutboxRow[] = [];
    for (const r of userRows) {
      if (r.deduplication_key) {
        const ex = byDedup.get(r.deduplication_key);
        if (ex) {
          // Suppress older
          const older = new Date(r.scheduled_for) < new Date(ex.scheduled_for) ? r : ex;
          const newer = older === r ? ex : r;
          byDedup.set(r.deduplication_key, newer);
          await supabase
            .from("gam_notification_outbox")
            .update({ status: "bundled" })
            .eq("id", older.id);
          bundled++;
        } else {
          byDedup.set(r.deduplication_key, r);
        }
      } else nodedup.push(r);
    }
    const finalRows = [...byDedup.values(), ...nodedup];

    // Cap to MAX_TYPES_PER_CYCLE distinct types
    const seenTypes = new Set<string>();
    const chosen: OutboxRow[] = [];
    for (const r of finalRows) {
      if (seenTypes.size >= MAX_TYPES_PER_CYCLE && !seenTypes.has(r.notification_type)) continue;
      seenTypes.add(r.notification_type);
      chosen.push(r);
    }

    // Quiet hours
    const userTz = await getUserTimezone(userId);
    const inQuiet = inQuietHours(now, userTz);

    for (const r of chosen) {
      if (inQuiet && r.urgency !== "high") {
        const next = nextActiveWindow(now, userTz);
        await supabase
          .from("gam_notification_outbox")
          .update({ scheduled_for: next.toISOString() })
          .eq("id", r.id);
        deferred++;
        continue;
      }

      const rendered = renderPush(r);
      if (!rendered) {
        await supabase
          .from("gam_notification_outbox")
          .update({ status: "sent", sent_at: new Date().toISOString() })
          .eq("id", r.id);
        continue;
      }

      // Stamp `type` into the queue row's data so the push sender's
      // muted_types filter applies to gamification notifications too.
      const { error: pushErr } = await supabase.from("push_notification_queue").insert({
        user_id: userId,
        title: rendered.title,
        body: rendered.body,
        data: { ...rendered.data, type: r.notification_type },
      });
      if (pushErr) {
        console.warn("[dispatcher] push insert", pushErr.message);
        continue;
      }

      await supabase
        .from("gam_notification_outbox")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", r.id);
      sent++;
    }
  }

  const summary = { processed: allPending.length, sent, bundled, deferred, skipped };
  console.log(JSON.stringify({ evt: "gam_dispatch", ...summary }));
  return summary;
}

async function getUserTimezone(userId: string): Promise<string> {
  const { data } = await supabase
    .from("user_profiles")
    .select("preferred_timezone")
    .eq("id", userId).maybeSingle();
  return (data as any)?.preferred_timezone ?? "Europe/London";
}

function localHour(now: Date, tz: string): number {
  try {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: tz });
    return parseInt(fmt.format(now), 10);
  } catch { return now.getUTCHours(); }
}

function inQuietHours(now: Date, tz: string): boolean {
  const h = localHour(now, tz);
  return h >= 21 || h < 7;
}

function nextActiveWindow(now: Date, tz: string): Date {
  const h = localHour(now, tz);
  const next = new Date(now);
  // shift to next 07:00 local. Approximation via UTC offset diff.
  const offsetMin = (() => {
    try {
      const fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" });
      const parts = fmt.formatToParts(now);
      const off = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
      const m = /([+-])(\d{1,2})(?::?(\d{2}))?/.exec(off);
      if (!m) return 0;
      return (m[1] === "+" ? 1 : -1) * (parseInt(m[2], 10) * 60 + parseInt(m[3] ?? "0", 10));
    } catch { return 0; }
  })();
  if (h < 7) {
    next.setUTCHours(7 - Math.floor(offsetMin / 60), -(offsetMin % 60), 0, 0);
  } else {
    next.setUTCDate(next.getUTCDate() + 1);
    next.setUTCHours(7 - Math.floor(offsetMin / 60), -(offsetMin % 60), 0, 0);
  }
  return next;
}

const LEGEND_LABELS: Record<string, string> = {
  best_score_diff_90d: "Best Score (90-day)",
  best_score_diff_all_time: "Best Score (all-time)",
  lowest_gross_90d: "Lowest Gross (90-day)",
  lowest_gross_all_time: "Lowest Gross (all-time)",
  most_birdies_90d: "Most Birdies (90-day)",
  most_birdies_all_time: "Most Birdies (all-time)",
  best_stableford_90d: "Best Stableford (90-day)",
  best_stableford_all_time: "Best Stableford (all-time)",
  most_eagles_90d: "Most Eagles (90-day)",
  most_eagles_all_time: "Most Eagles (all-time)",
  most_aces_90d: "Most Aces (90-day)",
  most_aces_all_time: "Most Aces (all-time)",
  most_albatrosses_90d: "Most Albatrosses (90-day)",
  most_albatrosses_all_time: "Most Albatrosses (all-time)",
  most_rounds_90d: "Most Rounds (90-day)",
  most_rounds_all_time: "Most Rounds (all-time)",
  lowest_gross_women_90d: "Women's record (90 days)",
  lowest_gross_women_all_time: "Women's lowest gross",
};
const legendLabel = (c?: string) => (c && LEGEND_LABELS[c]) || "lowest gross";

/** Small counts read as words in a sentence: "and three more awards". */
const COUNT_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const spellCount = (n: number) => (n >= 1 && n <= 10 ? COUNT_WORDS[n] : String(n));

function renderPush(r: OutboxRow) {
  const p = r.template_payload ?? {};
  switch (r.notification_type) {
    case "legend_lost": {
      const takerName = typeof p.taker_name === 'string' ? p.taker_name.trim() : '';
      const courseName = typeof p.course_name === 'string' ? p.course_name.trim() : '';
      return {
        ...legendLost(takerName, courseName, LEGEND_LABELS[p.category] || ''),
        data: { route: `/courses/${p.course_id}?tab=legends`, course_id: p.course_id },
      };
    }
    case "legend_earned":
      return {
        title: `🏆 You're now a Course Legend`,
        body: p.course_name
          ? `Top of the ${legendLabel(p.category)} board at ${p.course_name}.`
          : `Top of the ${legendLabel(p.category)} board.`,
        data: { route: `/courses/${p.course_id}?tab=legends`, course_id: p.course_id },
      };
    // BRIEF_APPLY_UNIT_AWARDS. Without a case here the row is rendered by the
    // default arm, or worse marked sent and dropped — the documented failure
    // mode of this file. One push per round; the count covers the rest.
    case "award_earned": {
      const unit = typeof p.top_unit_label === "string" ? p.top_unit_label : "round";
      const where = typeof p.course_name === "string" && p.course_name.trim()
        ? ` at ${p.course_name.trim()}`
        : "";
      const lead = p.top_award_kind === "new_best"
        ? `Best ${unit}${where}`
        : p.top_award_kind === "matched_best"
          ? `Matched your best ${unit}${where}`
          : p.top_award_kind === "first_birdie"
            ? `First birdie on ${unit}${where}`
            : `Top ${unit}${where}`;
      const extra = Number(p.award_count ?? 1) - 1;
      const more = extra > 0 ? `, and ${spellCount(extra)} more award${extra === 1 ? "" : "s"}.` : ".";
      return {
        title: "🎖️ New award",
        body: `${lead}${more}`,
        data: { route: `/round/${p.whs_score_id}`, whs_score_id: p.whs_score_id },
      };
    }
    case "crown_taken": {
      // Gainer copy — new Regular at the course.
      // ASCII-only, no internal ids. Falls back if course_name is null.
      const courseName = typeof p.course_name === 'string' ? p.course_name.trim() : '';
      return {
        ...crownTaken(courseName),
        data: { route: p.course_id ? `/courses/${p.course_id}?tab=legends` : '/handicap',
                course_id: p.course_id },
      };
    }
    case "crown_lost": {
      // Loser copy — someone took your Regular crown.
      const holderName = typeof p.new_holder_name === 'string' ? p.new_holder_name.trim() : '';
      const courseName = typeof p.course_name === 'string' ? p.course_name.trim() : '';
      return {
        ...crownLost(holderName, courseName),
        data: { route: p.course_id ? `/courses/${p.course_id}?tab=legends` : '/handicap',
                course_id: p.course_id },
      };
    }
    case "weekly_digest": {
      // Producer (gam-weekly-digest) has already composed truthful copy per
      // its conditional-line rules. We forward as-is and only supply defaults
      // if the payload is malformed — no numeric fallback that could render
      // "0" or "undefined" per the digest brief.
      const title = typeof p.title === 'string' && p.title.trim() ? p.title.trim() : `Your week in golf`;
      const body  = typeof p.body  === 'string' && p.body.trim()  ? p.body.trim()  : `Open the app to see your week.`;
      const data  = (p.data && typeof p.data === 'object') ? p.data : { route: '/handicap' };
      return { title, body, data };
    }
    default:
      return null;


  }
}
