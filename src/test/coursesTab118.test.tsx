import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  hero: null as any,
  heroLoading: false,
  fact: null as any,
  holders: [] as any[],
  stats: { rounds_tracked: 42 },
  user: { id: 'viewer' } as any,
  place: { country: 'England', region: 'Kent', sub_country: 'England' } as any,
  placeError: null as any,
  browseRows: [] as any[],
  rpcCalls: [] as any[],
  enrichmentIds: [] as string[][],
  track: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: mocks.user, loading: false }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreHero', () => ({ useExploreHero: () => ({ data: mocks.hero, isLoading: mocks.heroLoading }) }));
vi.mock('@/components/explore-tab-new/hooks/useExploreMood', () => ({ useExploreMood: () => ({ mood: 'nearby' }) }));
vi.mock('@/hooks/courses/useHeroCourseFact', () => ({ useHeroCourseFact: () => ({ data: mocks.fact }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: mocks.holders }) }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: mocks.stats }) }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial', () => ({ PhotoBandFade: () => null }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-avatar="" /> }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: mocks.track } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: mocks.from, rpc: mocks.rpc } }));

import { CoursesPageHero } from '@/components/courses/CoursesPageHero';
import { CoursesShellTabs } from '@/features/courses/components/CoursesShellTabs';
import { useStatBrowseList, type StatBrowseRow } from '@/components/courses/useStatBrowse';
import { MIN_RATINGS } from '@/components/courses/top100/theArgument';
import { RATED_RANK_MIN } from '@/components/courses/courseListCardRules';
import {
  emphasiseDigitRuns, heroFactView, heroVenueParts, listScopeTitle, ordinal,
  partitionRatedRows, ratedPositions, signedOneDecimal, tileCaptions,
} from '@/components/courses/browse/coursesTab118Rules';
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { formatRatingValue } from '@/utils/formatters';

const source = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');
const holder = (userId = 'holder', value = 68) => ({ user_id: userId, value, user_display_name: 'Record Holder', user_photo_url: null, is_self: userId === mocks.user?.id });
const hero = () => ({
  course_id: 'course-1', course_name: 'Royal St George’s Golf Club (Championship)', location_primary: null,
  location_secondary: null, hero_image_url: null, rating_avg: 8.4, review_count: 1, global_rank: null,
  why_ai: 'A true championship test.', context_stats: null, filter_tier: null, list_rank: 3, list_label: 'Global',
});
const fact = (kind: string, extra: Record<string, unknown> = {}) => ({
  fact_kind: kind, rounds_tracked: 42, player_count: 4, record_gross: null, record_holder: null,
  hole_no: null, hole_par: null, hole_over: null, hole_plays: null, avg_over_par: null, ...extra,
});

function renderHero() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter><CoursesPageHero /></MemoryRouter></QueryClientProvider>);
}

function browseRows(count: number, total = count): StatBrowseRow[] {
  return Array.from({ length: count }, (_, index) => ({
    course_id: `c${index + 1}`, name: `Course ${index + 1}`, region: 'Kent', sub_country: 'England', country: 'GB',
    image_url: null, community_rating: 8, review_count: index + 1, global_rank: null, regional_rank: null,
    rounds: 10, members: 4, all_rounds: 10, played_members: 4, avg_to_par: 1.2, total_yards: 7000,
    tee_label: null, course_record: 68, open_crowns: 0, total_count: total, design_score: null,
    condition_score: null, clubhouse_score: null, facilities_score: null, difficulty_percentile: null, memberships: [],
  }));
}

