/** Brief 130 — the review wizard at the signed-off mock130 standard. Structure
 * only: no translated words are asserted (t returns defaultValue or ''). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { MediaItem } from '@/features/review-v2/types';

const h = vi.hoisted(() => ({
  track: vi.fn(), rated: [] as number[], recording: false, blob: null as Blob | null,
  receipt: null as Record<string, unknown> | null, idle: { recent: [], threshold: [], popular: [] } as Record<string, unknown[]>,
  results: [] as unknown[], holeAssignments: {} as Record<string, number>,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }), Trans: () => null }));
vi.mock('@/lib/routeChrome', () => ({ claimOverlayChrome: vi.fn(), releaseOverlayChrome: vi.fn(), applyRouteChrome: vi.fn() }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track, ratings: { modalOpened: vi.fn(), sliderChanged: vi.fn(), submitted: vi.fn() } } }));
vi.mock('@/utils/invalidateCourseRatingCaches', () => ({ invalidateCourseRatingCaches: vi.fn() }));
vi.mock('@/components/AccessControl', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'author' }, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'author' } }) }));
vi.mock('@/features/post-v2/lib/golfPostReads', () => ({ fetchPlayedWithSuggestions: async () => [], readWithCandidates: async () => [], searchMembers: async () => [] }));
vi.mock('@/lib/mentions/syncMentions', () => ({ syncMentionsForContent: async () => ({}) }));
vi.mock('@/features/review-v2/hooks/useReviewMediaPipeline', () => ({ useReviewMediaPipeline: () => ({ items: [], count: 0, pickerError: null,
  pendingMediaCount: () => 0, writeUploadedHolePhotos: vi.fn(), attachToReview: async () => ({ failed: 0, held: 0 }),
  pendingRemovals: () => [], commitRemovals: vi.fn(), discardRemovals: vi.fn(), uploadKey: null, startBackgroundPublish: vi.fn() }) }));
vi.mock('@/features/review-v2/hooks/useReviewHoleTags', () => ({ useReviewHoleTags: () => ({ holes: [], shots: [], assignments: {}, assign: vi.fn(), unassign: vi.fn(), metadata: {}, capture: () => undefined }) }));
vi.mock('@/features/review-v2/hooks/useReviewHeaderFacts', () => ({ useReviewHeaderFacts: () => ({ avg: null, count: 0 }), headerScore: () => null }));
vi.mock('@/features/review-v2/hooks/useMyRatedScores', async (orig) => ({ ...await orig<typeof import('@/features/review-v2/hooks/useMyRatedScores')>(), useMyRatedScores: () => ({ data: h.rated }) }));
vi.mock('@/hooks/top100/useTop100Config', () => ({ useTop100Config: () => ({ subscoreMinRatings: 3 }) }));
vi.mock('@/hooks/useCourseTop100Standing', () => ({ useCourseTop100Standing: () => ({ data: null }) }));
vi.mock('@/components/courses/course-detail/about/useHeroReferenceLine', () => ({ useHeroReferenceLine: () => null }));
vi.mock('@/components/mentions/MentionsComposerInput', () => ({ MentionsComposerInput: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <textarea data-words-input value={value} onChange={e => onChange(e.target.value)} /> }));
vi.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: () => ({ isRecording: h.recording, stream: null, duration: 12, error: null, audioBlob: h.blob, startRecording: vi.fn(), stopRecording: vi.fn(), resetRecording: vi.fn() }) }));
vi.mock('@/lib/transcribeAudio', () => ({ transcribeAudio: () => new Promise(() => {}) }));
vi.mock('@/features/review-v2/hooks/useReviewReceipt', () => ({ useReviewReceipt: () => ({ data: h.receipt }) }));
vi.mock('@/features/composer-flow/hooks/useReviewCourseSearch', () => ({
  useReviewCourseIdle: () => ({ data: h.idle, isSuccess: true, isError: false }),
  useReviewCourseResults: (_o: boolean, _u: string | null, q: string) => ({ data: h.results, isSuccess: true, isError: false, term: q.trim() }),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async () => ({ data: null, error: null }), functions: { invoke: async () => ({ data: {}, error: null }) },
  auth: { getUser: async () => ({ data: { user: { id: 'author' } } }), getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }) },
  from: () => { const q: Record<string, unknown> = {}; for (const k of ['select', 'eq', 'neq', 'not', 'in', 'or', 'order', 'limit', 'maybeSingle', 'single']) q[k] = () => q; q.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null, count: 0 }).then(r); return q; },
} }));

import ReviewComposerV2 from '@/features/review-v2/ReviewComposerV2';
import { VoiceDictateButton } from '@/features/review-v2/components/VoiceDictateButton';
import { MediaTray } from '@/features/review-v2/components/MediaTray';
import { ReviewHoleTags } from '@/features/review-v2/components/ReviewHoleTags';
import { ReviewReceipt } from '@/features/review-v2/components/ReviewReceipt';
import { PostTaggedSection } from '@/features/post-v2/components/golf/PostTaggedSection';
import ReviewCourseSearchSheet from '@/features/composer-flow/ReviewCourseSearchSheet';
import KeyboardSearchSheet from '@/features/composer-flow/KeyboardSearchSheet';
import { thresholdLineKey } from '@/features/review-v2/lib/scoreStepRules';
import { thresholdExplainer } from '@/features/composer-flow/reviewCourseSearchRules';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';

const AMBER = /#F7931E|rgb\(247,\s*147,\s*30\)|247,\s*147,\s*30/i;
const css = readFileSync('src/styles/review-wizard130.css', 'utf8');
const searchCss = readFileSync('src/features/composer-flow/review-course-search.css', 'utf8');
const required = (root: ParentNode, sel: string) => { const n = root.querySelector<HTMLElement>(sel); if (!n) throw new Error(`Missing ${sel}`); return n; };

function wizard(edit = false, ratings = 0) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(['rv2-course', 'course'], { id: 'course', name: 'Bearwood Lakes Golf Club', thumbnail_image: '/hero.jpg', country: 'England', sub_country: null, region: 'Berkshire' });
  client.setQueryData(['rv2-existing', 'course', 'author'], edit ? { id: 'review-1', rating: 8, design_score: 8, condition_score: 8, clubhouse_score: 8, facilities_score: 8, review: 'Lovely', share_to_feed: true } : null);
  client.setQueryData(['rv2-existing-media', 'review-1'], []); client.setQueryData(['rv2-me', 'author'], { display_name: 'Ben' });
  client.setQueryData(['rv2-rating-count', 'course'], ratings);
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/courses/course/rate']}><Routes><Route path="/courses/:courseId/rate" element={<ReviewComposerV2 />} /></Routes></MemoryRouter></QueryClientProvider>);
}
const toStepTwo = (view: ReturnType<typeof wizard>) => fireEvent.click(required(view.container, '[data-submit-appearance="step1"] button'));

beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); h.rated = []; h.recording = false; h.blob = null; h.receipt = null; h.results = []; });
afterEach(cleanup);

describe('step 1 hero and islands', () => {
  it.each([false, true])('renders the hero in the scrolling page, never a fixed header (edit=%s)', (edit) => {
    const view = wizard(edit);
    const hero = required(view.container, '[data-step1-hero]');
    expect(hero.closest('header')).toBeNull();
    expect(hero.style.position).not.toBe('fixed');
    expect(view.container.querySelector('[data-header-form]')).toBeNull();
    expect(hero.nextElementSibling).toHaveAttribute('data-step1-heading');
    expect(view.container.querySelector('.pw-preview')).toBeNull();
    expect(view.container.querySelector('[data-island-back]')).not.toBeNull();
  });
  it('the edit bin island opens the remove sheet; create has no bin', () => {
    const created = wizard(false); expect(created.container.querySelector('[data-island-bin]')).toBeNull(); cleanup();
    const view = wizard(true); fireEvent.click(required(view.container, '[data-island-bin]'));
    expect(document.querySelector('[data-remove-review-sheet]')).not.toBeNull();
  });
  it('has no skip link on step 1 and one footer button', () => {
    const view = wizard();
    expect(view.container.querySelector('[data-step1-skip]')).toBeNull();
    expect(required(view.container, '[data-submit-appearance="step1"]').querySelectorAll('button')).toHaveLength(1);
  });
});

describe('the words card', () => {
  it('holds one speak row and one input, with no "or type it" divider', () => {
    const view = wizard(); const card = required(view.container, '[data-words-card]');
    expect(card.querySelectorAll('[data-speak-state]')).toHaveLength(1);
    expect(card.querySelectorAll('[data-words-input]')).toHaveLength(1);
    expect(view.container.querySelector('[data-or-type-it]')).toBeNull();
  });
  it.each([['idle', false, null], ['listening', true, null], ['writing', false, new Blob(['a'])]] as const)('has no amber in the %s state', (state, recording, blob) => {
    h.recording = recording; h.blob = blob;
    const view = render(<VoiceDictateButton idleVariant="hero" onAppend={vi.fn()} />);
    expect(required(view.container, '[data-speak-state]')).toHaveAttribute('data-speak-state', state);
    expect(view.container.innerHTML).not.toMatch(AMBER);
  });
});

describe('Played with', () => {
  it('renders PostTaggedSection with the review label and placeholder', () => {
    const view = wizard(); const section = required(view.container, '[data-testid="post-tagged"]');
    expect(section.previousElementSibling).toHaveAttribute('data-step1-words');
    expect(section.nextElementSibling).toHaveAttribute('data-step1-photos');
    expect(view.container.querySelector('[data-testid="played-with"]')).toBeNull();
    const plain = render(<PostTaggedSection suggestions={[]} tagged={[]} onToggle={vi.fn()} search={async () => []} selfId={null} kicker="K130" placeholder="P130" />);
    expect(plain.container.querySelector('.pw-kicker')?.textContent).toBe('K130');
    expect(plain.container.querySelector('[data-testid="tagged-open"] span')?.textContent).toBe('P130');
  });
  it('keeps the post Tagged defaults unchanged', () => {
    const view = render(<PostTaggedSection suggestions={[]} tagged={[]} onToggle={vi.fn()} search={async () => []} selfId={null} />);
    expect(view.container.querySelector('.pw-kicker')?.textContent).toBe('Tagged');
    expect(view.container.querySelector('[data-testid="tagged-open"] span')?.textContent).toBe('Tag someone else');
    expect(view.container.querySelector('.pw-meta')?.textContent).toBe('Up to 8');
  });
});

describe('the batch line', () => {
  const item = (id: string, status: MediaItem['status'], progress: number): MediaItem => ({ id, type: 'image', previewUrl: '/p.jpg', status, progress, file: new File(['xxxx'], `${id}.jpg`, { type: 'image/jpeg' }) });
  it('shows one percentage and never a done-of-total beside it', () => {
    const view = render(<MediaTray appearance="step1" items={[item('a', 'uploaded', 100), item('b', 'uploading', 50), item('c', 'pending', 0)]} onPick={vi.fn()} onRemove={vi.fn()} />);
    const batch = required(view.container, '[data-review-batch]');
    expect(batch.textContent).toMatch(/\d+%/);
    expect(batch.textContent).not.toMatch(/\d+ of \d+/);
    expect(batch.querySelectorAll('.rw-batch-track')).toHaveLength(1);
    expect(view.container.querySelectorAll('.rw-tile')).toHaveLength(3);
    expect(view.container.querySelector('.rw-strip')?.lastElementChild).toHaveAttribute('data-step1-add', 'more');
  });
});

describe('the threshold line', () => {
  it('n < min uses the first key, n === min the live key, n > min or an edit none', () => {
    expect(thresholdLineKey(0, 3, false)?.key).toBe('step3.thresholdFirst');
    expect(thresholdLineKey(1, 3, false)?.key).toBe('step3.thresholdFirst');
    expect(thresholdLineKey(2, 3, false)?.key).toBe('step3.thresholdLive');
    expect(thresholdLineKey(3, 3, false)).toBeNull();
    expect(thresholdLineKey(0, 3, true)).toBeNull();
    expect(thresholdLineKey(null, 3, false)).toBeNull();
  });
});

describe('the calibration line', () => {
  it('stays absent under five other rated courses', () => {
    h.rated = [9, 8, 7, 6];
    const view = wizard(); toStepTwo(view);
    fireEvent.keyDown(required(view.container, '.review-overall-card [role="slider"]'), { key: 'End' });
    expect(view.container.querySelector('[data-calibration]')).toBeNull();
    expect(h.track).not.toHaveBeenCalledWith('review_calibration_shown', expect.anything());
  });
  it('appears once a score is set and moves with the overall', () => {
    h.rated = [9.5, 9, 8, 7, 6];
    const view = wizard(); toStepTwo(view);
    const slider = required(view.container, '.review-overall-card [role="slider"]');
    expect(view.container.querySelector('[data-calibration]')).toBeNull();
    fireEvent.keyDown(slider, { key: 'End' });
    expect(view.container.querySelector('[data-calibration]')).not.toBeNull();
    expect(h.track).toHaveBeenCalledWith('review_calibration_shown', { course_id: 'course', ordinal: 1, total: 6 });
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(view.container.querySelector('[data-calibration]')).not.toBeNull();
    expect(h.track.mock.calls.filter(c => c[0] === 'review_calibration_shown')).toHaveLength(1);
  });
});

describe('the hole sheet', () => {
  const shot = (id: string): MediaItem => ({ id, type: 'image', previewUrl: `/${id}.jpg`, status: 'uploaded', progress: 100 });
  it('draws the current ring as an inset 1px pseudo-element, never an outer box-shadow', () => {
    const rule = css.match(/\.rw130-holes \.hole-photo-batch-thumb::after[^{]*\{([^}]*)\}/)?.[1] ?? '';
    expect(rule).toMatch(/inset:0/); expect(rule).toMatch(/border:1px solid/); expect(rule).toMatch(/box-shadow:none/);
    expect(css).toMatch(/\.rw130-holes \.hole-photo-batch-thumb\{[^}]*box-shadow:none!important/);
    expect(css).toMatch(/\.hole-photo-batch-thumb\.is-current::after\{content:''|is-current::after\{[^}]*border-color:#F8FAFC/);
  });
  it('names the chosen hole on the button', () => {
    render(<QueryClientProvider client={new QueryClient()}><ReviewHoleTags holes={[1, 2, 15]} pars={new Map<number, number>()} ready places={{}} assignPlace={vi.fn()} shots={[shot('a'), shot('b')]} assignments={{}} assign={vi.fn()} unassign={vi.fn()} metadata={{}} capture={() => undefined} hideShotList focusShotId="a" courseName="Bearwood Lakes" /></QueryClientProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Hole 15' }));
    expect(document.querySelector('.hole-photo-batch-confirm')?.textContent).toContain('15th');
    expect(document.querySelector('.rw130-holes')).not.toBeNull();
  });
});

describe('the receipt', () => {
  const course = { id: 'course', name: 'Bearwood Lakes Golf Club', thumbnail_image: null, country: 'England', sub_country: null, region: 'Berkshire' };
  const base = { community_avg: 9, rating_count: 1, avg_before: null, subscore_threshold_met: false, top100_rank: null, top100_list: null, your_rated_in_list: null, your_rank_of_rated: null, your_total_rated: null };
  const receipt = (props: Partial<React.ComponentProps<typeof ReviewReceipt>> = {}) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter>
    <ReviewReceipt ratingId="r1" course={course} overall={9} scores={{ design: 9, condition: 9, clubhouse: 9, facilities: 9 }} shareToFeed mediaCount={0} onClubhouse={vi.fn()} onBack={vi.fn()} onNextCourse={vi.fn()} {...props} />
  </MemoryRouter></QueryClientProvider>);
  const ids = (c: HTMLElement) => [...c.querySelectorAll('.receipt-row')].map(n => n.getAttribute('data-testid'));
  it('a first review shows only the members row', () => {
    h.receipt = base; const view = receipt();
    expect(ids(view.container)).toEqual(['receipt-members']);
  });
  it('a third review with full scores, Top 100, played with and hole guide shows every row in order', () => {
    h.receipt = { ...base, rating_count: 3, avg_before: 8.7, community_avg: 8.8, subscore_threshold_met: true, top100_rank: 54, top100_list: 'GB&I', your_rated_in_list: 31 };
    const view = receipt({ taggedNames: ['Thomas', 'Billy'], holeShots: 2, holes: [4, 12] });
    expect(ids(view.container)).toEqual(['receipt-members', 'receipt-full-scores', 'receipt-top100', 'receipt-played-with', 'receipt-hole-guide']);
  });
  it('closes from the left glass island', () => {
    h.receipt = base; const onBack = vi.fn(); const view = receipt({ onBack });
    const island = required(view.container, '.pw-islands [data-island-back]');
    expect(view.container.querySelector('.receipt-close')).toBeNull();
    expect(island.parentElement?.firstElementChild).toBe(island);
    fireEvent.click(island); expect(onBack).toHaveBeenCalled();
  });
});

describe('choose a course', () => {
  const row = { id: 'c1', name: 'Bearwood Lakes', thumbnail: null, region: 'Berkshire', subCountry: null, country: 'England', rank: null, ratingCount: 0, avg: null, mine: null };
  it('review mode draws rows as cards with the new explainer', async () => {
    h.idle = { recent: [row], threshold: [row], popular: [] };
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><ReviewCourseSearchSheet open userId="author" onClose={vi.fn()} onPick={vi.fn()} /></MemoryRouter></QueryClientProvider>);
    const root = await waitFor(() => required(document, '[data-testid="review-course-search"]'));
    expect(root).toHaveAttribute('data-mode', 'review');
    expect(root.querySelector('.rcs-row')).not.toBeNull();
    expect(thresholdExplainer(3)).toBe('Two members have scored each of these. A third review puts all four of their scores on the course page.');
    expect(searchCss).toMatch(/\.rcs\[data-mode=review\] \.rcs-row,\.review-receipt \.rcs-row\{[^}]*border-radius:18px/);
  });
  it('nothing found prints one line and the dashed ask card', async () => {
    h.idle = { recent: [], threshold: [], popular: [] }; h.results = [];
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><ReviewCourseSearchSheet open userId="author" onClose={vi.fn()} onPick={vi.fn()} /></MemoryRouter></QueryClientProvider>);
    fireEvent.change(await screen.findByRole('searchbox'), { target: { value: 'zzzz' } });
    const none = await waitFor(() => required(document, '[data-testid="rcs-none"]'));
    expect(none.querySelector('b')?.textContent).toBe('zzzz');
    expect(none.nextElementSibling).toHaveClass('rcs-ask');
  });
  it('club mode markup is unchanged', () => {
    const view = render(<KeyboardSearchSheet open mode="club" onClose={vi.fn()} title="T" closeLabel="C" clearLabel="X" placeholder="P" query="" onQueryChange={vi.fn()}><div data-child /></KeyboardSearchSheet>);
    const root = required(document, '.rcs'); expect(root).toHaveAttribute('data-mode', 'club'); void view;
    const added = searchCss.slice(searchCss.lastIndexOf('/*', searchCss.indexOf('Brief 130'))).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const rule of added.split('}').map(r => r.split('{')[0].trim()).filter(r => r && !r.startsWith('/*') && !r.startsWith('@'))) {
      expect(rule.split(',').every(s => /\[data-mode=review\]|\.review-receipt|^\.rcs-(none|ask-plus)/.test(s.trim())), rule).toBe(true);
    }
  });
});

describe('review tag notifications (server live)', () => {
  const row = (data: Record<string, unknown>) => ({ id: 'n', notif_type: 'tag', entity_type: 'review', entity_id: 'r1', actor_user_id: 'a', message: 'Ben Holmes tagged you in a review of Bearwood Lakes.', data } as never);
  it('opens the post when the review has one, else the course Reviews tab at the review', () => {
    expect(getActivityLink(row({ source_type: 'review', review_id: 'r1', course_id: 'c1', post_id: 'p1' }))).toBe('/post/p1');
    expect(getActivityLink(row({ source_type: 'review', review_id: 'r1', course_id: 'c1' }))).toBe('/courses/c1?tab=reviews&review=r1');
  });
  it('lays the review tag row out like every tag row (actor face, message body)', () => {
    expect(resolveKind({ notif_type: 'tag', data: { source_type: 'review' } } as never).left).toBe('actor');
  });
});

import { ReviewStepOneHero } from '@/features/review-v2/components/ReviewStepOneHero';
describe('step 1 hero reference line (replaces the removed header-form tests)', () => {
  const hero = (facts: { avg: number | null; count: number }) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter>
    <ReviewStepOneHero courseId="course" courseRegion="Berkshire" subCountry={null} country="England" name="Bearwood Lakes Golf Club" thumbnail="/hero.jpg" facts={facts} />
  </MemoryRouter></QueryClientProvider>);
  it('leads with the "{avg} from {n} members" figure when the course has reviews', () => {
    const view = hero({ avg: 7.84, count: 12 });
    const ref = required(view.container, '[data-header-reference]');
    expect(ref.firstElementChild?.tagName).toBe('B');
    expect(ref.firstElementChild).toHaveTextContent('7.8');
  });
  it('omits it when the course has no reviews', () => {
    const view = hero({ avg: null, count: 0 });
    expect(view.container.querySelector('[data-header-reference]')).toBeNull();
    expect(view.container.querySelector('[data-header-reference] b')).toBeNull();
  });
});
