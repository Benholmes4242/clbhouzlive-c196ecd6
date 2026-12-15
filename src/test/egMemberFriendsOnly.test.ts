import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// Ben's ruling, 15 Dec 2026: an England Golf friend with no clbhouz connection is
// shown nowhere; gender and England Golf's photo link are stored and shown for no one.

const tables: Record<string, unknown[]> = {};
let rpcRows: unknown[] = [];

vi.mock('@/integrations/supabase/client', () => {
  const builder = (rows: unknown[]) => {
    // Every filter chains; awaiting gives the table's rows.
    const b: any = new Proxy({}, {
      get: (_t, key) => {
        if (key === 'then') return (r: any) => r({ data: rows, error: null });
        if (key === 'maybeSingle' || key === 'single') return () => Promise.resolve({ data: rows[0] ?? null, error: null });
        return () => b;
      },
    });
    return b;
  };
  return {
    supabase: {
      from: (t: string) => builder(tables[t] ?? []),
      rpc: () => Promise.resolve({ data: rpcRows, error: null }),
    },
  };
});
vi.mock('@/lib/members/readMemberFaces', () => ({
  fillMissingFaces: async (rows: unknown[] | null) => rows ?? [],
}));

const EG_LINK = 'https://englandgolf.example/photo.jpg';
const today = new Date().toISOString().slice(0, 10);

const member = {
  friend_row_id: 'row-m', friend_passport_id: 1, friend_name: 'Member Friend', friend_thumbnail_url: EG_LINK,
  friend_user_id: 'user-m', friend_connection_id: 'conn-m', is_clbhouz_user: true,
  friend_handicap_index: 8.2, friend_home_club: 'A GC', last_round_played_at: today, last_round_course_name: 'A GC',
  last_round_adjusted_gross: 80,
};
const stranger = {
  ...member, friend_row_id: 'row-s', friend_passport_id: 2, friend_name: 'Stranger', friend_user_id: null,
  friend_connection_id: null, is_clbhouz_user: false,
};

beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });
beforeEach(() => { for (const k of Object.keys(tables)) delete tables[k]; rpcRows = []; });

describe('isMemberFriend', () => {
  it('is true only for a row carrying a clbhouz connection', async () => {
    const { isMemberFriend } = await import('@/lib/whs/memberFriend');
    expect(isMemberFriend(member)).toBe(true);
    expect(isMemberFriend(stranger)).toBe(false);
    expect(isMemberFriend({})).toBe(false);
    expect(isMemberFriend(null)).toBe(false);
    expect(isMemberFriend(undefined)).toBe(false);
  });
});

describe('friend readers show members only', () => {
  it('leaderboard keeps the viewer and member friends, and drops the non-member whole', async () => {
    const { fetchFriendLeaderboard } = await import('@/lib/whs/api');
    rpcRows = [{ ...member, is_self: true, friend_row_id: null, friend_connection_id: null, friend_name: 'You' }, { ...member, is_self: false }, { ...stranger, is_self: false }];
    const out = await fetchFriendLeaderboard('viewer');
    expect(out.map((r) => r.friend_name)).toEqual(['You', 'Member Friend']);
    expect(JSON.stringify(out)).not.toContain('Stranger');
  });

  it("friends' rounds never builds a card for a non-member", async () => {
    const { fetchFriendsActivity } = await import('@/lib/whs/api');
    tables.whs_friend_matches = [member, stranger];
    const out = await fetchFriendsActivity('viewer');
    expect(out.map((r) => r.friend_name)).toEqual(['Member Friend']);
    expect(JSON.stringify(out)).not.toContain('Stranger');
  });

  it("friends' rounds is empty when every friend is a non-member", async () => {
    const { fetchFriendsActivity } = await import('@/lib/whs/api');
    tables.whs_friend_matches = [stranger];
    expect(await fetchFriendsActivity('viewer')).toEqual([]);
  });

  it('rivalries drop a rival who is neither a clbhouz account nor a connected friend', async () => {
    const { fetchFriendRivalries } = await import('@/lib/whs/api');
    tables.friend_rivalry = [
      { slot_index: 0, rival_user_id: null, rival_friend_row_id: 'row-m' },
      { slot_index: 1, rival_user_id: null, rival_friend_row_id: 'row-s' },
      { slot_index: 2, rival_user_id: 'user-x', rival_friend_row_id: null },
    ];
    tables.whs_friend_matches = [member, stranger];
    const out = await fetchFriendRivalries('viewer');
    expect(out.map((r: any) => r.slot_index)).toEqual([0, 2]);
    expect(JSON.stringify(out)).not.toContain('Stranger');
  });
});

