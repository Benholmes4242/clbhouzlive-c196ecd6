/**
 * Ben's rulings 1 and 2 (16 Dec 2026), built against what the database does
 * (R6 to R8): every derived row finds its round through a score id the
 * database nulls when the score goes, so the order is fixed.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  collectErasureScope, removeFromFriendsLists, eraseRoundDerived, eraseHandicapData, eraseOnDisconnect,
  rebuildCourseRecords, purgeExpiredConsents, consentPurgeCutoff, chunk,
  CONSENT_RETENTION_YEARS, RECOMPUTE_COURSE_CHUNK, ERASURE_ORDER,
} from '../../supabase/functions/_shared/whsErasure';

const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
const U = 'user-a';

interface Op { table: string; op: 'select' | 'delete' | 'update' | 'rpc' | 'fetch'; filters: [string, string, unknown][]; patch?: unknown; body?: any }

/** A stand-in database that records every operation in order. */
function fakeDb(opts: { data?: Record<string, any[]>; failTables?: string[]; failSelect?: string[] } = {}) {
  const ops: Op[] = [];
  const data: Record<string, any[]> = {
    whs_connections: [{ id: 'c1', passport_id: 'P1' }],
    whs_scores: [{ id: 's1' }, { id: 's2' }],
    gam_round_stats: [{ course_id: 'course-1' }, { course_id: null }],
    gam_course_legends: [{ course_id: 'course-2' }],
    whs_friends: [{ id: 'f9', connection_id: 'c-other' }],
    posts: [{ id: 'post-1' }],
    ...opts.data,
  };
  const make = (table: string, op: Op['op'], patch?: unknown) => {
    const rec: Op = { table, op, filters: [], patch };
    ops.push(rec);
    const result = () => {
      if (op === 'select') {
        if (opts.failSelect?.includes(table)) return { data: null, error: { message: `${table} unreadable` } };
        return { data: data[table] ?? [], error: null };
      }
      if (opts.failTables?.includes(table)) return { count: null, error: { message: `${table} refused` } };
      return { count: 1, error: null };
    };
    const q: any = {
      eq: (c: string, v: unknown) => { rec.filters.push(['eq', c, v]); return q; },
      in: (c: string, v: unknown) => { rec.filters.push(['in', c, v]); return q; },
      is: (c: string, v: unknown) => { rec.filters.push(['is', c, v]); return q; },
      not: (c: string, o: string, v: unknown) => { rec.filters.push(['not', `${c}.${o}`, v]); return q; },
      lte: (c: string, v: unknown) => { rec.filters.push(['lte', c, v]); return q; },
      or: (v: string) => { rec.filters.push(['or', '', v]); return q; },
      range: () => q,
      then: (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve(result()).then(res, rej),
    };
    return q;
  };
  return {
    ops,
    from: (table: string) => ({
      select: () => make(table, 'select'),
      delete: () => make(table, 'delete'),
      update: (patch: unknown) => make(table, 'update', patch),
    }),
    rpc: async (name: string) => { ops.push({ table: name, op: 'rpc', filters: [] }); return { error: null }; },
  };
}
const fakeFetch = (db: ReturnType<typeof fakeDb>, status = 200) => (async (_url: string, init: { body: string }) => {
  db.ops.push({ table: 'gam-evaluator', op: 'fetch', filters: [], body: JSON.parse(init.body) });
  return { ok: status === 200, status };
}) as unknown as typeof fetch;
const OPTS = (db: ReturnType<typeof fakeDb>) => ({ supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db), now: new Date('2026-12-16T12:00:00Z') });
const idx = (ops: Op[], pred: (o: Op) => boolean) => ops.findIndex(pred);
const writes = (ops: Op[]) => ops.filter((o) => o.op === 'delete' || o.op === 'update');

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'log').mockImplementation(() => {}); });

