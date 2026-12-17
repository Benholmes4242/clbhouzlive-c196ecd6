/**
 * Ben's rulings, 17 Dec 2026.
 *  - A record vacated by an erasure or an account deletion is rebuilt with a
 *    reason, and that rebuild tells nobody: no notice, no push, no history
 *    event. Only a genuine new round that displaces a standing record notifies.
 *  - An archived season podium is history: a departing member's placing loses
 *    its name and nothing else changes.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  parseRebuildReason, stampRebuildReason, isMissingReasonColumn,
  QUIET_REBUILD_REASONS, REBUILD_REASON_COLUMN,
} from '../../supabase/functions/_shared/rebuildReason';
import {
  rebuildCourseRecords, eraseRoundDerived, eraseHandicapData, PODIUM_PLACE_COLUMNS,
} from '../../supabase/functions/_shared/whsErasure';

const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
const U = 'user-a';

interface Op { table: string; op: string; filters: [string, string, unknown][]; patch?: unknown; body?: any }

function fakeDb(opts: { refuseUpdate?: (table: string, patch: any) => boolean } = {}) {
  const ops: Op[] = [];
  const data: Record<string, any[]> = {
    whs_connections: [{ id: 'c1', passport_id: 'P1' }],
    whs_scores: [{ id: 's1' }],
    gam_round_stats: [{ course_id: 'course-1' }],
  };
  const make = (table: string, op: string, patch?: unknown) => {
    const rec: Op = { table, op, filters: [], patch };
    ops.push(rec);
    const result = () => {
      if (op === 'select') return { data: data[table] ?? [], error: null };
      if (op === 'update' && opts.refuseUpdate?.(table, patch)) return { count: null, error: { message: 'null value violates not-null constraint' } };
      return { count: 1, error: null };
    };
    const q: any = {};
    for (const f of ['eq', 'in', 'is', 'lte']) q[f] = (c: string, v: unknown) => { rec.filters.push([f, c, v]); return q; };
    q.not = (c: string, o: string, v: unknown) => { rec.filters.push(['not', `${c}.${o}`, v]); return q; };
    q.or = (v: string) => { rec.filters.push(['or', '', v]); return q; };
    q.range = () => q;
    q.then = (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve(result()).then(res, rej);
    return q;
  };
  return {
    ops,
    from: (table: string) => ({
      select: () => make(table, 'select'),
      delete: () => make(table, 'delete'),
      update: (patch: unknown) => make(table, 'update', patch),
    }),
    rpc: async (fn: string) => { ops.push({ table: fn, op: 'rpc', filters: [] }); return { error: null }; },
  };
}
const fakeFetch = (db: ReturnType<typeof fakeDb>, answer: unknown = { ok: true }) => (async (_url: string, init: { body: string }) => {
  db.ops.push({ table: 'gam-evaluator', op: 'fetch', filters: [], body: JSON.parse(init.body) });
  return { ok: true, status: 200, json: async () => answer };
}) as unknown as typeof fetch;
const SCOPE = { userId: U, connectionIds: ['c1'], passportIds: ['P1'], scoreIds: ['s1'], courseIds: ['course-1'] };

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'log').mockImplementation(() => {}); });

describe('the reason a record board is rebuilt', () => {
  it('there are two quiet reasons: an erasure and a deletion', () => {
    expect([...QUIET_REBUILD_REASONS]).toEqual(['erasure', 'deletion']);
  });
  it('a rebuild with no reason is a normal one', () => {
    expect(parseRebuildReason({ action: 'recompute_course_legends', apply: true })).toBeNull();
    expect(parseRebuildReason(undefined)).toBeNull();
  });
  it('reads erasure and deletion, and nothing else', () => {
    expect(parseRebuildReason({ reason: 'erasure' })).toBe('erasure');
    expect(parseRebuildReason({ reason: 'deletion' })).toBe('deletion');
    expect(parseRebuildReason({ reason: 'new_round' })).toBeNull();
    expect(parseRebuildReason({ reason: 7 })).toBeNull();
  });
  it('a request for silence with no reason is treated as an erasure, never as a normal rebuild', () => {
    expect(parseRebuildReason({ silent: true })).toBe('erasure');
    expect(parseRebuildReason({ silent: true, reason: 'nonsense' })).toBe('erasure');
    expect(parseRebuildReason({ silent: 'true' })).toBeNull();
  });
});

describe('rows written on a rebuild', () => {
  const rows = [{ user_id: 'b', rank: 1 }, { user_id: 'c', rank: 2 }];
  it('a normal rebuild writes no reason at all, so a genuine new record still notifies', () => {
    for (const r of stampRebuildReason(rows, null)) expect(REBUILD_REASON_COLUMN in r).toBe(false);
  });
  it('a quiet rebuild marks every row, first place included', () => {
    expect(stampRebuildReason(rows, 'erasure').map((r) => r.rebuild_reason)).toEqual(['erasure', 'erasure']);
    expect(stampRebuildReason(rows, 'deletion').map((r) => r.rebuild_reason)).toEqual(['deletion', 'deletion']);
  });
  it('recognises only the missing reason column as the reason to fall back', () => {
    expect(isMissingReasonColumn({ code: 'PGRST204', message: "Could not find the 'rebuild_reason' column of 'gam_course_legends' in the schema cache" })).toBe(true);
    expect(isMissingReasonColumn({ code: '42703', message: 'column "rebuild_reason" of relation "gam_course_legends" does not exist' })).toBe(true);
    expect(isMissingReasonColumn({ code: 'PGRST204', message: "Could not find the 'rank' column" })).toBe(false);
    expect(isMissingReasonColumn({ code: '23505', message: 'duplicate key rebuild_reason' })).toBe(false);
    expect(isMissingReasonColumn(null)).toBe(false);
  });
});

describe('the erasure path asks for a quiet rebuild', () => {
  it('"delete my handicap data" sends the reason erasure', async () => {
    const db = fakeDb();
    await rebuildCourseRecords(db, ['course-1'], { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db) });
    const body = db.ops.find((o) => o.op === 'fetch')!.body;
    expect({ reason: body.reason, silent: body.silent }).toEqual({ reason: 'erasure', silent: true });
  });
  it('account deletion sends the reason deletion, through the same rule', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db), reason: 'deletion' });
    expect(db.ops.find((o) => o.op === 'fetch')!.body.reason).toBe('deletion');
    expect(read('supabase/functions/delete-account/index.ts')).toMatch(/eraseHandicapData\(admin, targetId, \{[^}]*reason: 'deletion'/);
  });
  it('a rebuild the database could not keep quiet is reported, and still counted as rebuilt', async () => {
    const db = fakeDb();
    const report = await rebuildCourseRecords(db, ['course-1', 'course-2'], { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db, { ok: true, quiet: false }) });
    expect(report.course_records_rebuilt).toEqual({ rows: 2 });
    expect(report.course_records_rebuilt_quietly.error).toBe('database reason column missing: 2 course(s) rebuilt without it');
  });
  it('a quiet rebuild reports nothing extra', async () => {
    const db = fakeDb();
    const report = await rebuildCourseRecords(db, ['course-1'], { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db, { ok: true, quiet: true }) });
    expect(report.course_records_rebuilt_quietly).toBeUndefined();
  });
});

describe('the evaluator keeps a vacated record quiet', () => {
  const src = read('supabase/functions/gam-evaluator/index.ts');
  const action = src.slice(src.indexOf('body?.action === "recompute_course_legends"'), src.indexOf('// Cron drain'));
  it('carries the reason per request, never as a flag shared with the round queue', () => {
    expect(src).toContain('const rebuildReasonStore = new AsyncLocalStorage<{ reason: RebuildReason | null; quiet: boolean }>();');
    expect(src).not.toMatch(/let REBUILD_REASON/);
    expect(action).toMatch(/await rebuildReasonStore\.run\(rebuildCtx, async \(\) => \{\s*for \(const cfg of LEGEND_CATS\) await recomputeLegend\(c\.id, cfg\);/);
  });
  it('an erasure or a deletion is silent whether or not the caller said so', () => {
    expect(action).toContain('const rebuildCtx = { reason: parseRebuildReason(body), quiet: true };');
    expect(action).toContain('if (rebuildCtx.reason) body.silent = true;');
    expect(action.indexOf('if (rebuildCtx.reason) body.silent = true;')).toBeLessThan(action.indexOf('if (body?.silent !== true) {'));
  });
  it('marks the rows it inserts, so the database writes no history event and no notice', () => {
    expect(src).toContain('.insert(stampRebuildReason(rows, rebuildCtx?.reason ?? null));');
  });
  it('still writes the board when the column is missing, and says the rebuild was not quiet', () => {
    const at = src.indexOf('if (insertErr && rebuildCtx?.reason && isMissingReasonColumn(insertErr)) {');
    const block = src.slice(at, at + 700);
    expect(at).toBeGreaterThan(-1);
    expect(block).toContain('rebuildCtx.quiet = false;');
    expect(block).toContain('.insert(rows)');
    expect(action).toContain('quiet: rebuildCtx.quiet');
  });
  it('a round that is played passes no reason', () => {
    expect(src).toContain('for (const cfg of LEGEND_CATS) await recomputeLegend(stats.course_id, cfg, trigger);');
  });
});

describe('record history events leave with the member, before the connection', () => {
  it('both sides of an event are removed, ahead of the connection delete', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db) });
    const pulse = db.ops.map((o, i) => ({ o, i })).filter(({ o }) => o.table === 'gam_legend_pulse_events' && o.op === 'delete');
    expect(pulse.map(({ o }) => o.filters[0])).toEqual([['eq', 'user_id', U], ['eq', 'counterparty_user_id', U]]);
    const conn = db.ops.findIndex((o) => o.table === 'whs_connections' && o.op === 'delete');
    for (const { i } of pulse) expect(i).toBeLessThan(conn);
  });
});

describe('archived season podiums', () => {
  it('names the three placings', () => {
    expect([...PODIUM_PLACE_COLUMNS]).toEqual(['first_place_user_id', 'second_place_user_id', 'third_place_user_id']);
  });
  it('a departing member\'s placing loses its name, and only theirs', async () => {
    const db = fakeDb();
    await eraseRoundDerived(db, SCOPE);
    const podium = db.ops.filter((o) => o.table === 'season_podium_archive');
    expect(podium.map((o) => [o.op, o.patch, o.filters])).toEqual([
      ['update', { first_place_user_id: null }, [['eq', 'first_place_user_id', U]]],
      ['update', { second_place_user_id: null }, [['eq', 'second_place_user_id', U]]],
      ['update', { third_place_user_id: null }, [['eq', 'third_place_user_id', U]]],
    ]);
  });
  it('no podium row is ever deleted or recomputed', async () => {
    const db = fakeDb();
    await eraseHandicapData(db, U, { supabaseUrl: 'https://x', serviceKey: 'k', fetchImpl: fakeFetch(db) });
    expect(db.ops.some((o) => o.table === 'season_podium_archive' && o.op !== 'update')).toBe(false);
    expect(db.ops.some((o) => o.op === 'rpc' && /podium|season/.test(o.table))).toBe(false);
  });
  it('a placing the database refuses to clear is reported, and the other two are still cleared', async () => {
    const db = fakeDb({ refuseUpdate: (t, patch) => t === 'season_podium_archive' && 'first_place_user_id' in patch });
    const report = await eraseRoundDerived(db, SCOPE);
    expect(report.season_podium_names_cleared).toEqual({ rows: 0, error: 'first_place_user_id: null value violates not-null constraint' });
    expect(db.ops.filter((o) => o.table === 'season_podium_archive').length).toBe(3);
  });
});
