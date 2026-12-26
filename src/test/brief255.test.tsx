/** Brief 255: one-off review closure; all Brief 213 rules stay unchanged. */
import React from 'react';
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
import { closedEarly } from '@/features/tourhub/components/overview-v3/seasonRecapRules';

const i18n = createInstance();
await i18n.use(initReactI18next).init({ lng: 'en', fallbackLng: 'en', resources: { en: { tourhub: en } }, interpolation: { escapeValue: false }, initAsync: false });
const at = (d: string) => new Date(`${d}T00:00:00Z`);
function tournament(extra: Partial<HeroTournament> = {}): HeroTournament {
  return { id: 'final', name: 'DP World Tour Championship', status: 'closed', startDate: '2026-11-12', endDate: '2026-11-15', venueName: 'Jumeirah Golf Estates', venueCourseName: null, venueCity: null, venueState: null, venueCountry: null, venuePar: null, venueYardage: null, purse: null, winningShare: null, currency: null, tourSlug: 'euro', tourName: 'DP World Tour', seasonYear: 2026, defendingChampion: null, defendingChampionPhotoUrl: null, defendingChampionPgaTourId: null, isMajor: false, isSignature: false, eventType: 'stroke', winnerId: null, winnerName: null, winnerPhotoUrl: null, winnerHeadshotOverride: null, winnerKey: null, winnerPgaTourId: null, winnerScore: null, leaderScore: null, leaderName: null, currentRound: null, currentRoundStatus: null, ...extra } as HeroTournament;
}
const data: SeasonRecapData = { events: 42, winners: 30, maxWins: 3, mostWinsSurname: 'McIlroy', tiedLeaders: 1, standings: [{ position: 1, name: 'Rory McIlroy', points: 5044, playerId: null }, { position: 2, name: 'Eugenio Chacarra', points: 4919, playerId: null }], standingsSource: { table: 'tour_season_rankings', date: '2026-11-17' }, cardLine: null, cardEarners: [] };
function mount(node: React.ReactNode) {
  return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider></I18nextProvider>);
}
const setNow = (d: string) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(at(d)); };
beforeEach(() => { fixture.slides = []; fixture.candidates = new Map(); fixture.recap = data; db.from.mockReset(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 255 — closedEarly', () => {
  it.each([
    ['2026-12-25', false],
    ['2026-12-26', true],
    ['2027-01-05', true],
  ])('a 15 November final at %s closes early: %s', (day, expected) => {
    expect(closedEarly('2026-11-15', at(day))).toBe(expected);
  });
  it.each([
    ['2026-12-26', '2026-12-25'],
    ['2026-12-26', '2026-12-26'],
    ['2026-12-26', '2027-01-05'],
    ['2026-12-27', '2026-12-25'],
    ['2026-12-27', '2026-12-26'],
    ['2026-12-27', '2027-01-05'],
  ])('a final ending %s keeps the normal rule at %s', (end, day) => {
    expect(closedEarly(end, at(day))).toBe(false);
  });
  it.each([null, undefined, 'unreadable'])('no valid final date (%s) never closes early', end => {
    expect(closedEarly(end, at('2027-01-05'))).toBe(false);
  });
});

describe('Brief 255 — rendered overview', () => {
  function pgaSeason() {
    const last = tournament({ tourSlug: 'pga', tourName: 'PGA Tour', name: 'PGA season final', endDate: '2026-11-23' });
    const next = tournament({ id: 'next', tourSlug: 'pga', tourName: 'PGA Tour', name: 'PGA next scheduled event', status: 'scheduled', startDate: '2027-01-21', endDate: '2027-01-24', seasonYear: 2027 });
    fixture.slides = [{ type: 'completed', tournament: last }];
    fixture.candidates = new Map([['pga', { last, seasonId: 's', raceFinal: true, seasonOver: true, nextSeasonStart: next.startDate, nextEvent: next }]]);
    return next;
  }
  it('26 December: the closed review falls through to the next event upcoming state', () => {
    setNow('2026-12-26');
    const next = pgaSeason();
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-non-recap="upcoming"]')?.textContent).toBe(next.name);
    expect(container.querySelector('[data-non-recap="completed"]')).toBeNull();
    expect(container.querySelector('[data-overview-photo-state="recap"]')).toBeNull();
    expect(container.querySelector('[data-season-recap]')).toBeNull();
    expect(container.querySelector('[data-recap-next-up]')).toBeNull();
    expect(container.querySelector('[data-recap-board]')).toBeNull();
  });
  it('20 December: the same final still renders the review and Next up', () => {
    setNow('2026-12-20');
    const next = pgaSeason();
    const { container } = mount(<OverviewHero />);
    expect(container.querySelector('[data-overview-photo-state="recap"]')).not.toBeNull();
    expect(container.querySelector('[data-season-recap]')).not.toBeNull();
    expect(container.querySelector('[data-recap-next-up] .ov48-next-name')?.textContent).toBe(next.name);
    expect(container.querySelector('[data-non-recap]')).toBeNull();
  });
});
