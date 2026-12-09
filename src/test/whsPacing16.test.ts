import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { pacedClaimCount } from '../../supabase/functions/_shared/whsQueueRules';

const START = '2026-12-09T14:00:00.000Z';
const at = (min: number) => new Date(Date.parse(START) + min * 60_000);
const base = { earliestEnqueuedAt: START, drainWindowMinutes: 240, claimBatch: 40 };

describe('Addendum 16 worker pacing', () => {
  it('1% through the window with 58 queued claims exactly one', () => {
    expect(pacedClaimCount({ ...base, total: 58, done: 0, now: at(2.4) })).toBe(1);
  });
  it('50% with 29 done claims nothing', () => {
    expect(pacedClaimCount({ ...base, total: 58, done: 29, now: at(120) })).toBe(0);
  });
  it('50% with 10 done brings done to 29', () => {
    expect(10 + pacedClaimCount({ ...base, total: 58, done: 10, now: at(120) })).toBe(29);
  });
  it('past the window every outstanding row is claimable up to the ceiling', () => {
    expect(pacedClaimCount({ ...base, total: 58, done: 20, now: at(300) })).toBe(38);
    expect(pacedClaimCount({ ...base, total: 500, done: 20, now: at(300) })).toBe(40);
  });
  it('the ceiling binds at claim_batch and not before', () => {
    expect(pacedClaimCount({ ...base, total: 8000, done: 0, now: at(1.2), claimBatch: 40 })).toBe(40);
    expect(pacedClaimCount({ ...base, total: 8000, done: 0, now: at(1.2), claimBatch: 200 })).toBe(40);
  });
  it('a run with no rows claims nothing', () => {
    expect(pacedClaimCount({ ...base, total: 0, done: 0, now: at(10) })).toBe(0);
    expect(pacedClaimCount({ ...base, total: 0, done: 0, earliestEnqueuedAt: null, now: at(10) })).toBe(0);
  });
  it('pacing counts from the run\'s earliest enqueued_at, so a late start gets a full window', () => {
    const late = '2026-12-09T15:30:00.000Z';
    const now = new Date(Date.parse(late) + 2.4 * 60_000);
    expect(pacedClaimCount({ ...base, earliestEnqueuedAt: late, total: 58, done: 0, now })).toBe(1);
  });
  it('the worker reads both values from config and claims the paced count', () => {
    const src = readFileSync('supabase/functions/whs-sync-worker/index.ts', 'utf8');
    expect(src).toContain('drainWindowMinutes: cfg.drain_window_minutes, claimBatch: cfg.claim_batch');
    expect(src).toContain('p_limit: toClaim,');
    expect(src).not.toMatch(/p_limit: cfg\.claim_batch/);
  });
});
