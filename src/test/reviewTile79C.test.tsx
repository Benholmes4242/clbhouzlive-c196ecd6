/** 79C: real sheet + canonical opener + real fullscreen store. Only unrelated
 * data reads are stubbed; geometry/ResizeObserver are explicit jsdom inputs. */
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReviewBottomSheet } from '@/components/posts/ReviewBottomSheet';
import type { ReviewMediaItem } from '@/components/posts/useReviewMedia';
import { reviewFeedPost } from '@/lib/reviews/reviewFeedPost';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import * as opener from '@/lib/openWithOrigin';
import { FS_OVERLAY_Z, VIEWER_ABOVE_SHEETS_Z } from '@/lib/zLayers';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: null }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: undefined }) }));
vi.mock('@/hooks/useReviewFallback', () => ({ useReviewFallback: () => ({ data: null }) }));
vi.mock('@/components/posts/useReviewMedia', () => ({ useReviewMedia: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span /> }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => ({ CommentsSheetV2: () => null }));
vi.mock('@/integrations/supabase/client', () => {
  const builder = () => {
    const b: Record<string, unknown> = {};
    b.select = () => b; b.eq = () => b;
    b.then = (done: (value: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(done);
    return b;
  };
  return { supabase: { from: builder, rpc: () => Promise.resolve({ data: [], error: null }) } };
});

const media: ReviewMediaItem[] = Array.from({ length: 8 }, (_, i) => ({ id: `m${i}`, mediaType: i === 1 ? 'video' : 'image', mediaUrl: `https://example.com/${i}.${i === 1 ? 'mp4' : 'jpg'}`, posterUrl: null, streamId: null, isCover: i === 0, width: 1080, height: 1080 }));
const oldPost = reviewFeedPost({ reviewId: 'old', userId: 'member', courseId: 'course', courseName: 'Course', rating: 8, media: [{ id: 'old-media', type: 'image', url: '/old.jpg' }] });
let height = 100;
let clientHeight = 100;
let resizeCallbacks: ResizeObserverCallback[];
let observed: Element[];
let frames: FrameRequestCallback[];
// Shared setup's ResizeObserver slot is writable but non-configurable.
// Reuse that slot by assignment, restoring its existing mock after each case.
const existingResizeObserver = window.ResizeObserver;
function mount(items = media) {
  const closed = vi.fn();
  function Host() {
    const [open, setOpen] = useState(true);
    return open ? <ReviewBottomSheet isOpen onClose={() => { closed(); setOpen(false); }} user={{ id: 'member', name: 'Member' }} courseId="course" courseName="Course" rating={8} reviewId="review" resolvedReviewText="Review" resolvedMedia={items} /> : null;
  }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<MemoryRouter><QueryClientProvider client={client}><Host /></QueryClientProvider></MemoryRouter>);
  return closed;
}
function scroller() {
  const el = document.querySelector<HTMLElement>('[data-review-scroll]');
  if (!el) throw new Error('Review scroller missing');
  return el;
}
function fade() { return document.querySelector<HTMLElement>('[data-review-scroll-fade]'); }
function nextFrame() { act(() => { const pending = frames.splice(0); pending.forEach(cb => cb(0)); }); }
beforeEach(() => {
  height = 100; clientHeight = 100; resizeCallbacks = []; observed = []; frames = [];
  useFullscreenFeedStore.setState({ isOpen: false, posts: [], restoreStack: [], onCloseCallback: null, borrow: null });
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => height);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => clientHeight);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ x: 0, y: 0, top: 0, left: 0, right: 100, bottom: 100, width: 100, height: 100, toJSON: () => ({}) });
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return frames.length; });
  window.ResizeObserver = class {
    constructor(cb: ResizeObserverCallback) { resizeCallbacks.push(cb); }
    observe(el: Element) { observed.push(el); }
    disconnect() {}
    unobserve() {}
  };
});
afterEach(() => { cleanup(); window.ResizeObserver = existingResizeObserver; vi.restoreAllMocks(); vi.unstubAllGlobals(); useFullscreenFeedStore.setState({ isOpen: false, posts: [], restoreStack: [], onCloseCallback: null }); });

