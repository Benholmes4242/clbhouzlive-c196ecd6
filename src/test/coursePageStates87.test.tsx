/** Brief 87 — Course page: every state, plus the Lately comparison switch-on. */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => (typeof o === 'string' ? o : o?.defaultValue ?? ''), i18n: { language: 'en' } }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

const s = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null,
  holes: null as unknown,
  sample: [] as unknown[],
  sampleLoading: false,
  record: null as unknown,
  stats: null as unknown,
  tees: [] as unknown[],
  hcp: { connected: true, noHandicap: false, trend: { current: 12.4 } as { current: number } | null },
  media: [] as unknown[],
  open: vi.fn(),
  rows: [] as Array<Record<string, unknown>>,
  baseline: null as number | null,
  lastRound: null as string | null,
  calls: [] as Array<{ name: string; args: Record<string, unknown> }>,
  played: new Map<string, unknown>(),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (name: string, args: Record<string, unknown>) => {
      s.calls.push({ name, args });
      if (name === 'get_course_lately_baseline') return Promise.resolve({ data: s.baseline, error: null });
      if (name === 'get_course_last_round') return Promise.resolve({ data: s.lastRound, error: null });
      const off = Number(args.p_offset ?? 0);
      return Promise.resolve({ data: s.rows.slice(off, off + Number(args.p_limit ?? 10)), error: null });
    },
    from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }) }) }),
  },
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: s.user, loading: false }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => ({ data: s.holes }) }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: s.stats }) }));
vi.mock('@/components/courses/course-detail/about/AllHolesSheet', () => ({ default: () => null }));
vi.mock('@/hooks/useCourseReviewSample', () => ({ useCourseReviewSample: () => ({ data: s.sample, isLoading: s.sampleLoading, isError: false }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => s.record }));
vi.mock('@/utils/median/openExternalUrl', () => ({ openExternalUrl: (u: string) => s.open(u) }));
vi.mock('@/components/map/MapPreview', () => ({ MapPreview: () => <div data-testid="map-preview" /> }));
vi.mock('@/components/map/MapExpandedView', () => ({ MapExpandedView: () => null }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { gender: 'male' } }) }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => s.hcp }));
vi.mock('@/features/courses/hooks/useCourseTeeSets', () => ({ useCourseTeeSets: () => ({ data: s.tees }) }));
vi.mock('@/hooks/useClubMedia', () => ({ useClubMedia: () => ({ data: s.media, isLoading: false }) }));
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => true }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-avatar /> }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes', () => ({ useRoundHoleShapes: () => new Map() }));
vi.mock('@/components/explore-tab-new/useScorecardOpener', () => ({
  useScorecardOpener: () => ({ target: null, openByScore: vi.fn(), openProfile: vi.fn(), close: vi.fn() }),
}));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/components/courses/browse/ClbhouzTenSheet', () => ({ ClbhouzTenSheet: () => null }));
vi.mock('@/components/courses/course-detail/CourseTopTenMembersSheet', () => ({ CourseTopTenMembersSheet: () => null }));
vi.mock('@/hooks/played/usePlayedCourses', () => ({ usePlayedCourses: () => ({ userId: s.user?.id ?? null, get: (id: string) => s.played.get(id) }) }));
vi.mock('@/hooks/played/useSetCoursePlayed', () => ({ useSetCoursePlayed: () => ({ toggle: vi.fn() }) }));
vi.mock('@/hooks/useCoursePersonalStatus', () => ({ useCoursePersonalStatus: () => ({ setWantToPlay: vi.fn() }) }));

