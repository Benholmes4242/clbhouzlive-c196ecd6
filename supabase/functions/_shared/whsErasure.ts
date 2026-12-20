// supabase/functions/_shared/whsErasure.ts
//
// ONE OWNER for what leaves the database when a handicap connection ends.
// Three callers, and no other file repeats these deletes:
//   disconnect-whs     ruling 1 only (friends lists), connection kept soft-deleted
//   delete-whs-data    rulings 1 and 2, then the connection row
//   delete-account     rulings 1 and 2, then the connection row
//
// Ben's rulings, 16 Dec 2026. The test is "no live connection, no retention".
//
// THE ORDERING TRAP (confirmed against the database, R6 to R8). Every derived
// row finds its round through a whs_score id that the database SETS NULL the
// moment the score is deleted, and deleting a connection cascades its scores
// away in the same statement. So the order below is fixed and must not change:
//   1. collectErasureScope   while the scores still exist: score ids, course ids, passport ids
//   2. removeFromFriendsLists + eraseRoundDerived   everything that points at them
//   3. deleteConnections     one delete; the database cascades whs_scores (and
//      from those whs_score_holes, gam_round_stats, round_weather,
//      gam_evaluation_queue, course_divergence_ledger), whs_friends,
//      whs_handicap_snapshots, whs_ai_insights, whs_ai_recommendation_history,
//      whs_invites and whs_sync_queue
//   4. rebuildCourseRecords  only now: the boards are rebuilt from the rounds
//      that remain, through the evaluator's own recompute_course_legends action
// In any other order the derived rows are orphaned and can no longer be found.
//
// Nothing here recomputes a board itself, tells anyone they were promoted, or
// touches another member's badge, crown or milestone. The consent record is
// never deleted here: it is stamped with the day the connection ended and
// purged six years later (purgeExpiredConsents).
//
// Every step is fail-soft and counted: one store that refuses never stops the
// rest, and the report says which.

import type { RebuildReason } from './rebuildReason.ts';
import { removeShareCardsForDeletedPosts } from './shareCardRemoval.ts';

// deno-lint-ignore no-explicit-any
type Db = any;

export interface ErasureScope {
  userId: string;
  /** Every connection the member has ever had, soft-deleted ones included. */
  connectionIds: string[];
  /** Their England Golf passport ids, as other members' friends lists hold them. */
  passportIds: string[];
  /** Their synced rounds, collected BEFORE anything is deleted. */
  scoreIds: string[];
  /** Courses where they hold a place on a record board or have a counted round. */
  courseIds: string[];
}

export interface StepResult { rows: number; error?: string }
export type ErasureReport = Record<string, StepResult>;

export const ID_CHUNK = 150;
export const RECOMPUTE_COURSE_CHUNK = 10;
/** Consent records are purged this long after the connection ended (Ben, 16 Dec 2026). */
export const CONSENT_RETENTION_YEARS = 6;

/** The three placings an archived season podium names. */
export const PODIUM_PLACE_COLUMNS = ['first_place_user_id', 'second_place_user_id', 'third_place_user_id'] as const;

/** The order the three actions run in. A check holds the callers to it. */
export const ERASURE_ORDER = ['collect', 'friends', 'derived', 'connection', 'records'] as const;

/** Where a notice names the round it is about (activityLinks.ts / notifRoute.ts read the same places). */
export const ROUND_ENTITY_TYPES = ['score', 'round'] as const;
export const ROUND_NOTICE_KEYS = ['whs_score_id', 'score_id'] as const;

export function chunk<T>(items: readonly T[], size = ID_CHUNK): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))];

async function step(report: ErasureReport, label: string, fn: () => Promise<number>): Promise<void> {
  try {
    const rows = await fn();
    report[label] = { rows: (report[label]?.rows ?? 0) + rows };
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e);
    report[label] = { rows: report[label]?.rows ?? 0, error: detail };
    console.error(JSON.stringify({ event: 'whs_erasure_step_failed', step: label, detail }));
  }
}

