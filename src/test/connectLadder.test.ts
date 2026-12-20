/**
 * Connect-flow brief (20 Dec 2026): the retry ladder.
 * In session: 2s, 5s, 15s, 25s (about 47 seconds), stopping at once on success
 * or on refused details. Background: 2.5min, 5min, 10min, 20min, 30min, 1hr,
 * then 3hr, 6hr, 9hr, 12hr, measured from the original attempt with plus or
 * minus 20 percent randomisation. Fourteen attempts across twelve hours.
 */
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  SESSION_LADDER_GAPS_MS,
  SESSION_LADDER_DEADLINE_MS,
  withSessionLadder,
} from '../../supabase/functions/connect-whs/attemptRules';
import {
  BACKGROUND_LADDER_OFFSETS_MS,
  FIRST_BACKGROUND_RUNG,
  LAST_RUNG,
  LAST_SHORT_RUNG,
  LADDER_LIFETIME_MS,
  TOKEN_WAIT_PAD_MS,
  gateBeforeRung,
  memberStateFor,
  nextAfterAttempt,
  rungDueAt,
} from '../../supabase/functions/_shared/whsConnectLadder';

const cls = (e: unknown) => e as { kind: string; status: number | null };
const MIN = 60_000;
const HOUR = 60 * MIN;
const T0 = Date.UTC(2026, 11, 20, 17, 0, 0);

function clock() {
  let t = 0;
  const sleeps: number[] = [];
  return {
    now: () => t,
    sleep: (ms: number) => { sleeps.push(ms); t += ms; return Promise.resolve(); },
    advance: (ms: number) => { t += ms; },
    sleeps,
  };
}

describe('in-session ladder', () => {
  it('waits 2s, 5s, 15s and 25s: about 47 seconds in all', () => {
    expect([...SESSION_LADDER_GAPS_MS]).toEqual([2_000, 5_000, 15_000, 25_000]);
    expect(SESSION_LADDER_GAPS_MS.reduce((a, b) => a + b, 0)).toBe(47_000);
  });

  it('five attempts at most, then the last failure is handed back as it came', async () => {
    const c = clock();
    const failure = { kind: 'transient_error', status: 500 };
    const attempt = vi.fn().mockRejectedValue(failure);
    const onRetry = vi.fn();
    await expect(withSessionLadder(attempt, cls, { onRetry }, c.sleep, c.now)).rejects.toBe(failure);
    expect(attempt).toHaveBeenCalledTimes(5);
    expect(c.sleeps).toEqual([2_000, 5_000, 15_000, 25_000]);
    expect(onRetry.mock.calls.map((x) => x[0])).toEqual([1, 2, 3, 4]);
  });

  it('stops at the first success and makes no further attempt', async () => {
    const c = clock();
    const attempt = vi.fn()
      .mockRejectedValueOnce({ kind: 'transient_error', status: 500 })
      .mockRejectedValueOnce({ kind: 'transient_error', status: 500 })
      .mockResolvedValue('token');
    await expect(withSessionLadder(attempt, cls, { onRetry: vi.fn() }, c.sleep, c.now)).resolves.toBe('token');
    expect(attempt).toHaveBeenCalledTimes(3);
    expect(c.sleeps).toEqual([2_000, 5_000]);
  });

  it('refused details stop it at once, on the first attempt and on a retry', async () => {
    const c1 = clock();
    const first = vi.fn().mockRejectedValue({ kind: 'auth_failed', status: 401 });
    await expect(withSessionLadder(first, cls, { onRetry: vi.fn() }, c1.sleep, c1.now)).rejects.toBeTruthy();
    expect(first).toHaveBeenCalledTimes(1);
    expect(c1.sleeps).toEqual([]);

    const c2 = clock();
    const later = vi.fn()
      .mockRejectedValueOnce({ kind: 'transient_error', status: 500 })
      .mockRejectedValue({ kind: 'auth_failed', status: 401 });
    await expect(withSessionLadder(later, cls, { onRetry: vi.fn() }, c2.sleep, c2.now)).rejects.toEqual({ kind: 'auth_failed', status: 401 });
    expect(later).toHaveBeenCalledTimes(2);
  });

  it('our own lapsed token is not retried in session', async () => {
    const c = clock();
    const attempt = vi.fn().mockRejectedValue({ kind: 'preauth_expired', status: 0 });
    await expect(withSessionLadder(attempt, cls, { onRetry: vi.fn() }, c.sleep, c.now)).rejects.toBeTruthy();
    expect(attempt).toHaveBeenCalledTimes(1);
  });

  it('never starts a rung past the deadline when England Golf answers slowly', async () => {
    const c = clock();
    const attempt = vi.fn().mockImplementation(() => { c.advance(20_000); return Promise.reject({ kind: 'transient_error', status: 504 }); });
    await expect(withSessionLadder(attempt, cls, { onRetry: vi.fn() }, c.sleep, c.now)).rejects.toBeTruthy();
    // 20s, wait 2s, 20s, wait 5s, 20s = 67s; a 15s wait would pass the deadline.
    expect(attempt).toHaveBeenCalledTimes(3);
    expect(c.now()).toBeLessThanOrEqual(SESSION_LADDER_DEADLINE_MS);
  });

  it('the connect function uses the ladder and marks each retry row', () => {
    const src = readFileSync('supabase/functions/connect-whs/index.ts', 'utf8');
    expect(src).toContain('withSessionLadder(');
    expect(src).not.toContain('withOneAuthRetry');
    expect(src).toMatch(/retry_of: retry\.of, ladder: ladderOf\(retry\.rung\), rung: rungLabel\(retry\.rung\)/);
    // A member's own tap is written without the retry marks.
    expect(src).toMatch(/: \{ user_id: userId, provider: "england_golf", outcome: "started" \};/);
  });
});

