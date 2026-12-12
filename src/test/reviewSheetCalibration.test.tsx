import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const stats = { current: null as null | { coursesRated: number; averageRating: number | null; memberSince: string | null } };
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: stats.current }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: undefined }) }));
vi.mock('@/components/posts/useReviewMedia', () => ({ useReviewMedia: () => ({ data: [] }) }));
vi.mock('@/hooks/useReviewFallback', () => ({ useReviewFallback: () => ({ data: null }) }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => ({ CommentsSheetV2: () => null }));
vi.mock('@/components/explore-tab-new/courseled/RoundEngagementActions', () => ({
  RoundEngagementActions: () => <span data-testid="engagement-pair" />,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string, d?: unknown) => (typeof d === 'string' ? d : k) }) }));

import { ReviewBottomSheet, formatDeviation, playedAgo } from '@/components/posts/ReviewBottomSheet';
import { A } from '@/features/courses/components/holes/analytical/tokens';

const FULL = { design: 8.8, conditions: 8.7, clubhouse: 8.4, facilities: 6.5 };
const AVGS = { avg_design_score: 8.6, avg_condition_score: 8.9, avg_clubhouse_score: 8.8, avg_facilities_score: 7.4 };

function sheet(opts: { count: number; avg?: number | null; breakdown?: Record<string, number | null>; reviewerAvg?: number | null }) {
  stats.current = opts.reviewerAvg === undefined ? null : { coursesRated: 5, averageRating: opts.reviewerAvg, memberSince: '2026' };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
      <ReviewBottomSheet
        isOpen
        onClose={() => {}}
        user={{ id: 'u1', name: 'mikem84' }}
        courseId="c1"
        courseName="Swinley Forest Golf Club"
        rating={8.3}
        reviewId="r1"
        reviewDate={new Date(Date.now() - 275 * 864e5).toISOString()}
        resolvedReviewText="Text."
        resolvedBreakdown={opts.breakdown ?? FULL}
        resolvedMedia={[]}
        resolvedAggregate={{ avg_overall_score: opts.avg === undefined ? 8.7 : opts.avg, review_count: opts.count, ...AVGS }}
        onToggleReaction={() => {}}
      />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

const q = (sel: string) => document.body.querySelectorAll(sel);

beforeEach(() => {
  document.body.innerHTML = '';
  const rpc = vi.spyOn(supabase as unknown as { rpc: (...args: unknown[]) => Promise<unknown> }, 'rpc');
  rpc.mockResolvedValue({ data: [], error: null, count: null, status: 200, statusText: 'OK' });
});
afterEach(() => vi.restoreAllMocks());

describe('comparison sentence', () => {
  it('one <p> with both clauses when both figures exist', () => {
    sheet({ count: 3, reviewerAvg: 7.6 });
    const cal = q('[data-review-calibration]');
    expect(cal.length).toBe(1);
    expect(cal[0].tagName).toBe('P');
    expect([...cal[0].querySelectorAll('[data-review-clause]')].map(n => n.textContent)).toEqual(["0.7 above mikem84's usual 7.6", "0.4 below the course's 8.7 from 3 ratings"]);
  });

  it('course clause drops below three ratings', () => {
    sheet({ count: 1, reviewerAvg: 7.6 });
    expect(q('[data-review-calibration]')[0].textContent).toBe("0.7 above mikem84's usual 7.6");
  });

  it('level with when the difference rounds to nothing', () => {
    sheet({ count: 3, reviewerAvg: 8.32, avg: 8.28 });
    expect([...q('[data-review-calibration]')[0].querySelectorAll('[data-review-clause]')].map(n => n.textContent)).toEqual(["Level with mikem84's usual 8.3", "Level with the course's 8.3 from 3 ratings"]);
  });

  it('does not render when neither figure exists', () => {
    sheet({ count: 2, reviewerAvg: null });
    expect(q('[data-review-calibration]').length).toBe(0);
  });

  it('above is #5EE9A6 with an up triangle, below is #FF6B6B with a down triangle, level is ink with none', () => {
    const colour = (c: string) => { const d = document.createElement('div'); d.style.color = c; return d.style.color; };
    const first = sheet({ count: 3, reviewerAvg: 7.6 });
    const [own, course] = [...q('[data-review-calibration] b')] as HTMLElement[];
    expect(own.style.color).toBe(colour('#5EE9A6'));
    expect(own.querySelector('svg path')!.getAttribute('d')).toBe('M12 5l8 13H4z');
    expect(course.style.color).toBe(colour('#FF6B6B'));
    expect(course.querySelector('svg path')!.getAttribute('d')).toBe('M12 19L4 6h16z');
    first.unmount();
    sheet({ count: 3, reviewerAvg: 8.3, avg: 8.3 });
    (([...q('[data-review-calibration] b')] as HTMLElement[])).forEach((n) => {
      expect(n.style.color).toBe(colour(A.INK));
      expect(n.querySelector('svg')).toBeNull();
    });
  });

  it('formatDeviation uses U+2212 and no hyphen', () => {
    expect(formatDeviation(-0.4)).toBe('\u22120.4');
    expect(formatDeviation(-0.4)).not.toContain('-');
    expect(formatDeviation(0.04)).toBe('0.0');
  });
});

describe('score row', () => {
  const row = () => document.body.querySelector('[data-review-score-row]') as HTMLElement;
  it('sits above the comparison sentence, with no header overall, bars, ticks or key line', () => {
    sheet({ count: 3, reviewerAvg: 7.6 });
    const cal = document.body.querySelector('[data-review-calibration]')!;
    expect(row().compareDocumentPosition(cal) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect([...row().querySelectorAll('[data-score-figure]')].map((n) => n.textContent)).toEqual(['8.3', '8.8', '8.7', '8.4', '6.5']);
    expect(q('[data-review-rating]').length).toBe(0);
    expect(q('[data-review-subscore-tick]').length).toBe(0);
    expect(q('[data-review-subscore-key]').length).toBe(0);
    expect(q('[data-review-subscore-track]').length).toBe(0);
  });
  it.each([1, 2])('no bars, no ticks and no first-rating note at %i rating(s)', (n) => {
    sheet({ count: n, reviewerAvg: 7.6 });
    expect(q('[data-review-subscore-track]').length).toBe(0);
    expect(q('[data-review-subscore-tick]').length).toBe(0);
    expect(document.body.querySelector('[data-review-subscore-first]')).toBeNull();
  });
  it('a null category drops its cell', () => {
    sheet({ count: 3, reviewerAvg: 7.6, breakdown: { ...FULL, clubhouse: null } });
    expect([...row().querySelectorAll('[data-score-cell]')].map((n) => n.getAttribute('data-score-cell')))
      .toEqual(['overall', 'design', 'condition', 'facilities']);
    expect(row().textContent).not.toContain('\u2014');
  });
});

describe('reviewer line', () => {
  it('reads Reviewed n months ago with courses rated and no avg', () => {
    sheet({ count: 3, reviewerAvg: 7.6 });
    expect(screen.getByText('Reviewed 9 months ago \u00b7 5 courses rated')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/avg \d/);
  });
  it('never falls back to a join year', () => {
    expect(playedAgo(null)).toBeNull();
  });
});

describe('see-all row and footer', () => {
  it('absent at one rating', () => {
    sheet({ count: 1, reviewerAvg: 7.6 });
    expect(q('[data-review-see-all]').length).toBe(0);
  });
  it('present at two', () => {
    sheet({ count: 2, reviewerAvg: 7.6 });
    expect(screen.getByText('See all 2 ratings of Swinley Forest Golf Club')).toBeTruthy();
  });
  it('share in the engagement row, the player row is one button with no doors', () => {
    sheet({ count: 3, reviewerAvg: 7.6 });
    const eng = document.body.querySelector('[data-review-engagement]')!;
    expect(eng.querySelector('[data-review-share]')).not.toBeNull();
    const playerRow = document.body.querySelector('[data-review-player-row]');
    expect(playerRow?.tagName).toBe('BUTTON');
    expect(playerRow?.querySelectorAll('button').length).toBe(0);
    expect(playerRow?.querySelector('[data-review-share]')).toBeNull();
    expect(playerRow?.textContent).toContain('mikem84');
    expect(document.body.querySelector('[data-review-foot-actions]')).toBeNull();
  });
});

import { buildReviewSheetPayload } from '@/components/posts/buildReviewSheetPayload';
describe('review sheet followup', () => {
  it('payload never treats the post date as the review date', () => {
    const p = buildReviewSheetPayload({ id: 'p', isReview: true, createdAt: '2026-01-01T00:00:00Z', review: { reviewId: 'r', courseId: 'c', courseName: 'X', courseImageUrl: null, rating: 8 } } as never);
    expect(p?.reviewDate).toBeUndefined();
    expect(p?.postDate).toBe('2026-01-01T00:00:00Z');
  });
});
