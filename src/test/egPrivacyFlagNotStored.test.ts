import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';

beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });

/* Ben's ruling, 15 Dec 2026: England Golf's privacy setting does not carry across
   to clbhouz and is stored for no one. */
describe("England Golf's privacy setting", () => {
  it('is not written for a friend, member or not', async () => {
    const path = '../../supabase/functions/_shared/eg-api';
    const { upsertFriends } = (await import(/* @vite-ignore */ path)) as any;
    let written: any[] = [];
    const client = { from: () => ({ upsert: async (rows: any[]) => { written = rows; return { error: null }; } }) };
    const n = await upsertFriends(client, 'conn', [{
      PassportId: 1, Name: 'Member Friend', Gender: 'F', PrivacyMode: 'Restricted', HomeClub: { Name: 'A GC' },
      HandicapIndex: 8.2, LastScore: null,
    }]);
    expect(n).toBe(1);
    expect(written[0]).not.toHaveProperty('friend_privacy_mode');
    expect(JSON.stringify(written)).not.toContain('Restricted');
    expect(written[0].friend_name).toBe('Member Friend');
  });

  it('is read by nothing in the app or its server functions', () => {
    for (const f of ['src/lib/whs/api.ts', 'src/lib/whs/memberFriend.ts', 'supabase/functions/snapshot-friend-leaderboard/index.ts', 'supabase/functions/generate-handicap-insights/index.ts']) {
      expect(readFileSync(f, 'utf8')).not.toMatch(/friend_privacy_mode|PrivacyMode/);
    }
  });
});
