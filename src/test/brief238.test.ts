/** Brief 238 (Ben, 21 Dec 2026): account deletion removes only the member's
 * own files. Member-media buckets only, nothing another member's row refers
 * to, and nothing whose check could not be read. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  MEMBER_MEDIA_BUCKETS, OWNERSHIP_SOURCES, filterOwnedAssets, needlesFor, sourceFilter,
} from '../../supabase/functions/_shared/deletionOwnership';

const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
const ME = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const BASE = 'https://project.supabase.co/storage/v1/object/public';
const STREAM_A = 'a'.repeat(32);
const STREAM_B = 'b'.repeat(32);
type Row = Record<string, unknown>;

/** Stands in for the service client: or() and limit() return the table's rows
 * (the helper makes the match itself), in() filters, and reads are recorded. */
function fakeDb(tables: Record<string, Row[]> = {}, failing: string[] = []) {
  const reads: Array<{ table: string; or?: string; in?: unknown[] }> = [];
  return {
    reads,
    from: (table: string) => {
      const call: { table: string; or?: string; in?: unknown[] } = { table };
      reads.push(call);
      const answer = () => failing.includes(table)
        ? { data: null, error: { message: 'read failed' } }
        : { data: (tables[table] ?? []).filter((r) => !call.in || call.in.includes(r.id)), error: null };
      const q = {
        select: () => q,
        or: (f: string) => { call.or = f; return q; },
        in: (_c: string, ids: unknown[]) => { call.in = ids; return q; },
        limit: () => q,
        then: (ok: (a: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(answer()).then(ok, bad),
      };
      return q;
    },
  };
}

describe('Brief 238: account deletion removes only the member\'s own files', () => {
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('keeps the member\'s own file and own Stream video for deletion', async () => {
    const db = fakeDb({
      posts: [{ id: 'p1', user_id: ME }],
      post_media: [{ post_id: 'p1', stream_id: STREAM_A, media_url: `${BASE}/post-media/${ME}/a.jpg`, poster_url: null }],
      user_profiles: [{ id: ME, profile_photo_url: `${BASE}/avatars/${ME}/me.jpg` }],
    });
    const r = await filterOwnedAssets(db, ME, { streamIds: [STREAM_A], storageKeys: [`avatars/${ME}/me.jpg`, `post-media/${ME}/a.jpg`] });
    expect(r.streamIds).toEqual([STREAM_A]);
    expect(r.storageKeys).toEqual([`avatars/${ME}/me.jpg`, `post-media/${ME}/a.jpg`]);
    expect(r).toMatchObject({ skipped: 0, skipped_shared: 0, skipped_bucket: 0, skipped_check_failed: 0 });
  });

  it('skips a file another member\'s post_media row refers to', async () => {
    const db = fakeDb({
      posts: [{ id: 'p1', user_id: ME }, { id: 'p2', user_id: OTHER }],
      post_media: [
        { post_id: 'p1', stream_id: null, media_url: `${BASE}/post-media/${OTHER}/theirs.jpg`, poster_url: null },
        { post_id: 'p2', stream_id: null, media_url: `${BASE}/post-media/${OTHER}/theirs.jpg`, poster_url: null },
      ],
    });
    const r = await filterOwnedAssets(db, ME, { streamIds: [], storageKeys: [`post-media/${OTHER}/theirs.jpg`] });
    expect(r.storageKeys).toEqual([]);
    expect(r).toMatchObject({ skipped: 1, skipped_shared: 1 });
  });

  it('skips a file another member\'s profile_media row refers to', async () => {
    const db = fakeDb({ profile_media: [{ user_id: OTHER, media_url: 'x', thumbnail_url: `${BASE}/profile-media/${OTHER}/t.jpg`, header_extended_url: null, header_strip_url: null }] });
    const r = await filterOwnedAssets(db, ME, { streamIds: [], storageKeys: [`profile-media/${OTHER}/t.jpg`] });
    expect(r.storageKeys).toEqual([]);
    expect(r.skipped_shared).toBe(1);
  });

  it('skips a file another member\'s user_profiles photo column refers to, however it is spelt', async () => {
    const db = fakeDb({ user_profiles: [{ id: OTHER, profile_photo_url: `${BASE}/avatars/${OTHER}/my%20photo.JPG?v=2` }] });
    const r = await filterOwnedAssets(db, ME, { streamIds: [], storageKeys: [`avatars/${OTHER}/my photo.jpg`] });
    expect(r.storageKeys).toEqual([]);
    expect(r.skipped_shared).toBe(1);
  });

  it('skips another member\'s Stream id, by stream_id column or by an address holding the id', async () => {
    const db = fakeDb({
      course_ratings: [{ id: 'r2', user_id: OTHER }],
      course_review_media: [{ review_id: 'r2', owner_user_id: null, stream_id: STREAM_A, media_url: 'x', poster_url: null }],
      user_profiles: [{ id: OTHER, profile_video_url: `https://customer-x.cloudflarestream.com/${STREAM_B}/manifest/video.m3u8` }],
    });
    const r = await filterOwnedAssets(db, ME, { streamIds: [STREAM_A, STREAM_B, 'c'.repeat(32)], storageKeys: [] });
    expect(r.streamIds).toEqual(['c'.repeat(32)]);
    expect(r.skipped_shared).toBe(2);
  });

  it('never deletes a ref in a bucket off the allow-list, and makes no read for it', async () => {
    const db = fakeDb();
    const r = await filterOwnedAssets(db, ME, { streamIds: [], storageKeys: [`business-verification-docs/${ME}/id.pdf`, 'message-media/c/1.jpg', 'share-cards/round/x.png', `logos/${ME}/l.png`] });
    expect(r.storageKeys).toEqual([]);
    expect(r).toMatchObject({ skipped: 4, skipped_bucket: 4 });
    expect(db.reads).toEqual([]);
    for (const b of ['business-verification-docs', 'message-media', 'share-cards', 'comment-voice-notes', 'player-headshots']) expect(MEMBER_MEDIA_BUCKETS).not.toContain(b);
  });

  it('skips when a check read fails, for a media table and for the owning post alike', async () => {
    const first = await filterOwnedAssets(fakeDb({}, ['profile_media']), ME, { streamIds: [STREAM_A], storageKeys: [`avatars/${ME}/me.jpg`] });
    expect(first).toMatchObject({ streamIds: [], storageKeys: [], skipped: 2, skipped_check_failed: 2 });
    const db = fakeDb({ post_media: [{ post_id: 'p1', stream_id: STREAM_A, media_url: 'x', poster_url: null }] }, ['posts']);
    const second = await filterOwnedAssets(db, ME, { streamIds: [STREAM_A], storageKeys: [] });
    expect(second).toMatchObject({ streamIds: [], skipped_check_failed: 1 });
  });

  it('skips when the client itself throws', async () => {
    const r = await filterOwnedAssets({ from: () => { throw new Error('down'); } }, ME, { streamIds: [STREAM_A], storageKeys: [] });
    expect(r).toMatchObject({ streamIds: [], skipped: 1, skipped_check_failed: 1 });
  });

  it('reads all seven sources and asks each for the id and both spellings of the key', async () => {
    expect(OWNERSHIP_SOURCES.map((s) => s.table)).toEqual(['post_media', 'course_review_media', 'course_media', 'profile_media', 'post_draft_media', 'comments_v2', 'user_profiles']);
    expect(OWNERSHIP_SOURCES[6].urlCols).toEqual(['profile_photo_url', 'cover_photo_url', 'header_photo_url', 'background_image_url', 'profile_video_url', 'profile_video_thumbnail_url', 'logo_url']);
    const db = fakeDb();
    await filterOwnedAssets(db, ME, { streamIds: [STREAM_A], storageKeys: ['avatars/u/my photo.jpg'] });
    expect(db.reads.map((x) => x.table)).toEqual(OWNERSHIP_SOURCES.map((s) => s.table));
    expect(db.reads[0].or).toContain(`stream_id.eq.${STREAM_A}`);
    expect(db.reads[0].or).toContain(`media_url.ilike."*${STREAM_A}*"`);
    expect(db.reads[0].or).toContain('poster_url.ilike."*avatars/u/my photo.jpg*"');
    expect(db.reads[0].or).toContain('poster_url.ilike."*avatars/u/my%20photo.jpg*"');
    expect(needlesFor('storage', 'avatars/u/a"b.jpg')).toEqual(['avatars/u/a"b.jpg', 'avatars/u/a%22b.jpg']);
    expect(sourceFilter(OWNERSHIP_SOURCES[2], [{ kind: 'storage', ref: 'x', needles: ['a"b'] }])).toBe('media_url.ilike."*a\\"b*"');
  });

  it('delete-account calls the helper before the manifest insert and queues only what it returns', () => {
    const src = read('supabase/functions/delete-account/index.ts');
    const call = src.indexOf('await filterOwnedAssets(admin, targetId, { streamIds, storageKeys })');
    const insert = src.indexOf("admin.from('user_deletion_asset_manifest').insert(");
    expect(call).toBeGreaterThan(src.indexOf('STEP 1'));
    expect(insert).toBeGreaterThan(call);
    expect(src).toContain('for (const uid of owned.streamIds) manifestRows.push(');
    expect(src).toContain('for (const bk of owned.storageKeys) manifestRows.push(');
    expect(src).not.toMatch(/for \(const \w+ of (streamIds|storageKeys)\) manifestRows/);
    for (const k of ['skipped: owned.skipped', 'skipped_shared: owned.skipped_shared', 'skipped_bucket: owned.skipped_bucket', 'skipped_check_failed: owned.skipped_check_failed']) expect(src).toContain(k);
    // The terminal audit rows carry the counts.
    expect(src.match(/^\s+assetCounts,$/gm)?.length).toBe(2);
    // If the helper itself cannot run, nothing is queued.
    expect(src).toMatch(/let owned = \{ streamIds: \[\] as string\[\], storageKeys: \[\] as string\[\]/);
  });
});
