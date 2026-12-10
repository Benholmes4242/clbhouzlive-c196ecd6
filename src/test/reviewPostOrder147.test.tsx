/** Brief 147: media-first review posts read first (scores, body, CTA), then actions, likes, comments, Add a comment. Real FeedCard → ReviewPostCard. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { FeedPost } from '@/components/media-system/types/media';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/store/clubhouseStore', () => ({ useClubhouseStore: (sel: (s: unknown) => unknown) => sel({ carouselPositions: new Map(), carouselPositionsByTab: {} }) }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: () => vi.fn() }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: null }) }));
vi.mock('@/hooks/useManageableBusinessIds', () => ({ useManageableBusinessIds: () => new Set(), useTeamBusinessIds: () => new Set() }));
vi.mock('@/lib/impressions/useImpressionObserver', () => ({ useImpressionObserver: () => {} }));
vi.mock('@/components/feed/FeedActorPicker', () => ({ FeedActorPicker: () => <div data-actor-picker /> }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: ({ count }: { count: number }) => (count > 0 ? <div data-liked-by /> : null) }));
vi.mock('@/components/feed/MediaCarousel', () => ({ MediaCarousel: () => null }));
vi.mock('@/components/feed/InlineVideo', () => ({ InlineVideo: () => null }));
vi.mock('@/components/feed/CourseStatsSheet', () => ({ CourseStatsSheet: () => null }));
vi.mock('@/components/feed/PostCourseBand', () => ({ PostCourseBand: () => null }));
vi.mock('@/components/feed/FeedCommentPreview', () => ({ FeedCommentPreview: () => <div data-comments /> }));
vi.mock('@/components/feed/FeedFollowPill', () => ({ FeedFollowPill: () => null }));
vi.mock('@/components/feed/HeartBurst', () => ({ HeartBurst: () => null }));
vi.mock('@/components/posts/PostOwnerMenu', () => ({ PostOwnerMenu: () => null }));
vi.mock('@/features/explore-magazine/ExploreCard', () => ({ ExploreCard: () => null }));
vi.mock('@/features/explore-magazine/FeaturedRoundCard', () => ({ FeaturedRoundCard: () => null }));

import { FeedCard } from '@/components/feed/FeedCard';

const POST = {
  id: 'p1', userId: 'u9', actorType: 'personal', actorId: 'u9', displayName: 'Reviewer', avatarUrl: '',
  createdAt: '2026-10-26T00:00:00Z', caption: 'Review words', isReview: true, mediaItems: [],
  review: { reviewId: 'r1', courseId: 'c1', courseName: 'Course', rating: 8.5, reviewText: 'Review words', breakdown: { design: 8, conditions: 9, clubhouse: 9, facilities: 8.5 } },
} as unknown as FeedPost;
const IMG = [{ id: 'm1', type: 'image', url: 'https://x.test/a.jpg', imageUrl: 'https://x.test/a.jpg', width: 1, height: 1 }] as unknown as FeedPost['mediaItems'];
const preview = { id: 'c1', content: 'Nice', recent: [{ id: 'c1', content: 'Nice' }] } as never;
function card(post: FeedPost, over: Partial<React.ComponentProps<typeof FeedCard>> = {}) {
  return render(<QueryClientProvider client={new QueryClient()}><MemoryRouter>
    <FeedCard post={post} liked={false} likeCount={3} commentCount={2}
      onLike={vi.fn()} onComment={vi.fn()} onShare={vi.fn()} onOpenMedia={vi.fn()} onProfile={vi.fn()}
      layout="mediaFirst" currentUserId="viewer" commentPreviewEnabled commentPreview={preview} {...over} />
  </MemoryRouter></QueryClientProvider>);
}
const photoReview = { ...POST, mediaItems: IMG } as FeedPost;
const ORDER = ['[data-review-who]', '[data-review-media]', '[data-review-score-container]', '[data-review-body]', '[data-review-cta]', '[data-feed-footer]', '[data-liked-by]', '[data-comments]', '[data-feed-section="add-comment"]'];
function order(container: HTMLElement, sels: string[]) {
  return sels.flatMap(s => { const el = container.querySelector(s); return el ? [{ s, el }] : []; })
    .sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map(x => x.s);
}
const pad = (c: HTMLElement, s: string) => (c.querySelector(s) as HTMLElement).style.padding;
afterEach(cleanup);

describe('Brief 147 review post order', () => {
  it('(a) document order reads review first, then social parts', () => {
    const { container } = card(photoReview);
    expect(order(container, ORDER)).toEqual(ORDER);
  });
  it('(b) body and CTA sit outside the feed footer', () => {
    const { container } = card(photoReview);
    expect(container.querySelector('[data-feed-footer] [data-review-body], [data-feed-footer] [data-review-cta]')).toBeNull();
    expect(container.querySelector('[data-review-body]')).not.toBeNull();
  });
  it('(c) paddings: body 10px 16px 0, CTA 6px 16px 0 with text and 10px 16px 0 without', () => {
    const a = card(photoReview).container;
    expect(pad(a, '[data-review-body-wrap]')).toBe('10px 16px 0px');
    expect(pad(a, '[data-review-cta]')).toBe('6px 16px 0px');
    cleanup();
    const noText = { ...photoReview, caption: '', review: { ...photoReview.review!, reviewText: '' } } as FeedPost;
    const b = card(noText).container;
    expect(b.querySelector('[data-review-body]')).toBeNull();
    expect(pad(b, '[data-review-cta]')).toBe('10px 16px 0px');
    expect(order(b, ORDER)).toEqual(ORDER.filter(s => s !== '[data-review-body]'));
  });
  const tail = ['[data-feed-footer]', '[data-liked-by]', '[data-comments]', '[data-feed-section="add-comment"]'];
  it.each([
    ['likes and comments', {}, tail],
    ['likes, no comments', { commentCount: 0 }, ['[data-feed-footer]', '[data-liked-by]', '[data-feed-section="add-comment"]']],
    ['no likes, comments', { likeCount: 0 }, ['[data-feed-footer]', '[data-comments]', '[data-feed-section="add-comment"]']],
    ['no likes, no comments', { likeCount: 0, commentCount: 0 }, ['[data-feed-footer]', '[data-feed-section="add-comment"]']],
    ['signed out', { currentUserId: undefined }, ['[data-feed-footer]', '[data-liked-by]', '[data-comments]']],
  ] as const)('(d) %s', (_n, over, expected) => {
    const { container } = card(photoReview, over as never);
    expect(order(container, tail)).toEqual(expected);
  });
  it('(e) a media-first photo post keeps media, actions, liked-by, caption, comments, add-a-comment', () => {
    const photo = { ...POST, isReview: false, review: undefined, caption: 'Photo words', mediaItems: IMG } as unknown as FeedPost;
    const { container } = card(photo);
    const sels = ['[data-feed-footer]', '[data-liked-by]', '[data-caption-lead]', '[data-comments]', '[data-feed-section="add-comment"]'];
    expect(order(container, sels)).toEqual(sels);
    expect(container.querySelector('[data-review-body]')).toBeNull();
  });
  it('(f) a no-media review keeps its order and paddings', () => {
    const { container } = card(POST);
    expect(order(container, ['[data-review-body]', '[data-review-cta]', '[data-feed-footer]'])).toEqual(['[data-review-body]', '[data-review-cta]', '[data-feed-footer]']);
    expect(pad(container, '[data-review-body-wrap]')).toBe('0px 14px 6px');
    expect(pad(container, '[data-review-cta]')).toBe('0px 14px 12px');
  });
});