describe('the fixed order (the ordering trap)', () => {
  it('names the order: collect, friends, derived, connection, records', () => {
    expect([...ERASURE_ORDER]).toEqual(['collect', 'friends', 'derived', 'connection', 'records']);
  });
  it('reads the round ids before anything is deleted', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const readScores = idx(db.ops, (o) => o.table === 'whs_scores' && o.op === 'select');
    const firstWrite = idx(db.ops, (o) => o.op === 'delete' || o.op === 'update');
    expect(readScores).toBeGreaterThanOrEqual(0);
    expect(readScores).toBeLessThan(firstWrite);
  });
  it('deletes the connection row only after every row that points at a round', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const conn = idx(db.ops, (o) => o.table === 'whs_connections' && o.op === 'delete');
    const after = writes(db.ops.slice(conn + 1)).map((o) => o.table);
    expect(conn).toBeGreaterThan(0);
    expect(after).toEqual([]);
    for (const t of ['posts', 'post_drafts', 'gam_course_legends', 'gam_user_badges', 'gam_streaks', 'gam_notification_outbox', 'friend_featured_round', 'course_hole_media']) {
      expect(idx(db.ops, (o) => o.table === t && o.op !== 'select'), t).toBeLessThan(conn);
    }
  });
  it('never deletes scores, hole scores or round stats itself: the connection delete cascades them', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const direct = db.ops.filter((o) => o.op === 'delete').map((o) => o.table);
    for (const t of ['whs_scores', 'whs_score_holes', 'gam_round_stats', 'whs_handicap_snapshots', 'whs_sync_queue']) expect(direct).not.toContain(t);
  });
  it('rebuilds the record boards only after the connection has gone', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const conn = idx(db.ops, (o) => o.table === 'whs_connections' && o.op === 'delete');
    const rebuild = idx(db.ops, (o) => o.op === 'fetch');
    expect(rebuild).toBeGreaterThan(conn);
  });
  it('a failed read of the connections deletes nothing', async () => {
    const db = fakeDb({ failSelect: ['whs_connections'] });
    await expect(eraseHandicapData(db, U, OPTS(db))).rejects.toThrow('whs_connections read failed');
    expect(writes(db.ops)).toEqual([]);
  });
  it('a failed read of the rounds deletes nothing', async () => {
    const db = fakeDb({ failSelect: ['whs_scores'] });
    await expect(eraseHandicapData(db, U, OPTS(db))).rejects.toThrow('whs_scores read failed');
    expect(writes(db.ops)).toEqual([]);
  });
});

describe('what is collected', () => {
  it('connections, passports, rounds and the courses they stand on', async () => {
    const scope = await collectErasureScope(fakeDb(), U);
    expect(scope).toEqual({ userId: U, connectionIds: ['c1'], passportIds: ['P1'], scoreIds: ['s1', 's2'], courseIds: ['course-1', 'course-2'] });
  });
  it('long id lists are split', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe('ruling 2: everything derived from the rounds', () => {
  it('a round post is deleted, not left to the nulled link', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const del = db.ops.find((o) => o.table === 'posts' && o.op === 'delete');
    expect(del?.filters).toEqual([['in', 'id', ['post-1']]]);
    expect(db.ops.some((o) => o.table === 'posts' && o.op === 'update')).toBe(false);
  });
  it('round posts are found on both round links', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const cols = db.ops.filter((o) => o.table === 'posts' && o.op === 'select').map((o) => o.filters[0][1]);
    expect(cols).toEqual(['whs_score_id', 'attached_score_id']);
  });
  it('a hole photo stays: only its round link is cleared', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const ops = db.ops.filter((o) => o.table === 'course_hole_media');
    expect(ops.map((o) => o.op)).toEqual(['update']);
    expect(ops[0].patch).toEqual({ proof_score_id: null });
  });
  it('records, badges, streaks, milestones, awards, bests and level go for this member only', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    for (const t of ['gam_course_legends', 'gam_user_badges', 'gam_streaks', 'gam_user_milestones', 'gam_round_awards', 'gam_member_unit_bests', 'gam_user_level_events']) {
      const dels = db.ops.filter((o) => o.table === t && o.op === 'delete');
      expect(dels.map((o) => o.filters), t).toEqual([[['eq', 'user_id', U]]]);
    }
  });
  it('one store that refuses never stops the rest, and the report names it', async () => {
    const db = fakeDb({ failTables: ['gam_user_badges'] });
    const { report } = await eraseHandicapData(db, U, OPTS(db));
    expect(report.gam_user_badges.error).toBe('gam_user_badges refused');
    expect(db.ops.some((o) => o.table === 'gam_streaks' && o.op === 'delete')).toBe(true);
    expect(db.ops.some((o) => o.table === 'whs_connections' && o.op === 'delete')).toBe(true);
  });
});