/** Run one counted write; a database error is thrown so `step` records it. */
async function counted(q: PromiseLike<{ count?: number | null; error?: { message: string } | null }>): Promise<number> {
  const { count, error } = await q;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

async function deleteIn(db: Db, table: string, column: string, ids: readonly string[]): Promise<number> {
  let n = 0;
  for (const part of chunk(ids)) n += await counted(db.from(table).delete({ count: 'exact' }).in(column, part));
  return n;
}
const deleteEq = (db: Db, table: string, column: string, value: string) =>
  counted(db.from(table).delete({ count: 'exact' }).eq(column, value));

async function selectAll(db: Db, table: string, columns: string, column: string, ids: readonly string[]): Promise<Record<string, unknown>[]> {
  const out: Record<string, unknown>[] = [];
  for (const part of chunk(ids)) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from(table).select(columns).in(column, part).range(from, from + 999);
      if (error) throw new Error(`${table} read failed: ${error.message}`);
      out.push(...(data ?? []));
      if ((data ?? []).length < 1000) break;
    }
  }
  return out;
}

/** STEP 1. Read everything the later steps need, while the scores still exist.
 * Throws if a read fails: deleting without the ids is the ordering trap. */
export async function collectErasureScope(db: Db, userId: string): Promise<ErasureScope> {
  const { data: conns, error } = await db.from('whs_connections').select('id, passport_id').eq('user_id', userId);
  if (error) throw new Error(`whs_connections read failed: ${error.message}`);
  const connectionIds = uniq((conns ?? []).map((c: { id: string }) => c.id));
  const passportIds = uniq((conns ?? []).map((c: { passport_id: string | null }) => (c.passport_id == null ? null : String(c.passport_id))));
  const scores = connectionIds.length ? await selectAll(db, 'whs_scores', 'id', 'connection_id', connectionIds) : [];
  const scoreIds = uniq(scores.map((s) => s.id as string));
  const stats = await selectAll(db, 'gam_round_stats', 'course_id', 'user_id', [userId]);
  const legends = await selectAll(db, 'gam_course_legends', 'course_id', 'user_id', [userId]);
  const courseIds = uniq([...stats, ...legends].map((r) => r.course_id as string | null));
  return { userId, connectionIds, passportIds, scoreIds, courseIds };
}

/** RULING 1. The leaving member comes out of every other member's friends list,
 * deleted not hidden, with the history, ranks, rivalries, featured round and
 * friend sentence that went with the entry; and their own friends list goes
 * too, because it holds other members' data under a connection that has ended. */
export async function removeFromFriendsLists(db: Db, scope: ErasureScope, report: ErasureReport = {}): Promise<ErasureReport> {
  const { userId, connectionIds, passportIds, scoreIds } = scope;
  let rowIds: string[] = [];
  let otherConnectionIds: string[] = [];
  await step(report, 'friends_entries_found', async () => {
    if (!passportIds.length) return 0;
    const rows = await selectAll(db, 'whs_friends', 'id, connection_id', 'friend_passport_id', passportIds);
    rowIds = uniq(rows.map((r) => r.id as string));
    otherConnectionIds = uniq(rows.map((r) => r.connection_id as string)).filter((id) => !connectionIds.includes(id));
    return rowIds.length;
  });
  // The friend sentence cannot have one name cut out of it, so it is cleared
  // whole for each member who had them as a friend, and for the member themselves.
  await step(report, 'friend_sentences_cleared', async () => {
    let n = 0;
    for (const part of chunk([...otherConnectionIds, ...connectionIds])) {
      n += await counted(db.from('whs_ai_insights').update({ friend_narrative: null }, { count: 'exact' }).in('connection_id', part));
    }
    return n;
  });
  await step(report, 'whs_friend_leaderboard_snapshots', async () =>
    (await deleteIn(db, 'whs_friend_leaderboard_snapshots', 'friend_row_id', rowIds)) +
    (await deleteEq(db, 'whs_friend_leaderboard_snapshots', 'user_id', userId)));
  await step(report, 'friend_rivalry', async () =>
    (await deleteIn(db, 'friend_rivalry', 'rival_friend_row_id', rowIds)) +
    (await deleteEq(db, 'friend_rivalry', 'rival_user_id', userId)) +
    (await deleteEq(db, 'friend_rivalry', 'user_id', userId)));
  await step(report, 'friend_featured_round', async () =>
    (await deleteIn(db, 'friend_featured_round', 'score_id', scoreIds)) +
    (await deleteEq(db, 'friend_featured_round', 'user_id', userId)));
  await step(report, 'whs_friend_handicap_snapshots', () => deleteIn(db, 'whs_friend_handicap_snapshots', 'friend_passport_id', passportIds));
  // Last: the entries themselves, in other members' lists and then their own.
  await step(report, 'whs_friends_in_other_lists', () => deleteIn(db, 'whs_friends', 'id', rowIds));
  await step(report, 'whs_friends_own_list', () => deleteIn(db, 'whs_friends', 'connection_id', connectionIds));
  return report;
}