import { COURSE_NO_PHOTO_WASH } from '@/components/courses/course-detail/courseHeroWash';
import { HeroCourseRecord } from '@/components/courses/course-detail/about/HeroCourseRecord';
import { CourseTopTenStandingCard } from '@/components/courses/course-detail/CourseTopTenStandingCard';
import { CoursePlayedRow } from '@/features/played/CoursePlayedRow';
import TheVerdict from '@/components/courses/course-detail/about/TheVerdict';
import CourseLatelySection from '@/components/courses/course-detail/about/CourseLatelySection';
import { CourseFactsAndTees } from '@/components/courses/course-detail/about/CourseFactsAndTees';
import DefendsPar from '@/components/courses/course-detail/about/DefendsPar';
import WhatPeopleSay, { WPS_SHELL_CARD } from '@/components/courses/course-detail/about/WhatPeopleSay';
import RecordBook, { RECORD_SHELL_CARD, unclaimedInvite } from '@/components/courses/course-detail/about/RecordBook';
import AboutMediaStrip from '@/components/courses/course-detail/AboutMediaStrip';
import WhereItIs from '@/components/courses/course-detail/about/WhereItIs';
import KeepExploring from '@/components/courses/course-detail/about/KeepExploring';
import { CHAMPIONS_ORDER_ALL_TIME } from '@/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder';
import { SHELL87_HEAD } from '@/components/courses/course-detail/about/lower86Bits';
import { LATELY_AVG_SAME_POPULATION, latelyAvgCompare } from '@/components/courses/course-detail/about/latelyRules';

const ROOT = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(ROOT, p), 'utf8');
const css87 = read('components/courses/course-detail/about/states87.css');
const rule = (src: string, sel: string) => {
  const m = src.match(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  return m ? m[1] : '';
};
const wrap = (ui: React.ReactElement) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter>{ui}</MemoryRouter>
  </QueryClientProvider>,
);
const holder = (user_id: string, name: string, value: number, is_self = false) =>
  ({ user_id, user_display_name: name, user_photo_url: null, is_self, value, rank: 1 });
const h = (n: number, avg: number, par = 4) => ({ hole_no: n, par, yards: null, stroke_index: n, rounds: 10, avg_to_par: avg, avg_gross: par + avg, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 1, par: 4, bogey: 4, double: 1 } });
const review = (id: string, user_id: string, r: number) => ({ id, user_id, rating: r, design_score: r, condition_score: r, clubhouse_score: r, facilities_score: r });
const tee = (tee_label: string, slope: number, rating: number, par: number, yards: number) => ({
  tee_label, label_kind: 'colour', gender_scope: 'mens', course_rating: rating, slope_rating: slope, par_total: par, total_yards: yards, holes: [],
});
const latelyRow = (extra: Record<string, unknown> = {}) => ({
  pos: 1, user_id: 'u1', display_name: 'Golfer', profile_photo_url: null, whs_score_id: 's1',
  play_date: '2026-11-21', course_id: 'c1', course_name: 'Sundridge Park', gross_score: 82, course_par: 71,
  net_score: 66, course_handicap: 16, is_competition: false, prior_n: 0, avg_topar: null, best_topar: null,
  last_better: null, delta: null, in_circle: false, total_count: 24, golfers: 15, window_avg_topar: 13.2,
  best_gross: 73, best_gross_date: '2026-11-18', ...extra,
});
const course = { id: 'c1', name: 'Sundridge Park', country: 'Britain & Ireland', sub_country: 'England', region: 'Kent', website_url: null, course_top100_memberships: [] };

beforeEach(() => {
  s.user = { id: 'me' }; s.holes = null; s.sample = []; s.sampleLoading = false; s.record = null; s.stats = null;
  s.tees = []; s.hcp = { connected: true, noHandicap: false, trend: { current: 12.4 } }; s.media = [];
  s.open.mockReset(); s.rows = []; s.baseline = null; s.lastRound = null; s.calls = []; s.played = new Map();
});
afterEach(cleanup);