describe('notices about a deleted round are removed, not left to land nowhere', () => {
  const run = async () => { const db = fakeDb(); await eraseRoundDerived(db, { userId: U, connectionIds: ['c1'], passportIds: ['P1'], scoreIds: ['s1', 's2'], courseIds: [] }); return db; };
  const notif = (db: ReturnType<typeof fakeDb>) => db.ops.filter((o) => o.table === 'notifications' && o.op === 'delete');
  it('a notice is matched in each place it can name its round, always by the round ids', async () => {
    const dels = notif(await run());
    const cols = dels.map((o) => o.filters.filter((f) => f[0] === 'in' && String(f[2]) === 's1,s2').map((f) => f[1])[0]).sort();
    expect(cols).toEqual(['data->>score_id', 'data->>target_id', 'data->>whs_score_id', 'entity_id']);
    for (const o of dels) expect(o.filters.some((f) => f[0] === 'in' && String(f[2]) === 's1,s2')).toBe(true);
  });
  it('an entity id only counts when the notice says it is a round, and a target id only when the target is a round', async () => {
    const dels = notif(await run());
    const byEntity = dels.find((o) => o.filters.some((f) => f[1] === 'entity_id'))!;
    expect(byEntity.filters).toContainEqual(['in', 'entity_type', ['score', 'round']]);
    const byTarget = dels.find((o) => o.filters.some((f) => f[1] === 'data->>target_id'))!;
    expect(byTarget.filters).toContainEqual(['eq', 'data->>target_type', 'round']);
  });
  it('no notice is removed by member, so other notices in anyone\'s Activity stay', async () => {
    for (const o of notif(await run())) expect(o.filters.some((f) => f[1] === 'user_id' || f[1] === 'actor_id')).toBe(false);
  });
  it('only unsent phone pushes about the round are removed', async () => {
    const dels = (await run()).ops.filter((o) => o.table === 'push_notification_queue' && o.op === 'delete');
    expect(dels.length).toBe(2);
    for (const o of dels) expect(o.filters).toContainEqual(['is', 'sent_at', null]);
  });
  it('with no rounds, no notice is touched', async () => {
    const db = fakeDb(); await eraseRoundDerived(db, { userId: U, connectionIds: [], passportIds: [], scoreIds: [], courseIds: [] });
    expect(db.ops.filter((o) => o.table === 'notifications' || o.table === 'push_notification_queue')).toEqual([]);
  });
  it('the notices go before the connection, while the round ids are still known', async () => {
    const db = fakeDb(); await eraseHandicapData(db, U, OPTS(db));
    expect(idx(db.ops, (o) => o.table === 'notifications' && o.op === 'delete')).toBeLessThan(idx(db.ops, (o) => o.table === 'whs_connections' && o.op === 'delete'));
  });
});