/** RULING 2. Everything derived from the member's synced rounds. Runs while the
 * scores still exist, so each row can still be found by its round. Only the
 * member's own rows go: another member keeps any badge, crown or milestone
 * they were awarded. */
export async function eraseRoundDerived(db: Db, scope: ErasureScope, report: ErasureReport = {}): Promise<ErasureReport> {
  const { userId, scoreIds } = scope;

  // Round posts. The database nulls a post's round link and leaves the post in
  // the feed, so the post is deleted, never left to the null. Its notifications
  // and mentions are cleared by the posts table's own delete triggers.
  let postIds: string[] = [];
  await step(report, 'round_posts_found', async () => {
    const a = await selectAll(db, 'posts', 'id', 'whs_score_id', scoreIds);
    const b = await selectAll(db, 'posts', 'id', 'attached_score_id', scoreIds);
    postIds = uniq([...a, ...b].map((r) => r.id as string));
    return postIds.length;
  });
  await step(report, 'round_post_children', async () => {
    let n = 0;
    for (const part of chunk(postIds)) {
      n += await counted(db.from('post_likes').delete({ count: 'exact' }).in('post_id', part));
      n += await counted(db.from('post_shares').delete({ count: 'exact' }).in('post_id', part));
      n += await counted(db.from('post_impressions').delete({ count: 'exact' }).in('post_id', part));
      n += await counted(db.from('comments_v2').delete({ count: 'exact' }).eq('target_type', 'post').in('target_id', part));
      n += await counted(db.from('post_media').delete({ count: 'exact' }).in('post_id', part));
    }
    return n;
  });
  await step(report, 'round_posts', () => deleteIn(db, 'posts', 'id', postIds));
  // The round's public share card names the member, the course and the score.
  // It goes with its post, and only once that post is really gone.
  await step(report, 'round_share_cards', async () =>
    (await removeShareCardsForDeletedPosts(db, postIds, 'erasure')).removed.length);
  await step(report, 'round_post_drafts', () => deleteIn(db, 'post_drafts', 'attached_score_id', scoreIds));

  // Notices that point at a round, in anyone's Activity (Ben, 16 Dec 2026): the
  // round is going, so a notice about it should not be there at all. A notice
  // names its round in one of four places; each is matched by the round id, so
  // nothing that points elsewhere is touched. Unsent phone pushes go the same way.
  await step(report, 'round_notifications', async () => {
    let n = 0;
    for (const part of chunk(scoreIds)) {
      n += await counted(db.from('notifications').delete({ count: 'exact' }).in('entity_type', [...ROUND_ENTITY_TYPES]).in('entity_id', part));
      for (const key of ROUND_NOTICE_KEYS) {
        n += await counted(db.from('notifications').delete({ count: 'exact' }).in(`data->>${key}`, part));
      }
      n += await counted(db.from('notifications').delete({ count: 'exact' }).eq('data->>target_type', 'round').in('data->>target_id', part));
    }
    return n;
  });
  await step(report, 'round_pushes_unsent', async () => {
    let n = 0;
    for (const part of chunk(scoreIds)) {
      for (const key of ROUND_NOTICE_KEYS) {
        n += await counted(db.from('push_notification_queue').delete({ count: 'exact' }).is('sent_at', null).in(`data->>${key}`, part));
      }
    }
    return n;
  });

  // A hole photo stays; only its link to the round is cleared (ruling 5).
  await step(report, 'hole_photo_round_links_cleared', async () => {
    let n = 0;
    for (const part of chunk(scoreIds)) {
      n += await counted(db.from('course_hole_media').update({ proof_score_id: null }, { count: 'exact' }).in('proof_score_id', part));
    }
    return n;
  });

  // Course records and crowns: the member's places go here; the boards are
  // rebuilt from the remaining rounds in rebuildCourseRecords, after step 3.
  await step(report, 'gam_course_legends', () => deleteEq(db, 'gam_course_legends', 'user_id', userId));
  await step(report, 'gam_course_legends_pre_purge', () => deleteEq(db, 'gam_course_legends_pre_purge', 'user_id', userId));
  for (const table of ['gam_user_milestones', 'gam_round_awards', 'gam_member_unit_bests']) {
    await step(report, table, () => deleteEq(db, table, 'user_id', userId));
  }
  await step(report, 'gam_round_feat_rarity', () => deleteIn(db, 'gam_round_feat_rarity', 'whs_score_id', scoreIds));
  await step(report, 'gam_notification_outbox', async () =>
    (await deleteIn(db, 'gam_notification_outbox', 'trigger_whs_score_id', scoreIds)) +
    (await deleteEq(db, 'gam_notification_outbox', 'user_id', userId)));
  await step(report, 'gam_legend_pulse_events', async () =>
    (await deleteEq(db, 'gam_legend_pulse_events', 'user_id', userId)) +
    (await deleteEq(db, 'gam_legend_pulse_events', 'counterparty_user_id', userId)));
  // Archived season podiums are history (ruling 5; Ben, 17 Dec 2026): nothing
  // is recomputed and every other placing stands. The member's placing simply
  // loses its name. First place can only be cleared once Ben has made that
  // column optional; until then that one clear is refused and reported.
  await step(report, 'season_podium_names_cleared', async () => {
    let n = 0;
    const refused: string[] = [];
    for (const col of PODIUM_PLACE_COLUMNS) {
      const { count, error } = await db.from('season_podium_archive').update({ [col]: null }, { count: 'exact' }).eq(col, userId);
      if (error) refused.push(`${col}: ${error.message}`); else n += count ?? 0;
    }
    if (refused.length) throw new Error(refused.join('; '));
    return n;
  });
  await step(report, 'featured_rounds_history', async () =>
    (await deleteIn(db, 'featured_rounds_history', 'score_id', scoreIds)) +
    (await deleteEq(db, 'featured_rounds_history', 'user_id', userId)));
  await step(report, 'whs_ai_insights_from_rounds', () => deleteIn(db, 'whs_ai_insights', 'generated_from_score_id', scoreIds));
  return report;
}

