import { beforeAll, describe, expect, it, vi } from 'vitest';

// Ben's rulings, 18 Dec 2026: sync writes a round's course only from a payload
// carrying a course number; nothing sent leaves the stored course as it is; a
// different number wins; every "nothing sent against a round holding a course"
// is recorded; a failed course write fails only the rounds that depend on it.

beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });

type Stored = { id: string; whs_score_uid: string; course_id: string | null };
type Call = { table: string; op: 'upsert' | 'insert' | 'rpc'; payload: any[] };

function fakeClient(stored: Stored[], opts: { failCourseNumbers?: number[] } = {}) {
  const calls: Call[] = [];
  const fail = new Set(opts.failCourseNumbers ?? []);
  const builder = (table: string) => {
    const b: any = {
      select: () => b, eq: () => b,
      in: () => Promise.resolve({ data: stored, error: null }),
      insert: (row: any) => { calls.push({ table, op: 'insert', payload: [row] }); return Promise.resolve({ error: null }); },
      upsert: (rows: any[]) => {
        calls.push({ table, op: 'upsert', payload: rows });
        if (table !== 'whs_courses') return Promise.resolve({ error: null });
        const bad = rows.some((r) => fail.has(r.upstream_course_id));
        return {
          select: () => Promise.resolve(bad
            ? { data: null, error: { message: 'course write refused' } }
            : { data: rows.map((r) => ({ id: `course-${r.upstream_course_id}`, upstream_course_id: r.upstream_course_id })), error: null }),
        };
      },
    };
    return b;
  };
  const rpc = (name: string, args: any) => { calls.push({ table: name, op: 'rpc', payload: [args] }); return Promise.resolve({ error: null }); };
  return { calls, client: { from: (t: string) => builder(t), rpc } as any };
}

const score = (uid: string, courseNumber: number | null) => ({
  ScoreId: Number(uid), WHSScoreUID: uid, PlayDate: '2024-06-04T00:00:00',
  Course: courseNumber == null ? { Name: 'St Pierre-Old Course' } : { CourseId: courseNumber, Name: `Course ${courseNumber}` },
  TotalHoles: 18, IsNineHole: false, ActualGross: 80, AdjustedGross: 79,
});

async function load() {
  vi.doMock('../../supabase/functions/_shared/courseMappingTrigger.ts', () => ({ requestCourseMapping: () => {} }));
  const egApi = '../../supabase/functions/_shared/eg-api';
  return (await import(/* @vite-ignore */ egApi)) as {
    upsertScores: (c: any, id: string, s: any[]) => Promise<{ written: number; rejected: number; failures: Array<{ whsScoreUid: string | null; constraint: string | null }> }>;
  };
}

const roundRows = (calls: Call[]) =>
  calls.filter((c) => c.table === 'whs_scores' && c.op === 'upsert').flatMap((c) => c.payload);
// Ruled 18 Dec 2026: expected noise goes to its own table through one database
// call per member, merged into one row per sync run; never the divergence log.
const logRows = (calls: Call[]) =>
  calls.filter((c) => c.op === 'rpc' && c.table === 'whs_record_feed_course_omissions').flatMap((c) => c.payload);
const divergenceWrites = (calls: Call[]) => calls.filter((c) => c.table === 'whs_course_divergence_log');

describe('sync never blanks a stored course (18 Dec 2026)', () => {
  it('leaves the course column out when the feed sends no course number for a stored round', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([{ id: 'r1', whs_score_uid: '1', course_id: 'course-77' }]);
    await upsertScores(client, 'c1', [score('1', null)]);
    const row = roundRows(calls).find((r) => r.whs_score_uid === '1');
    expect(row).toBeDefined();
    expect('course_id' in row).toBe(false);
  });

  it('leaves the column out for a stored round that holds no course either', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([{ id: 'r1', whs_score_uid: '1', course_id: null }]);
    await upsertScores(client, 'c1', [score('1', null)]);
    expect('course_id' in roundRows(calls)[0]).toBe(false);
    expect(logRows(calls)).toHaveLength(0);
  });

  it('records every round where the feed sent nothing against a stored course', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([
      { id: 'r1', whs_score_uid: '1', course_id: 'course-77' },
      { id: 'r2', whs_score_uid: '2', course_id: 'course-78' },
      { id: 'r3', whs_score_uid: '3', course_id: null },
    ]);
    await upsertScores(client, 'c1', [score('1', null), score('2', null), score('3', null)]);
    expect(logRows(calls)).toEqual([{ p_round_ids: ['r1', 'r2'] }]);
    expect(divergenceWrites(calls)).toHaveLength(0);
  });

  it('lets a different course number win over the stored course', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([{ id: 'r1', whs_score_uid: '1', course_id: 'course-77' }]);
    await upsertScores(client, 'c1', [score('1', 90)]);
    expect(roundRows(calls).find((r) => r.whs_score_uid === '1').course_id).toBe('course-90');
    expect(logRows(calls)).toHaveLength(0);
  });

  it('still writes a new round with no course number, holding no course', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([]);
    await upsertScores(client, 'c1', [score('5', null)]);
    const row = roundRows(calls)[0];
    expect(row.whs_score_uid).toBe('5');
    expect(row.course_id).toBeNull();
  });

  it('never puts rows with and without the course column in one statement', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([
      { id: 'r1', whs_score_uid: '1', course_id: 'course-77' },
      { id: 'r2', whs_score_uid: '2', course_id: 'course-78' },
    ]);
    await upsertScores(client, 'c1', [score('1', null), score('2', 78), score('3', null)]);
    for (const c of calls.filter((x) => x.table === 'whs_scores')) {
      expect(new Set(c.payload.map((r) => 'course_id' in r)).size).toBe(1);
    }
  });

  it('fails only the rounds that depend on a failed course write, and writes the rest', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient(
      [{ id: 'r1', whs_score_uid: '1', course_id: 'course-77' }],
      { failCourseNumbers: [91] },
    );
    const result = await upsertScores(client, 'c1', [score('1', 91), score('2', 92), score('3', null)]);
    const written = roundRows(calls).map((r) => r.whs_score_uid).sort();
    expect(written).toEqual(['2', '3']);
    expect(roundRows(calls).find((r) => r.whs_score_uid === '2').course_id).toBe('course-92');
    expect(result.written).toBe(2);
    expect(result.rejected).toBe(1);
    expect(result.failures).toEqual([expect.objectContaining({ whsScoreUid: '1', constraint: 'course_write_failed' })]);
  });

  it('reports the held-back rounds even when every round in the batch depended on the failed course', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([], { failCourseNumbers: [91] });
    const result = await upsertScores(client, 'c1', [score('1', 91)]);
    expect(roundRows(calls)).toHaveLength(0);
    expect(result).toEqual(expect.objectContaining({ written: 0, rejected: 1 }));
  });
});
