import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import type { FeedPost } from '@/components/media-system/types/media';
import type { PostCourseContext } from '@/hooks/feed/usePostCourseContext';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span /> }));
vi.mock('@/components/mentions/MentionText', () => ({ MentionText: ({ text }: { text: string }) => <>{text}</> }));

import { ReviewPostCard } from '@/components/feed/ReviewPostCard';
import { reviewVsAverage } from '@/components/feed/reviewVsAverage';

const ctx = (community: number | null, count: number | null, course = 'c1'): PostCourseContext => ({
  course_id: course, rounds_tracked: null, avg_over_par: null, harder_than_pct: null, your_rounds: null, your_best: null, community_rating: community, rating_count: count,
});
const post = (rating: number) => ({
  id: 'p1', userId: 'u1', displayName: 'Member', createdAt: '2026-11-19T12:00:00Z', isReview: true,
  review: { reviewId: 'r1', courseId: 'c1', courseName: 'Camiral', courseRegion: 'Catalonia', courseCountry: 'Spain', rating, reviewText: 'x', breakdown: { design: 8, conditions: 9, clubhouse: 8, facilities: 9 } },
} as FeedPost);
function mount(rating: number, c: PostCourseContext | null) {
  return render(<MemoryRouter><ReviewPostCard post={post(rating)} layout="mediaFirst" courseContext={c} articleRef={() => {}} onProfile={vi.fn()} onReadReview={vi.fn()} onPrefetch={vi.fn()}
    media={<img alt="m" />} footer={null} mediaFirstFooter={(b) => <div>{b}</div>} /></MemoryRouter>).container;
}
afterEach(cleanup);

describe('(a) reviewVsAverage', () => {
  it('above, below and level including -0', () => {
    expect(reviewVsAverage(9, ctx(8, 3), 'c1')).toEqual({ kind: 'above', diff: 1.5 });
    expect(reviewVsAverage(7, ctx(8, 3), 'c1')).toEqual({ kind: 'below', diff: 1.5 });
    expect(reviewVsAverage(8, ctx(8, 3), 'c1')).toEqual({ kind: 'level' });
    const v = reviewVsAverage(8, ctx(8.0001, 2), 'c1');
    expect(v).toEqual({ kind: 'level' });
  });
  it('first when rating_count is 1', () => expect(reviewVsAverage(8, ctx(8, 1), 'c1')).toEqual({ kind: 'first' }));
  it('one other rating is enough (no minimum)', () => expect(reviewVsAverage(9, ctx(8, 2), 'c1')).toEqual({ kind: 'above', diff: 2 }));
  it('overall when ctx is missing or another course', () => {
    expect(reviewVsAverage(8, null, 'c1')).toEqual({ kind: 'overall' });
    expect(reviewVsAverage(8, ctx(8, 5, 'c2'), 'c1')).toEqual({ kind: 'overall' });
    expect(reviewVsAverage(8, ctx(null, 5), 'c1')).toEqual({ kind: 'overall' });
  });
  it('null when mine is null', () => expect(reviewVsAverage(null, ctx(8, 5), 'c1')).toBeNull());
  it('worked example 8.7 vs 8.125 x25 is 0.6 above', () => expect(reviewVsAverage(8.7, ctx(8.125, 25), 'c1')).toEqual({ kind: 'above', diff: 0.6 }));
});

describe('ReviewPostCard verdict', () => {
  it('(b) above: 22px/700 white figure, 8.5px/700 uppercase green label, up triangle', () => {
    const c = mount(8.7, ctx(8.125, 25));
    const v = c.querySelector<HTMLElement>('[data-review-grid-scores] [data-review-verdict][data-verdict-kind="above"]')!;
    expect(v).not.toBeNull();
    const fig = v.querySelector<HTMLElement>('[data-verdict-figure]')!;
    expect([fig.style.fontSize, fig.style.fontWeight, fig.style.color]).toEqual(['22px', '700', 'rgb(255, 255, 255)']);
    const lab = v.querySelector<HTMLElement>('[data-verdict-label]')!;
    expect([lab.style.fontSize, lab.style.fontWeight, lab.style.textTransform, lab.style.color]).toEqual(['8.5px', '700', 'uppercase', 'rgb(94, 233, 166)']);
    expect(lab.querySelector('svg path')?.getAttribute('d')).toBe('M12 5l8 13H4z');
  });
  it('(c) below: red label and down path', () => {
    const lab = mount(7, ctx(8, 3)).querySelector<HTMLElement>('[data-verdict-kind="below"] [data-verdict-label]')!;
    expect(lab.style.color).toBe('rgb(255, 107, 107)');
    expect(lab.querySelector('svg path')?.getAttribute('d')).toBe('M12 19L4 6h16z');
  });
  it('(d) level, first and overall are grey with no svg', () => {
    for (const [r, c, kind] of [[8, ctx(8, 3), 'level'], [8, ctx(8, 1), 'first'], [8, null, 'overall']] as const) {
      const lab = mount(r, c).querySelector<HTMLElement>(`[data-verdict-kind="${kind}"] [data-verdict-label]`)!;
      expect(lab.style.color).toBe('rgba(248, 250, 252, 0.55)');
      expect(lab.querySelector('svg')).toBeNull();
      cleanup();
    }
  });
  it('(e) no score row in the grid block and no feed variant anywhere', () => {
    const c = mount(8.7, ctx(8.125, 25));
    expect(c.querySelector('[data-review-grid-scores] [data-review-score-row]')).toBeNull();
    expect(c.querySelector('[data-variant="feed"]')).toBeNull();
  });
  it('(f) feed-media-chrome.css has no feed variant rule', () => {
    expect(readFileSync('src/components/feed/feed-media-chrome.css', 'utf8')).not.toContain('[data-variant="feed"]');
  });
});