/** STEP 3. One delete; the database cascades the rest (see the header). The
 * invite completions hang off the member, not the connection, so they go here. */
export async function deleteConnections(db: Db, scope: ErasureScope, report: ErasureReport = {}): Promise<ErasureReport> {
  const { userId, connectionIds } = scope;
  await step(report, 'whs_invites', () => deleteEq(db, 'whs_invites', 'inviter_user_id', userId));
  await step(report, 'whs_invite_completions', () =>
    counted(db.from('whs_invite_completions').delete({ count: 'exact' }).or(`inviter_user_id.eq.${userId},invitee_user_id.eq.${userId}`)));
  await step(report, 'whs_connections', () => deleteIn(db, 'whs_connections', 'id', connectionIds));
  return report;
}

/** STEP 4. Rebuild the record boards the member stood on, from the rounds that
 * remain, through the evaluator's existing recompute_course_legends action.
 * `silent` keeps the crown notices out: a member promoted by someone else's
 * deletion is never told (ruling 2 of the six answers). Then the two leader
 * rails are refreshed so they stop naming a holder who has gone. */
export async function rebuildCourseRecords(
  db: Db,
  courseIds: readonly string[],
  opts: { supabaseUrl: string; serviceKey: string; fetchImpl?: typeof fetch; reason?: RebuildReason },
  report: ErasureReport = {},
): Promise<ErasureReport> {
  const doFetch = opts.fetchImpl ?? fetch;
  // The reason flag (Ben, 17 Dec 2026): the record was vacated, not beaten, so
  // the evaluator and the database both stay quiet. See _shared/rebuildReason.ts.
  const reason: RebuildReason = opts.reason ?? 'erasure';
  let notQuiet = 0;
  await step(report, 'course_records_rebuilt', async () => {
    let n = 0;
    for (const part of chunk(courseIds, RECOMPUTE_COURSE_CHUNK)) {
      const res = await doFetch(`${opts.supabaseUrl}/functions/v1/gam-evaluator`, {
        method: 'POST',
        headers: { 'x-internal-secret': (globalThis as any).Deno?.env?.get?.('INTERNAL_FN_SECRET') ?? '', 'Content-Type': 'application/json', Authorization: `Bearer ${opts.serviceKey}` },
        body: JSON.stringify({ action: 'recompute_course_legends', course_ids: part, apply: true, silent: true, reason }),
      });
      if (!res.ok) throw new Error(`recompute_course_legends answered ${res.status}`);
      // The evaluator says when the database could not keep its own side quiet.
      try {
        const answer = typeof res.json === 'function' ? await res.json() : null;
        if (answer?.quiet === false) notQuiet += part.length;
      } catch { /* an unreadable answer is not a failed rebuild */ }
      n += part.length;
    }
    return n;
  });
  if (notQuiet > 0) {
    await step(report, 'course_records_rebuilt_quietly', () => {
      throw new Error(`database reason column missing: ${notQuiet} course(s) rebuilt without it`);
    });
  }
  if (courseIds.length) {
    for (const fn of ['refresh_legendary_leaders', 'refresh_eagle_leaders']) {
      await step(report, fn, async () => {
        const { error } = await db.rpc(fn);
        if (error) throw new Error(error.message);
        return 1;
      });
    }
  }
  return report;
}

