/** Brief 177: the review confirmation's footer uses the post confirmation's buttons.
* reviewConfirmationRedesign's setup and mocks are copied whole. */
import { beforeAll, beforeEach, afterEach, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within, act } from '@testing-library/react';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import courses from '../../src/locales/en/courses.json';
import type { ReviewReceipt as Data } from '@/features/review-v2/hooks/useReviewReceipt';
import type { ReviewPublishState } from '@/features/review-v2/lib/reviewUploadController';
import type { ReviewCourseRow } from '@/features/composer-flow/reviewCourseSearchRules';
const h = vi.hoisted(() => ({ data: null as Data | null, min: 3, listener: null as ((s: ReviewPublishState) => void) | null, lists: { recent: [] as ReviewCourseRow[], threshold: [] as ReviewCourseRow[], popular: [] as ReviewCourseRow[] }, track: vi.fn(), back: vi.fn(), next: vi.fn(), clubhouse: vi.fn() }));
vi.mock('@/features/review-v2/hooks/useReviewReceipt', () => ({ useReviewReceipt: () => ({ data: h.data }) }));
vi.mock('@/hooks/useCourseTop100Standing', () => ({ useCourseTop100Standing: () => ({ data: null }) }));
vi.mock('@/hooks/top100/useTop100Config', () => ({ useTop100Config: () => ({ subscoreMinRatings: h.min }) }));
vi.mock('@/features/composer-flow/hooks/useReviewCourseSearch', () => ({ useReviewCourseIdle: () => ({ data: h.lists, isSuccess: true }), useReviewCourseResults: () => ({ data: [], term: '' }) }));
vi.mock('@/features/review-v2/lib/reviewUploadController', () => ({ subscribeToReviewPublish: (_key: string, listener: (s: ReviewPublishState) => void) => { h.listener = listener; return () => { h.listener = null; }; } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...args: unknown[]) => h.track(...args) } }));
import { ReviewReceipt } from '@/features/review-v2/components/ReviewReceipt';
import { HERO_CONTENT_TOP, HERO_CONTENT_BOTTOM } from '@/lib/heroHeights';
import { receiptSuggestions } from '@/features/review-v2/lib/receiptSuggestions';
const i18n = createInstance();
beforeAll(async () => { await i18n.use(initReactI18next).init({ lng: 'en', fallbackLng: 'en', resources: { en: { courses } }, interpolation: { escapeValue: false } }); });
beforeEach(() => { vi.clearAllMocks(); h.min = 3; h.listener = null; h.lists = { recent: [], threshold: [], popular: [] }; h.data = { avg_before: 9, community_avg: 8.4, rating_count: 3, subscore_threshold_met: true, top100_list: null, top100_rank: null, your_rank_of_rated: 3, your_total_rated: 12, your_rated_in_list: 4, next_course_id: 'round-derived', next_course_name: 'Round derived', next_played_at: '2026-10-01', unrated_count: 5 }; });
afterEach(cleanup);
const defaults = { ratingId: 'rating', course: { id: 'course', name: 'Royal Norwich', country: 'England', region: 'Norfolk', thumbnail_image: '/course.jpg' }, overall: 8.6, scores: { design: 9.2, condition: 8, clubhouse: 7.4, facilities: 8.8 }, shareToFeed: true, mediaCount: 5, hasText: true, onBack: h.back, onNextCourse: h.next, onClubhouse: h.clubhouse };
function mount(p: Partial<React.ComponentProps<typeof ReviewReceipt>> = {}) { return render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><I18nextProvider i18n={i18n}><ReviewReceipt {...defaults} {...p} /></I18nextProvider></MemoryRouter></QueryClientProvider>); }
const row = (id: string, mine: number | null = null): ReviewCourseRow => ({ id, name: id, country: 'England', subCountry: null, region: 'Norfolk', thumbnail: null, avg: 8, count: 2, mine, rank: null });

void [within, HERO_CONTENT_TOP, HERO_CONTENT_BOTTOM, receiptSuggestions, row];
const footer = () => document.querySelector('.receipt-footer') as HTMLElement;
const buttons = () => [...footer().querySelectorAll('button')];
const group = () => footer().querySelector('.pw-outcome-buttons') as HTMLElement;
const actions = () => h.track.mock.calls.filter(c => c[0] === 'review_receipt_action').map(c => (c[1] as { action: string }).action);
const css = readFileSync('src/features/review-v2/components/reviewReceipt.css', 'utf8');
const wizard = readFileSync('src/styles/post-wizard128.css', 'utf8');
let style: HTMLStyleElement | null = null;
beforeEach(() => { style = document.createElement('style'); style.textContent = wizard; document.head.appendChild(style); });
afterEach(() => { style?.remove(); style = null; });

