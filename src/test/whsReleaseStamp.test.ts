import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

// eg-api reads Deno.env at module load.
beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });

type Call = { table: string; op: string; payload?: any[] };

function fakeClient(existingUids: string[]) {
  const calls: Call[] = [];
  const builder = (table: string) => {
    const b: any = {
      select: () => b, eq: () => b, not: () => b, order: () => b, limit: () => b,
      in: () => Promise.resolve({ data: existingUids.map((u) => ({ whs_score_uid: u })), error: null }),
      upsert: (rows: any[]) => { calls.push({ table, op: 'upsert', payload: rows }); return Promise.resolve({ error: null }); },
    };
    return b;
  };
  return { calls, client: { from: (t: string) => builder(t) } as any };
}

const score = (uid: string) => ({
  ScoreId: Number(uid), WHSScoreUID: uid, PlayDate: '2026-12-04T00:00:00', Course: null,
  TotalHoles: 18, IsNineHole: false, ActualGross: 80, AdjustedGross: 79,
});

async function load() {
  vi.doMock('../../supabase/functions/_shared/courseMappingTrigger.ts', () => ({ requestCourseMapping: () => {} }));
  // Non-literal path: keeps the Deno module out of the app's typecheck.
  const egApi = '../../supabase/functions/_shared/eg-api';
  return (await import(/* @vite-ignore */ egApi)) as {
    upsertScores: (c: any, id: string, s: any[], o?: { release?: 'now' | 'defer' }) => Promise<unknown>;
  };
}

describe('upsertScores release stamp (addendum 5)', () => {
  it('nightly worker writes NEW rounds with released_at null and never touches existing rounds', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient(['1']);
    await upsertScores(client, 'c1', [score('1'), score('2')] as any, { release: 'defer' });
    const ups = calls.filter((c) => c.table === 'whs_scores');
    const old = ups.flatMap((c) => c.payload!).find((r) => r.whs_score_uid === '1');
    const fresh = ups.flatMap((c) => c.payload!).find((r) => r.whs_score_uid === '2');
    expect('released_at' in old).toBe(false);
    expect(fresh.released_at).toBeNull();
  });

  it('immediate paths (connect, manual sync) stamp new rounds released in the same write', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient([]);
    await upsertScores(client, 'c1', [score('3')] as any);
    const row = calls.find((c) => c.table === 'whs_scores')!.payload![0];
    expect(typeof row.released_at).toBe('string');
  });

  it('never mixes released and existing rows in one statement', async () => {
    const { upsertScores } = await load();
    const { calls, client } = fakeClient(['1']);
    await upsertScores(client, 'c1', [score('1'), score('2')] as any, { release: 'now' });
    for (const c of calls.filter((x) => x.table === 'whs_scores')) {
      const has = c.payload!.map((r) => 'released_at' in r);
      expect(new Set(has).size).toBe(1);
    }
  });
});

describe('release readers (addendum 6)', () => {
  const src = (p: string) => readFileSync(p, 'utf8');
  it('social readers exclude unreleased rounds', () => {
    expect(src('src/hooks/feed/usePostRounds.ts')).toMatch(/from\('whs_scores'\)[\s\S]{0,200}\.not\('released_at', 'is', null\)/);
    const api = src('src/lib/whs/api.ts');
    const featured = api.slice(api.indexOf('export async function fetchFriendFeaturedRound'));
    expect(featured.slice(0, 1200)).toMatch(/\.not\('released_at', 'is', null\)/);
  });
  it("the member's own first-round-year reader does not filter and takes no viewer input", () => {
    const s = src('src/hooks/profile/useMemberFirstRoundYear.ts');
    expect(s).not.toMatch(/released_at/);
    expect(s).toMatch(/useMemberFirstRoundYear\(userId: string \| undefined\)/);
  });
  it('the counter re-enqueue skips unreleased rounds', () => {
    expect(src('supabase/functions/_shared/counter-requeue.ts')).toMatch(/row\.released_at == null\) continue/);
  });
});
