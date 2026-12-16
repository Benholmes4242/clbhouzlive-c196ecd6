/** BRIEF 213 — Season in review: finished seasons only, until halfway to the
 * next season. Rule: seasonRecapRules.ts header. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import en from '@/locales/en/tourhub.json';
import type { HeroSlide, HeroTournament } from '@/features/tourhub/hooks/useHeroCarouselData';
import type { OverviewRecapCandidate, SeasonRecapData } from '@/features/tourhub/components/overview-v3/useSeasonRecap';
import type { TourId } from '@/features/tourhub/hooks/useOverviewData';

const fixture = vi.hoisted(() => ({ slides: [] as HeroSlide[], candidates: new Map<TourId, OverviewRecapCandidate>(), recap: undefined as SeasonRecapData | undefined }));
const db = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: db.from } }));
vi.mock('@/features/tourhub/_shared/retiredPlayers', () => ({ useRetiredOnlyPlayerIds: () => new Set<string>() }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/usePickInsights', () => ({ useOurPickRecord: () => ({ data: null, isError: false, isFetched: true }), useBeatTheModel: () => ({ data: [] }), useMyPickOdds: () => ({ data: null }) }));
vi.mock('@/features/tourhub/hooks/useHeroCarouselData', async original => ({ ...await original<typeof import('@/features/tourhub/hooks/useHeroCarouselData')>(), useHeroCarouselData: () => ({ data: fixture.slides, isLoading: false, isFetched: true }) }));
vi.mock('@/features/tourhub/components/overview-v3/useOverviewFallbackSlides', async original => ({ ...await original<typeof import('@/features/tourhub/components/overview-v3/useOverviewFallbackSlides')>(), useOverviewFallbackSlides: () => ({ data: [], isLoading: false, isFetched: true }) }));
vi.mock('@/features/tourhub/components/overview-v3/useSeasonRecap', async original => ({ ...await original<typeof import('@/features/tourhub/components/overview-v3/useSeasonRecap')>(), useOverviewRecaps: () => ({ data: fixture.candidates, isFetched: true }), useSeasonRecap: () => ({ data: fixture.recap, isFetched: true }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: [], isLoading: false, isFetched: true }) }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ selectedTourSlug: 'all', selectedTournamentId: null, selectionNonce: 0, setViewingTourSlug: vi.fn(), setViewingTournamentId: vi.fn(), setViewingIsLive: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/components/overview-v3/useHeroFullBoard', () => ({ useHeroFullBoard: () => ({ open: false, onOpen: vi.fn(), onClose: vi.fn(), meta: null }) }));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: () => null }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand', () => ({ HeroBoardSection: () => null, boardPhaseFor: () => 'upcoming', shouldShowOverviewBoard: () => false }));
vi.mock('@/features/tourhub/components/overview-v3/useOverviewChampion', () => ({ OverviewChampionBlock: () => null }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHero', async original => ({ ...await original<typeof import('@/features/tourhub/components/overview-v3/HybridHero')>(), HybridHero: ({ slide }: { slide: HeroSlide }) => <div data-non-recap={slide.type}>{slide.tournament.name}</div> }));

import { OverviewHero } from '@/features/tourhub/components/overview-v3/OverviewHero';
import { HybridRecapBody, HybridRecapPhoto, HybridRecapStandings } from '@/features/tourhub/components/overview-v3/OverviewHybridRecap';
import { fetchOverviewRecapCandidates } from '@/features/tourhub/components/overview-v3/useSeasonRecap';
import { isBetweenSeasons, reviewEndsAt, isResultsHandoverOver } from '@/features/tourhub/components/overview-v3/seasonRecapRules';
import { pointsTitle } from '@/features/tourhub/components/overview-v3/heroHeadRules';
import type { HeroState } from '@/features/tourhub/components/overview-v3/HybridHero.utils';

const src = (p: string) => readFileSync(p, 'utf8');
const i18n = createInstance();
await i18n.use(initReactI18next).init({ lng: 'en', fallbackLng: 'en', resources: { en: { tourhub: en } }, interpolation: { escapeValue: false }, initAsync: false });
const at = (d: string) => new Date(`${d}T00:00:00Z`);
function tournament(extra: Partial<HeroTournament> = {}): HeroTournament {
  return { id: 'final', name: 'DP World Tour Championship', status: 'closed', startDate: '2026-11-12', endDate: '2026-11-15', venueName: 'Jumeirah Golf Estates', venueCourseName: null, venueCity: null, venueState: null, venueCountry: null, venuePar: null, venueYardage: null, purse: null, winningShare: null, currency: null, tourSlug: 'euro', tourName: 'DP World Tour', seasonYear: 2026, defendingChampion: null, defendingChampionPhotoUrl: null, defendingChampionPgaTourId: null, isMajor: false, isSignature: false, eventType: 'stroke', winnerId: null, winnerName: null, winnerPhotoUrl: null, winnerHeadshotOverride: null, winnerKey: null, winnerPgaTourId: null, winnerScore: null, leaderScore: null, leaderName: null, currentRound: null, currentRoundStatus: null, ...extra } as HeroTournament;
}
const data: SeasonRecapData = { events: 42, winners: 30, maxWins: 3, mostWinsSurname: 'McIlroy', tiedLeaders: 1, standings: [{ position: 1, name: 'Rory McIlroy', points: 5044, playerId: null }, { position: 2, name: 'Eugenio Chacarra', points: 4919, playerId: null }], standingsSource: { table: 'tour_season_rankings', date: '2026-11-17' }, cardLine: null, cardEarners: [] };
const state: HeroState = { kind: 'results', variant: 'standard', finishDate: '2026-11-15', meta: '' };
function mount(node: React.ReactNode) {
  return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider></I18nextProvider>);
}
const setNow = (d: string) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(at(d)); };
beforeEach(() => { fixture.slides = []; fixture.candidates = new Map(); fixture.recap = data; db.from.mockReset(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 213 — reviewEndsAt', () => {
  it('final ends 15 Nov, next season starts 15 Jan: the review ends on 15 Dec', () => {
    expect(reviewEndsAt('2026-11-15', '2027-01-15')?.toISOString().slice(0, 10)).toBe('2026-12-15');
  });
  it('an even gap gives the exact midpoint day', () => {
    expect(reviewEndsAt('2026-11-15', '2027-01-14')?.toISOString()).toBe('2026-12-15T00:00:00.000Z');
  });
  it('next season start not loaded: null', () => {
    expect(reviewEndsAt('2026-11-15', null)).toBeNull();
  });
  it('dates are read as UTC midnight whatever time they carry', () => {
    expect(reviewEndsAt('2026-11-15T22:00:00Z', '2027-01-15T09:00:00Z')?.toISOString().slice(0, 10)).toBe('2026-12-15');
  });
});

describe('Brief 213 — isBetweenSeasons', () => {
  it('a season that is not over never shows the review, whatever the break, race status or next season', () => {
    for (const raceFinal of [true, false]) for (const nextSeasonStart of [null, '2027-01-15', '2028-06-01']) for (const day of ['2026-11-16', '2026-11-20', '2026-12-14', '2027-06-01']) {
      expect(isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: false, raceFinal, nextSeasonStart, now: at(day) })).toBe(false);
    }
  });
  it('season over, final 15 Nov, next season 15 Jan: handover, then the review until the midpoint', () => {
    const on = (day: string) => isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: true, raceFinal: false, nextSeasonStart: '2027-01-15', now: at(day) });
    expect(on('2026-11-17')).toBe(false);
    expect(on('2026-11-20')).toBe(true);
    expect(on('2026-12-14')).toBe(true);
    expect(on('2026-12-15')).toBe(false);
    expect(on('2026-12-16')).toBe(false);
  });
  it('season over and the race final: the review shows the day after the final', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: true, raceFinal: true, nextSeasonStart: '2027-01-15', now: at('2026-11-16') })).toBe(true);
    expect(isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: true, raceFinal: false, nextSeasonStart: '2027-01-15', now: at('2026-11-16') })).toBe(false);
  });
  it('season over, next season not loaded, 60 days after the final: the review stays', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: true, raceFinal: false, nextSeasonStart: null, now: at('2027-01-14') })).toBe(true);
  });
  it('a midpoint inside the handover means no review that season', () => {
    for (let d = 15; d <= 30; d++) {
      expect(isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: true, raceFinal: false, nextSeasonStart: '2026-11-20', now: at(`2026-11-${d}`) })).toBe(false);
    }
  });
  it('the next event being near or in a new year plays no part: only the midpoint does', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, raceFinal: false, nextSeasonStart: '2027-03-01', now: at('2026-12-19') })).toBe(true);
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, raceFinal: false, nextSeasonStart: '2027-03-01', now: at('2026-12-20') })).toBe(false);
    expect(isBetweenSeasons({ lastEnd: '2026-12-20', seasonOver: true, raceFinal: false, nextSeasonStart: '2027-02-20', now: at('2027-01-05') })).toBe(true);
  });
  it('the withdrawn rules are gone from the rule', () => {
    const rules = src('src/features/tourhub/components/overview-v3/seasonRecapRules.ts');
    const body = rules.slice(rules.indexOf('export function isBetweenSeasons'), rules.indexOf('/** BRIEF 208 §3'));
    expect(body).not.toContain('RECAP_NEXT_EVENT_WINDOW_DAYS');
    expect(body).not.toContain('getUTCFullYear');
    expect(isResultsHandoverOver('2026-11-15', at('2026-11-18'))).toBe(false);
    expect(isResultsHandoverOver('2026-11-15', at('2026-11-19'))).toBe(true);
  });
});

describe('Brief 213 — the batched read', () => {
  const season = (year: number) => ({ id: `s-${year}`, tour_id: 'x', tour_name: 'DP World Tour', year });
  const row = (id: string, year: number, start: string, end: string, status: string) => ({ id, name: id, status, event_type: 'stroke', start_date: start, end_date: end, season_id: `s-${year}`, season: season(year) });
  function tourData(last: ReturnType<typeof row>, ahead: ReturnType<typeof row>[]) {
    let limits = 0;
    db.from.mockImplementation((table: string) => {
      const chain: Record<string, unknown> = {};
      for (const m of ['select', 'in', 'lte', 'gte', 'order']) chain[m] = () => chain;
      chain.limit = async () => ({ data: table === 'sr_tournaments' && limits++ === 0 ? [last] : ahead, error: null });
      chain.then = (res: (v: unknown) => unknown) => res({ data: table === 'sr_tournaments' ? ahead.filter((r) => r.season_id === last.season_id) : [], error: null });
      return chain;
    });
  }
  it('nextSeasonStart is the earliest start of a later season; cancelled events are ignored', async () => {
    tourData(row('final', 2026, '2026-11-12', '2026-11-15', 'closed'), [
      row('cancelled-opener', 2027, '2026-11-20', '2026-11-23', 'cancelled'),
      row('opener', 2027, '2026-11-26', '2026-11-29', 'scheduled'),
      row('second', 2027, '2026-12-03', '2026-12-06', 'scheduled'),
    ]);
    const c = (await fetchOverviewRecapCandidates('2026-11-18')).get('euro');
    expect(c?.seasonOver).toBe(true);
    expect(c?.nextSeasonStart).toBe('2026-11-26');
    expect(c?.nextEvent?.id).toBe('opener');
  });
  it('mid-season: no next season start from the same season, and the next scheduled event is offered', async () => {
    tourData(row('mauritius', 2027, '2026-12-10', '2026-12-13', 'closed'), [row('dubai', 2027, '2027-01-21', '2027-01-24', 'scheduled')]);
    const c = (await fetchOverviewRecapCandidates('2026-12-16')).get('euro');
    expect(c?.seasonOver).toBe(false);
    expect(c?.nextSeasonStart).toBeNull();
    expect(c?.nextEvent?.name).toBe('dubai');
  });
  it('the next-season read is one query, not one per tour', () => {
    const read = src('src/features/tourhub/components/overview-v3/useSeasonRecap.ts');
    const fn = read.slice(read.indexOf('export async function fetchOverviewRecapCandidates'), read.indexOf('export function useOverviewRecaps'));
    expect(fn.match(/\.from\('sr_tournaments'\)/g)?.length).toBe(3);
    expect(fn.indexOf("gte('season.year'")).toBeLessThan(fn.indexOf('for (const [tour, row] of last)'));
  });
});

describe('Brief 213 — OverviewHero', () => {
  const dubai = tournament({ id: 'dubai', name: 'Hero Dubai Desert Classic', status: 'scheduled', startDate: '2027-01-15', endDate: '2027-01-18', seasonYear: 2027 });
  it('mid-season break: no review; the stale result gives way to the next event, 30 days off', () => {
    setNow('2026-12-16');
    const last = tournament({ id: 'mauritius', name: 'AfrAsia Bank Mauritius Open', startDate: '2026-12-03', endDate: '2026-12-06', seasonYear: 2027 });
    fixture.slides = [{ type: 'completed', tournament: last }];
    fixture.candidates = new Map([['euro', { last, seasonId: 's', raceFinal: false, seasonOver: false, nextSeasonStart: null, nextEvent: dubai }]]);
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-overview-photo-state="recap"]')).toBeNull();
    expect(container.querySelector('[data-season-recap]')).toBeNull();
    expect(container.querySelector('[data-recap-board]')).toBeNull();
    expect(container.textContent).not.toContain('Season in review');
    expect(container.querySelector('[data-non-recap="upcoming"]')?.textContent).toBe(dubai.name);
    expect(container.querySelector('[data-non-recap="completed"]')).toBeNull();
  });
  it('mid-season break with the race marked final still shows no review', () => {
    setNow('2026-12-16');
    const last = tournament({ id: 'mauritius', endDate: '2026-12-06', seasonYear: 2027 });
    fixture.slides = [{ type: 'upcoming', tournament: dubai }];
    fixture.candidates = new Map([['euro', { last, seasonId: 's', raceFinal: true, seasonOver: false, nextSeasonStart: null, nextEvent: dubai }]]);
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-overview-photo-state="recap"]')).toBeNull();
    expect(container.querySelector('[data-non-recap="upcoming"]')?.textContent).toBe(dubai.name);
  });
  it('during the results handover the result keeps its place', () => {
    setNow('2026-12-08');
    const last = tournament({ id: 'mauritius', name: 'AfrAsia Bank Mauritius Open', endDate: '2026-12-06', seasonYear: 2027 });
    fixture.slides = [{ type: 'completed', tournament: last }];
    fixture.candidates = new Map([['euro', { last, seasonId: 's', raceFinal: false, seasonOver: false, nextSeasonStart: null, nextEvent: dubai }]]);
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-non-recap="completed"]')?.textContent).toBe(last.name);
  });
  it('season over, before the midpoint: the review shows, with the next event as Next up', () => {
    setNow('2026-12-14');
    const last = tournament();
    fixture.slides = [{ type: 'completed', tournament: last }];
    fixture.candidates = new Map([['euro', { last, seasonId: 's', raceFinal: false, seasonOver: true, nextSeasonStart: '2027-01-15', nextEvent: dubai }]]);
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-overview-photo-state="recap"]')).not.toBeNull();
    expect(container.querySelector('[data-season-recap]')).not.toBeNull();
    expect(container.querySelector('[data-recap-next-up] .ov48-next-name')?.textContent).toBe(dubai.name);
    expect(container.querySelector('[data-non-recap]')).toBeNull();
  });
  it('the same season after the midpoint: the upcoming state for the next season\'s first event', () => {
    setNow('2026-12-15');
    const last = tournament();
    fixture.slides = [{ type: 'completed', tournament: last }];
    fixture.candidates = new Map([['euro', { last, seasonId: 's', raceFinal: false, seasonOver: true, nextSeasonStart: '2027-01-15', nextEvent: dubai }]]);
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-overview-photo-state="recap"]')).toBeNull();
    expect(container.querySelector('[data-season-recap]')).toBeNull();
    expect(container.querySelector('[data-non-recap="upcoming"]')?.textContent).toBe(dubai.name);
  });
  it('a live event wins over everything', () => {
    setNow('2026-12-14');
    const last = tournament();
    fixture.slides = [{ type: 'live', tournament: tournament({ id: 'live', name: 'Live event', status: 'inprogress' }) }];
    fixture.candidates = new Map([['euro', { last, seasonId: 's', raceFinal: true, seasonOver: true, nextSeasonStart: '2027-01-15', nextEvent: dubai }]]);
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-non-recap="live"]')).not.toBeNull();
    expect(container.querySelector('[data-overview-photo-state="recap"]')).toBeNull();
  });
});

describe('Brief 213 — the recap always renders a finished season', () => {
  it('the photo card names the champion with the trophy and no leader wording', () => {
    const { container } = mount(<HybridRecapPhoto slide={{ type: 'completed', tournament: tournament() }} state={state} data={data} now={at('2026-12-01')} onOpen={() => {}} />);
    expect(container.textContent).toContain('Rory McIlroy');
    expect(container.textContent).toContain('The 2026 season is over');
    expect(container.textContent).not.toMatch(/LEADER|After \d+ events/);
  });
  it('the points board shows the trophy and the finished wording', () => {
    const { container } = mount(<HybridRecapStandings tour="euro" data={data} />);
    expect(container.querySelector('[data-recap-row="1"] [data-recap-trophy]')).not.toBeNull();
    expect(container.textContent).toContain('McIlroy finished 125 points clear');
    expect(container.textContent).not.toMatch(/leads by|leads the list|are level/);
  });
  it('the body carries no season-over marker', () => {
    const { container } = mount(<HybridRecapBody tour="euro" year={2026} data={data} />);
    expect(container.querySelector('[data-season-recap]')).not.toBeNull();
    expect(container.querySelector('[data-season-over]')).toBeNull();
  });
  it('pointsTitle has only the finished wording', () => {
    const keys: string[] = [];
    const t = (key: string) => { keys.push(key); return key; };
    pointsTitle(t as never, [{ name: 'A', points: 9 }, { name: 'B', points: 5 }], String);
    pointsTitle(t as never, [{ name: 'A', points: 5 }, { name: 'B', points: 5 }], String);
    pointsTitle(t as never, [{ name: 'A', points: 5 }], String);
    expect(keys).toEqual(['overview.heroHead.points.clear', 'overview.heroHead.points.level', 'overview.heroHead.points.topped']);
    expect(pointsTitle.length).toBe(3);
  });
  it('the mid-season mode is removed from the source and the wording files', () => {
    const recap = src('src/features/tourhub/components/overview-v3/OverviewHybridRecap.tsx');
    expect(recap.replace(/overview\.recap\.seasonOver/g, '')).not.toContain('seasonOver');
    expect(recap).not.toContain('leaderLabel');
    expect(recap).not.toContain('data-season-over');
    expect(src('src/features/tourhub/components/overview-v3/OverviewHero.tsx')).not.toContain('seasonOver={');
    for (const lng of ['en', 'en-XA', 'de', 'es', 'ja', 'ko']) {
      const points = JSON.parse(src(`src/locales/${lng}/tourhub.json`)).overview?.heroHead?.points ?? {};
      expect(Object.keys(points).filter((key) => /^(leading|levelNow|leads)/.test(key))).toEqual([]);
    }
  });
});