it('1. live and shared: outline Back to course then white View post, each with its own action', () => {
  mount();
  expect(footer().children).toHaveLength(1);
  expect(group().dataset.single).not.toBe('true');
  expect(buttons().map(b => b.textContent)).toEqual(['Back to course', 'View post']);
  const [back, view] = buttons();
  expect(back).toHaveClass('pw-pill', 'pw-pill-outline', 'receipt-back');
  expect(view).toHaveClass('pw-pill', 'receipt-view');
  expect(view).not.toHaveClass('pw-pill-outline');
  for (const b of buttons()) { expect(b).toHaveAttribute('type', 'button'); const s = getComputedStyle(b); expect([s.height, s.fontSize, s.fontWeight, s.textTransform]).toEqual(['52px', '15.5px', '600', 'none']); }
  expect(getComputedStyle(group()).gap).toBe('8px');
  fireEvent.click(back); fireEvent.click(view);
  expect(h.back).toHaveBeenCalledTimes(1);
  expect(h.clubhouse).toHaveBeenCalledTimes(1);
  expect(actions()).toEqual(['back', 'clubhouse']);
});
it('2. live but share off: one Back to Royal Norwich, single, no View post', () => {
  mount({ shareToFeed: false });
  expect(buttons().map(b => b.textContent)).toEqual(['Back to Royal Norwich']);
  expect(group().dataset.single).toBe('true');
  expect(buttons()[0]).toHaveClass('pw-pill', 'receipt-back');
  expect(buttons()[0]).not.toHaveClass('pw-pill-outline');
  fireEvent.click(buttons()[0]);
  expect(h.back).toHaveBeenCalledTimes(1);
  expect(h.clubhouse).not.toHaveBeenCalled();
  expect(actions()).toEqual(['back']);
});
it('3. posting: one Back to Royal Norwich, no View post', () => {
  mount({ pending: true, uploadKey: 'job' });
  act(() => h.listener?.({ phase: 'uploading', percent: 40, uploaded: 2, total: 5 } as ReviewPublishState));
  expect(buttons().map(b => b.textContent)).toEqual(['Back to Royal Norwich']);
  expect(group().dataset.single).toBe('true');
  fireEvent.click(buttons()[0]);
  expect(actions()).toEqual(['back']);
});
it('4. failed: one Done that goes back and tracks close', () => {
  mount({ pending: true, uploadKey: 'job' });
  act(() => h.listener?.({ phase: 'failed', percent: 30, uploaded: 1, total: 5 } as ReviewPublishState));
  expect(buttons().map(b => b.textContent)).toEqual(['Done']);
  expect(group().dataset.single).toBe('true');
  fireEvent.click(buttons()[0]);
  expect(h.back).toHaveBeenCalledTimes(1);
  expect(actions()).toEqual(['close']);
});
it('5. published flips in place from one button to two', () => {
  mount({ pending: true, uploadKey: 'job' });
  act(() => h.listener?.({ phase: 'publishing', percent: 100, uploaded: 5, total: 5 } as ReviewPublishState));
  expect(buttons()).toHaveLength(1);
  const before = footer();
  act(() => h.listener?.({ phase: 'published', ratingId: 'live', percent: 100, uploaded: 5, total: 5 } as ReviewPublishState));
  expect(footer()).toBe(before);
  expect(buttons().map(b => b.textContent)).toEqual(['Back to course', 'View post']);
  expect(group().dataset.single).not.toBe('true');
});
it.each([{}, { shareToFeed: false }, { pending: true, uploadKey: 'job' }])('6. no old link, old button or close hint in the footer %#', props => {
  mount(props);
  expect(footer().querySelector('.receipt-clubhouse,.rw-btn,.pw-outcome-hint')).toBeNull();
  expect(document.querySelector('.receipt-clubhouse')).toBeNull();
});
it('7. footer rule matches the post footer; the old link rule is gone; Brief 160 gap unchanged', () => {
  expect(css).toContain('.receipt-footer{position:fixed;left:0;right:0;bottom:0;max-width:480px;margin:0 auto;box-sizing:border-box;background:var(--receipt-canvas);border-top:1px solid rgba(255,255,255,.06);padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 18px);z-index:50}');
  expect(css).not.toContain('receipt-clubhouse');
  expect(css).not.toMatch(/pw-pill|pw-outcome-buttons/);
  expect(css).toContain('.receipt-content{padding-bottom:calc(var(--receipt-footer-height,130px) + 24px)}');
});
it.each(['en', 'en-XA', 'de', 'es', 'ja', 'ko'])('8. %s copy: View post and Back to course beside Back to {{course}}', locale => {
  const text = readFileSync(`src/locales/${locale}/courses.json`, 'utf8');
  const receipt = JSON.parse(text).review.wizard.receipt;
  expect(receipt.clubhouse).toBe('View post');
  expect(receipt.backCourse).toBe('Back to course');
  expect(receipt.back).toBe('Back to {{course}}');
  expect(Object.keys(receipt).indexOf('backCourse')).toBe(Object.keys(receipt).indexOf('back') + 1);
  expect(text).not.toContain('See it in the Clubhouse');
});
