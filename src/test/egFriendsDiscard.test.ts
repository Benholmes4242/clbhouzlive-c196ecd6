import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// Ben's ruling, 15 Dec 2026: England Golf's friends list is discarded on arrival
// except for connected clbhouz members. One point of receipt, fail closed.
beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });
afterEach(() => { vi.unstubAllGlobals(); });

const friend = (PassportId: number, Name: string) => ({
  RowNum: 1, PassportId, PassportUID: `uid-${PassportId}`, Name, Gender: 'M', IsNineHole: false,
  PrivacyMode: 'Restricted', HomeClub: { Name: `${Name} GC` }, HandicapIndex: 9.1,
  HandicapIndexText: '9.1', LastScore: null, ThumbnailUrl: `https://eg.example/${PassportId}.jpg`,
});

function stubPayload(friends: unknown) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(
    JSON.stringify({ TotalFriendCount: 99, Friends: friends }), { status: 200 },
  )));
}

function fakeClient(result: { data: unknown; error: unknown }) {
  const calls: Array<[string, ...unknown[]]> = [];
  const b: any = {
    select: (...a: unknown[]) => { calls.push(['select', ...a]); return b; },
    in: (...a: unknown[]) => { calls.push(['in', ...a]); return b; },
    is: (...a: unknown[]) => { calls.push(['is', ...a]); return b; },
    then: (r: any) => r(result),
  };
  return { calls, client: { from: (t: string) => { calls.push(['from', t]); return b; } } as any };
}

async function load() {
  const path = '../../supabase/functions/_shared/eg-api';
  return (await import(/* @vite-ignore */ path)) as any;
}

describe('keepConnectedFriends', () => {
  it('keeps only passport ids in the connected set and drops everyone else whole', async () => {
    const { keepConnectedFriends } = await load();
    const kept = keepConnectedFriends([friend(1, 'Member'), friend(2, 'Stranger'), friend(3, 'Other')], new Set([1]));
    expect(kept).toHaveLength(1);
    expect(kept[0].PassportId).toBe(1);
  });

  it('returns nothing for an empty set, a missing list or an entry with no usable id', async () => {
    const { keepConnectedFriends } = await load();
    expect(keepConnectedFriends([friend(2, 'Stranger')], new Set())).toEqual([]);
    expect(keepConnectedFriends(null, new Set([2]))).toEqual([]);
    expect(keepConnectedFriends([{ ...friend(2, 'x'), PassportId: undefined }, null] as any, new Set([2]))).toEqual([]);
  });
});

describe('egListFriends: the one point of receipt', () => {
  it('returns connected members only, and the count describes only what was kept', async () => {
    const { egListFriends } = await load();
    stubPayload([friend(1, 'Member'), friend(2, 'Stranger'), friend(3, 'Stranger Two')]);
    const f = fakeClient({ data: [{ passport_id: 1 }], error: null });
    const out = await egListFriends(f.client, 'tok', 1, 100);
    expect(out.Friends.map((x: any) => x.PassportId)).toEqual([1]);
    expect(out.TotalFriendCount).toBe(1);
    expect(JSON.stringify(out)).not.toContain('Stranger');
  });

  it('asks only for live connections: whs_connections by passport id with deleted_at null', async () => {
    const { egListFriends } = await load();
    stubPayload([friend(1, 'Member'), friend(2, 'Stranger')]);
    const f = fakeClient({ data: [], error: null });
    await egListFriends(f.client, 'tok');
    expect(f.calls).toContainEqual(['from', 'whs_connections']);
    expect(f.calls).toContainEqual(['in', 'passport_id', [1, 2]]);
    expect(f.calls).toContainEqual(['is', 'deleted_at', null]);
  });

  it('returns nobody when no friend is a connected member', async () => {
    const { egListFriends } = await load();
    stubPayload([friend(2, 'Stranger')]);
    const out = await egListFriends(fakeClient({ data: [], error: null }).client, 'tok');
    expect(out).toEqual({ TotalFriendCount: 0, Friends: [] });
  });

  it('fails closed when the membership read fails, and the error carries no golfer', async () => {
    const { egListFriends } = await load();
    stubPayload([friend(1, 'Member'), friend(2, 'Stranger')]);
    const f = fakeClient({ data: null, error: { message: 'boom' } });
    let caught: unknown = null;
    try { await egListFriends(f.client, 'tok'); } catch (e) { caught = e; }
    expect(caught).toBeInstanceOf(Error);
    const text = `${(caught as Error).message} ${JSON.stringify(caught)}`;
    expect(text).not.toContain('Stranger');
    expect(text).not.toContain('Member');
  });

  it('does not read membership at all for an empty list', async () => {
    const { egListFriends } = await load();
    stubPayload([]);
    const f = fakeClient({ data: [], error: null });
    expect(await egListFriends(f.client, 'tok')).toEqual({ TotalFriendCount: 0, Friends: [] });
    expect(f.calls).toEqual([]);
  });
});

describe('single door', () => {
  const root = join(process.cwd(), 'supabase/functions');
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((n) => {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts')) files.push(p);
  });
  walk(root);

  it('only eg-api.ts names the list-friends endpoint, once, and the raw fetch is not exported', async () => {
    const hits = files.filter((p) => readFileSync(p, 'utf8').includes('"/api/v1/mygolf/list-friends"'));
    expect(hits.map((p) => p.slice(root.length + 1))).toEqual(['_shared/eg-api.ts']);
    const src = readFileSync(hits[0], 'utf8');
    expect(src.split('"/api/v1/mygolf/list-friends"').length - 1).toBe(1);
    const mod = await load();
    expect(mod.fetchFriendsPageRaw).toBeUndefined();
  });
});
