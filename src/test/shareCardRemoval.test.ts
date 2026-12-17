/** Round share cards go with their post (Ben, 17 Dec 2026): only
 * round/{post id}.png, only once the post no longer exists, and logged. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  SHARE_CARD_BUCKET, shareCardPath, removeShareCardsForDeletedPosts,
} from '../../supabase/functions/_shared/shareCardRemoval';

const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';

function fakeAdmin(opts: { alive?: string[]; readError?: string; removeError?: string; inStore?: string[] } = {}) {
  const removeCalls: Array<{ bucket: string; paths: string[] }> = [];
  const reads: string[][] = [];
  return {
    removeCalls, reads,
    from: (table: string) => ({
      select: () => ({
        in: async (_c: string, ids: string[]) => {
          expect(table).toBe('posts');
          reads.push(ids);
          if (opts.readError) return { data: null, error: { message: opts.readError } };
          return { data: (opts.alive ?? []).filter((id) => ids.includes(id)).map((id) => ({ id })), error: null };
        },
      }),
    }),
    storage: {
      from: (bucket: string) => ({
        remove: async (paths: string[]) => {
          removeCalls.push({ bucket, paths });
          if (opts.removeError) return { data: null, error: { message: opts.removeError } };
          const present = opts.inStore ?? paths;
          return { data: paths.filter((p) => present.includes(p)).map((name) => ({ name })), error: null };
        },
      }),
    },
  };
}

describe('round share card removal', () => {
  let log: ReturnType<typeof vi.spyOn>;
  beforeEach(() => { log = vi.spyOn(console, 'log').mockImplementation(() => {}); vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('addresses a card as round/{post id}.png in the share-cards bucket', () => {
    expect(SHARE_CARD_BUCKET).toBe('share-cards');
    expect(shareCardPath(A)).toBe(`round/${A}.png`);
  });

  it('removes the card of a post that no longer exists, and only that path', async () => {
    const admin = fakeAdmin();
    const r = await removeShareCardsForDeletedPosts(admin, [A], 'test');
    expect(admin.removeCalls).toEqual([{ bucket: 'share-cards', paths: [`round/${A}.png`] }]);
    expect(r.removed).toEqual([`round/${A}.png`]);
    expect(r.kept).toEqual([]);
  });

  it('keeps the card of a post that still exists and never asks the store', async () => {
    const admin = fakeAdmin({ alive: [A] });
    const r = await removeShareCardsForDeletedPosts(admin, [A], 'test');
    expect(admin.removeCalls).toEqual([]);
    expect(r.kept).toEqual([A]);
    expect(r.removed).toEqual([]);
  });

  it('in a mixed list removes only the cards whose post is gone', async () => {
    const admin = fakeAdmin({ alive: [B] });
    const r = await removeShareCardsForDeletedPosts(admin, [A, B], 'test');
    expect(admin.removeCalls).toEqual([{ bucket: 'share-cards', paths: [`round/${A}.png`] }]);
    expect(r.kept).toEqual([B]);
  });

  it('keeps every card when the posts cannot be read', async () => {
    const admin = fakeAdmin({ readError: 'timeout' });
    const r = await removeShareCardsForDeletedPosts(admin, [A, B], 'test');
    expect(admin.removeCalls).toEqual([]);
    expect(r.kept).toEqual([A, B]);
    expect(r.errors).toHaveLength(1);
  });

  it('ignores anything that is not a post id, so no other path can be built', async () => {
    const admin = fakeAdmin();
    const r = await removeShareCardsForDeletedPosts(admin, ['../x', '', 'round/', A, A.toUpperCase()], 'test');
    expect(r.asked).toBe(1);
    expect(admin.reads).toEqual([[A]]);
    expect(admin.removeCalls[0].paths).toEqual([`round/${A}.png`]);
  });

  it('does nothing at all for an empty list', async () => {
    const admin = fakeAdmin();
    const r = await removeShareCardsForDeletedPosts(admin, [], 'test');
    expect(admin.reads).toEqual([]);
    expect(admin.removeCalls).toEqual([]);
    expect(r.asked).toBe(0);
  });

  it('logs one line for each card removed, naming the file and the reason', async () => {
    const admin = fakeAdmin();
    await removeShareCardsForDeletedPosts(admin, [A, B], 'erasure');
    const lines = log.mock.calls.map((c) => String(c[0]));
    expect(lines).toContain(`[share-card-removal] removed share-cards/round/${A}.png (erasure)`);
    expect(lines).toContain(`[share-card-removal] removed share-cards/round/${B}.png (erasure)`);
  });

  it('does not log a removal for a card that was never in the store', async () => {
    const admin = fakeAdmin({ inStore: [] });
    const r = await removeShareCardsForDeletedPosts(admin, [A], 'test');
    expect(r.removed).toEqual([]);
    expect(log.mock.calls.some((c) => String(c[0]).includes('removed share-cards/'))).toBe(false);
  });

  it('reports a refusal from the store as failed, not removed', async () => {
    const admin = fakeAdmin({ removeError: 'denied' });
    const r = await removeShareCardsForDeletedPosts(admin, [A], 'test');
    expect(r.failed).toEqual([A]);
    expect(r.removed).toEqual([]);
  });
});

describe('round share card removal is wired where a post is deleted', () => {
  it('the generator and the remover share one address', () => {
    const gen = read('supabase/functions/generate-round-share-card/index.ts');
    expect(gen).toContain("import { SHARE_CARD_BUCKET, shareCardPath } from '../_shared/shareCardRemoval.ts';");
    expect(gen).not.toContain("'round/' +");
  });

  it('the menu delete asks the server after the post is deleted', () => {
    const hook = read('src/hooks/usePostDeletion.tsx');
    const del = hook.indexOf(".delete()");
    const ask = hook.indexOf("'remove-post-share-card'");
    expect(del).toBeGreaterThan(-1);
    expect(ask).toBeGreaterThan(del);
  });

  it('the server function requires a signed-in caller and validates post ids', () => {
    const fn = read('supabase/functions/remove-post-share-card/index.ts');
    expect(fn).toContain('caller.auth.getUser(');
    expect(fn).toContain('z.array(z.string().uuid()).min(1).max(50)');
    expect(fn).toContain("removeShareCardsForDeletedPosts(admin, parsed.data.postIds, 'post-delete')");
  });

  it('erasure removes the cards after the round posts are deleted', () => {
    const e = read('supabase/functions/_shared/whsErasure.ts');
    expect(e.indexOf("'round_share_cards'")).toBeGreaterThan(e.indexOf("step(report, 'round_posts',"));
  });

  it('account deletion removes the cards after the posts are deleted', () => {
    const a = read('supabase/functions/delete-account/index.ts');
    expect(a.indexOf("'account-deletion'")).toBeGreaterThan(a.indexOf("admin.from('posts').delete({ count: 'exact' })"));
  });

  it('no other server file names the share-cards bucket itself', () => {
    for (const f of ['supabase/functions/remove-post-share-card/index.ts', 'supabase/functions/_shared/whsErasure.ts', 'supabase/functions/delete-account/index.ts', 'supabase/functions/generate-round-share-card/index.ts']) {
      expect(read(f)).not.toMatch(/['"`]share-cards['"`]/);
    }
  });
});
