import { describe, expect, it } from 'vitest';
import {
  runDateFor, inWindow, shouldStopClaiming, minutesToRelease,
  isTransientEgError, eligibleForRepair, REPAIR_MARK, inReleasePeriod, londonParts,
} from '../../supabase/functions/_shared/whsQueueRules';

const at = (iso: string) => new Date(iso);

describe('WHS queue: run_date in Europe/London', () => {
  it('is today just before 07:00 and tomorrow at 07:00 (winter, GMT)', () => {
    expect(runDateFor(at('2026-12-05T06:59:00Z'), 7)).toBe('2026-12-05');
    expect(runDateFor(at('2026-12-05T07:00:00Z'), 7)).toBe('2026-12-06');
  });
  it('uses BST in summer: 06:30 UTC is already 07:30 local', () => {
    expect(runDateFor(at('2026-07-01T05:59:00Z'), 7)).toBe('2026-07-01');
    expect(runDateFor(at('2026-07-01T06:30:00Z'), 7)).toBe('2026-07-02');
  });
  it('is correct either side of the spring-forward transition (29 Mar 2026)', () => {
    expect(runDateFor(at('2026-03-29T00:59:00Z'), 7)).toBe('2026-03-29'); // 00:59 GMT
    expect(londonParts(at('2026-03-29T01:00:00Z')).hour).toBe(2);         // 02:00 BST
    expect(runDateFor(at('2026-03-29T05:59:00Z'), 7)).toBe('2026-03-29'); // 06:59 BST
    expect(runDateFor(at('2026-03-29T06:00:00Z'), 7)).toBe('2026-03-30'); // 07:00 BST
  });
  it('is correct either side of the fall-back transition (25 Oct 2026)', () => {
    expect(londonParts(at('2026-10-25T00:30:00Z')).hour).toBe(1); // first 01:30 (BST)
    expect(londonParts(at('2026-10-25T01:30:00Z')).hour).toBe(1); // second 01:30 (GMT)
    expect(runDateFor(at('2026-10-25T06:59:00Z'), 7)).toBe('2026-10-25');
    expect(runDateFor(at('2026-10-25T07:00:00Z'), 7)).toBe('2026-10-26');
  });
  it('crosses month and year ends', () => {
    expect(runDateFor(at('2026-12-31T22:00:00Z'), 7)).toBe('2027-01-01');
  });
});

describe('WHS queue: window membership', () => {
  it('non-wrapping window 05→07', () => {
    expect([4, 5, 6, 7].map((h) => inWindow(h, 5, 7))).toEqual([false, true, true, false]);
  });
  it('wrapping window 22→07', () => {
    expect([21, 22, 23, 0, 3, 6, 7, 12].map((h) => inWindow(h, 22, 7)))
      .toEqual([false, true, true, true, true, true, false, false]);
  });
});

describe('WHS queue: worker stops claiming 15 minutes before release', () => {
  it('claims at 06:44 and stops at 06:45 local', () => {
    expect(shouldStopClaiming(at('2026-12-05T06:44:00Z'), 7)).toBe(false);
    expect(shouldStopClaiming(at('2026-12-05T06:45:00Z'), 7)).toBe(true);
    expect(shouldStopClaiming(at('2026-12-05T07:00:00Z'), 7)).toBe(false);
  });
  it('counts minutes to release across midnight', () => {
    expect(minutesToRelease(at('2026-12-05T22:00:00Z'), 7)).toBe(540);
  });
});

describe('WHS queue: transient-only repair', () => {
  it('repairs a 5xx or timeout once, never an auth failure', () => {
    expect(eligibleForRepair('transient_error: EG 503 Service Unavailable')).toBe(true);
    expect(eligibleForRepair('timeout: request timed out')).toBe(true);
    expect(eligibleForRepair('auth_failed: 401 invalid credentials')).toBe(false);
    expect(eligibleForRepair(`${REPAIR_MARK} transient_error: EG 503`)).toBe(false);
    expect(isTransientEgError(null)).toBe(false);
  });
});

describe('WHS release period', () => {
  it('opens at 07:00 local and not before', () => {
    expect(inReleasePeriod(at('2026-12-05T06:59:00Z'), 7)).toBe(false);
    expect(inReleasePeriod(at('2026-12-05T07:00:00Z'), 7)).toBe(true);
  });
});