describe('Brief 87 — top of the page', () => {
  it('S1: no photo uses the tour no-photo wash, never blank', () => {
    expect(COURSE_NO_PHOTO_WASH).toBe('linear-gradient(180deg,#59606B 0%,#2A2D33 55%,#0A0A0C 100%)');
    expect(read('features/tourhub/players-v2/front/FrontPage.tsx')).toContain(`PLAYERS_HERO_WASH = '${COURSE_NO_PHOTO_WASH}'`);
    expect(read('components/golf-club/GolfClubView.tsx')).toMatch(/:\s*COURSE_NO_PHOTO_WASH;/);
  });
  it('S2: no rounds — the glass card invites the first round, no faces, no figure', () => {
    const { container } = render(<HeroCourseRecord holders={[]} rounds={0} />);
    const card = container.querySelector('[data-record-empty]')!;
    expect(card.textContent).toContain('Course record');
    expect(card.textContent).toContain('No rounds logged here yet');
    expect(card.textContent).toContain('The first member round sets the record');
    expect(card.querySelector('[data-record-figure]')).toBeNull();
    expect(card.querySelector('.ov48-faces')).toBeNull();
    expect(rule(css87, '.cp87-empty-title')).toMatch(/font-size:16px;.*font-weight:700/);
  });
  it('S2: rounds unknown (still loading) never claims "no rounds"', () => {
    const { container } = render(<HeroCourseRecord holders={[]} rounds={null} />);
    expect(container.innerHTML).toBe('');
  });
  it('S2/S4: tiles read 0 / – / –, "Not in the ten", no members row', () => {
    const { container } = render(<CourseTopTenStandingCard courseId="c1" courseName="C" standing={null} rounds={0} rating={null} ratingCount={0} />);
    const b = (k: string) => container.querySelector(`[data-tile="${k}"] b`)!.textContent;
    expect([b('rounds'), b('rating'), b('ten')]).toEqual(['0', '\u2013', '\u2013']);
    expect(container.querySelector('[data-ten-out]')!.textContent).toBe('Not in the ten');
    expect(container.querySelector('[data-course-ten-members]')).toBeNull();
  });
  it('S4: a charted course keeps its movement and shows no "Not in the ten"', () => {
    const standing = { chart: { rank: 28, movement: 'up', delta: 3 }, in_tens: 0, members: [] };
    const { container } = render(<CourseTopTenStandingCard courseId="c1" courseName="C" standing={standing as never} rounds={1707} rating={8.6} ratingCount={40} />);
    expect(container.querySelector('[data-ten-out]')).toBeNull();
    expect(container.querySelector('[data-movement="up"]')!.textContent).toBe('\u25B23');
  });
  it('S3: an unrated viewer sees "Rate it"', () => {
    const { container } = wrap(<CoursePlayedRow courseId="c1" courseName="C" />);
    expect(container.querySelector('[data-prim="true"]')!.textContent).toBe('Rate it');
  });
  it('S5: the viewer holding or sharing the record goes amber', () => {
    const { container } = render(<HeroCourseRecord holders={[holder('me', 'Benjamin Holmes', 65), holder('x', 'Dan', 65)] as never} rounds={1707} viewerId="me" />);
    expect(container.querySelector('[data-hero-course-record]')!.className).toContain('cp87-me');
    expect(rule(css87, '.cp82-glass.cp87-me .ov48-glass-name, .cp82-glass.cp87-me .ov48-glass-figure')).toContain('#F7931E');
    cleanup();
    const other = render(<HeroCourseRecord holders={[holder('x', 'Dan', 65)] as never} rounds={10} viewerId="me" />);
    expect(other.container.querySelector('[data-hero-course-record]')!.className).not.toContain('cp87-me');
  });
});

