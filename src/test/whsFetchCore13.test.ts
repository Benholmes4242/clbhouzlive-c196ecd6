import { beforeAll, describe, expect, it, vi } from 'vitest';

// Addendum 13: the one fetch core. Behavioural, not source-grep.
beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });

const egMocks = {
  egGetUserDetails: vi.fn(),
  egListScores: vi.fn(),
  egListFriends: vi.fn(),
  syncProfileHandicapIndex: vi.fn(async () => {}),
  upsertScores: vi.fn(async () => ({ written: 1, rejected: 0, failures: [] })),
  upsertFriends: vi.fn(async () => 0),
  enrichScoresWithHoles: vi.fn(async () => []),
};

function fakeClient() {
  const tables: string[] = [];
  const rpc = vi.fn();
  const builder = () => {
    const b: any = {
      select: () => b, eq: () => b, order: () => b, limit: () => b, in: () => b,
      upsert: vi.fn(() => Promise.resolve({ error: null })),
      then: (r: any) => r({ data: [], error: null }),
    };
    return b;
  };
  return { tables, rpc, client: { from: (t: string) => { tables.push(t); return builder(); }, rpc } as any };
}

async function load() {
  vi.resetModules();
  vi.doMock('../../supabase/functions/_shared/eg-api.ts', () => egMocks);
  vi.doMock('../../supabase/functions/_shared/counter-requeue.ts', () => ({
    snapshotCounterFlags: async () => new Map(), requeueCounterFlips: async () => {},
  }));
  const path = '../../supabase/functions/_shared/whs-fetch-core';
  return (await import(/* @vite-ignore */ path)) as any;
}

const conn = (initial: boolean | null) => ({ id: 'c1', user_id: 'u1', passport_id: 7, initial_sync_complete: initial });

function primeEg(index: unknown) {
  Object.values(egMocks).forEach((m) => m.mockClear());
  egMocks.egGetUserDetails.mockResolvedValue({ HandicapIndex: index });
  egMocks.egListScores.mockResolvedValue({ Scores: [{ WHSScoreUID: 'a' }] });
  egMocks.egListFriends.mockResolvedValue({ Friends: [] });
}

describe('coerceHandicapIndex', () => {
  it('coerces numeric strings and rejects null, empty, NaN and non-numeric values', async () => {
    const { coerceHandicapIndex } = await load();
    expect(coerceHandicapIndex(5.4)).toBe(5.4);
    expect(coerceHandicapIndex('5.4')).toBe(5.4);
    expect(coerceHandicapIndex(0)).toBe(0);
    expect(coerceHandicapIndex(null)).toBeNull();
    expect(coerceHandicapIndex(undefined)).toBeNull();
    expect(coerceHandicapIndex('')).toBeNull();
    expect(coerceHandicapIndex('  ')).toBeNull();
    expect(coerceHandicapIndex(NaN)).toBeNull();
    expect(coerceHandicapIndex('abc')).toBeNull();
    expect(coerceHandicapIndex({})).toBeNull();
  });
});

describe('fetchAndUpsertRounds', () => {
  it('deferred: rounds written unreleased, no profile index, no evaluation or friend-content call', async () => {
    const { fetchAndUpsertRounds } = await load();
    primeEg('5.4');
    const f = fakeClient();
    const r = await fetchAndUpsertRounds(f.client, conn(true), 'tok', false);
    expect(egMocks.upsertScores).toHaveBeenCalledTimes(1);
    expect((egMocks.upsertScores.mock.calls[0] as any[])[3]).toEqual({ release: 'defer' });
    expect(egMocks.syncProfileHandicapIndex).not.toHaveBeenCalled();
    expect(r.handicapIndex).toBe(5.4);
    expect(r.handicapWritten).toBe(false);
    expect(f.tables).not.toContain('gam_evaluation_queue');
    expect(f.rpc).not.toHaveBeenCalled();
  });

  it('released inline: index written to the profile once, rounds stamped now', async () => {
    const { fetchAndUpsertRounds } = await load();
    primeEg(12.1);
    const f = fakeClient();
    const r = await fetchAndUpsertRounds(f.client, conn(true), 'tok', true);
    expect((egMocks.upsertScores.mock.calls[0] as any[])[3]).toEqual({ release: 'now' });
    expect(egMocks.syncProfileHandicapIndex).toHaveBeenCalledTimes(1);
    expect(egMocks.syncProfileHandicapIndex).toHaveBeenCalledWith(f.client, 'c1', 12.1);
    expect(r.handicapWritten).toBe(true);
  });

  it('never writes a NaN or empty index', async () => {
    const { fetchAndUpsertRounds } = await load();
    for (const bad of [NaN, '', null]) {
      primeEg(bad);
      const r = await fetchAndUpsertRounds(fakeClient().client, conn(true), 'tok', true);
      expect(r.handicapIndex).toBeNull();
      expect(egMocks.syncProfileHandicapIndex).not.toHaveBeenCalled();
    }
  });

  it('requests 300 scores until the initial sync completes, then 30', async () => {
    const { fetchAndUpsertRounds } = await load();
    for (const [initial, size] of [[false, 300], [null, 300], [true, 30]] as const) {
      primeEg(1);
      const r = await fetchAndUpsertRounds(fakeClient().client, conn(initial), 'tok', true);
      expect((egMocks.egListScores.mock.calls[0] as any[])[3]).toBe(size);
      expect(r.pageSize).toBe(size);
    }
  });
});