beforeEach(() => {
  mocks.hero = hero();
  mocks.heroLoading = false;
  mocks.fact = null;
  mocks.holders = [];
  mocks.stats = { rounds_tracked: 42 };
  mocks.user = { id: 'viewer' };
  mocks.place = { country: 'England', region: 'Kent', sub_country: 'England' };
  mocks.placeError = null;
  mocks.browseRows = [];
  mocks.rpcCalls = [];
  mocks.enrichmentIds = [];
  mocks.track.mockClear();
  mocks.from.mockReset();
  mocks.rpc.mockReset();
  mocks.from.mockImplementation((table: string) => ({
    select: () => ({
      eq: () => ({ maybeSingle: async () => ({ data: mocks.place, error: mocks.placeError }) }),
      in: (_field: string, ids: string[]) => {
        if (table === 'course_rating_aggregates' || table === 'course_top100_memberships') mocks.enrichmentIds.push(ids);
        return Promise.resolve({ data: [], error: null });
      },
    }),
  }));
  mocks.rpc.mockImplementation(async (name: string, args: any) => {
    mocks.rpcCalls.push({ name, args });
    if (name === 'get_stat_browse_courses') {
      const offset = args.p_offset ?? 0;
      const limit = args.p_limit ?? 10;
      return { data: mocks.browseRows.slice(offset, offset + limit), error: null };
    }
    return { data: [], error: null };
  });
});

describe('Brief 118 pure rules', () => {
  it('formats ordinals including the teen exceptions', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd']);
  });
  it('uses a true minus and decides zero after one-decimal rounding', () => {
    expect(signedOneDecimal(1.26)).toBe('+1.3');
    expect(signedOneDecimal(-1.26)).toBe('−1.3');
    expect(signedOneDecimal(-0.01)).toBe('E');
    expect(signedOneDecimal(0, 'level par')).toBe('level par');
  });
  it('builds the hardest-hole glass from fact_kind, not incidental fields', () => {
    expect(heroFactView(fact('hardest_hole', { hole_no: 7, hole_over: 0.56, avg_over_par: -4 }) as any)).toMatchObject({ kind: 'hardest_hole', icon: 'flag', label: 'Hardest hole', name: 'The 7th', figure: '+0.6' });
  });
  it.each([
    [1.24, 'up', 'Over par on average', '+1.2'],
    [-1.5, 'down', 'Under par on average', '−1.5'],
    [-0.01, 'level', 'Level par on average', 'E'],
  ])('builds over-par glass %s', (avg, icon, name, figure) => {
    expect(heroFactView(fact('over_par', { avg_over_par: avg }) as any)).toMatchObject({ icon, name, figure });
  });
  it('rejects missing or non-finite fact figures and record facts', () => {
    expect(heroFactView(fact('hardest_hole', { hole_no: 7 }) as any)).toBeNull();
    expect(heroFactView(fact('over_par', { avg_over_par: Number.NaN }) as any)).toBeNull();
    expect(heroFactView(fact('course_record', { record_gross: 68 }) as any)).toBeNull();
  });
  it('builds venue parts with the short name and singular golfer', () => {
    expect(heroVenueParts({ courseName: 'Royal St George’s Golf Club (Championship)', ratingAvg: 8.4, reviewCount: 1 }, shareCourseName, formatRatingValue)).toEqual({ short: 'Royal St George’s', variant: 'Championship', rating: 'Rated 8.4 by 1 golfer', venue: 'Championship · Rated 8.4 by 1 golfer' });
  });
  it('omits missing variant, rating and empty venue parts', () => {
    expect(heroVenueParts({ courseName: 'Sunningdale Golf Club', ratingAvg: null, reviewCount: null }, shareCourseName, formatRatingValue).venue).toBeNull();
    expect(heroVenueParts({ courseName: 'Sunningdale Golf Club', ratingAvg: 9, reviewCount: null }, shareCourseName, formatRatingValue).rating).toBe('Rated 9.0');
  });
  it('emphasises complete grouped digit runs', () => {
    expect(emphasiseDigitRuns(' 23,291 of 45 000. 1.5')).toEqual([
      { text: ' ', emphasis: false }, { text: '23,291', emphasis: true }, { text: ' of ', emphasis: false },
      { text: '45 000.', emphasis: true }, { text: ' ', emphasis: false }, { text: '1.5', emphasis: true },
    ]);
  });
  it('counts distinct areas for all-area course captions', () => {
    expect(tileCaptions({ country: null, region: null }, [{ sub_country: 'England' }, { sub_country: 'England' }, { sub_country: 'Scotland' }, { sub_country: null }], { avgToPar: 1.24 })).toEqual({ courses: 'in 2 areas', rounds: '+1.2 to par', holes: '18 per round' });
  });
  it('uses selected area or region captions and one area singular', () => {
    expect(tileCaptions({ country: 'England', region: null }, [], { avgToPar: -0.44 }).courses).toBe('in England');
    expect(tileCaptions({ country: 'England', region: 'Kent' }, [], { avgToPar: null })).toEqual({ courses: 'in Kent', rounds: null, holes: '18 per round' });
    expect(tileCaptions({ country: null, region: null }, [{ sub_country: 'England' }], { avgToPar: null }).courses).toBe('in 1 area');
  });
  it('uses level par after rounding', () => {
    expect(tileCaptions({ country: null, region: null }, [], { avgToPar: -0.01 }).rounds).toBe('level par');
  });
  it('maps every lens to its list title', () => {
    expect(['rated', 'played', 'toughest', 'scoreable', 'lowest', 'longest', 'chase'].map((lens) => listScopeTitle(lens as any))).toEqual(['Rated by golfers', 'Most played', 'Hardest to score on', 'Easiest to score on', 'Lowest rounds', 'Longest', 'Records to chase']);
  });
  it('uses the shared two-rating floor without redeclaring it', () => {
    expect(RATED_RANK_MIN).toBe(MIN_RATINGS);
    expect(RATED_RANK_MIN).toBe(2);
  });
  it('partitions in server order and numbers only ranked rows', () => {
    const rows = [{ course_id: 'a', review_count: 1 }, { course_id: 'b', review_count: 2 }, { course_id: 'c', review_count: 0 }, { course_id: 'd', review_count: 8 }];
    expect(partitionRatedRows(rows)).toEqual({ ranked: [rows[1], rows[3]], unranked: [rows[0], rows[2]] });
    expect([...ratedPositions(rows)]).toEqual([['b', 1], ['d', 2], ['a', null], ['c', null]]);
  });
});