describe('ruling 1: friends lists, deleted not hidden', () => {
  it('the entry leaves other members\' lists with its ranks, rivalries, history and featured round', async () => {
    const db = fakeDb();
    const scope = await collectErasureScope(db, U);
    await removeFromFriendsLists(db, scope);
    const del = (t: string) => db.ops.filter((o) => o.table === t && o.op === 'delete').map((o) => o.filters[0]);
    expect(del('whs_friends')).toEqual([['in', 'id', ['f9']], ['in', 'connection_id', ['c1']]]);
    expect(del('whs_friend_leaderboard_snapshots')).toEqual([['in', 'friend_row_id', ['f9']], ['eq', 'user_id', U]]);
    expect(del('friend_rivalry')).toEqual([['in', 'rival_friend_row_id', ['f9']], ['eq', 'rival_user_id', U], ['eq', 'user_id', U]]);
    expect(del('friend_featured_round')).toEqual([['in', 'score_id', ['s1', 's2']], ['eq', 'user_id', U]]);
    expect(del('whs_friend_handicap_snapshots')).toEqual([['in', 'friend_passport_id', ['P1']]]);
  });
  it('the friend sentence is cleared whole for those members and for the member', async () => {
    const db = fakeDb();
    await removeFromFriendsLists(db, await collectErasureScope(db, U));
    const up = db.ops.find((o) => o.table === 'whs_ai_insights' && o.op === 'update');
    expect(up?.patch).toEqual({ friend_narrative: null });
    expect(up?.filters).toEqual([['in', 'connection_id', ['c-other', 'c1']]]);
  });
  it('the entries are deleted last, after everything keyed on them', async () => {
    const db = fakeDb();
    await removeFromFriendsLists(db, await collectErasureScope(db, U));
    const firstFriendDelete = idx(db.ops, (o) => o.table === 'whs_friends' && o.op === 'delete');
    for (const t of ['whs_friend_leaderboard_snapshots', 'friend_rivalry', 'friend_featured_round']) {
      expect(idx(db.ops, (o) => o.table === t && o.op === 'delete')).toBeLessThan(firstFriendDelete);
    }
  });
});

describe('disconnect: ruling 1 only', () => {
  it('removes the friends lists and touches no round, record, badge, post or connection row', async () => {
    const db = fakeDb();
    await eraseOnDisconnect(db, U, new Date('2026-12-16T12:00:00Z'));
    const written = [...new Set(writes(db.ops).map((o) => o.table))].sort();
    expect(written).toEqual(['friend_featured_round', 'friend_rivalry', 'whs_ai_insights', 'whs_connection_consents', 'whs_friend_handicap_snapshots', 'whs_friend_leaderboard_snapshots', 'whs_friends']);
    expect(db.ops.some((o) => o.op === 'fetch')).toBe(false);
  });
});

describe('record boards are rebuilt, and nobody is told', () => {
  it('uses the evaluator\'s own action, applied and silent, ten courses at a time', async () => {
    const db = fakeDb();
    const ids = Array.from({ length: 23 }, (_, i) => `course-${i}`);
    await rebuildCourseRecords(db, ids, OPTS(db));
    const calls = db.ops.filter((o) => o.op === 'fetch').map((o) => o.body);
    expect(RECOMPUTE_COURSE_CHUNK).toBe(10);
    expect(calls.map((b) => b.course_ids.length)).toEqual([10, 10, 3]);
    for (const b of calls) expect({ action: b.action, apply: b.apply, silent: b.silent }).toEqual({ action: 'recompute_course_legends', apply: true, silent: true });
  });
  it('then refreshes the two leader rails', async () => {
    const db = fakeDb();
    await rebuildCourseRecords(db, ['course-1'], OPTS(db));
    expect(db.ops.filter((o) => o.op === 'rpc').map((o) => o.table)).toEqual(['refresh_legendary_leaders', 'refresh_eagle_leaders']);
  });
  it('with no course to rebuild it calls nothing', async () => {
    const db = fakeDb();
    await rebuildCourseRecords(db, [], OPTS(db));
    expect(db.ops).toEqual([]);
  });
  it('a refused rebuild is reported, not thrown', async () => {
    const db = fakeDb();
    const report = await rebuildCourseRecords(db, ['course-1'], { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db, 500) });
    expect(report.course_records_rebuilt.error).toBe('recompute_course_legends answered 500');
  });
  it('the evaluator skips the crown notices when asked to be silent', () => {
    const src = read('supabase/functions/gam-evaluator/index.ts');
    const block = src.slice(src.indexOf('body?.action === "recompute_course_legends"'), src.indexOf('return json({ ok: true, applied: true, done, unknown });'));
    expect(block).toMatch(/if \(body\?\.silent !== true\) \{\s*await maybeEmitCrownDelta\(c\.id\)/);
  });
});