describe('79C review scroll fade', () => {
  it('no fade when content fits', () => { mount(); expect(fade()).toBeNull(); });
  it('one pixel of overflow still has no fade', () => { height = 101; mount(); expect(fade()).toBeNull(); });
  it('fade shows when scrollHeight exceeds clientHeight plus one', () => { height = 200; mount(); expect(fade()?.style.opacity).toBe('1'); });
  it('fade hides within two pixels of the end and returns when scrolling up', () => {
    height = 200; mount(); const el = scroller();
    el.scrollTop = 97; fireEvent.scroll(el); expect(fade()?.style.opacity).toBe('1');
    el.scrollTop = 98; fireEvent.scroll(el); expect(fade()?.style.opacity).toBe('0');
    el.scrollTop = 0; fireEvent.scroll(el); expect(fade()?.style.opacity).toBe('1');
  });
  it('window resize remeasures overflow and removes a now-unneeded fade', () => {
    height = 200; mount(); expect(fade()).not.toBeNull();
    clientHeight = 200; fireEvent(window, new Event('resize')); expect(fade()).toBeNull();
  });
  it('content ResizeObserver counts late images and video posters', () => {
    mount(); const content = document.querySelector('[data-review-scroll-content]');
    expect(observed).toContain(content); expect(fade()).toBeNull();
    height = 240;
    act(() => resizeCallbacks.forEach(cb => cb([], {} as ResizeObserver)));
    expect(fade()?.style.opacity).toBe('1');
  });
});

describe('79C over-viewer media replacement', () => {
  it.each([['photo 3', 'Photo 3 of 8', 2], ['video 2', 'Video 2 of 8', 1], ['Show all', 'Show all 8', 5]] as const)('%s closes sheet, closes old viewer with navigating, then opens one viewer at tapped index with all media', (_, label, index) => {
    const oldClose = vi.fn();
    act(() => useFullscreenFeedStore.getState().open([oldPost], 0, { openedFrom: 'clubhouse', onClose: oldClose }));
    const close = vi.spyOn(useFullscreenFeedStore.getState(), 'close');
    const open = vi.spyOn(opener, 'openWithOrigin');
    const sheetClose = mount();
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(sheetClose).toHaveBeenCalledOnce(); expect(screen.queryByRole('dialog')).toBeNull();
    expect(close).toHaveBeenCalledExactlyOnceWith({ reason: 'navigating' });
    expect(sheetClose.mock.invocationCallOrder[0]).toBeLessThan(close.mock.invocationCallOrder[0]);
    expect(oldClose).toHaveBeenCalledExactlyOnceWith({ reason: 'navigating' });
    expect(useFullscreenFeedStore.getState().isOpen).toBe(false); expect(open).not.toHaveBeenCalled();
    nextFrame();
    expect(open).toHaveBeenCalledOnce();
    const state = useFullscreenFeedStore.getState();
    expect(state.isOpen).toBe(true); expect(state.posts).toHaveLength(1);
    expect(state.posts[0]?.id).toBe('review'); expect(state.posts[0]?.mediaItems.map(m => m.id)).toEqual(media.map(m => m.id));
    expect(state.mediaIndex).toBe(index); expect(state.mediaId).toBe(`m${index}`);
    expect(state.openedFrom).toBe('review-sheet'); expect(state.zIndex).toBe(FS_OVERLAY_Z); expect(state.origin).toBeNull(); expect(state.restoreStack).toEqual([]);
    act(() => state.close()); expect(useFullscreenFeedStore.getState().isOpen).toBe(false);
    expect(useFullscreenFeedStore.getState().restoreStack).toEqual([]); expect(oldClose).toHaveBeenCalledOnce();
  });
  it('without a viewer, opens above the sheet with tile FLIP and keeps the sheet on return', () => {
    const closed = mount(); fireEvent.click(screen.getByRole('button', { name: 'Photo 3 of 8' }));
    const state = useFullscreenFeedStore.getState(); expect(state.isOpen).toBe(true); expect(state.zIndex).toBe(VIEWER_ABOVE_SHEETS_Z); expect(state.origin).not.toBeNull(); expect(state.mediaId).toBe('m2');
    expect(closed).not.toHaveBeenCalled(); act(() => state.close()); expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
  it('id-first selection survives a filtered earlier media item', () => {
    act(() => useFullscreenFeedStore.getState().open([oldPost]));
    mount([{ ...media[0], mediaUrl: '' }, ...media.slice(1)]);
    fireEvent.click(screen.getByRole('button', { name: 'Photo 3 of 8' })); nextFrame();
    expect(useFullscreenFeedStore.getState().mediaId).toBe('m2'); expect(useFullscreenFeedStore.getState().mediaIndex).toBe(1);
  });
  it('navigating replacement discards pre-existing restore entries rather than leaving a viewer behind', () => {
    act(() => { useFullscreenFeedStore.getState().open([oldPost]); useFullscreenFeedStore.getState().open([oldPost]); });
    expect(useFullscreenFeedStore.getState().restoreStack).toHaveLength(1);
    mount(); fireEvent.click(screen.getByRole('button', { name: 'Photo 3 of 8' }));
    expect(useFullscreenFeedStore.getState().isOpen).toBe(false); nextFrame();
    expect(useFullscreenFeedStore.getState().restoreStack).toEqual([]);
    act(() => useFullscreenFeedStore.getState().close()); expect(useFullscreenFeedStore.getState().isOpen).toBe(false);
  });
});