describe('Brief 118 switcher and hero', () => {
  it('renders native segmented tabs with pressed and selected state', () => {
    const onChange = vi.fn();
    const { container } = render(<CoursesShellTabs activeTab="explore" onTabChange={onChange} />);
    const list = container.querySelector('[role="tablist"]');
    expect(list?.classList.contains('cp82-switcher')).toBe(true);
    expect(list?.querySelectorAll('button')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: 'Courses' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: 'Top 100' })).toHaveAttribute('aria-selected', 'false');
    fireEvent.click(screen.getByRole('tab', { name: 'Top 100' }));
    expect(onChange).toHaveBeenCalledWith('top100');
  });
  it('marks only the docked switcher and preserves the Top 100 gap reserve', () => {
    const { container, rerender } = render(<CoursesShellTabs docked activeTab="top100" onTabChange={() => {}} />);
    expect(container.querySelector('.cp82-switcher')).toHaveAttribute('data-docked', 'true');
    rerender(<CoursesShellTabs activeTab="top100" onTabChange={() => {}} />);
    expect(container.querySelector('[data-courses-controls="in-place"]')).toHaveStyle({ paddingBottom: '8px' });
  });
  it('renders the place kicker, an h1 with no rank (Brief 214) and singular rating venue', async () => {
    renderHero();
    expect(await screen.findByText('KENT · ENGLAND')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 }).querySelector('[data-ct118-rank]')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).not.toContain('#');
    expect(screen.getByText('Championship')).toBeInTheDocument();
    expect(screen.getByText('Rated 8.4 by 1 golfer')).toBeInTheDocument();
  });
  it('settles without a kicker when the place read fails', async () => {
    mocks.placeError = { message: 'unavailable' };
    renderHero();
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByText('KENT · ENGLAND')).not.toBeInTheDocument();
  });
  it('shows the shared record glass when rounded gross matches', async () => {
    mocks.fact = fact('course_record', { record_gross: 68 });
    mocks.holders = [holder()];
    renderHero();
    expect(await screen.findByText('Lowest gross')).toBeInTheDocument();
    expect(document.querySelector('[data-hero-course-record]')).toBeInTheDocument();
    expect(mocks.track).toHaveBeenCalledWith('hero_fact_shown', expect.objectContaining({ fact_kind: 'course_record' }));
  });
  it('hides the record glass on a gross mismatch with no crown fallback', async () => {
    mocks.fact = fact('course_record', { record_gross: 67 });
    mocks.holders = [holder()];
    renderHero();
    await screen.findByRole('heading', { level: 1 });
    expect(document.querySelector('[data-hero-course-record]')).not.toBeInTheDocument();
    expect(document.querySelector('[data-ct118-fact]')).not.toBeInTheDocument();
  });
  it('uses the shared viewer-owned amber record state', async () => {
    mocks.fact = fact('course_record', { record_gross: 68 });
    mocks.holders = [holder('viewer')];
    renderHero();
    await screen.findByText('Lowest gross');
    expect(document.querySelector('[data-hero-course-record]')).toHaveAttribute('data-record-mine', 'true');
  });
  it('renders the hardest-hole glass and analytics', async () => {
    mocks.fact = fact('hardest_hole', { hole_no: 7, hole_over: 0.56 });
    renderHero();
    expect(await screen.findByText('Hardest hole')).toBeInTheDocument();
    expect(document.querySelector('[data-ct118-fact="hardest_hole"]')).toHaveTextContent('The 7th');
    expect(document.querySelector('[data-ct118-fact="hardest_hole"]')).toHaveTextContent('+0.6');
    expect(mocks.track).toHaveBeenCalledWith('hero_fact_shown', expect.objectContaining({ fact_kind: 'hardest_hole' }));
  });
  it('renders over-par, under-par and level glasses through one component', async () => {
    mocks.fact = fact('over_par', { avg_over_par: -1.5 });
    const { unmount } = renderHero();
    expect(await screen.findByText('Under par on average')).toBeInTheDocument();
    expect(document.querySelector('[data-ct118-fact="over_par"]')).toHaveTextContent('−1.5');
    unmount();
    mocks.fact = fact('over_par', { avg_over_par: -0.01 });
    renderHero();
    expect(await screen.findByText('Level par on average')).toBeInTheDocument();
    expect(document.querySelector('[data-ct118-fact="over_par"]')).toHaveTextContent('E');
  });
  it('renders no glass without a fact', async () => {
    renderHero();
    await screen.findByRole('heading', { level: 1 });
    expect(document.querySelector('.ov48-glass')).not.toBeInTheDocument();
  });
  it('draws only the three hero text bones while loading', () => {
    mocks.hero = null;
    mocks.heroLoading = true;
    const { container } = renderHero();
    expect(container.querySelectorAll('[data-ct118-hero-bones] > *')).toHaveLength(3);
    expect(container.querySelector('.ov48-glass')).not.toBeInTheDocument();
  });
});