describe("England Golf's photo link is never shown", () => {
  it('the avatar picker ignores it and falls back to nothing', async () => {
    const { pickAvatarSrc } = await import('@/lib/whs/utils/avatarSrc');
    expect(pickAvatarSrc(EG_LINK, null)).toBeNull();
    expect(pickAvatarSrc(EG_LINK, '/clbhouz.jpg')).toBe('/clbhouz.jpg');
  });

  it('no reader passes the link on, even for a member friend', async () => {
    const api = await import('@/lib/whs/api');
    rpcRows = [{ ...member, is_self: false }];
    tables.whs_friend_matches = [member];
    tables.friend_rivalry = [{ slot_index: 0, rival_user_id: null, rival_friend_row_id: 'row-m' }];
    const all = [await api.fetchFriendLeaderboard('viewer'), await api.fetchFriendsActivity('viewer'), await api.fetchFriendRivalries('viewer')];
    expect(all.every((list) => list.length > 0)).toBe(true);
    expect(JSON.stringify(all)).not.toContain(EG_LINK);
  });

  it('no screen or reader reads the stored link', () => {
    for (const f of ['src/lib/whs/api.ts', 'src/components/friend-sheet/FriendSheet.tsx']) {
      expect(readFileSync(f, 'utf8')).not.toMatch(/[.?]friend_thumbnail_url\b(?!:)/);
    }
  });
});

describe('what the sync stores about a friend', () => {
  it('writes no gender and no England Golf photo link', async () => {
    const path = '../../supabase/functions/_shared/eg-api';
    const { upsertFriends } = (await import(/* @vite-ignore */ path)) as any;
    let written: any[] = [];
    const client = { from: () => ({ upsert: async (rows: any[]) => { written = rows; return { error: null }; } }) };
    const n = await upsertFriends(client, 'conn', [{
      PassportId: 1, Name: 'Member Friend', Gender: 'F', PrivacyMode: 'Public', HomeClub: { Name: 'A GC' },
      HandicapIndex: 8.2, LastScore: null, ThumbnailUrl: EG_LINK,
    }]);
    expect(n).toBe(1);
    expect(written[0]).not.toHaveProperty('friend_gender');
    expect(written[0]).not.toHaveProperty('friend_thumbnail_url');
    expect(written[0].friend_name).toBe('Member Friend');
    expect(JSON.stringify(written)).not.toContain(EG_LINK);
  });

  it('the nightly job skips a friend with no clbhouz connection before ranking', () => {
    const src = readFileSync('supabase/functions/snapshot-friend-leaderboard/index.ts', 'utf8');
    const body = src.slice(src.indexOf('function computeRanksForCircle'), src.indexOf('Deno.serve'));
    expect(body).toMatch(/if \(!r\.friend_connection_id\) continue;/);
    expect(body.indexOf('!r.friend_connection_id')).toBeLessThan(body.indexOf('active.push'));
  });

  it('the insight writer drops non-member friends before choosing anyone to name', () => {
    const src = readFileSync('supabase/functions/generate-handicap-insights/index.ts', 'utf8');
    const body = src.slice(src.indexOf('function computeFriendSignals'), src.indexOf('function buildPrompt'));
    expect(body).toMatch(/const others = friends\.filter\(\(f\) => !f\.is_self && !!f\.friend_connection_id\);\s+if \(others\.length === 0\) return null;/);
    expect(body.match(/friends\.filter\(/g)).toHaveLength(1);
  });
});
