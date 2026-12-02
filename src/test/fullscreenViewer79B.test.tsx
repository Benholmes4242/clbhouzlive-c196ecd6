/** Brief 79B: universal media layout and shared two-line author structure.
 * Native-width text fit / transition painting are verified in the browser;
 * jsdom does not claim pixel measurement. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { FeedSlide, resolveViewerRect } from '@/components/feed/FeedSlide';
import { FullscreenBottomStack } from '@/components/fullscreen-feed/FullscreenBottomStack';
import { ProOrVerifiedMark } from '@/features/pro-verification/ProOrVerifiedMark';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import type { FeedPost } from '@/components/media-system/types/media';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null }) }));
vi.mock('@/hooks/usePostViewTracker', () => ({ usePostViewTracker: () => () => {} }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map([['pro', {}]]), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(['verified']), isLoading: false }) }));
vi.mock('@/lib/media/resolveRestingRect', async original => ({ ...await original<typeof import('@/lib/media/resolveRestingRect')>(), getCurrentViewport: () => ({ w: 390, h: 844, safeTop: 59, safeBottom: 90, safeLeft: 10, safeRight: 10 }) }));

const viewport = { w: 390, h: 844, safeTop: 59, safeBottom: 90, safeLeft: 10, safeRight: 10 };
const post: FeedPost = {
  id: '79b', userId: 'pro', actorType: 'personal', actorId: 'pro', username: 'thomas', displayName: 'Thomas Muchmore',
  avatarUrl: '', isVerified: true, creatorRelation: 'none', caption: '', createdAt: '2026-11-25T00:00:00Z',
  likeCount: 0, commentCount: 0, shareCount: 0, review: null, isReview: false, isLikedByMe: false, isFollowedByMe: true,
  mediaItems: [{ id: 'portrait', type: 'image', imageUrl: '/79b.jpg', width: 1080, height: 1920 }],
};
beforeEach(() => useFullscreenFeedStore.setState({ courseGallery: null, syntheticPosts: false, openedFrom: null }));
afterEach(cleanup);

describe('79B universal viewer media', () => {
  it.each(['clubhouse', 'profile-videos', 'courses-whats-played'])('%s portraits use full-viewport cover', openedFrom => {
    useFullscreenFeedStore.setState({ openedFrom });
    expect(resolveViewerRect(1080, 1920, viewport, 'image')).toEqual({ top: 0, left: 0, width: 390, height: 844, fit: 'cover' });
  });
  it.each(['clubhouse', 'profile-videos', 'courses-whats-played'])('%s landscape videos use full-viewport contain', openedFrom => {
    useFullscreenFeedStore.setState({ openedFrom });
    expect(resolveViewerRect(1920, 1080, viewport, 'video')).toEqual({ top: 0, left: 0, width: 390, height: 844, fit: 'contain' });
  });
  it.each(['clubhouse', 'profile-videos', 'courses-whats-played', null])('%s renders the gallery gradient without a notch scrim', openedFrom => {
    useFullscreenFeedStore.setState({ openedFrom });
    const { container } = render(<FeedSlide post={post} index={0} activeIndexOverride={0} setRef={() => {}} activeTab="foryou" followOverrides={new Map()} onFollowChange={() => {}} isFullscreen />);
    expect(container.querySelector('[data-index="0"]')).toHaveClass('course-gallery-slide');
    expect(container.querySelector('.course-gallery-media-gradient')).not.toBeNull();
    expect(container.querySelector('[data-fullscreen-notch-scrim]')).toBeNull();
    // Presentation must not silently change the real-post request gate.
    expect(useFullscreenFeedStore.getState().syntheticPosts).toBe(false);
    expect(useFullscreenFeedStore.getState().courseGallery).toBeNull();
  });
});

const author = (id: string, follow = true) => ({ name: post.displayName, avatarUrl: null, userId: id, time: '1w', mark: <ProOrVerifiedMark userId={id} name={post.displayName} />, follow: { following: follow, onFollow: vi.fn() } });
describe('79B two-line shared author', () => {
  it.each(['pro', 'verified'])('%s mark stays on name line; time and Following stay on line two', id => {
    const { container } = render(<FullscreenBottomStack member={author(id)} cells={null} />);
    const line1 = container.querySelector('[data-fullscreen-author-line="name"]');
    const line2 = container.querySelector('[data-fullscreen-author-line="meta"]');
    expect(line1?.querySelector('.fs-name')).toHaveTextContent('Thomas Muchmore');
    expect(line1?.querySelector(id === 'pro' ? '.pro-label' : '.verified-badge')).not.toBeNull();
    expect(line1?.querySelector('.fs-time, [data-fullscreen-following]')).toBeNull();
    expect(line2?.querySelector('.fs-time')).toHaveTextContent('1w');
    expect(line2?.querySelector('[data-fullscreen-following]')).toHaveTextContent('· Following');
  });
  it('Following is sentence case and untappable', () => {
    const { container } = render(<FullscreenBottomStack member={author('pro')} cells={null} />);
    const following = container.querySelector('[data-fullscreen-following]');
    expect(following?.textContent).toBe('· Following');
    expect(following?.closest('button')).toBeNull();
  });
  it('Follow retains its existing callback on line two', () => {
    const member = author('pro', false);
    const { container } = render(<FullscreenBottomStack member={member} cells={null} />);
    const follow = container.querySelector('[data-fullscreen-follow]');
    if (!follow) throw new Error('Follow target missing');
    expect(follow.parentElement).toBe(container.querySelector('[data-fullscreen-author-line="meta"]'));
    fireEvent.click(follow);
    expect(member.follow.onFollow).toHaveBeenCalledOnce();
  });
  it('Review action is on line two only when a review callback exists', () => {
    const onReview = vi.fn();
    const { container, rerender } = render(<FullscreenBottomStack member={author('pro')} cells={null} onOpenReview={onReview} />);
    const review = container.querySelector('[data-fullscreen-review-chip]');
    if (!review) throw new Error('Review target missing');
    expect(review.parentElement).toBe(container.querySelector('[data-fullscreen-author-line="meta"]'));
    expect(review.querySelector('svg')).not.toBeNull();
    fireEvent.click(review); expect(onReview).toHaveBeenCalledOnce();
    rerender(<FullscreenBottomStack member={author('pro')} cells={null} />);
    expect(container.querySelector('[data-fullscreen-review-chip]')).toBeNull();
  });
  it('the complete Thomas Muchmore source name has its own line beside PRO, not beside the review/time', () => {
    const { container } = render(<FullscreenBottomStack member={author('pro')} cells={null} onOpenReview={() => {}} />);
    const line = container.querySelector('[data-fullscreen-author-line="name"]');
    expect(line?.querySelector('.fs-name')?.textContent).toBe('Thomas Muchmore');
    expect(line?.querySelector('.pro-label')).not.toBeNull();
    expect(line?.querySelector('.fs-time, .fs-review-chip, .fs-following')).toBeNull();
  });
});