describe('Brief 118 section, colour and locale wiring', () => {
  // Brief 206 §1.1: Picked for you has no head; the other sections keep Head86.
  it('uses Head86 on every section except the headless Picked for you block and the Ten\'s own band head', () => {
    const who = source('src/components/courses/browse/WhoPlayingSection.tsx');
    expect(who).not.toContain('<Head86');
    expect(who).not.toContain('data-ct118-lead');
    for (const file of ['LatestHolesSection.tsx', 'LatestReviewsSection.tsx', 'CoursesPeopleRail.tsx']) expect(source(`src/components/courses/browse/${file}`)).toContain('<Head86');
    // Brief 222 §2: the Ten's eyebrow sits on its own line above the title-and-switch row, so it draws its own head.
    expect(source('src/components/courses/browse/ClbhouzTenSection.tsx')).toContain('<div className="ten222-head" data-ov48-head>');
  });
  it('keeps See all as a native Head86 meta button and the cohort switch beside the Ten\'s title', () => {
    expect(source('src/components/courses/browse/RegionRails.tsx')).toContain('className="ct118-head-button" data-rail-see-all');
    expect(source('src/components/courses/browse/ClbhouzTenSection.tsx')).toContain('<h2 className="ten222-title">{tenTitle(cohort)}</h2>{cohortSwitch}</div>');
  });
  it('uses local 34px shells with visible-line-safe head bones', () => {
    const shells = source('src/components/courses/browse/sectionShells.tsx');
    expect(shells).toContain('function Head118Shell');
    expect(shells).toContain("padding: '0 20px'");
    expect(shells).toContain('width: 72, height: 11');
    expect(shells).toContain("width: 180, maxWidth: '70%', height: 21");
  });
  it('changes only the four ten movement tokens to the signed-off colours', () => {
    const css = source('src/styles/clbhouz-ten.css');
    expect(css).toContain('--ten-up:#3DDC97; --ten-down:#F0544A; --ten-sheet-up:#3DDC97; --ten-sheet-down:#F0544A;');
  });
  it('copies each singular count sentence from its own plural text', () => {
    for (const locale of ['en', 'en-XA', 'de', 'es', 'ja', 'ko']) {
      const json = JSON.parse(source(`src/locales/${locale}/courses.json`));
      expect(json.statBrowse.countAll_one).toBe(json.statBrowse.countAll_other);
      expect(json.statBrowse.countCountry_one).toBe(json.statBrowse.countCountry_other);
    }
  });
  it('makes record figures ink and restricts amber to data-mine', () => {
    const card = source('src/components/courses/courseListCard.css');
    const row = source('src/components/courses/courseListView.css');
    expect(card).toContain('.course-list-figure[data-tone="record"] {color:var(--course-list-ink)}');
    expect(card).toContain('.course-list-record[data-mine] .course-list-holder-name,.course-list-record[data-mine] .course-list-gross {color:#F7931E}');
    expect(row).toContain('.course-list-row-figure[data-tone="record"] {color:var(--course-list-ink)}');
    expect(row).toContain('.course-list-row-figure[data-tone="mine"] {color:#F7931E}');
  });
  it('wires the deliberate shared record colour into Top 100 cards', () => {
    const top = source('src/components/courses/Top100CoursesHubPanel.tsx');
    expect(top).toContain('viewerId={user?.id}');
    expect(top).toContain('recordMine={holders.map.get(course.id)?.holderId === user?.id}');
  });
  it('wires divider, revealed holders and the directory floor to revealed rows', () => {
    const stat = source('src/components/courses/StatBrowse.tsx');
    expect(stat).toContain('data-ct118-divider');
    expect(stat).toContain('lens === \'rated\' ? visibleRows : rows');
    expect(stat).toContain('!isLoading && visibleRows.length >= filteredRows.length');
    expect(stat).toContain('setRevealCount((count) => count + STAT_BROWSE_PAGE_SIZE)');
  });
});

