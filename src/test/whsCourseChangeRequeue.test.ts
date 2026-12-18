import { describe, expect, it } from 'vitest';

// Ben's ruling, 18 Dec 2026: when sync changes the course a stored, judged
// round holds, the round is judged again with the app's own queue reset, so the
// analysis never keeps a course the round no longer names.

type Row = { id: string; whs_score_uid: string | null; is_counter: boolean; course_id: string | null; released_at: string | null };

function fakeClient(rows: Row[], opts: { queueError?: string } = {}) {
  const queued: any[][] = [];
  const client = {
    from: (table: string) => ({
      select: () => ({ eq: () => Promise.resolve({ data: rows, error: null }) }),
      upsert: (payload: any[], o: any) => {
        if (table === 'gam_evaluation_queue') queued.push([payload, o]);
        return Promise.resolve({ error: opts.queueError ? { message: opts.queueError } : null });
      },
    }),
  };
  return { client, queued };
}

async function load() {
  const path = '../../supabase/functions/_shared/counter-requeue';
  return (await import(/* @vite-ignore */ path)) as {
    snapshotCounterFlags: (c: any, id: string) => Promise<Map<string, { isCounter: boolean; courseId: string | null }>>;
    requeueCounterFlips: (c: any, id: string, userId: string, before: Map<string, any>) => Promise<number>;
  };
}

const row = (id: string, course: string | null, extra: Partial<Row> = {}): Row => ({
  id, whs_score_uid: id, is_counter: false, course_id: course, released_at: '2026-12-01T06:00:00Z', ...extra,
});

async function run(before: Row[], after: Row[], opts: { queueError?: string } = {}) {
  const { snapshotCounterFlags, requeueCounterFlips } = await load();
  const snap = await snapshotCounterFlags(fakeClient(before).client, 'c1');
  const { client, queued } = fakeClient(after, opts);
  const count = await requeueCounterFlips(client, 'c1', 'u1', snap);
  return { count, queued };
}

describe('course change re-queue at sync (18 Dec 2026)', () => {
  it('re-queues a stored round whose course number changed', async () => {
    const { count, queued } = await run([row('1', 'course-77')], [row('1', 'course-90')]);
    expect(count).toBe(1);
    expect(queued[0][0].map((q: any) => q.whs_score_id)).toEqual(['1']);
  });

  it('re-queues a stored round that held no course and gains one', async () => {
    const { count } = await run([row('1', null)], [row('1', 'course-90')]);
    expect(count).toBe(1);
  });

  it('uses the one queue reset: same key, version 1, five fields reset', async () => {
    const { queued } = await run([row('1', 'course-77')], [row('1', 'course-90')]);
    const [payload, o] = queued[0];
    expect(o).toEqual({ onConflict: 'user_id,whs_score_id,evaluator_version' });
    expect(payload[0]).toMatchObject({
      user_id: 'u1', whs_score_id: '1', evaluator_version: 1,
      status: 'queued', attempts: 0, error: null, processed_at: null,
    });
    expect(Number.isNaN(Date.parse(payload[0].enqueued_at))).toBe(false);
  });

  it('does not re-queue a round whose course is unchanged', async () => {
    const { count, queued } = await run([row('1', 'course-77')], [row('1', 'course-77')]);
    expect(count).toBe(0);
    expect(queued).toHaveLength(0);
  });

  it('does not re-queue an unreleased round whose course changed', async () => {
    const { count } = await run([row('1', 'course-77')], [row('1', 'course-90', { released_at: null })]);
    expect(count).toBe(0);
  });

  it('leaves a new round to the normal path', async () => {
    const { count } = await run([], [row('2', 'course-90')]);
    expect(count).toBe(0);
  });

  it('re-queues a round once when both its counting flag and its course changed', async () => {
    const { count, queued } = await run([row('1', 'course-77')], [row('1', 'course-90', { is_counter: true })]);
    expect(count).toBe(1);
    expect(queued[0][0]).toHaveLength(1);
  });

  it('still re-queues a counting-flag change with the course unchanged', async () => {
    const { count } = await run([row('1', 'course-77')], [row('1', 'course-77', { is_counter: true })]);
    expect(count).toBe(1);
  });

  it('reports nothing re-queued when the queue write fails, and does not throw', async () => {
    const { count } = await run([row('1', 'course-77')], [row('1', 'course-90')], { queueError: 'refused' });
    expect(count).toBe(0);
  });
});
