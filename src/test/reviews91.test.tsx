import React from 'react';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import CourseReviewsTab from '@/components/courses/course-detail/CourseReviewsTab';
import { SingleReview } from '@/components/courses/course-detail/reviews/SingleReview';
import { TheScore } from '@/components/courses/course-detail/reviews/TheScore';
import { FlatReviewRow } from '@/components/courses/course-detail/reviews/reviewFlatBits';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { spelledRatings } from '@/lib/reviews/fewReviews';
import { collapseProse, ctaBody, listHead, metaParts, possessive, READ_MORE_WORDS } from '@/lib/reviews/reviews91Rules';
import type { RaterContext } from '@/lib/reviews/singleReview';
import type { CourseReview } from '@/hooks/useCourseReviews';

const fixture = vi.hoisted(() => ({
  rows: [] as any[], known: [] as string[], user: undefined as { id: string } | undefined,
  loading: false, error: false, refetch: (() => {}) as any, responses: [] as any[],
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSingleReviewContext', () => ({ useSingleReviewContext: () => ({ data: null }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: fixture.user }) }));
vi.mock('@/hooks/useCourseReviewSample', () => ({ useCourseReviewSample: () => ({ data: fixture.rows, isSuccess: !fixture.loading, isError: false }) }));
vi.mock('@/hooks/useCourseReviews', () => ({ useCourseReviews: () => ({ data: fixture.rows, isSuccess: !fixture.loading, isLoading: fixture.loading, isError: fixture.error, refetch: fixture.refetch }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: null }) }));
vi.mock('@/hooks/useBusinessClaimForCourse', () => ({ useBusinessClaimForCourse: () => ({ data: null }) }));
vi.mock('@/hooks/useReviewResponses', () => ({ useReviewResponses: () => ({ data: fixture.responses }), useSubmitReviewResponse: () => ({ mutate: vi.fn() }) }));
vi.mock('@/components/courses/review/ReviewResponseBlock', () => ({
  ResponseDisplay: ({ response }: any) => <div data-club-response={response.review_id} />,
  ReplyForm: () => <div data-reply-form />,
  VerifyToRespondPrompt: () => <div data-verify-prompt />,
}));
vi.mock('@/components/explore-tab-new/courseled/hooks/useContentReactions', () => ({ useContentReactions: () => ({ stateFor: () => ({ mine: false }), toggle: vi.fn() }) }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: (select: any) => select({ open: vi.fn(), isOpen: false }) }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/ui/pull-to-refresh', () => ({ PullToRefreshContainer: ({ children }: any) => <>{children}</> }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/hooks/useMembersWhoPlayedCourse', () => ({ useMembersWhoPlayedCourse: () => ({ data: { members: fixture.known.map(user_id => ({ user_id, in_circle: true })) } }) }));

const NAMES: Record<string, string> = { mark: 'Mark Eldridge', thomas: 'Thomas Holmes', sam: 'Sam Walsh', andrew: 'Andrew Yetzes' };
const row = (id: string, rating: number, text: string | null = null): CourseReview => ({
  id, user_id: id, course_id: 'course', rating, design_score: rating, condition_score: rating, clubhouse_score: rating, facilities_score: rating,
  review: text, review_date: '2026-02-15', helpful_count: 0, unhelpful_count: 0, is_mock: false,
  user_profiles: { id, display_name: NAMES[id] ?? id, username: id, profile_photo_url: null }, media: [],
});
const many = (n: number) => Array.from({ length: n }, (_, i) => row(`r${i}`, 8 + (i % 3) * 0.3));
const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const rgb = (hex: string) => { const el = document.createElement('i'); el.style.color = hex; return el.style.color; };
function tab(courseName = 'Tralee') {
  return render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><CourseReviewsTab courseId="course" courseName={courseName} /></QueryClientProvider></MemoryRouter>);
}
const card = (review: CourseReview, extra: Partial<React.ComponentProps<typeof FlatReviewRow>> = {}) =>
  render(<MemoryRouter><FlatReviewRow review={review} displayName="Sam Walsh" avatarUrl={null} context={null} onMediaClick={vi.fn()} {...extra} /></MemoryRouter>);
const ctx = (over: Partial<RaterContext>): RaterContext => ({ handicap: null, roundsHere: 0, coursesRated: null, perfectTens: null, gender: null, ...over });

beforeEach(() => {
  fixture.rows = []; fixture.known = []; fixture.user = undefined; fixture.loading = false; fixture.error = false; fixture.refetch = vi.fn(); fixture.responses = [];
});

describe('Brief 91 Reviews tab', () => {
  it('twelve total with the viewer rated is the ten-plus rated page', () => {
    fixture.user = { id: 'viewer' }; fixture.rows = [...many(11), row('viewer', 8.4)];
    const { container } = tab('Sundridge Park');
    expect(container.querySelector('[data-reviews-state="ten-plus"]')).not.toBeNull();
    const headline = container.querySelector('[data-community-headline]')?.textContent ?? '';
    expect(headline).toContain('Twelve golfers have rated it');
    expect(headline).toContain('sits at');
    expect(container.querySelector('.rv91-score [data-distribution]')).not.toBeNull();
    expect(container.querySelectorAll('[data-category-you]')).toHaveLength(4);
    expect(screen.getByRole('heading', { name: 'You rated it 8.4' })).toBeInTheDocument();
    expect(screen.getByText('Everyone else')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Eleven more reviews' })).toBeInTheDocument();
  });
  it('sort from eight reviews opens three options and closes on choice; seven has none', () => {
    fixture.rows = many(8);
    const { container, unmount } = tab();
    const sort = container.querySelector('.rv91-sortbtn') as HTMLButtonElement;
    expect(sort.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(sort);
    expect(container.querySelectorAll('.rv91-sort button')).toHaveLength(3);
    fireEvent.click(container.querySelectorAll('.rv91-sort button')[1]);
    expect(container.querySelector('.rv91-sort')).toBeNull();
    unmount();
    fixture.rows = many(7);
    expect(tab().container.querySelector('.rv91-sortbtn')).toBeNull();
  });
  it('the You delta is coloured by its sign, level reads Level, never IMPROVED', () => {
    const below = render(<TheScore score={8} ratingCount={3} viewerScore={7.5} />);
    const fig = (c: HTMLElement) => (c.querySelector('[data-delta-figure]') as HTMLElement).style.color;
    expect(fig(below.container)).toBe(rgb(A.RED));
    below.unmount();
    const above = render(<TheScore score={8} ratingCount={3} viewerScore={8.6} />);
    expect(fig(above.container)).toBe(rgb(A.GREEN));
    expect(fig(above.container)).not.toBe(rgb(A.IMPROVED));
    above.unmount();
    const level = render(<TheScore score={8} ratingCount={3} viewerScore={8.02} />);
    expect(level.container.querySelector('[data-viewer-delta]')?.textContent).toContain('Level');
    expect(level.container.querySelector('[data-delta-figure]')).toBeNull();
  });
  it('own card is amber-bordered with a comment-only footer; others carry like, comment and More', () => {
    fixture.user = { id: 'viewer' }; fixture.rows = [row('mark', 8), row('thomas', 8.2), row('viewer', 9)];
    const { container } = tab();
    const own = container.querySelector('[data-testid="own-review"]') as HTMLElement;
    expect(own.classList.contains('rv91-me')).toBe(true);
    const ownFoot = own.querySelector('.rv91-ft') as HTMLElement;
    expect(ownFoot).not.toBeNull();
    expect(ownFoot.querySelector('button[data-review-comment]')).not.toBeNull();
    expect(ownFoot.querySelector('button[aria-pressed]')).toBeNull();
    expect(ownFoot.querySelector('button[aria-label="More"]')).toBeNull();
    expect((own.querySelector('[data-score-cell="overall"] [data-score-figure]') as HTMLElement).style.color).toBe(rgb(A.AMBER));
    const other = container.querySelector('[data-testid="review-row"]') as HTMLElement;
    const foot = other.querySelector('.rv91-ft') as HTMLElement;
    expect(foot.querySelector('button[aria-pressed]')).not.toBeNull();
    expect(foot.querySelector('button[aria-label="More"]')).not.toBeNull();
    expect(foot.querySelector('button[data-review-comment]')).not.toBeNull();
  });
  it('prose collapses above sixty words', () => {
    const long = card(row('sam', 9, words(61)));
    expect(long.getByRole('button', { name: /Read more/ })).toBeInTheDocument();
    expect(long.container.querySelector('.rv91-prose')?.textContent).toBe(`${words(60)}…`);
    long.unmount();
    const fits = card(row('sam', 9, words(60)));
    expect(fits.queryByRole('button', { name: /Read more/ })).toBeNull();
  });
  it('meta line: played here hides the date; no rounds shows it; singular course', () => {
    const played = card(row('sam', 9), { context: ctx({ roundsHere: 2, coursesRated: 6 }) });
    expect(played.container.querySelector('[data-tracked-play]')?.textContent).toBe('Played here twice');
    expect(played.container.querySelector('[data-review-date]')).toBeNull();
    played.unmount();
    const unplayed = card(row('sam', 9), { context: ctx({ roundsHere: 0, coursesRated: 1 }) });
    expect(unplayed.container.querySelector('[data-review-date]')).not.toBeNull();
    expect(unplayed.container.querySelector('[data-rater-context]')?.textContent).toBe('1 course rated');
  });
  it('People you know titles one and three people, with no gold on the tab', () => {
    fixture.user = { id: 'viewer' }; fixture.known = ['thomas'];
    fixture.rows = [row('mark', 8), row('thomas', 8.1), row('sam', 9), row('andrew', 8.6)];
    const one = tab();
    expect(screen.getByRole('heading', { name: 'Thomas rated it 8.1' })).toBeInTheDocument();
    expect(one.container.innerHTML).not.toContain(rgb(MEDAL_GOLD));
    expect(one.container.innerHTML.toLowerCase()).not.toContain(MEDAL_GOLD.toLowerCase());
    one.unmount();
    fixture.known = ['thomas', 'sam', 'andrew'];
    tab();
    expect(screen.getByRole('heading', { name: 'Three people you know rated it' })).toBeInTheDocument();
  });
  it('unrated viewer gets the Add yours card; a rated viewer does not', () => {
    fixture.rows = [row('mark', 9.8), row('sam', 9.8), row('andrew', 9.8)];
    const { container, unmount } = tab('Tralee');
    expect(container.querySelector('.yt89-cta h3')?.textContent).toBe('Played it? Add yours.');
    expect(container.querySelector('.yt89-cta p')?.textContent).toBe('Your score joins these three and moves Tralee’s 9.8.');
    unmount();
    fixture.user = { id: 'viewer' }; fixture.rows = [...fixture.rows, row('viewer', 9)];
    expect(tab().container.querySelector('[data-reviews-cta]')).toBeNull();
  });
  it('single rating CTA: own edits, someone else writes', () => {
    const own = render(<MemoryRouter><SingleReview totalRatings={1} review={row('viewer', 9)} context={null} isViewerOwn onMediaClick={vi.fn()} onAddYours={vi.fn()} /></MemoryRouter>);
    expect(own.getByRole('heading', { name: 'Change your rating?' })).toBeInTheDocument();
    expect(own.getByRole('button', { name: 'Edit yours' }).classList.contains('yt89-dark')).toBe(true);
    own.unmount();
    render(<MemoryRouter><SingleReview totalRatings={1} review={row('mark', 9)} context={null} onMediaClick={vi.fn()} onAddYours={vi.fn()} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Add yours and the score becomes an average of two.' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write a review' })).toBeInTheDocument();
  });
  it('loading draws final-shape bones; error retries through refetch once', () => {
    fixture.loading = true;
    const loading = tab();
    const busy = loading.container.querySelector('[aria-busy="true"]') as HTMLElement;
    expect(busy.querySelectorAll('[data-shell87]')).toHaveLength(2);
    expect(busy.querySelectorAll('.rv91-bone')).toHaveLength(1);
    loading.unmount();
    fixture.loading = false; fixture.error = true;
    const { container } = tab();
    const cta = container.querySelector('.yt89-cta') as HTMLElement;
    expect(cta.querySelectorAll('h3')).toHaveLength(1);
    expect(cta.querySelectorAll('p')).toHaveLength(1);
    const buttons = cta.querySelectorAll('button');
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(fixture.refetch).toHaveBeenCalledTimes(1);
  });
  it('a club response renders inside the matching card', () => {
    fixture.rows = [row('mark', 8), row('thomas', 8.2)];
    fixture.responses = [{ id: 'resp', review_id: 'thomas' }];
    const { container } = tab();
    expect(container.querySelector('[data-review-id="thomas"] .rv91-reply [data-club-response="thomas"]')).not.toBeNull();
    expect(container.querySelector('[data-review-id="mark"] [data-club-response]')).toBeNull();
  });
  it('rules: spelled numbers, possessives, list heads, meta date and collapse', () => {
    expect(spelledRatings(12)).toBe('twelve');
    expect(spelledRatings(20)).toBe('twenty');
    expect(spelledRatings(21)).toBe('21');
    expect(possessive('Tralee')).toBe('Tralee’s');
    expect(possessive('Woburns')).toBe('Woburns’');
    expect(possessive("Royal St George's")).toBeNull();
    expect(ctaBody(3, "Royal St George's", 9.8)).toBe("Your score joins these three and moves the 9.8 at Royal St George's.");
    expect(ctaBody(3, 'Tralee', null)).toBeNull();
    expect(listHead({ preceded: true, count: 2 })).toEqual({ kicker: 'Everyone else', title: 'Two more reviews' });
    expect(listHead({ preceded: true, count: 1 }).title).toBe('One more review');
    expect(listHead({ preceded: false, count: 3 })).toEqual({ kicker: 'The reviews', title: 'Three reviews' });
    expect(listHead({ preceded: false, count: 1 }).title).toBe('One review');
    expect(metaParts(ctx({ roundsHere: 1 })).showDate).toBe(false);
    expect(metaParts(ctx({ roundsHere: 0 })).showDate).toBe(true);
    expect(metaParts(null)).toEqual({ items: [], showDate: true });
    expect(READ_MORE_WORDS).toBe(60);
    expect(collapseProse(words(60))).toBeNull();
    expect(collapseProse(words(61))).toBe(`${words(60)}…`);
  });
  it('no Reviews component imports DELTA_TONE, MEDAL_GOLD or the shadcn Button', () => {
    const scan = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
      const file = join(dir, name);
      return statSync(file).isDirectory() ? scan(file) : /\.tsx?$/.test(file) ? [file] : [];
    });
    const files = scan('src/components/courses/course-detail/reviews');
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      expect(source).not.toMatch(/\bDELTA_TONE\b|\bMEDAL_GOLD\b|from '@\/components\/ui\/button'/);
    }
  });
});