describe('Brief 118 rated fetching and enrichment', () => {
  it('requests one rated page with p_limit 1000 and p_offset 0', async () => {
    mocks.browseRows = browseRows(12, 12);
    const { result } = renderHook(() => useStatBrowseList({ lens: 'rated', country: null, region: null }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mocks.rpcCalls[0]).toEqual({ name: 'get_stat_browse_courses', args: { p_lens: 'rated', p_country: null, p_region: null, p_limit: 1000, p_offset: 0 } });
    expect(result.current.rows).toHaveLength(12);
    act(() => result.current.loadMore());
    expect(mocks.rpcCalls).toHaveLength(1);
  });
  it('keeps server paging for non-rated lenses', async () => {
    mocks.browseRows = browseRows(20, 20);
    const { result } = renderHook(() => useStatBrowseList({ lens: 'played', country: null, region: null }));
    await waitFor(() => expect(result.current.rows).toHaveLength(10));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.rows).toHaveLength(20));
    expect(mocks.rpcCalls.map((call) => call.args)).toEqual([
      { p_lens: 'played', p_country: null, p_region: null, p_limit: 10, p_offset: 0 },
      { p_lens: 'played', p_country: null, p_region: null, p_limit: 10, p_offset: 10 },
    ]);
  });
  it('chunks both enrichment reads into 100 course ids', async () => {
    mocks.browseRows = browseRows(205, 205);
    const { result } = renderHook(() => useStatBrowseList({ lens: 'rated', country: null, region: null }));
    await waitFor(() => expect(result.current.rows).toHaveLength(205));
    expect(mocks.enrichmentIds.map((ids) => ids.length)).toEqual([100, 100, 100, 100, 5, 5]);
    expect(mocks.enrichmentIds.every((ids) => ids.length <= 100)).toBe(true);
  });
});
