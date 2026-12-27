import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import type { Newsroom } from '@/features/admin/hooks/useContentDesk';

const h = vi.hoisted(() => ({ rows: [] as BigOnesEvent[], photos: new Map<string, string | null>(), ready: vi.fn(), order: false, newsroom: null as Newsroom | null, lens: 'euro', queryError: false, venueMode: false }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(), rpc: vi.fn() } }));
vi.mock('@tanstack/react-query', async orig => ({ ...(await orig<typeof import('@tanstack/react-query')>()), useQuery: (o: { queryKey: readonly unknown[] }) => ({ data: h.venueMode ? (o.queryKey[0] === 'admin-venue-mapping' ? [{ venueName: 'Stonebridge Country Club', city: null, state: 'IL', country: 'USA', tournaments: 1, nextEvent: null, lastEvent: null, status: 'fuzzy', mappedCourseName: null, mappedCourseId: 'old' }] : [{ id: 'other', name: 'Stonebridge Florida', sub_country: 'Florida', country: 'USA', region: null }]) : h.rows, isSuccess: true, isFetched: true, status: h.queryError ? 'error' : 'success', isError: h.queryError, isLoading: false, isPending: false }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: h.photos, isSuccess: true, isFetched: true, status: 'success', isError: false, isLoading: false }) }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ selectedTourSlug: h.lens, setAppliedTourSlug: vi.fn() }) }));
vi.mock('@/components/courses/browse/PageLoadGate', async orig => ({ ...(await orig<typeof import('@/components/courses/browse/PageLoadGate')>()), PageLoadGate: ({ children }: { children: ReactNode }) => children, useSectionReady: h.ready, usePageRevealed: () => false }));
vi.mock('@/features/tourhub/components/overview-v3/OverviewHero', () => ({ OverviewHero: () => <div data-order="hero" /> }));
vi.mock('@/features/tourhub/overview/sections/AlsoThisWeek', () => ({ AlsoThisWeek: () => <div data-order="week" /> }));
vi.mock('@/features/tourhub/components/overview-v3/ComingUpSlot', () => ({ ComingUpSlot: () => <div data-order="coming-up" /> }));
vi.mock('@/features/tourhub/overview/sections/WorldRankings', () => ({ WorldRankings: () => <div data-order="rankings" /> }));
vi.mock('@/hooks/useNetworkStatus', () => ({ useNetworkStatus: () => ({ isOnline: true }) }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/chrome/StickySafeAreaScrim', () => ({ StickySafeAreaScrim: () => null, useStickySafeAreaState: () => ({ sentinelRef: () => {}, stuck: false }) }));
vi.mock('@/features/admin/hooks/useContentDesk', async orig => ({ ...(await orig<typeof import('@/features/admin/hooks/useContentDesk')>()), useNewsroom: () => ({ data: h.newsroom }) }));
vi.mock('@/features/admin/components/amateur/AmateurNewsTab', () => ({ AmateurStoryEditorHost: () => null }));
vi.mock('@/features/admin/components/content/StorySection', () => ({ default: () => null }));

import { bigOnesCandidates, bigOnesLens, bigOnesWhen, isBigOne, londonCalendarDate, selectBigOnes, type BigOnesEvent } from '@/features/tourhub/overview/sections/bigOnesRules';
import { displayEventName } from '@/features/tourhub/overview/sections/ComingUp';
import { OverviewBigOnes } from '@/features/tourhub/overview/sections/OverviewBigOnes';
import { OverviewPageV3 } from '@/features/tourhub/components/tabs/OverviewPageV3';
import VenueMappingPage, { venueStatus, venueLinkFilter } from '@/features/admin/pages/VenueMappingPage';
import { venueGeographyNote } from '@/lib/tourhub/venueGeography';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EMPTY_OVERVIEW_SHAPE, readOverviewShape, TourOverviewShell, TOUR_OVERVIEW_GATE_IDS } from '@/features/tourhub/components/overview-v3/overviewShells';
import { readOverviewShape as readLaunchShape, TourOverviewShell as LaunchShell } from '@/components/skeletons/tourOverviewSkeletonShell';
import NewsroomSection from '@/features/admin/components/content/NewsroomSection';

let sequence = 0;
const event = (name: string, tour = 'EURO', date = '2027-04-08'): BigOnesEvent => ({ id: `t${++sequence}`, name, start_date: date, end_date: date.slice(0, 8) + '12', status: 'scheduled', golf_course_id: `c${sequence}`, venue_name: null, season: { tour_name: tour, year: 2027 } });
const photos = (rows: BigOnesEvent[]) => new Map(rows.map(row => [row.id, '/photo.jpg']));
function Location() { const l = useLocation(); return <output data-testid="location">{l.pathname}{l.search}</output>; }
const mount = (node = <OverviewBigOnes />) => render(<MemoryRouter>{node}<Location /></MemoryRouter>);
beforeEach(() => { vi.clearAllMocks(); sequence = 0; h.rows = []; h.photos = new Map(); h.lens = 'euro'; h.queryError = false; h.newsroom = null; h.venueMode = false; });
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });

describe('Brief 256 big-one rules', () => {
  it('DP World includes six named events but not BMW Australian PGA', () => {
    const names = ['Masters Tournament', 'U.S. Open', 'The Open Championship', 'Ryder Cup', 'BMW PGA Championship', 'DP World Tour Championship, Dubai'];
    expect(names.every(name => isBigOne(event(name), 'euro'))).toBe(true);
    expect(isBigOne(event('BMW Australian PGA Championship'), 'euro')).toBe(false);
  });
  it('PGA takes majors from EURO and Players only from its own season', () => {
    expect(isBigOne(event('PGA Championship'), 'pga')).toBe(true);
    expect(isBigOne(event('The Players Championship', 'PGA'), 'pga')).toBe(true);
    expect(isBigOne(event('The Players Championship'), 'pga')).toBe(false);
  });
  it('LPGA takes five women’s majors plus CME', () => {
    expect(['The Chevron Championship', "U.S. Women's Open", "KPMG Women's PGA Championship", 'The Amundi Evian Championship', "AIG Women's Open", 'CME Group Tour Championship'].every(name => isBigOne(event(name, 'LPGA'), 'lpga'))).toBe(true);
    expect(isBigOne(event('Masters Tournament'), 'lpga')).toBe(false);
  });
  it('Champions takes the senior list only from its own season', () => {
    const names = ['Senior PGA Championship', 'Regions Tradition', 'U.S. Senior Open', 'Senior Players Championship', 'Senior Open', 'Charles Schwab Cup Championship'];
    expect(names.every(name => isBigOne(event(name, 'CHAMP'), 'champ'))).toBe(true);
    expect(isBigOne(event(names[0]), 'champ')).toBe(false);
  });
  it('all tours takes both major sets and three cups but not Players', () => {
    expect(['Masters Tournament', "U.S. Women's Open", 'Ryder Cup', 'Presidents Cup', 'Solheim Cup'].every(name => isBigOne(event(name), 'all'))).toBe(true);
    expect(isBigOne(event('The Players Championship', 'PGA'), 'all')).toBe(false);
  });
  it('deduplicates normalized name/date keeping the first', () => {
    const rows = [event('Masters Tournament'), event(' masters tournament ', 'PGA')];
    expect(bigOnesCandidates(rows, 'all', '2027-01-01').big.map(row => row.id)).toEqual([rows[0].id]);
  });
  it('drops cancelled, expired and retired-tour events', () => {
    const rows = [{ ...event('Masters Tournament'), status: 'cancelled' }, event('Masters Tournament', 'EURO', '2026-04-08'), event('Masters Tournament', 'LIV')];
    expect(bigOnesCandidates(rows, 'all', '2027-01-01').photos).toEqual([]);
  });
  it('skips missing courses and photos before capping', () => {
    const rows = [event('Masters Tournament'), { ...event('U.S. Open'), golf_course_id: null }, event('The Open Championship')];
    expect(selectBigOnes(rows, 'euro', '2027-01-01', new Map([[rows[0].id, '/photo.jpg']])).cards.map(row => row.id)).toEqual([rows[0].id]);
  });
  it('shows every big one in the season, with no cap', () => {
    const rows = Array.from({ length: 8 }, (_, i) => event('Masters Tournament', 'EURO', `2027-0${i + 1}-08`));
    expect(selectBigOnes(rows, 'euro', '2027-01-01', photos(rows)).cards).toHaveLength(8);
    expect(selectBigOnes(rows, 'euro', '2027-01-01', photos(rows)).state).toBe('big');
  });
  it('fewer than three tops up to six in date order from the same tour', () => {
    const rows = [event('Korn Ferry Tour Championship', 'PGAD', '2027-10-08'), ...Array.from({ length: 7 }, (_, i) => event(`Next ${i}`, 'PGAD', `2027-0${i + 1}-08`)), event('Foreign', 'EURO', '2027-01-01')];
    const result = selectBigOnes(rows, 'pgad', '2027-01-01', photos(rows));
    expect(result.state).toBe('road'); expect(result.cards).toHaveLength(6);
    expect(result.cards.map(row => row.name)).toEqual(['Next 0', 'Next 1', 'Next 2', 'Next 3', 'Next 4', 'Korn Ferry Tour Championship']);
  });
  it('photo batch includes big candidates and at most twelve next events', () => {
    const rows = Array.from({ length: 20 }, (_, i) => event(`Next ${i}`, 'EURO', '2027-01-08'));
    expect(bigOnesCandidates(rows, 'euro', '2027-01-01').photos).toHaveLength(12);
  });
  it.each(['all', 'major', null])('normalises %s to all tours', lens => expect(bigOnesLens(lens)).toBe('all'));
  it('month has no year, and THIS WEEK includes both boundary days', () => {
    const row = event('Masters Tournament');
    expect(bigOnesWhen(row, '2027-04-07')).toBe('APRIL');
    expect(bigOnesWhen(row, '2027-04-08')).toBe('THIS WEEK');
    expect(bigOnesWhen(row, '2027-04-12')).toBe('THIS WEEK');
  });
  it('London calendar day handles summer midnight and names use Coming up’s rule', () => {
    expect(londonCalendarDate(new Date('2027-06-01T23:30:00Z'))).toBe('2027-06-02');
    expect(displayEventName('U.S. Open presented by Sponsor')).toBe('U.S. Open');
  });
});
describe('Brief 256 rendered rail and readiness', () => {
  const populate = () => { h.rows = ['Masters Tournament', 'U.S. Open', 'The Open Championship'].map(name => event(name)); h.photos = photos(h.rows); };
  it('renders nothing with no cards', () => { const { container } = mount(); expect(container.querySelector('section')).toBeNull(); expect(h.ready).toHaveBeenCalledWith('bigOnes', true); });
  it('renders nothing on a failed read even with stale rows', () => { populate(); h.queryError = true; const { container } = mount(); expect(container.querySelector('section')).toBeNull(); });
  it('renders the heading and N cards with displayEventName', () => {
    populate(); h.rows[0].name += ' presented by Sponsor'; const { container } = mount();
    expect(container.querySelector('[data-overview-head]')).not.toBeNull();
    expect(container.querySelectorAll('[data-big-ones-card]')).toHaveLength(3);
    expect(container.querySelector('.big-ones-name')?.textContent).toBe('Masters Tournament');
  });
  it('tap navigates to the linked course', () => { populate(); mount(); fireEvent.click(screen.getByRole('button', { name: /^Masters Tournament$/ })); expect(screen.getByTestId('location').textContent).toBe(`/courses/${h.rows[0].golf_course_id}`); });
  it('swipe scroll suppresses the subsequent pointer click', () => {
    populate(); const { container } = mount(); const card = screen.getByRole('button', { name: /^Masters Tournament$/ });
    fireEvent.pointerDown(card, { clientX: 100, clientY: 0 });
    const rail = container.querySelector('.big-ones-rail')!; rail.scrollLeft = 278; fireEvent.scroll(rail); fireEvent.click(card, { detail: 1 });
    expect(screen.getByTestId('location').textContent).toBe('/');
    expect(container.querySelectorAll('.big-ones-dots [data-active="true"]')).toHaveLength(1);
  });
  it('no press styles or classes contain transform/scale', () => {
    populate(); const { container } = mount();
    for (const node of container.querySelectorAll('[data-overview-band="bigOnes"] *')) expect(`${node.getAttribute('style')} ${node.className}`).not.toMatch(/(?<![\w-])transform\s*:|scale[(-]/);
    expect(readFileSync('src/features/tourhub/overview/sections/bigOnes.css', 'utf8')).not.toMatch(/scale\(|(?<![\w-])transform\s*:/);
  });
  it('reports bigOnes ready on the first image error', () => { populate(); const { container } = mount(); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', false); fireEvent.error(container.querySelector('img')!); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', true); });
  it('reports ready after the four-second ceiling, not before', () => { vi.useFakeTimers(); populate(); mount(); act(() => vi.advanceTimersByTime(3999)); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', false); act(() => vi.advanceTimersByTime(1)); expect(h.ready).toHaveBeenLastCalledWith('bigOnes', true); });
  it('page order is hero week coming-up bigOnes rankings with no News', () => {
    populate(); const { container } = mount(<OverviewPageV3 />);
    expect([...container.querySelectorAll('[data-order], [data-overview-band="bigOnes"]')].map(node => node.getAttribute('data-order') ?? 'bigOnes')).toEqual(['hero', 'week', 'coming-up', 'bigOnes', 'rankings']);
    expect(container.querySelector('[data-order="news"]')).toBeNull();
    expect(TOUR_OVERVIEW_GATE_IDS).toEqual(['hero', 'bigOnes', 'alsoThisWeek', 'comingUp', 'rankings']);
  });
});
describe('Brief 256 navigation and Newsroom', () => {
  it('gate ids match the five reporting sections', () => {
    expect(TOUR_OVERVIEW_GATE_IDS).toEqual(['hero', 'bigOnes', 'alsoThisWeek', 'comingUp', 'rankings']);
  });
  it('both navigation tables omit News and old paths redirect', () => {
    for (const path of ['src/features/chrome-v2/TourGlance.tsx', 'src/features/tourhub/components/TourSideMenu.tsx']) expect(readFileSync(path, 'utf8')).not.toMatch(/id: 'news'/);
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain('<Route path="/tour/news" element={<Navigate to="/tourhub" replace />} />');
    expect(app).toContain('<Route path="/tour/news/:slug" element={<Navigate to="/tourhub" replace />} />');
    const main = readFileSync('src/features/tourhub/pages/TourHubMainPage.tsx', 'utf8');
    expect(main).toContain("next.delete('tab')"); expect(main).not.toContain("case 'news'");
  });
  it('Newsroom filters both lists and cadence to amateur', () => {
    const item = (kind: 'tour' | 'amateur') => ({ id: kind, kind, slug: kind, kicker: null, categories: null, headline: `${kind} item`, published_at: '2026-12-26T12:00:00Z', updated_at: '2026-12-26T12:00:00Z', checks: [], state: 'draft' as const, publish_at: null, faults: null, blocks: null, readers: null, views: null, avg_read_secs: null, est_read_secs: null, through: null });
    h.newsroom = { week_start: '2026-12-21', week: [], readers_7d: null, active_7d: null, avg_read_secs_30d: null, avg_through: null, live: { tour: 0, amateur: 0 }, stories: [item('tour'), item('amateur')], queue: [item('tour'), item('amateur')] };
    const { container } = mount(<NewsroomSection />);
    expect(container.querySelector('[data-cadence="amateur"]')).not.toBeNull(); expect(container.querySelector('[data-cadence="tour"]')).toBeNull();
    expect(container.querySelector('[data-create="tour"]')).toBeNull(); expect(container.textContent).not.toContain('tour item');
    expect(container.querySelectorAll('[data-beat-chips] button')).toHaveLength(2);
  });
});
describe('Brief 256 venue safety', () => {
  it.each([
    [{ source: 'manual', golf_course_id: 'a' }, 0, 2, 'mapped'],
    [{ source: 'manual', golf_course_id: null }, 2, 2, 'no_match'],
    [{ source: 'exact', golf_course_id: 'a' }, 2, 2, 'mapped'],
    [{ source: 'exact', golf_course_id: 'a' }, 0, 2, 'fuzzy'],
    [null, 0, 2, 'unmapped'],
    [null, 0, 0, 'unmapped'],
  ] as const)('status %# follows manual/link authority', (map, linked, total, status) => expect(venueStatus(map, linked, total)).toBe(status));
  it('Link confirmation includes the picked course geography disagreement', () => {
    h.venueMode = true;
    mount(<QueryClientProvider client={new QueryClient()}><VenueMappingPage /></QueryClientProvider>);
    fireEvent.click(screen.getByRole('button', { name: /Stonebridge Country Club/ }));
    fireEvent.click(screen.getByRole('button', { name: /Stonebridge Florida/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Link venue to course' }));
    const note = venueGeographyNote({ country: 'USA', state: 'IL' }, { sub_country: 'Florida' });
    expect(screen.getByRole('dialog', { name: 'Link to Stonebridge Florida?' }).textContent).toContain(`Tournaments set to another course keep it. ${note}`);
  });
  it('link filter updates null/old-match only, not a third course', () => {
    const filter = venueLinkFilter('old-course');
    const matches = (course: string | null) => filter.split(',').some(term => term === 'golf_course_id.is.null' ? course === null : course === term.slice('golf_course_id.eq.'.length));
    expect(matches(null)).toBe(true); expect(matches('old-course')).toBe(true); expect(matches('black-course')).toBe(false);
    expect(venueLinkFilter(null)).toBe('golf_course_id.is.null');
    expect(readFileSync('src/features/admin/pages/VenueMappingPage.tsx', 'utf8')).toContain('.or(venueLinkFilter(venue.mappedCourseId))');
  });
});
describe('Brief 256 v5 skeleton compatibility', () => {
  it.each([TourOverviewShell, LaunchShell])('draws the bigOnes shell after Coming up', Shell => {
    const { container } = mount(<Shell shape={{ ...EMPTY_OVERVIEW_SHAPE, bigOnes: true, hybridComingRows: 2 }} />);
    const band = container.querySelector('[data-tour-shell="bigOnes"]')!;
    expect(band.previousElementSibling).toHaveAttribute('data-tour-shell', 'comingUp');
    expect(band.querySelectorAll('[style*="380"]')).toHaveLength(2);
  });
  it.each([readOverviewShape, readLaunchShape])('accepts a stored v5 shape without bigOnes as false', read => {
    const { bigOnes: _ignored, ...shape } = EMPTY_OVERVIEW_SHAPE;
    localStorage.setItem('tour-overview-shape:v5:all', JSON.stringify({ ...shape, boardRows: 3, at: Date.now() }));
    expect(read().bigOnes).toBe(false); expect(read().boardRows).toBe(3);
  });
});