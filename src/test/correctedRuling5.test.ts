// Ben's corrected ruling 5 (21 Dec 2026): the row opened at tap time reads
// 'started' (never 'pending'), it is the first thing written, and an open row
// always reaches a closing state: cancelled, abandoned or expired.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ATTEMPT_ABANDONED,
  ATTEMPT_ADOPT_WINDOW_MS,
  ATTEMPT_CANCELLED,
  ATTEMPT_EXPIRED,
  ATTEMPT_STARTED,
  cancelConnectAttempt,
  closeAbandonedAttempts,
  expireConnectAttempt,
} from '../../supabase/functions/_shared/whsConnectAttempt';

const ID = '11111111-2222-3333-4444-555555555555';
const NOW = Date.parse('2026-12-21T08:30:00Z');

type Step = [string, ...unknown[]];
function fakeDb(error: { message: string } | null = null) {
  const updates: { value: Record<string, unknown>; steps: Step[] }[] = [];
  const db = {
    from: () => ({
      update: (value: Record<string, unknown>) => {
        const steps: Step[] = [];
        updates.push({ value, steps });
        const chain: Record<string, unknown> = {
          eq: (...a: unknown[]) => { steps.push(['eq', ...a]); return chain; },
          is: (...a: unknown[]) => { steps.push(['is', ...a]); return chain; },
          lt: (...a: unknown[]) => { steps.push(['lt', ...a]); return chain; },
          then: (ok: (v: unknown) => unknown) => Promise.resolve({ error }).then(ok),
        };
        return chain;
      },
    }),
  };
  return { db, updates };
}

describe('the tap row keeps the value already in use', () => {
  it("the open value is 'started' and nothing in the server code writes 'pending' to an attempt", () => {
    expect(ATTEMPT_STARTED).toBe('started');
    for (const f of ['_shared/whsConnectAttempt.ts', 'whs-record-consent/index.ts', 'connect-whs/index.ts', 'whs-connect-cancel/index.ts']) {
      const src = readFileSync(`supabase/functions/${f}`, 'utf8');
      expect(src).not.toMatch(/outcome:\s*["']pending["']/);
      expect(src).not.toContain('ATTEMPT_PENDING');
    }
  });
  it('the row is opened before the consent write and the function makes no England Golf call', () => {
    const src = readFileSync('supabase/functions/whs-record-consent/index.ts', 'utf8');
    const open = src.indexOf('startConnectAttempt(admin, user.id)');
    expect(open).toBeGreaterThan(-1);
    expect(open).toBeLessThan(src.indexOf('req.json()'));
    expect(open).toBeLessThan(src.indexOf('writeConsentRecord(admin'));
    expect(src).not.toMatch(/fetch\(/);
  });
});

describe('an open row always reaches a closing state', () => {
  it('the three closing values are distinct and none is an outcome already written', () => {
    const values = [ATTEMPT_CANCELLED, ATTEMPT_ABANDONED, ATTEMPT_EXPIRED];
    expect(values).toEqual(['cancelled', 'abandoned', 'expired']);
    for (const v of values) expect(['started', 'success', 'failure']).not.toContain(v);
  });
  it("cancel closes only the member's own row, and only while it is open", async () => {
    const { db, updates } = fakeDb();
    await cancelConnectAttempt(db, 'member-1', ID);
    expect(updates).toHaveLength(1);
    expect(updates[0].value.outcome).toBe('cancelled');
    expect(typeof updates[0].value.finished_at).toBe('string');
    expect(Object.keys(updates[0].value).sort()).toEqual(['finished_at', 'outcome']);
    expect(updates[0].steps).toEqual([['eq', 'id', ID], ['eq', 'user_id', 'member-1'], ['eq', 'outcome', 'started'], ['is', 'finished_at', null]]);
  });
  it('ladder expiry closes the row as expired under the same conditions', async () => {
    const { db, updates } = fakeDb();
    await expireConnectAttempt(db, 'member-1', ID);
    expect(updates[0].value.outcome).toBe('expired');
    expect(updates[0].steps).toContainEqual(['eq', 'outcome', 'started']);
    expect(updates[0].steps).toContainEqual(['is', 'finished_at', null]);
  });
  it('an unreadable id touches nothing', async () => {
    const { db, updates } = fakeDb();
    await cancelConnectAttempt(db, 'member-1', 'not-an-id');
    await cancelConnectAttempt(db, 'member-1', null);
    await expireConnectAttempt(db, 'member-1', undefined);
    expect(updates).toHaveLength(0);
  });
  it('the sweep closes open rows older than the window as abandoned, and no newer row', async () => {
    const { db, updates } = fakeDb();
    await closeAbandonedAttempts(db, NOW);
    expect(updates[0].value).toEqual({ outcome: 'abandoned', finished_at: new Date(NOW).toISOString() });
    expect(updates[0].steps).toEqual([
      ['eq', 'outcome', 'started'],
      ['is', 'finished_at', null],
      ['lt', 'created_at', new Date(NOW - ATTEMPT_ADOPT_WINDOW_MS).toISOString()],
    ]);
  });
  it('a refused write never throws', async () => {
    const { db } = fakeDb({ message: 'no' });
    await expect(cancelConnectAttempt(db, 'member-1', ID)).resolves.toBeUndefined();
    await expect(closeAbandonedAttempts(db, NOW)).resolves.toBeUndefined();
  });
});

describe('where the closing states are used', () => {
  it('the sweep runs when a new attempt opens', () => {
    const src = readFileSync('supabase/functions/whs-record-consent/index.ts', 'utf8');
    expect(src.indexOf('closeAbandonedAttempts(admin, startedAt)')).toBeGreaterThan(src.indexOf('startConnectAttempt(admin, user.id)'));
  });
  it('the cancel endpoint checks the sign-in, validates the id and passes the caller, never a sent member id', () => {
    const src = readFileSync('supabase/functions/whs-connect-cancel/index.ts', 'utf8');
    expect(src).toContain('caller.auth.getUser(auth.slice(7))');
    expect(src).toContain('z.string().uuid()');
    expect(src).toContain('cancelConnectAttempt(admin, user.id, parsed.data.attempt_id)');
    expect(src).not.toContain('getClaims');
  });
  it('the screen cancels a row whose details were never sent, and not one that was', () => {
    const src = readFileSync('src/components/profile/handicap/whs/WhsConnectScreen.tsx', 'utf8');
    expect(src).toContain('if (id && sentAttemptRef.current !== id) cancelConnectAttempt(id);');
    expect(src.indexOf('sentAttemptRef.current = consent.attempt_id')).toBeLessThan(src.indexOf('await callConnectWhs(membershipNumber, password'));
  });
});
