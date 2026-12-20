/**
 * Ben's ruling, 19 Dec 2026: alert at 3 failures, park at 10 failures or seven
 * days without a successful sync, whichever comes first; two messages, neither
 * saying the password was wrong.
 */
import { describe, it, expect } from 'vitest';
import {
  ALERT_EVERY, PARK_FAILURES, PARK_DAYS, PARKED_STATUS as SERVER_PARKED,
  shouldAlert, shouldPark, isParked, afterSyncFailure, SYNC_FAILING_TYPE, SYNC_PARKED_TYPE,
} from '../../supabase/functions/_shared/whsSyncParking';
import { getSyncHealth, PARKED_STATUS, SYNC_PARKED_COPY, SYNC_TROUBLE_COPY } from '@/lib/whs/syncHealth';
import { isSyncFailing } from '@/features/profile-sheet-v2/sheetState';

const NOW = new Date('2026-12-19T12:00:00Z');
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();

describe('sync alert and park thresholds', () => {
  it('holds the ruled numbers', () => {
    expect([ALERT_EVERY, PARK_FAILURES, PARK_DAYS]).toEqual([3, 10, 7]);
  });
  it('alerts at 3 failures and every 3 after, not between', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(shouldAlert)).toEqual([3, 6, 9]);
  });
  it('parks at 10 failures whatever the age', () => {
    expect(shouldPark(9, daysAgo(1), NOW)).toBe(false);
    expect(shouldPark(10, daysAgo(1), NOW)).toBe(true);
  });
  it('parks after seven days without a successful sync', () => {
    expect(shouldPark(8, daysAgo(6.9), NOW)).toBe(false);
    expect(shouldPark(8, daysAgo(7), NOW)).toBe(true);
    expect(shouldPark(8, daysAgo(10), NOW)).toBe(true);
  });
  it('a day-long outage parks nobody', () => {
    expect(shouldPark(5, daysAgo(1), NOW)).toBe(false);
  });
  it('one failure after a long silence parks nobody', () => {
    expect(shouldPark(1, daysAgo(30), NOW)).toBe(false);
    expect(shouldPark(2, daysAgo(30), NOW)).toBe(false);
    expect(shouldPark(3, daysAgo(30), NOW)).toBe(true);
  });
  it('the app and the worker use the same status word', () => {
    expect(PARKED_STATUS).toBe(SERVER_PARKED);
    expect(isParked(PARKED_STATUS)).toBe(true);
    expect(isParked('transient_error')).toBe(false);
    expect(isParked(null)).toBe(false);
  });
});

function fakeAdmin(row: Record<string, unknown> | null) {
  const writes: { table: string; kind: string; value: Record<string, unknown> }[] = [];
  const admin = {
    from(table: string) {
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
        update: (value: Record<string, unknown>) => ({
          eq: () => ({ select: async () => { writes.push({ table, kind: 'update', value }); return { data: [{ id: 'c1' }], error: null }; } }),
        }),
        insert: async (value: Record<string, unknown>) => { writes.push({ table, kind: 'insert', value }); return { error: null }; },
      };
    },
  };
  return { admin, writes };
}
const conn = (over: Record<string, unknown>) => ({
  id: 'c1', user_id: 'u1', consecutive_failures: 1, last_sync_status: 'transient_error',
  last_synced_at: daysAgo(1), created_at: daysAgo(100), deleted_at: null, ...over,
});