describe('background ladder', () => {
  it('2.5min, 5min, 10min, 20min, 30min, 1hr, then 3hr, 6hr, 9hr, 12hr', () => {
    expect([...BACKGROUND_LADDER_OFFSETS_MS]).toEqual([
      2.5 * MIN, 5 * MIN, 10 * MIN, 20 * MIN, 30 * MIN, HOUR, 3 * HOUR, 6 * HOUR, 9 * HOUR, 12 * HOUR,
    ]);
  });

  it('fourteen attempts across twelve hours, then stop', () => {
    expect(SESSION_LADDER_GAPS_MS.length + BACKGROUND_LADDER_OFFSETS_MS.length).toBe(14);
    expect(LAST_RUNG).toBe(14);
    expect(nextAfterAttempt({ kind: 'unavailable' }, 14, T0, 0.5)).toEqual({ action: 'stop', reason: 'expired' });
  });

  it('measures every rung from the original attempt, not the previous rung', () => {
    expect(rungDueAt(T0, 5, 0.5)).toBe(T0 + 2.5 * MIN);
    expect(rungDueAt(T0, 10, 0.5)).toBe(T0 + HOUR);
    expect(rungDueAt(T0, 11, 0.5)).toBe(T0 + 3 * HOUR);
    expect(rungDueAt(T0, 15, 0.5)).toBeNull();
  });

  it('randomises every rung by plus or minus 20 percent and never passes twelve hours', () => {
    for (let rung = FIRST_BACKGROUND_RUNG; rung <= LAST_RUNG; rung++) {
      const off = BACKGROUND_LADDER_OFFSETS_MS[rung - FIRST_BACKGROUND_RUNG];
      const lo = rungDueAt(T0, rung, 0)! - T0;
      const hi = rungDueAt(T0, rung, 0.999999);
      expect(lo).toBeCloseTo(off * 0.8, -1);
      if (off * 1.2 > LADDER_LIFETIME_MS) {
        // Ben's rule, 20 Dec 2026: past the cap the rung is not scheduled at all.
        expect(hi).toBeNull();
      } else {
        expect(hi! - T0).toBeLessThanOrEqual(off * 1.2);
        expect(hi! - T0).toBeGreaterThanOrEqual(off);
      }
    }
    expect(rungDueAt(T0, 14, 1)).toBeNull();
    expect(rungDueAt(T0, 6, 0.1)).not.toBe(rungDueAt(T0, 6, 0.9));
  });

  it('after the in-session rungs fail, the next attempt is the 2.5 minute rung', () => {
    expect(nextAfterAttempt({ kind: 'unavailable' }, 4, T0, 0.5)).toEqual({ action: 'retry', rung: 5, dueAt: T0 + 2.5 * MIN });
    expect(nextAfterAttempt({ kind: 'unavailable' }, 0, T0, 0.5)).toEqual({ action: 'retry', rung: 5, dueAt: T0 + 2.5 * MIN });
    expect(nextAfterAttempt({ kind: 'unavailable' }, 7, T0, 0.5)).toEqual({ action: 'retry', rung: 8, dueAt: T0 + 20 * MIN });
  });

  it('refused details on ANY attempt stop the ladder for good', () => {
    for (const rung of [0, 3, 5, 9, 13]) {
      expect(nextAfterAttempt({ kind: 'auth_failed' }, rung, T0, 0.5)).toEqual({ action: 'stop', reason: 'details_refused' });
    }
  });

  it('success at any rung stops it', () => {
    expect(nextAfterAttempt({ kind: 'success' }, 12, T0, 0.5)).toEqual({ action: 'stop', reason: 'success' });
  });

  const base = { now: T0 + 20 * MIN, originalAttemptAt: T0, cancelled: false, connectedElsewhere: false, erased: false, tokenLapsed: false, tokenExpectedAt: null };

  it('stops before a rung when the member cancelled, connected another way or deleted their data', () => {
    expect(gateBeforeRung({ ...base, cancelled: true })).toEqual({ action: 'stop', reason: 'cancelled' });
    expect(gateBeforeRung({ ...base, connectedElsewhere: true })).toEqual({ action: 'stop', reason: 'connected_elsewhere' });
    expect(gateBeforeRung({ ...base, erased: true })).toEqual({ action: 'stop', reason: 'erased' });
    expect(gateBeforeRung(base)).toEqual({ action: 'run' });
  });

  it('a lapsed token spends no attempt: the rung is held until shortly after a fresh one is expected', () => {
    const expected = T0 + 50 * MIN;
    expect(gateBeforeRung({ ...base, tokenLapsed: true, tokenExpectedAt: expected })).toEqual({ action: 'hold', dueAt: expected + TOKEN_WAIT_PAD_MS });
    expect(gateBeforeRung({ ...base, tokenLapsed: true })).toEqual({ action: 'hold', dueAt: base.now + TOKEN_WAIT_PAD_MS });
  });

  it('twelve hours with no success is a definite ending, token or no token', () => {
    expect(gateBeforeRung({ ...base, now: T0 + 15 * HOUR })).toEqual({ action: 'stop', reason: 'expired' });
    expect(gateBeforeRung({ ...base, now: T0 + 11.99 * HOUR, tokenLapsed: true })).toEqual({ action: 'stop', reason: 'expired' });
  });

  it('never silence: every ladder position has a member state', () => {
    expect(memberStateFor({ stop: null, pendingRung: null })).toBe('connecting');
    expect(memberStateFor({ stop: null, pendingRung: 3 })).toBe('connecting');
    expect(memberStateFor({ stop: null, pendingRung: 5 })).toBe('taking_longer');
    expect(memberStateFor({ stop: null, pendingRung: LAST_SHORT_RUNG })).toBe('taking_longer');
    expect(memberStateFor({ stop: null, pendingRung: LAST_SHORT_RUNG + 1 })).toBe('eg_trouble');
    expect(memberStateFor({ stop: null, pendingRung: 14 })).toBe('eg_trouble');
    expect(memberStateFor({ stop: 'success', pendingRung: null })).toBe('connected');
    expect(memberStateFor({ stop: 'details_refused', pendingRung: null })).toBe('details_refused');
    expect(memberStateFor({ stop: 'expired', pendingRung: null })).toBe('failed');
    expect(memberStateFor({ stop: 'cancelled', pendingRung: null })).toBe('none');
  });

  it('the background rules are not wired into any function yet', () => {
    const src = readFileSync('supabase/functions/connect-whs/index.ts', 'utf8');
    expect(src).not.toContain('whsConnectLadder');
  });
});