describe('the consent record survives, and is purged six years after the connection ended', () => {
  it('no action deletes a consent record; it is stamped with the end date once', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    const ops = db.ops.filter((o) => o.table === 'whs_connection_consents');
    expect(ops.map((o) => o.op)).toEqual(['update']);
    expect(ops[0].patch).toEqual({ connection_ended_at: '2026-12-16T12:00:00.000Z' });
    expect(ops[0].filters).toEqual([['in', 'connection_id', ['c1']], ['is', 'connection_ended_at', null]]);
  });
  it('the stamp is written before the connection row goes', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, OPTS(db));
    expect(idx(db.ops, (o) => o.table === 'whs_connection_consents')).toBeLessThan(idx(db.ops, (o) => o.table === 'whs_connections' && o.op === 'delete'));
  });
  it('the cutoff is six calendar years before now', () => {
    expect(CONSENT_RETENTION_YEARS).toBe(6);
    expect(consentPurgeCutoff(new Date('2032-12-16T12:00:00Z')).toISOString()).toBe('2026-12-16T12:00:00.000Z');
  });
  it('the purge takes only records with an end date on or before the cutoff', async () => {
    const db = fakeDb();
    await purgeExpiredConsents(db, new Date('2032-12-16T12:00:00Z'));
    expect(db.ops).toHaveLength(1);
    expect(db.ops[0].op).toBe('delete');
    expect(db.ops[0].filters).toEqual([['not', 'connection_ended_at.is', null], ['lte', 'connection_ended_at', '2026-12-16T12:00:00.000Z']]);
  });
  it('a refused purge returns nothing and does not throw', async () => {
    expect(await purgeExpiredConsents(fakeDb({ failTables: ['whs_connection_consents'] }), new Date())).toBe(0);
  });
  it('the statement for Ben records the reason against the table', () => {
    const sql = read('.lovable/reports/erasure-build/sql/01-consent-connection-ended.sql');
    expect(sql).toContain('add column connection_ended_at timestamptz');
    expect(sql).toContain('comment on table public.whs_connection_consents is');
    expect(sql).toContain('six years');
  });
});

describe('the three actions use the one rule', () => {
  const disconnect = read('supabase/functions/disconnect-whs/index.ts');
  const wipe = read('supabase/functions/delete-whs-data/index.ts');
  const account = read('supabase/functions/delete-account/index.ts');
  it('each imports it', () => {
    expect(disconnect).toContain("import { eraseOnDisconnect } from '../_shared/whsErasure.ts';");
    expect(wipe).toContain("import { eraseHandicapData } from '../_shared/whsErasure.ts';");
    expect(account).toContain("import { eraseHandicapData } from '../_shared/whsErasure.ts';");
  });
  it('none keeps its own delete of a handicap store', () => {
    for (const src of [disconnect, wipe, account]) {
      expect(src).not.toMatch(/from\(['"](whs_scores|whs_score_holes|whs_friends|whs_handicap_snapshots|whs_invites|whs_invite_completions)['"]\)\s*\.delete/);
      expect(src).not.toMatch(/from\(['"]whs_connections['"]\)\s*\.delete/);
    }
  });
  it('each records the stored password for deletion before the rule runs', () => {
    expect(wipe.indexOf('recordPasswordDeletion(admin')).toBeLessThan(wipe.indexOf('eraseHandicapData(admin'));
    expect(account.indexOf('recordPasswordDeletion(admin')).toBeLessThan(account.indexOf('eraseHandicapData(admin'));
    expect(wipe.indexOf('eraseHandicapData(admin')).toBeLessThan(wipe.indexOf('tryPasswordDeletion(admin'));
  });
  it('disconnect clears the connected flag in code, and connecting sets it back', () => {
    expect(disconnect).toContain('.update({ eg_handicap_index: null, eg_app_connected: false })');
    expect(read('supabase/functions/connect-whs/index.ts')).toContain('.update({ eg_app_connected: true })');
  });
  it('delete my handicap data clears the synced figures held on the profile', () => {
    expect(wipe).toContain('.update({ eg_handicap_index: null, eg_app_connected: false, eg_recent_rounds: null })');
  });
  it('a failed erasure is reported to the member as failed, never as done', () => {
    expect(wipe).toContain('JSON.stringify({ ok: false, error: "delete_failed" })');
  });
});