describe('after a failed sync', () => {
  it('does nothing below the alert threshold', async () => {
    const { admin, writes } = fakeAdmin(conn({ consecutive_failures: 2 }));
    expect(await afterSyncFailure(admin, 'c1', NOW)).toBe('none');
    expect(writes).toEqual([]);
  });
  it('raises one admin alert at 3 failures and leaves the status alone', async () => {
    const { admin, writes } = fakeAdmin(conn({ consecutive_failures: 3 }));
    expect(await afterSyncFailure(admin, 'c1', NOW)).toBe('alerted');
    expect(writes.map((w) => [w.table, w.kind, w.value.type])).toEqual([['admin_notifications', 'insert', SYNC_FAILING_TYPE]]);
  });
  it('parks at 10 failures: status written, then one parked alert', async () => {
    const { admin, writes } = fakeAdmin(conn({ consecutive_failures: 10 }));
    expect(await afterSyncFailure(admin, 'c1', NOW)).toBe('parked');
    expect(writes[0]).toEqual({ table: 'whs_connections', kind: 'update', value: { last_sync_status: 'parked' } });
    expect(writes[1].value.type).toBe(SYNC_PARKED_TYPE);
    expect(writes).toHaveLength(2);
  });
  it('parks the member at 8 failures and ten days', async () => {
    const { admin } = fakeAdmin(conn({ consecutive_failures: 8, last_synced_at: daysAgo(10) }));
    expect(await afterSyncFailure(admin, 'c1', NOW)).toBe('parked');
  });
  it('measures a never-synced connection from when it was made', async () => {
    const { admin } = fakeAdmin(conn({ consecutive_failures: 3, last_synced_at: null, created_at: daysAgo(8) }));
    expect(await afterSyncFailure(admin, 'c1', NOW)).toBe('parked');
  });
  it('leaves a parked, deleted or missing connection alone', async () => {
    for (const row of [conn({ consecutive_failures: 12, last_sync_status: 'parked' }), conn({ consecutive_failures: 12, deleted_at: daysAgo(1) }), null]) {
      const { admin, writes } = fakeAdmin(row);
      expect(await afterSyncFailure(admin, 'c1', NOW)).toBe('none');
      expect(writes).toEqual([]);
    }
  });
  it('the alert text carries no password wording and no error text', async () => {
    const { admin, writes } = fakeAdmin(conn({ consecutive_failures: 10, last_sync_error: 'boom' }));
    await afterSyncFailure(admin, 'c1', NOW);
    const text = JSON.stringify(writes);
    expect(text).not.toMatch(/password|boom/i);
  });
});

describe('what the member is told', () => {
  const base = { last_synced_at: daysAgo(10), consecutive_failures: 8, last_sync_error: null };
  it('parked shows at once and offers reconnect', () => {
    const h = getSyncHealth({ ...base, last_sync_status: 'parked', last_synced_at: daysAgo(0.1) }, NOW.getTime());
    expect(h).toMatchObject({ kind: 'parked', needsAttention: true, actionable: true });
  });
  it('still trying keeps no action', () => {
    const h = getSyncHealth({ ...base, last_sync_status: 'transient_error' }, NOW.getTime());
    expect(h).toMatchObject({ kind: 'reauth_unreachable', actionable: false });
  });
  it('the two messages are the ruled sentences', () => {
    expect(SYNC_TROUBLE_COPY).toBe("We're having trouble reaching England Golf for your handicap. We'll keep trying.");
    expect(SYNC_PARKED_COPY).toBe("We've stopped trying to sync your handicap after repeated failures at England Golf. Reconnect to start it again.");
  });
  it('neither message says the password was wrong', () => {
    for (const s of [SYNC_TROUBLE_COPY, SYNC_PARKED_COPY]) expect(s).not.toMatch(/password|reject|turning away|sign in/i);
  });
  it('the still-trying panel offers no Sync now (ruling, 20 Dec 2026)', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/components/profile/handicap/whs/connect/ManageScreen.tsx', 'utf8');
    const from = src.indexOf('VARIANT B');
    const to = src.indexOf('return (', from);
    expect(from).toBeGreaterThan(-1);
    const block = src.slice(from, to);
    expect(block).toContain('{SYNC_TROUBLE_COPY}');
    expect(block).not.toMatch(/\{syncButton\(|\{syncResult\}|onReconnect/);
    // Reconnect stays on the parked state, where it is a real action.
    expect(src.slice(src.indexOf('data-sync-parked'), from)).toContain('onClick={onReconnect}>Reconnect<');
  });
  it('a parked connection counts as failing on the island', () => {
    expect(isSyncFailing({ last_sync_status: 'parked', last_sync_error: null } as never)).toBe(true);
  });
});
