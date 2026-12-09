import { describe, expect, it } from 'vitest';
import {
  runDateFor, runHourFor, inWindow, isQuietHours, stampReleasedAtClaim,
  isTransientEgError, eligibleForRepair, REPAIR_MARK, inReleasePeriod, londonParts,
} from '../../supabase/functions/_shared/whsQueueRules';

const at = (iso: string) => new Date(iso);

describe('WHS queue: local run identity in Europe/London', () => {
  it('keeps the local date and hour across the withdrawn 07:00 boundary (winter, GMT)', () => {
    expect(runDateFor(at('2026-12-05T06:59:00Z'))).toBe('2026-12-05');
    expect(runDateFor(at('2026-12-05T07:00:00Z'))).toBe('2026-12-05');
    expect(runHourFor(at('2026-12-05T07:00:00Z'))).toBe(7);
  });
  it('uses the London local hour in summer', () => {
    expect(runDateFor(at('2026-07-01T05:59:00Z'))).toBe('2026-07-01');
    expect(runDateFor(at('2026-07-01T06:30:00Z'))).toBe('2026-07-01');
    expect(runHourFor(at('2026-07-01T06:30:00Z'))).toBe(7);
  });
  it('is correct either side of the spring-forward transition (29 Mar 2026)', () => {
    expect(runDateFor(at('2026-03-29T00:59:00Z'))).toBe('2026-03-29'); // 00:59 GMT
    expect(londonParts(at('2026-03-29T01:00:00Z')).hour).toBe(2);         // 02:00 BST
    expect(runDateFor(at('2026-03-29T05:59:00Z'))).toBe('2026-03-29'); // 06:59 BST
    expect(runDateFor(at('2026-03-29T06:00:00Z'))).toBe('2026-03-29'); // 07:00 BST
  });
  it('is correct either side of the fall-back transition (25 Oct 2026)', () => {
    expect(londonParts(at('2026-10-25T00:30:00Z')).hour).toBe(1); // first 01:30 (BST)
    expect(londonParts(at('2026-10-25T01:30:00Z')).hour).toBe(1); // second 01:30 (GMT)
    expect(runDateFor(at('2026-10-25T06:59:00Z'))).toBe('2026-10-25');
    expect(runDateFor(at('2026-10-25T07:00:00Z'))).toBe('2026-10-25');
  });
  it('changes date at local midnight, including year end', () => {
    expect(runDateFor(at('2026-12-31T23:59:00Z'))).toBe('2026-12-31');
    expect(runDateFor(at('2027-01-01T00:00:00Z'))).toBe('2027-01-01');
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

describe('WHS queue: quiet-hours release decision', () => {
  it('is correct at 21:59, 22:00, 05:59 and 06:00 local', () => {
    expect(isQuietHours(at('2026-12-05T21:59:00Z'), 22, 6)).toBe(false);
    expect(isQuietHours(at('2026-12-05T22:00:00Z'), 22, 6)).toBe(true);
    expect(isQuietHours(at('2026-12-06T05:59:00Z'), 22, 6)).toBe(true);
    expect(isQuietHours(at('2026-12-06T06:00:00Z'), 22, 6)).toBe(false);
  });
  it('defers a 02:00 UTC run in both GMT and BST', () => {
    expect(stampReleasedAtClaim(at('2026-12-05T02:00:00Z'), 22, 6)).toBe(false); // 02:00 GMT
    expect(stampReleasedAtClaim(at('2026-07-01T02:00:00Z'), 22, 6)).toBe(false); // 03:00 BST
  });
  it('releases a 14:00 local run on arrival', () => {
    expect(stampReleasedAtClaim(at('2026-12-05T14:00:00Z'), 22, 6)).toBe(true);
    expect(stampReleasedAtClaim(at('2026-07-01T13:00:00Z'), 22, 6)).toBe(true); // 14:00 BST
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
  it('opens at the configured local release hour and not before', () => {
    expect(inReleasePeriod(at('2026-12-05T05:59:00Z'), 6)).toBe(false);
    expect(inReleasePeriod(at('2026-12-05T06:00:00Z'), 6)).toBe(true);
  });
});