describe('Brief 87 — sections', () => {
  it('S6: verdict without harder_than_pct shows the figure block only', () => {
    s.stats = { avg_over_par: 9.2, rounds_tracked: 38, harder_than_pct: null };
    const { container } = wrap(<TheVerdict courseId="c1" courseName="Royal St George's" />);
    expect(container.querySelector('.cp83-big b')!.textContent).toBe('+9.2');
    expect(container.querySelector('[data-testid="verdict-placing"]')).toBeNull();
    expect(container.querySelector('[data-verdict-claim]')).toBeNull();
  });
  it('S7: quiet month without a previous round — head and one line only', async () => {
    wrap(<CourseLatelySection courseId="c1" userId="me" />);
    await waitFor(() => expect(document.querySelector('[data-course-lately="quiet"]')).not.toBeNull());
    expect(document.querySelector('.cp84-title')).not.toBeNull();
    expect(document.querySelector('[data-lately-quiet]')!.textContent).toBe('No rounds here in the last 30 days.');
    expect(document.querySelector('[data-course-lately-facts]')).toBeNull();
    expect(document.querySelector('[data-course-lately-rail]')).toBeNull();
    expect(rule(css87, '.cp87-quiet')).toMatch(/margin:12px 20px 0;.*font-size:13px;.*line-height:1\.5/);
  });
  it('S7: quiet month with a previous round names its date in white 600', async () => {
    wrap(<CourseLatelySection courseId="c1" userId="me" lastRoundDate="2026-10-12" />);
    await waitFor(() => expect(document.querySelector('[data-lately-quiet]')).not.toBeNull());
    const p = document.querySelector('[data-lately-quiet]')!;
    expect(p.textContent).toBe('No rounds here in the last 30 days. The last was on 12 Oct.');
    expect(p.querySelector('b')!.textContent).toBe('12 Oct');
    expect(rule(css87, '.cp87-quiet b')).toContain('font-weight:600');
  });
  it('S7: an empty Lately window reads and shows the last-round date', async () => {
    s.lastRound = '2026-09-08';
    wrap(<CourseLatelySection courseId="c1" userId="me" />);
    await waitFor(() => expect(document.querySelector('[data-lately-quiet]')!.textContent).toBe('No rounds here in the last 30 days. The last was on 8 Sept.'));
    expect(s.calls.filter((c) => c.name === 'get_course_last_round')).toEqual([
      { name: 'get_course_last_round', args: { p_course_id: 'c1' } },
    ]);
  });
  it('S8: one tee — no switcher, a label line and "What it plays to"', () => {
    s.tees = [tee('White', 127, 71.1, 70, 6410)];
    const { container } = render(<CourseFactsAndTees courseId="c1" />);
    expect(container.querySelector('[data-tee-switcher]')).toBeNull();
    const line = container.querySelector('[data-tee-single]')!;
    expect(line.querySelector('b')!.textContent).toBe('White');
    expect(line.textContent).toBe('White \u00B7 6,410 yds');
    expect(container.querySelector('h2')!.textContent).toBe('What it plays to');
    expect(container.querySelectorAll('[data-tee-tile]').length).toBe(4);
  });
  it('S8: no index — no course handicap row', () => {
    s.tees = [tee('White', 127, 71.1, 70, 6410), tee('Yellow', 120, 69.5, 70, 6000)];
    s.hcp = { connected: true, noHandicap: true, trend: null };
    const { container } = render(<CourseFactsAndTees courseId="c1" />);
    expect(container.querySelector('[data-tee-switcher]')).not.toBeNull();
    expect(container.querySelector('[data-course-handicap]')).toBeNull();
  });
  it('S9: a 9-hole course — nine bars, NINE HOLES and TOUGHEST RUN, no front/back', () => {
    s.holes = { total_rounds: 20, holes: [0.5, 0.4, 0.3, 1, 0.8, 0.7, 0.6, 0.9, 0.9].map((v, i) => h(i + 1, v)) };
    const { container } = wrap(<DefendsPar courseId="c1" />);
    expect(container.querySelectorAll('[data-testid^="defends-bar-"]').length).toBe(9);
    const tiles = Array.from(container.querySelectorAll('[data-defends-tile]')).map((e) => e.getAttribute('data-defends-tile'));
    expect(tiles).toEqual(['nine', 'run']);
    expect(container.querySelector('[data-defends-tile="nine"] b')!.textContent).toBe('+6.1');
    expect(container.querySelector('[data-defends-tile="nine"] span')!.textContent).toBe('Nine holes');
    expect(container.querySelector('[data-defends-tile="run"] b')!.textContent).toBe('4\u20136');
  });
  it('S10: two ratings with the viewer — count, amber YOU without a gap word, no bars, "See both reviews"', () => {
    s.sample = [review('1', 'a', 8.2), review('2', 'me', 8.0)];
    const { container } = wrap(<WhatPeopleSay courseId="c1" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('h2')!.textContent).toBe('Not enough ratings yet');
    expect(container.querySelector('[data-wps-few-count]')!.textContent).toBe('2 ratings so far');
    expect(container.textContent).toContain('The average shows from 3');
    expect(container.querySelector('[data-community-score]')).toBeNull();
    expect(container.querySelector('[data-viewer-delta] b')!.textContent).toBe('8.0');
    expect(container.querySelector('[data-viewer-gap]')).toBeNull();
    expect(container.querySelector('[data-category-bar]')).toBeNull();
    expect(container.querySelector('[data-wps-rate]')).not.toBeNull();
    expect(container.querySelector('[data-wps-see-all]')!.textContent).toContain('See both reviews');
  });
  it('S10: one rating by someone else — "See the review", no YOU block', () => {
    s.sample = [review('1', 'a', 8.2)];
    const { container } = wrap(<WhatPeopleSay courseId="c1" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('[data-wps-few-count]')!.textContent).toBe('1 rating so far');
    expect(container.querySelector('[data-viewer-delta]')).toBeNull();
    expect(container.querySelector('[data-wps-see-all]')!.textContent).toContain('See the review');
  });
  it('S10: from 3 ratings the full card shows', () => {
    s.sample = [review('1', 'a', 8.2), review('2', 'b', 8.4), review('3', 'c', 8.6)];
    const { container } = wrap(<WhatPeopleSay courseId="c1" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('[data-wps-few]')).toBeNull();
    expect(container.querySelector('[data-community-score]')!.textContent).toBe('8.4');
  });
  it('S11: no ratings — one line and ONE filled ink button, not amber', () => {
    const { container } = wrap(<WhatPeopleSay courseId="c1" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('h2')!.textContent).toBe('No ratings yet');
    expect(container.querySelector('[data-wps-none]')!.textContent).toBe('Be the first to rate it.');
    expect(container.querySelectorAll('button')).toHaveLength(1);
    const fill = rule(css87, '.cp87-fill');
    expect(fill).toMatch(/height:44px;.*border-radius:14px;.*background:#F8FAFC;.*color:#0A0A0C;.*font-size:13px;.*font-weight:600/);
    expect(fill).not.toMatch(/F7931E/i);
  });
  it('S12: an unclaimed board — "–" face, muted Unclaimed, its invitation, "–" value; count stays', () => {
    const gary = holder('g', 'Gary', 169);
    s.record = {
      isLoading: false, unclaimedCount: 3, hasAnyHolder: true, holders: new Map(), viewerByCategory: new Map(),
      previewRows: [{ category: 'lowest_gross_all_time', row: gary, rows: [gary] }, { category: 'most_rounds_all_time', row: gary, rows: [gary] }],
    };
    const { container } = wrap(<RecordBook courseId="c1" courseName="C" />);
    const row = container.querySelector('[data-record-row="most_birdies_all_time"][data-record-unclaimed]')!;
    expect(row.querySelector('.cp86-in')!.textContent).toBe('\u2013');
    expect(row.querySelector('[data-record-names]')!.textContent).toBe('Unclaimed');
    expect(row.querySelector('[data-record-invite]')!.textContent).toBe('The first birdie here takes it');
    expect(row.querySelector('.cp86-rv b')!.textContent).toBe('\u2013');
    // The "{n} unclaimed" count stays on the right (the i18n mock prints no words, so assert the wiring).
    expect(read('components/courses/course-detail/about/RecordBook.tsx')).toMatch(/<Head86 kicker=\{kicker\} title=\{title86\} meta=\{meta\} \/>\s*<div className="cp86-rbk" data-record-book-card>\s*\{boards\.map/);
    expect(unclaimedInvite('most_eagles_all_time')).toBe('The first eagle here takes it');
    expect(rule(css87, '.cp86-rnm.cp87-unc')).toContain('var(--ov48-muted)');
  });
  it('S12: gross-only book shows the other boards as unclaimed; none at all hides it', () => {
    const gary = holder('g', 'Gary', 69);
    s.record = { isLoading: false, unclaimedCount: 2, hasAnyHolder: true, holders: new Map([['lowest_gross_all_time', gary]]), viewerByCategory: new Map(), previewRows: [{ category: 'lowest_gross_all_time', row: gary, rows: [gary] }] };
    const { container } = wrap(<RecordBook courseId="c1" courseName="C" />);
    expect(container.querySelectorAll('[data-record-unclaimed]').length).toBeGreaterThan(0);
    cleanup();
    s.record = { ...(s.record as object), unclaimedCount: 0, holders: new Map(CHAMPIONS_ORDER_ALL_TIME.map((c) => [c, gary])) };
    expect(wrap(<RecordBook courseId="c1" courseName="C" />).container.innerHTML).toBe('');
  });
  it('S13: no photos — one tile with a white outlined "Add a photo", not amber', () => {
    const { container } = wrap(<AboutMediaStrip clubId="c1" onSeeAllClick={() => {}} headerless mosaic86 />);
    const tile = container.querySelector('[data-media-empty87]')!;
    expect(tile.textContent).toContain('No photos yet');
    expect(tile.textContent).toContain('Share the first from your round here');
    expect(tile.querySelector('[data-media-add]')!.textContent).toBe('Add a photo');
    expect(rule(css87, '.cp87-out')).toMatch(/height:34px;.*border-radius:12px;.*border:1px solid rgba\(255,255,255,\.3\)/);
    expect(rule(css87, '.cp87-nophoto')).toMatch(/margin:14px 16px 0;.*padding:12px 14px;.*border-radius:18px;.*background:#141418/);
  });
  it('S14: no coordinates — footer row only, Directions searches by name', () => {
    const { container } = wrap(<WhereItIs courseName="Cork GC" locationText="Co. Cork, Ireland" coords={null} coordsLoading={false} nearby={[]} />);
    expect(container.querySelector('[data-where-nocoords]')).not.toBeNull();
    expect(container.querySelector('.cp86-mp')).toBeNull();
    (container.querySelector('[data-where-directions]') as HTMLButtonElement).click();
    expect(s.open).toHaveBeenCalledWith(expect.stringContaining('query=Cork%20GC%2C%20Co.%20Cork%2C%20Ireland'));
  });
  it('S15: not managed — muted claim tile with an outlined Claim that opens the flow', () => {
    const onClaim = vi.fn();
    const { container } = wrap(<KeepExploring course={course as never} onClaimClick={onClaim} />);
    const tile = container.querySelector('.cp86-club.cp87-claim')!;
    expect(tile.textContent).toContain('Run this course?');
    expect(tile.textContent).toContain('Claim it to manage its page');
    (tile.querySelector('[data-claim-button]') as HTMLButtonElement).click();
    expect(onClaim).toHaveBeenCalled();
    expect(rule(css87, '.cp87-claim-t')).toContain('rgba(248,250,252,.7)');
    expect(container.querySelector('[data-explore-card]')!.compareDocumentPosition(tile) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('S15: a pending claim shows the existing notice in the tile\'s place', () => {
    const src = read('components/courses/course-detail/CourseAboutTab.tsx');
    expect(src).toMatch(/claimStatus\?\.state === 'pending' \? \(\s*<div[^>]*data-claim-pending87><ClaimUnderReviewNotice \/><\/div>/);
    const { container } = wrap(<KeepExploring course={course as never}><div data-pending /></KeepExploring>);
    expect(container.querySelector('[data-pending]')).not.toBeNull();
    expect(container.querySelector('.cp87-claim')).toBeNull();
  });
});

describe('Brief 87 — whole page', () => {
  it('S16: signed out hides every "you" element', () => {
    s.user = null;
    s.hcp = { connected: false, noHandicap: true, trend: null };
    s.sample = [review('1', 'a', 8.2), review('2', 'b', 8.4), review('3', 'c', 8.6)];
    const wps = wrap(<WhatPeopleSay courseId="c1" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(wps.container.querySelector('[data-viewer-delta]')).toBeNull();
    expect(wps.container.querySelector('[data-category-you-tick]')).toBeNull();
    cleanup();
    s.tees = [tee('White', 127, 71.1, 70, 6410)];
    expect(render(<CourseFactsAndTees courseId="c1" />).container.querySelector('[data-course-handicap]')).toBeNull();
    cleanup();
    const gary = holder('g', 'Gary', 169);
    s.record = { isLoading: false, unclaimedCount: 0, hasAnyHolder: true, holders: new Map(), viewerByCategory: new Map(), previewRows: [{ category: 'lowest_gross_all_time', row: gary, rows: [gary] }, { category: 'most_rounds_all_time', row: gary, rows: [gary] }, { category: 'most_birdies_all_time', row: holder('h', 'H', 3), rows: [holder('h', 'H', 3)] }] };
    expect(wrap(<RecordBook courseId="c1" courseName="C" />).container.querySelector('[data-record-viewer]')).toBeNull();
    cleanup();
    expect(render(<HeroCourseRecord holders={[holder('g', 'Gary', 65)] as never} rounds={3} viewerId={null} />).container.querySelector('.cp87-me')).toBeNull();
    cleanup();
    expect(wrap(<CourseLatelySection courseId="c1" userId={undefined} />).container.innerHTML).toBe('');
  });
  it('S17: sections load as shells in their final shape, never taller than what replaces them', () => {
    s.sampleLoading = true;
    const { container } = wrap(<WhatPeopleSay courseId="c1" courseName="C" onRateClick={() => {}} onSeeAllReviews={() => {}} />);
    expect(container.querySelector('[data-shell87="what-people-say"] [data-shell87-card]')).not.toBeNull();
    cleanup();
    s.record = { isLoading: true, previewRows: [], holders: new Map(), viewerByCategory: new Map() };
    expect(wrap(<RecordBook courseId="c1" courseName="C" />).container.querySelector('[data-shell87="record-book"]')).not.toBeNull();
    // Smallest settled shapes: head = 11px kicker line + 22px*1.2 title; a record row = 40px face + 2×12px;
    // the 1–2 rating card = 15px*1.25 + 3 + 12px*1.2 + 2×16px card padding.
    expect(SHELL87_HEAD).toBeLessThanOrEqual(11 * 1.4 + 22 * 1.2);
    expect(RECORD_SHELL_CARD).toBeLessThanOrEqual(40 + 24);
    expect(WPS_SHELL_CARD).toBeLessThanOrEqual(15 * 1.25 + 3 + 12 * 1.2 + 32);
  });
  it('S18: names and copy wrap (two lines at most, never truncated) and fit 320px', () => {
    for (const sel of ['.cp87-empty-title', '.cp87-claim-t', '.cp87-quiet', '.cp87-onetee']) {
      expect(rule(css87, sel)).not.toMatch(/nowrap|ellipsis/);
    }
    expect(rule(css87, '.cp87-claim-t')).toContain('overflow-wrap:anywhere');
    expect(rule(css87, '.cp87-nophoto')).toContain('min-width:0');
    expect(rule(css87, '.cp87-nophoto-copy')).toContain('min-width:0');
    expect(read('components/courses/course-detail/coursePageTop82.css')).toMatch(/\.cp82-glass \.ov48-glass-name \{[^}]*white-space:normal/);
    expect(css87).not.toMatch(/font-weight:\s*[89]00/);
  });
});

describe('Brief 87 — Part L, the Lately comparison', () => {
  const tilesWith = async (baseline: number | null, avg: number) => {
    s.rows = [latelyRow({ window_avg_topar: avg })];
    s.baseline = baseline;
    wrap(<CourseLatelySection courseId="c1" userId="me" />);
    await waitFor(() => expect(document.querySelector('[data-course-lately="ready"]')).not.toBeNull());
  };
  it('L1: reads get_course_lately_baseline(p_course_id) alongside get_course_lately', async () => {
    expect(LATELY_AVG_SAME_POPULATION).toBe(true);
    await tilesWith(13.5, 13.0);
    await waitFor(() => expect(s.calls.map((c) => c.name)).toContain('get_course_lately_baseline'));
    expect(s.calls.find((c) => c.name === 'get_course_lately_baseline')!.args).toEqual({ p_course_id: 'c1' });
    expect(s.calls.every((c) => c.name !== 'get_course_stats_detail')).toBe(true);
  });
  it('L2: better / worse / as usual at the ±0.5 edges', async () => {
    expect(latelyAvgCompare(13.0, 13.5)).toEqual({ kind: 'better', d: '0.5' });
    expect(latelyAvgCompare(13.1, 13.5)).toEqual({ kind: 'usual', d: '0.4' });
    expect(latelyAvgCompare(13.9, 13.5)).toEqual({ kind: 'usual', d: '0.4' });
    expect(latelyAvgCompare(14.0, 13.5)).toEqual({ kind: 'worse', d: '0.5' });
    await tilesWith(13.5, 13.0);
    await waitFor(() => expect(document.querySelector('[data-lately-avg-compare="better"]')!.textContent).toBe('0.5 better'));
    cleanup();
    await tilesWith(13.5, 14.0);
    await waitFor(() => expect(document.querySelector('[data-lately-avg-compare="worse"]')!.textContent).toBe('0.5 worse'));
    cleanup();
    await tilesWith(13.5, 13.9);
    await waitFor(() => expect(document.querySelector('[data-lately-avg-compare="usual"]')!.textContent).toBe('As usual'));
  });
  it('L3: a null baseline prints no comparison line; the tile stays level', async () => {
    await tilesWith(null, 13.2);
    await waitFor(() => expect(s.calls.map((c) => c.name)).toContain('get_course_lately_baseline'));
    expect(document.querySelector('[data-lately-avg-compare]')).toBeNull();
    expect(document.querySelector('[data-lately-fact="avg"] small')).not.toBeNull();
  });
});
