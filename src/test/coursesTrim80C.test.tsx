import React from 'react';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/components/courses/ReviewRailSlot', () => ({
  ReviewRailSlot: ({ reviews }: { reviews: Array<{ reviewId: string }> }) => <div data-rails>{reviews.map((r) => <span key={r.reviewId} data-review={r.reviewId} />)}</div>,
}));
vi.mock('@/components/courses/browse/sectionShells', () => ({ LatestReviewsShell: () => <div data-shell /> }));
vi.mock('@/components/courses/course-detail/about/lower86Bits', async importOriginal => ({
  ...await importOriginal<typeof import('@/components/courses/course-detail/about/lower86Bits')>(),
  Head86: ({ kicker, title, meta, id }: { kicker: string; title: string; meta?: React.ReactNode; id?: string }) => <div data-ov48-head><span className="ov48-kicker">{kicker}</span><h2 id={id} className="cp86-title">{title}</h2>{meta}</div>,
}));

import { LatestReviewsSection, isCompleteReview } from '@/components/courses/browse/LatestReviewsSection';

const src = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');
const complete = (over: Record<string, unknown> = {}) => ({
  reviewId: 'ok', quote: 'Lovely links', rating: 8,
  breakdown: { design: 8, conditions: 7, clubhouse: 6, facilities: 7 },
  media: [{ id: 'm', type: 'image', url: 'https://x/p.jpg', posterUrl: null, streamId: null, durationSeconds: null }],
  mediaCount: 1, mediaUrl: 'https://x/p.jpg',
  ...over,
}) as never;
const noMedia = { media: [], mediaCount: 0, mediaUrl: null };

afterEach(cleanup);

describe('80C Standout rounds removed', () => {
  it('the Courses page neither mounts nor gates Standout rounds', () => {
    const page = src('src/components/courses/CoursesBrowsePage.tsx');
    expect(page).not.toContain('StandoutRoundsSection');
    expect(page).not.toContain("'standoutRounds'");
  });
  it('the shells hold no Standout rounds shell and the section files are gone', () => {
    expect(src('src/components/courses/browse/sectionShells.tsx')).not.toContain('StandoutRoundsShell');
    for (const f of ['StandoutRoundsSection.tsx', 'useCoursesStandoutRounds.ts', 'standoutRoundsRules.ts', 'standout-rounds.css']) {
      expect(existsSync(resolve(process.cwd(), 'src/components/courses/browse', f))).toBe(false);
    }
  });
});

describe('80C In golfers\' words shows only complete reviews', () => {
  it('a complete review appears', () => {
    const v = render(<LatestReviewsSection reviews={[complete()]} onReviewPress={() => {}} />);
    expect(v.container.querySelector('[data-review="ok"]')).not.toBeNull();
    expect(v.container.querySelector('[data-ov48-head]')).not.toBeNull();
  });
  it.each([
    ['no text', { quote: '   ' }],
    ['a missing category score', { breakdown: { design: 8, conditions: 7, clubhouse: null, facilities: 7 } }],
    ['no overall score', { rating: 0 }],
    ['no photo or video', noMedia],
  ])('a review with %s is excluded', (_n, over) => {
    expect(isCompleteReview(complete(over))).toBe(false);
    const v = render(<LatestReviewsSection reviews={[complete(), complete({ reviewId: 'bad', ...over })]} onReviewPress={() => {}} />);
    expect(v.container.querySelector('[data-review="ok"]')).not.toBeNull();
    expect(v.container.querySelector('[data-review="bad"]')).toBeNull();
  });
  it('the heading is hidden when no review qualifies', () => {
    const v = render(<LatestReviewsSection reviews={[complete({ quote: '' }), complete(noMedia)]} onReviewPress={() => {}} />);
    expect(v.container.querySelector('[data-ov48-head]')).toBeNull();
    expect(v.container.querySelector('[data-rails]')).toBeNull();
  });
});