/** The consent record outlives every erasure (ruling 6): it is the evidence the
 * processing was lawful while it happened. It is stamped with the day the
 * connection ended, once, and never deleted by the three actions. */
export async function stampConsentEnded(db: Db, connectionIds: readonly string[], now: Date, report: ErasureReport = {}): Promise<ErasureReport> {
  await step(report, 'consent_records_stamped', async () => {
    let n = 0;
    for (const part of chunk(connectionIds)) {
      n += await counted(db.from('whs_connection_consents')
        .update({ connection_ended_at: now.toISOString() }, { count: 'exact' })
        .in('connection_id', part).is('connection_ended_at', null));
    }
    return n;
  });
  return report;
}

/** Six calendar years (UTC) before `now`: records whose connection ended on or
 * before this are purged. */
export function consentPurgeCutoff(now: Date): Date {
  const d = new Date(now.getTime());
  d.setUTCFullYear(d.getUTCFullYear() - CONSENT_RETENTION_YEARS);
  return d;
}

/** Purge consent records six years after their connection ended. A record with
 * no end date is never purged. Fail-soft: returns the rows removed, or 0. */
export async function purgeExpiredConsents(db: Db, now: Date): Promise<number> {
  try {
    const { count, error } = await db.from('whs_connection_consents')
      .delete({ count: 'exact' })
      .not('connection_ended_at', 'is', null)
      .lte('connection_ended_at', consentPurgeCutoff(now).toISOString());
    if (error) { console.error(JSON.stringify({ event: 'whs_consent_purge_failed', detail: error.message })); return 0; }
    if (count) console.log(JSON.stringify({ event: 'whs_consent_purged', rows: count }));
    return count ?? 0;
  } catch (e) {
    console.error(JSON.stringify({ event: 'whs_consent_purge_failed', detail: e instanceof Error ? e.message : String(e) }));
    return 0;
  }
}

/** The whole of "delete my handicap data", in the fixed order. Account deletion
 * calls the same thing. The caller records each stored password for deletion
 * BEFORE calling this, and destroys them after. */
export async function eraseHandicapData(
  db: Db,
  userId: string,
  opts: { supabaseUrl: string; serviceKey: string; now?: Date; fetchImpl?: typeof fetch; defer?: (work: Promise<unknown>) => void; reason?: RebuildReason },
): Promise<{ scope: ErasureScope; report: ErasureReport }> {
  const report: ErasureReport = {};
  const scope = await collectErasureScope(db, userId);            // 1
  await removeFromFriendsLists(db, scope, report);                // 2a
  await eraseRoundDerived(db, scope, report);                     // 2b
  await stampConsentEnded(db, scope.connectionIds, opts.now ?? new Date(), report);
  await deleteConnections(db, scope, report);                     // 3
  const rebuild = rebuildCourseRecords(db, scope.courseIds, opts, report); // 4
  if (opts.defer) opts.defer(rebuild); else await rebuild;
  return { scope, report };
}

/** Disconnect: ruling 1 only. The connection row is kept soft-deleted by the
 * caller and the member's own rounds stay, so nothing derived is touched. */
export async function eraseOnDisconnect(db: Db, userId: string, now: Date = new Date()): Promise<{ scope: ErasureScope; report: ErasureReport }> {
  const report: ErasureReport = {};
  const scope = await collectErasureScope(db, userId);
  await removeFromFriendsLists(db, scope, report);
  await stampConsentEnded(db, scope.connectionIds, now, report);
  return { scope, report };
}
