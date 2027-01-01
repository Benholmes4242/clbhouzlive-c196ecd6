/** Brief 145 — like and comment on Latest reviews tiles. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const hooks = vi.hoisted(() => ({ reactionTargets: null as unknown, engagementIds: null as unknown }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useContentReactions', () => ({
  useContentReactions: (t: unknown) => { hooks.reactionTargets = t; return { viewerId: 'me', unavailable: false, isSettled: true, stateFor: () => ({ count: 0, mine: false }), toggle: () => {} }; },
}));
vi.mock('@/features/stories/useStoryEngagement', () => ({
  useStoryEngagement: (_type: string, ids: unknown) => { hooks.engagementIds = ids; return { engagementFor: () => ({ likeCount: 0, commentCount: 0, viewerLiked: false }), isSettled: true }; },
}));

import { ReviewRailSlot, type RailEngagement } from '@/components/courses/ReviewRailSlot';
import { useLatestReviewEngagement } from '@/components/courses/browse/useLatestReviewEngagement';

beforeEach(() => {
  // The rail drops the year only for current-year reviews; keep the 2026 fixture there.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-31T12:00:00Z'));
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const FULL = { design: 8, conditions: 8, clubhouse: 8, facilities: 8 };
const rv = (o: Record<string, unknown> = {}) => ({ reviewId: 'r1', courseId: 'c1', courseName: 'Vale do Lobo', courseImage: null, rating: 8.7, quote: 'Fantastic.', at: '2026-11-10', userId: 'u', reviewerName: 'Benjamin Holmes', reviewerUsername: null, reviewerAvatar: null, mediaUrl: null, mediaType: null, posterUrl: null, media: [], courseCountry: null, courseRegion: null, courseSubCountry: null, breakdown: { design: null, conditions: null, clubhouse: null, facilities: null }, ...o }) as never;
const media = [{ id: 'm1', type: 'image', url: 'https://x/a.jpg', posterUrl: null, streamId: null, durationSeconds: null }];
const eng = (o: Partial<RailEngagement> = {}): RailEngagement => ({
  hidden: false, viewerId: 'me', stateFor: () => ({ count: 0, mine: false }), toggle: vi.fn(), commentCountFor: () => 0, openComments: vi.fn(), ...o,
});
const two = () => [rv({ media }), rv({ reviewId: 'r2' })];
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Brief 145 — rail tile actions', () => {
  it('(a) both cards render actions with a thumb and a bubble; counts hidden at zero', () => {
    const { container } = wrap(<ReviewRailSlot reviews={two()} onReviewPress={() => {}} engagement={eng()} />);
    for (const card of ['[data-review-media-card]', '[data-review-written-card]']) {
      const acts = container.querySelector(`${card} [data-review-foot-actions]`) as HTMLElement;
      expect(acts).not.toBeNull();
      expect(acts.style.marginLeft).toBe('auto');
      expect(acts.style.gap).toBe('14px');
      expect(acts.querySelector('[aria-label="Like this review"]')).not.toBeNull();
      expect(acts.querySelector('[aria-label="Comment on this review"] svg')!.getAttribute('width')).toBe('15');
      expect(acts.textContent).toBe('');
    }
  });

  it('(b) a liked state renders reacted, with its count', () => {
    const { container } = wrap(<ReviewRailSlot reviews={[rv()]} onReviewPress={() => {}} engagement={eng({ stateFor: () => ({ count: 3, mine: true }), commentCountFor: () => 2 })} />);
    const like = container.querySelector('[aria-label="Like this review"]')!;
    expect(like.getAttribute('aria-pressed')).toBe('true');
    expect(like.textContent).toContain('3');
    expect(container.querySelector('[aria-label="Comment on this review"]')!.textContent).toContain('2');
  });

  it('(c) own review: the reaction is read-only', () => {
    const { container } = wrap(<ReviewRailSlot reviews={[rv({ userId: 'me' })]} onReviewPress={() => {}} engagement={eng()} />);
    const like = container.querySelector('[aria-label="Like this review"]')!;
    expect(like.getAttribute('role')).toBeNull();
  });

  it('(d) thumb toggles and bubble opens comments without opening the card; the course name still opens it', () => {
    const press = vi.fn();
    const e = eng();
    const { container } = wrap(<ReviewRailSlot reviews={[rv()]} onReviewPress={press} engagement={e} />);
    fireEvent.click(container.querySelector('[aria-label="Like this review"]')!);
    expect(e.toggle).toHaveBeenCalledWith('r1');
    fireEvent.click(container.querySelector('[aria-label="Comment on this review"]')!);
    expect(e.openComments).toHaveBeenCalledWith('r1');
    expect(press).not.toHaveBeenCalled();
    fireEvent.click(container.querySelector('[data-review-course]')!);
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('(e) without engagement, or hidden, no actions render', () => {
    const a = wrap(<ReviewRailSlot reviews={two()} onReviewPress={() => {}} />);
    expect(a.container.querySelector('[data-review-foot-actions]')).toBeNull();
    cleanup();
    const b = wrap(<ReviewRailSlot reviews={two()} onReviewPress={() => {}} engagement={eng({ hidden: true })} />);
    expect(b.container.querySelector('[data-review-foot-actions]')).toBeNull();
  });

  it('(f) the footer shows "{name} · {age}" and no media line', () => {
    const { container } = wrap(<ReviewRailSlot reviews={two()} onReviewPress={() => {}} engagement={eng()} />);
    container.querySelectorAll('[data-review-foot-name]').forEach((n) => expect(n.textContent).toBe('Benjamin Holmes · Nov'));
    expect(container.querySelector('[data-review-media-line]')).toBeNull();
  });

  it('(g) the hook reads only the ids the rail shows', () => {
    const complete = (id: string) => rv({ reviewId: id, rating: 8, breakdown: FULL, media });
    const pool = [...Array.from({ length: 22 }, (_, i) => complete(`c${i}`)), rv({ reviewId: 'incomplete' })];
    renderHook(() => useLatestReviewEngagement(pool));
    const expected = Array.from({ length: 20 }, (_, i) => `c${i}`);
    expect((hooks.reactionTargets as Array<{ id: string; type: string }>).map((t) => t.id)).toEqual(expected);
    expect((hooks.reactionTargets as Array<{ type: string }>).every((t) => t.type === 'review')).toBe(true);
    expect(hooks.engagementIds).toEqual(expected);
  });
});
