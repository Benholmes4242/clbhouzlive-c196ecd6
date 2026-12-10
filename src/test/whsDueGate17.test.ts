/** Addendum 17: success clears next_sync_after; failure backoff unchanged. */
import { describe, it, expect } from 'vitest';
import { nextSyncAfter } from '../../supabase/functions/_shared/whsQueueRules';

const now = new Date('2026-12-10T05:58:00.000Z');
// Mirrors whs-sync-enqueue's gate: next_sync_after is null or <= now.
const eligible = (nsa: string | null, at: Date) => nsa == null || Date.parse(nsa) <= at.getTime();
const mins = (iso: string | null) => (Date.parse(iso!) - now.getTime()) / 60_000;

describe('Addendum 17 due gate', () => {
  it('a successful sync leaves next_sync_after null, eligible for the next run', () => {
    expect(nextSyncAfter(true, 0, now)).toBeNull();
    expect(eligible(nextSyncAfter(true, 0, now), new Date('2026-12-10T08:00:00.000Z'))).toBe(true);
  });
  it('a member completed at the far end of the drain window is enqueued by the next run', () => {
    const done = new Date('2026-12-10T05:59:59.000Z'); // 02:00 run, 240-minute window
    expect(eligible(nextSyncAfter(true, 0, done), new Date('2026-12-10T08:00:00.000Z'))).toBe(true);
  });
  it('a failed sync backs off and the member is skipped until it passes', () => {
    const nsa = nextSyncAfter(false, 1, now);
    expect(mins(nsa)).toBe(10);
    expect(eligible(nsa, new Date(now.getTime() + 9 * 60_000))).toBe(false);
    expect(eligible(nsa, new Date(now.getTime() + 10 * 60_000))).toBe(true);
  });
  it('consecutive failures escalate exactly as before, capped at 24 hours', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 20].map(n => mins(nextSyncAfter(false, n, now)))).toEqual([5, 10, 20, 40, 80, 160, 320, 640, 1280, 1440]);
  });
});
