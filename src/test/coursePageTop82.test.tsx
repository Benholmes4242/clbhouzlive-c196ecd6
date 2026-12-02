import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { CourseLegendRow } from '@/lib/gam/types';
import type { CourseTopTenStanding } from '@/components/courses/course-detail/courseTopTenRules';

const f = vi.hoisted(() => ({ holders: [] as CourseLegendRow[], line: 'Par 71 · 6,476 yds · 72.8 / 134' as string | null, entry: null as unknown }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null }) }));
vi.mock('@/hooks/useCourseRatingAggregates', () => ({ useCourseRatingAggregates: () => ({ data: { avg_overall_score: 8.64, review_count: 12 } }) }));
vi.mock('@/hooks/gam/useCourseMeta', () => ({ useCourseMeta: () => ({ data: null }) }));
vi.mock('@/hooks/feed/useCourseStatsDetail', () => ({ useCourseStatsDetail: () => ({ data: { rounds_tracked: 1707 } }) }));
vi.mock('@/components/courses/course-detail/useCourseRecordSummary', () => ({ useCourseRecordSummary: () => ({ courseRecordHolders: f.holders }) }));
vi.mock('@/components/courses/course-detail/useCourseTopTenStanding', () => ({ useCourseTopTenStanding: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/courses/course-detail/about/useHeroReferenceLine', () => ({ useHeroReferenceLine: () => f.line }));
vi.mock('@/features/chrome-v2/useIslandBackName', () => ({ useIslandBackName: () => {} }));
vi.mock('@/features/guest/guestGateStore', () => ({ setGuestCourseContext: () => {} }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/courses/course-detail/CourseAboutTab', () => ({ default: () => null }));
vi.mock('@/components/courses/course-detail/CourseReviewsTab', () => ({ default: () => null }));
vi.mock('@/components/course-media-tab/CourseMediaTabNew', () => ({ default: () => null }));
vi.mock('@/components/courses/course-detail/CourseYouTab', () => ({ default: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/course-legends/CourseLegendsDrilldown', () => ({ CourseLegendsDrilldown: () => null }));
vi.mock('@/components/feed/CourseStatsSheet', () => ({ default: () => null }));
vi.mock('@/components/courses/course-detail/you/YourRoundsSheet', () => ({ default: () => null }));
vi.mock('@/components/courses/course-detail/you/YourHolesSheet', () => ({ default: () => null }));
vi.mock('@/features/chrome-v2/IslandDock', () => ({ IslandDock: () => null }));
vi.mock('@/components/courses/browse/ClbhouzTenSheet', () => ({ ClbhouzTenSheet: ({ open }: { open: boolean }) => open ? <div data-ten-chart-open /> : null }));
vi.mock('@/components/courses/course-detail/CourseTopTenMembersSheet', () => ({ CourseTopTenMembersSheet: ({ open }: { open: boolean }) => open ? <div data-ten-members-open /> : null }));
vi.mock('@/hooks/played/usePlayedCourses', () => ({ usePlayedCourses: () => ({ userId: 'me', get: () => f.entry }) }));
vi.mock('@/hooks/played/useSetCoursePlayed', () => ({ useSetCoursePlayed: () => ({ toggle: vi.fn() }) }));
vi.mock('@/hooks/useCoursePersonalStatus', () => ({ useCoursePersonalStatus: () => ({ setWantToPlay: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }) }) }) } }));

import { CourseTitleOverlay, courseHeroKicker } from '@/components/golf-club/GolfClubView';
import { CourseTopTenStandingCard } from '@/components/courses/course-detail/CourseTopTenStandingCard';
import { CourseDetailShellTabs } from '@/features/courses/components/CourseDetailShellTabs';
import { CoursePlayedRow } from '@/features/played/CoursePlayedRow';

const css = ['../styles/tour-overview-hybrid.css', '../components/courses/course-detail/coursePageTop82.css', '../features/played/played.css']
  .map((p) => readFileSync(resolve(__dirname, p), 'utf8')).join('\n');
beforeAll(() => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); });
afterEach(() => { cleanup(); f.holders = []; f.line = 'Par 71 · 6,476 yds · 72.8 / 134'; f.entry = null; });

const holder = (name: string, id: string): CourseLegendRow => ({ category: 'lowest_gross_all_time', rank: 1, user_id: id, user_display_name: name, user_photo_url: null, user_home_club: null, value: 65, attained_at: '', is_self: false, rank_30d: null, delta: null } as CourseLegendRow);
const KENT = { id: 'c1', name: 'Sundridge Park Golf Club (East Course)', country: 'Britain & Ireland', region: 'Kent', sub_country: 'England' };
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
function hero(course: Record<string, unknown>) {
  return render(<QueryClientProvider client={qc()}><MemoryRouter initialEntries={['/courses/c1']}>
    <CourseTitleOverlay course={course as never} courseStats={{ rounds_tracked: 1707 } as never} reviewCount={0} onOpenStats={() => {}} recordHolders={f.holders} />
  </MemoryRouter></QueryClientProvider>);
}
const standing = (chart: Partial<NonNullable<CourseTopTenStanding['chart']>> | null, inTens = 2): CourseTopTenStanding => ({
  course_id: 'c1', in_tens: inTens, number_ones: 0,
  chart: chart ? { rank: 28, movement: 'new', delta: null, weeks_at_one: 0, weeks_on_chart: 1, best_rank: 28, points: 1, week_start: '', ...chart } : null,
  members: inTens ? [{ user_id: 'm1', display_name: 'A B', first_name: 'A', username: null, avatar_url: null, is_pro: false, pronoun: 'their', position: 3, is_pinned: false }] : [],
});
const tiles = (s: CourseTopTenStanding | null) => render(<CourseTopTenStandingCard courseId="c1" courseName="Sundridge Park" standing={s} rounds={1707} rating={8.64} ratingCount={12} />);

describe('Brief 82 hero text', () => {
  it('kicker reads county · nation and the hero never names the grouping', () => {
    const { container } = hero(KENT);
    expect(container.querySelector('[data-course-kicker]')?.textContent).toBe('Kent · England');
    expect(container.querySelector('[data-course-hero-text]')?.textContent).not.toMatch(/Britain & Ireland|Continental Europe/);
  });
  it('short title, and the variant leads the venue line', () => {
    const { container } = hero(KENT);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sundridge Park');
    expect(container.querySelector('[data-course-venue]')?.textContent).toBe('East Course · Par 71 · 6,476 yds · 72.8 / 134');
  });
  it('a course with no variant starts the venue line at Par', () => {
    const { container } = hero({ ...KENT, name: 'Sundridge Park Golf Club' });
    expect(container.querySelector('[data-course-venue]')?.textContent?.startsWith('Par 71')).toBe(true);
  });
  it('US course kicker is "{state} · USA"', () => {
    expect(courseHeroKicker({ country: 'USA', region: null, sub_country: 'Arkansas' })).toBe('Arkansas · USA');
    expect(courseHeroKicker({ country: 'Continental Europe', region: null, sub_country: 'France' })).toBe('France');
  });
  it('glass record keeps both names untruncated with a white figure', () => {
    f.holders = [holder('Lennon Hill', 'a'), holder('Danny Holmes', 'b')];
    const { container } = hero(KENT);
    const names = container.querySelector('[data-record-names]') as HTMLElement;
    expect(names.textContent).toBe('Lennon Hill & Danny Holmes');
    expect(getComputedStyle(names).textOverflow).not.toBe('ellipsis');
    expect(getComputedStyle(names).whiteSpace).toBe('normal');
    // jsdom cannot resolve var(): the figure takes the ov48 ink token (#F8FAFC), not gold.
    expect(container.querySelector('[data-record-figure]')?.closest('.cp82-glass')).not.toBeNull();
    expect(css).toMatch(/\.cp82-glass \.ov48-glass-figure \{ color:var\(--ov48-ink\); \}/);
    expect(css).toMatch(/--ov48-ink: #F8FAFC;/);
    expect(container.querySelector('[data-hero-course-record]')?.textContent).toContain('Lowest gross of 1,707 rounds');
  });
  it('no record → no glass card', () => {
    const { container } = hero(KENT);
    expect(container.querySelector('[data-hero-course-record]')).toBeNull();
  });
  it('the hero text block applies no blur filter', () => {
    const { container } = hero(KENT);
    const el = container.querySelector('[data-course-hero-text]') as HTMLElement;
    expect(getComputedStyle(el).filter || 'none').toBe('none');
  });
});

describe('Brief 82 buttons, tiles and switcher', () => {
  it('Played on uses the green styling', () => {
    f.entry = { course_id: 'c1', via_tick: true, via_round: false, via_rating: false, can_untick: true };
    render(<QueryClientProvider client={qc()}><MemoryRouter><CoursePlayedRow courseId="c1" courseName="Sundridge Park" /></MemoryRouter></QueryClientProvider>);
    const played = screen.getAllByRole('button').find((b) => b.getAttribute('aria-pressed') === 'true') as HTMLElement;
    const cs = getComputedStyle(played);
    expect(cs.color).toBe('rgb(61, 220, 151)');
    expect(cs.backgroundColor).toBe('rgba(61, 220, 151, 0.12)');
  });
  it('three tiles carry rounds, one-decimal rating and the lowercase clbhouz ten', () => {
    const { container } = tiles(standing({}));
    expect(container.querySelector('[data-tile="rounds"] b')?.textContent).toBe('1,707');
    expect(container.querySelector('[data-tile="rating"] b')?.textContent).toBe('8.6');
    const ten = container.querySelector('[data-tile="ten"]') as HTMLElement;
    expect(ten.querySelector('b')?.textContent).toBe('#28');
    const label = ten.querySelector('.cp82-brand') as HTMLElement;
    expect(label.textContent).toBe('clbhouz ten');
    expect(getComputedStyle(label).textTransform).toBe('none');
    fireEvent.click(ten);
    expect(container.querySelector('[data-ten-chart-open]')).not.toBeNull();
  });
  it.each([
    ['new', null, 'New this week', 'up'],
    ['up', 3, '▲3', 'up'],
    ['down', 2, '▼2', 'down'],
    ['same', 0, 'No change', 'same'],
  ] as const)('movement %s reads %s', (movement, delta, text, tone) => {
    const { container } = tiles(standing({ movement, delta }));
    const move = container.querySelector('.cp82-move') as HTMLElement;
    expect(move.textContent).toBe(text);
    expect(move.dataset.tone).toBe(tone);
  });
  it('a course not in the Ten shows a dash and still opens the chart', () => {
    const { container } = tiles(null);
    const ten = container.querySelector('[data-tile="ten"]') as HTMLElement;
    expect(ten.querySelector('b')?.textContent).toBe('–');
    fireEvent.click(ten);
    expect(container.querySelector('[data-ten-chart-open]')).not.toBeNull();
  });
  it("members' tens row is hidden at zero and opens the sheet otherwise", () => {
    expect(tiles(standing({}, 0)).container.querySelector('[data-course-ten-members]')).toBeNull();
    cleanup();
    const { container } = tiles(standing({}, 2));
    const row = container.querySelector('[data-course-ten-members]') as HTMLElement;
    expect(row.textContent).toContain("In 2 members' tens");
    fireEvent.click(row);
    expect(container.querySelector('[data-ten-members-open]')).not.toBeNull();
  });
  it('switcher has five tabs with the selected state', () => {
    const onTabChange = vi.fn();
    const { container } = render(<CourseDetailShellTabs activeTab="reviews" onTabChange={onTabChange} />);
    const tabs = container.querySelectorAll('.ov48-switcher > button');
    expect(tabs).toHaveLength(5);
    expect(Array.from(tabs).map((t) => t.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'false', 'true', 'false']);
    expect(css).toMatch(/\.ov48-switcher > button\[aria-pressed='true'\] \{ background:var\(--ov48-selected\)/);
    expect(css).toMatch(/--ov48-selected: #2a2a31;/);
    fireEvent.click(tabs[1]);
    expect(onTabChange).toHaveBeenCalledWith('you');
  });
});
