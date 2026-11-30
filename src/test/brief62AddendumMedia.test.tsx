import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(), rpc: vi.fn(), auth: { getUser: vi.fn() } } }));
import { everythingPosts } from '@/components/course-media-tab/hooks/useCourseGallery';
import { ReadyShotCover } from '@/components/course-media-tab/ReadyShotCover';
import type { FeedPost } from '@/components/media-system/types/media';
import type { HolePhoto } from '@/lib/courseMedia/holePhotoData';

const post = (id: string, url: string, createdAt: string): FeedPost => ({ id, userId: 'author', actorType: 'personal', displayName: 'A', avatarUrl: '', createdAt, mediaItems: [{ id: `m-${id}`, type: 'image', imageUrl: url, width: 10, height: 10 }] } as unknown as FeedPost);
const tag = (over: Partial<HolePhoto>): HolePhoto => ({ id: 't', course_id: 'c', hole_no: 7, user_id: 'uploader', status: 'approved', media_type: 'video', media_url: 'https://videodelivery.net/abc/manifest/video.m3u8', stream_id: 'abc', poster_url: '/p.jpg', duration_seconds: 11, added_at: '2026-11-29T22:12:54Z', ...over } as unknown as HolePhoto);

describe('Brief 62 addendum §B Everything', () => {
  it('two review photos (one also hole-tagged) plus a tag-only ready video: three, newest first', () => {
    const posts = [post('p1', 'https://x/a.jpg', '2026-11-01T00:00:00Z'), post('p2', 'https://x/b.jpg', '2026-11-10T00:00:00Z')];
    const tags = [tag({ id: 'h1', media_type: 'image', media_url: 'https://x/a.jpg', stream_id: null, hole_no: 3, added_at: '2026-11-05T00:00:00Z' }), tag({ id: 'h2' })];
    const list = everythingPosts(posts, tags, [], 'c', 'Ashford', 'someone');
    expect(list.map(p => p.mediaItems[0].id)).toEqual(['h2', 'm-p2', 'm-p1']);
  });
  it('tag-only unready video: hidden for a non-uploader, kept (processing) for the uploader', () => {
    const tags = [tag({ id: 'h8', duration_seconds: null, hole_no: 8 })];
    expect(everythingPosts([], tags, [], 'c', 'Ashford', 'someone')).toHaveLength(0);
    const own = everythingPosts([], tags, [], 'c', 'Ashford', 'uploader');
    expect(own).toHaveLength(1);
    expect(own[0].mediaItems[0].isProcessing).toBe(true);
  });
  it('the count equals the rendered tiles: one single-media post per shot', () => {
    const posts = [post('p1', 'https://x/a.jpg', '2026-11-01T00:00:00Z')];
    const list = everythingPosts(posts, [tag({ id: 'h2' })], [], 'c', 'Ashford', 'someone');
    expect(list.reduce((n, p) => n + p.mediaItems.length, 0)).toBe(list.length);
  });
});

describe('Brief 62 addendum §A.3 exhausted covers', () => {
  const ready = { id: 'r', media_type: 'image', media_url: '/a.jpg', user_id: 'uploader' };
  it('non-uploader: card removed and reported upward, never Processing', () => {
    const gone = vi.fn();
    const view = render(<ReadyShotCover viewerId="someone" onUnavailable={gone} shots={[ready]} />);
    const img = view.container.querySelector('img'); if (!img) throw new Error('missing');
    fireEvent.error(img);
    expect(view.container.querySelector('img')).toBeNull();
    expect(view.container.querySelector('.media-v2-processing')).toBeNull();
    expect(gone).toHaveBeenCalled();
  });
  it('uploader: Preparing your video', () => {
    const gone = vi.fn();
    const view = render(<ReadyShotCover viewerId="uploader" onUnavailable={gone} shots={[ready]} />);
    const img = view.container.querySelector('img'); if (!img) throw new Error('missing');
    fireEvent.error(img);
    expect(view.container.querySelector('[data-media-preparing]')).not.toBeNull();
    expect(gone).not.toHaveBeenCalled();
  });
});
