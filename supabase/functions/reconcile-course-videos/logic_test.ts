import { assertEquals } from 'jsr:@std/assert@1';
import { reconcile, decide, DAY_MS, FAILED_TITLE, type VideoRow, type StreamState, type Deps } from './logic.ts';

const NOW = Date.parse('2026-11-30T12:00:00Z');
const row = (over: Partial<VideoRow> = {}): VideoRow => ({ table: 'course_hole_media', id: 'r1', user_id: 'u1', course_id: 'c1', stream_id: 's1', created_at: new Date(NOW - 60 * 60 * 1000).toISOString(), duration_seconds: null, width: null, height: null, status: 'approved', hole_no: 8, ...over });
const ready: StreamState = { readyToStream: true, state: 'ready', errorReasonCode: null, duration: 11.03, width: 1080, height: 1920 };
const pending: StreamState = { readyToStream: false, state: 'inprogress', errorReasonCode: null, duration: null, width: null, height: null };

function deps(rows: VideoRow[], stream: StreamState | null, notified = new Set<string>()) {
  const calls = { ready: [] as unknown[], rejected: [] as string[], notes: [] as { title: string; body: string }[] };
  const status = new Map(rows.map(r => [r.id, r.status]));
  const d: Deps = {
    now: () => NOW, initialDone: async () => true, markInitialDone: async () => {},
    loadRows: async () => rows, stream: async () => stream,
    writeReady: async (_r, p) => { calls.ready.push(p); },
    reject: async r => { if (status.get(r.id) === 'rejected') return false; status.set(r.id, 'rejected'); calls.rejected.push(r.id); return true; },
    alreadyNotified: async r => notified.has(r.id),
    courseName: async () => 'Ashford Golf Club',
    notify: async (r, title, body) => { notified.add(r.id); calls.notes.push({ title, body }); },
    log: () => {},
  };
  return { d, calls };
}

Deno.test('ready: writes Stream duration and missing dimensions', async () => {
  const { d, calls } = deps([row()], ready);
  await reconcile(d);
  assertEquals(calls.ready, [{ duration_seconds: 11.03, width: 1080, height: 1920 }]);
  assertEquals(calls.rejected.length, 0);
});
Deno.test('error: rejected with one notification', async () => {
  const { d, calls } = deps([row()], { ...pending, state: 'error', errorReasonCode: 'ERR_DURATION_EXCEED_CONSTRAINT' });
  await reconcile(d);
  assertEquals(calls.rejected, ['r1']);
  assertEquals(calls.notes, [{ title: FAILED_TITLE, body: "Your Ashford Golf Club hole 8 video couldn't be processed. Please try adding it again." }]);
});
Deno.test('under 24 hours and not ready: left alone', async () => {
  const { d, calls } = deps([row()], pending);
  await reconcile(d);
  assertEquals([calls.ready.length, calls.rejected.length, calls.notes.length], [0, 0, 0]);
});
Deno.test('over 24 hours and not ready: rejected', async () => {
  const old = row({ created_at: new Date(NOW - DAY_MS - 1000).toISOString() });
  assertEquals(decide(old, pending, NOW).kind, 'failed');
  const { d, calls } = deps([old], pending);
  await reconcile(d);
  assertEquals(calls.rejected, ['r1']);
  assertEquals(calls.notes.length, 1);
});
Deno.test('never notifies the same row twice', async () => {
  const failed = { ...pending, state: 'error' };
  const { d, calls } = deps([row()], failed);
  await reconcile(d); await reconcile(d);
  assertEquals(calls.notes.length, 1);
  const pre = deps([row()], failed, new Set(['r1']));
  await reconcile(pre.d);
  assertEquals(pre.calls.notes.length, 0);
});
