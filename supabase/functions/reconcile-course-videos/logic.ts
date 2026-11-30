// Brief 62 addendum §C: unattended Stream reconciliation for hole/place video tags.
// Ready means Cloudflare says ready; only Stream metadata fills duration/width/height.
export const DAY_MS = 24 * 60 * 60 * 1000;
export const GRACE_MS = 30 * 60 * 1000;
import { courseVideoFailed } from '../_shared/pushCopy.ts';
export const FAILED_TITLE = courseVideoFailed('', '').title;

export type Table = 'course_hole_media' | 'course_place_media';
export interface VideoRow { table: Table; id: string; user_id: string; course_id: string; stream_id: string | null; created_at: string; duration_seconds: number | null; width: number | null; height: number | null; status: string; hole_no?: number | null; place?: string | null }
export interface StreamState { readyToStream: boolean; state: string | null; errorReasonCode: string | null; duration: number | null; width: number | null; height: number | null }
export type Decision =
  | { kind: 'ready'; patch: { duration_seconds: number; width?: number; height?: number } }
  | { kind: 'failed' }
  | { kind: 'wait' };

export function decide(row: VideoRow, stream: StreamState | null, now: number): Decision {
  const age = now - Date.parse(row.created_at);
  if (stream && stream.readyToStream && stream.duration != null && stream.duration > 0) {
    const patch: { duration_seconds: number; width?: number; height?: number } = { duration_seconds: stream.duration };
    if (row.width == null && stream.width && stream.width > 0) patch.width = stream.width;
    if (row.height == null && stream.height && stream.height > 0) patch.height = stream.height;
    return { kind: 'ready', patch };
  }
  if (stream && (stream.state === 'error' || !!stream.errorReasonCode)) return { kind: 'failed' };
  if (age > DAY_MS) return { kind: 'failed' };
  return { kind: 'wait' };
}

export interface Deps {
  now: () => number;
  initialDone: () => Promise<boolean>;
  markInitialDone: () => Promise<void>;
  /** initial=true: every non-rejected video tag; else duration null and older than 30 minutes. */
  loadRows: (initial: boolean, olderThan: string) => Promise<VideoRow[]>;
  stream: (uid: string) => Promise<StreamState | null>;
  writeReady: (row: VideoRow, patch: Record<string, number>) => Promise<void>;
  /** Returns true only when this call moved the row to rejected (guarded on status). */
  reject: (row: VideoRow) => Promise<boolean>;
  alreadyNotified: (row: VideoRow) => Promise<boolean>;
  courseName: (courseId: string) => Promise<string>;
  notify: (row: VideoRow, title: string, body: string) => Promise<void>;
  log: (line: string) => void;
}

export async function reconcile(d: Deps) {
  const initial = !(await d.initialDone());
  const now = d.now();
  const rows = await d.loadRows(initial, new Date(now - GRACE_MS).toISOString());
  const counts = { checked: 0, ready: 0, failed: 0, waiting: 0, notified: 0, errors: 0 };
  for (const row of rows) {
    counts.checked++;
    try {
      const stream = row.stream_id ? await d.stream(row.stream_id) : null;
      const verdict = decide(row, stream, now);
      if (verdict.kind === 'ready') {
        if (row.duration_seconds == null || row.width == null || row.height == null) await d.writeReady(row, verdict.patch);
        counts.ready++;
      } else if (verdict.kind === 'failed') {
        counts.failed++;
        const moved = await d.reject(row);
        if (moved && !(await d.alreadyNotified(row))) {
          const course = await d.courseName(row.course_id);
          const where = row.table === 'course_hole_media' ? `hole ${row.hole_no}` : (row.place ?? 'course');
          const copy = courseVideoFailed(course, where);
          await d.notify(row, copy.title, copy.body);
          counts.notified++;
        }
      } else counts.waiting++;
    } catch { counts.errors++; }
  }
  if (initial) await d.markInitialDone();
  d.log(`[reconcile-course-videos] initial=${initial} checked=${counts.checked} ready=${counts.ready} failed=${counts.failed} waiting=${counts.waiting} notified=${counts.notified} errors=${counts.errors}`);
  return { initial, ...counts };
}
