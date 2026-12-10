import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import tourhub from '../../src/locales/en/tourhub.json';

let statRows: Array<{ player_id: string; fedex_points: number | null; updated_at: string | null }> = [];
vi.mock('@/integrations/supabase/client', () => {
  const builder = () => {
    const b: Record<string, unknown> = {};
    const chain = () => b;
    Object.assign(b, { select: chain, order: chain, ilike: chain, in: chain, gte: chain, lte: chain, eq: chain,
      limit: () => Promise.resolve({ data: statRows, error: null }) });
    return b;
  };
  return { supabase: { from: () => builder() } };
});
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));

import { pgaCupDecider, pgaPointsAnchor, type RecapSeasonEvent } from '@/features/tourhub/components/overview-v3/seasonRecapRules';
import { freshPgaStandings, type SeasonRecapData } from '@/features/tourhub/components/overview-v3/useSeasonRecap';
import { HybridRecapPhoto } from '@/features/tourhub/components/overview-v3/OverviewHybridRecap';
import type { HeroSlide } from '@/features/tourhub/hooks/useHeroCarouselData';

const i18n = i18next.createInstance();
i18n.use(initReactI18next).init({ lng: 'en', ns: ['tourhub'], defaultNS: 'tourhub', resources: { en: { tourhub } }, interpolation: { escapeValue: false } });

const ev = (name: string, endDate: string, points: number | null, winnerId: string | null = null): RecapSeasonEvent => ({ name, endDate, points, winnerId });

describe('pgaPointsAnchor', () => {
  it('(a) latest event with points wins over an unofficial pointless final', () => {
    expect(pgaPointsAnchor([ev('RSM Classic', '2026-11-23', 500), ev('Hero World Challenge', '2026-12-06', null)], '2026-12-06')).toBe('2026-11-23');
  });
  it('(b) no points: the TOUR Championship end', () => {
    expect(pgaPointsAnchor([ev('TOUR Championship', '2026-08-23', null), ev('Hero World Challenge', '2026-12-06', null)], '2026-12-06')).toBe('2026-08-23');
  });
  it('(c) neither: finalEnd', () => {
    expect(pgaPointsAnchor([ev('Hero World Challenge', '2026-12-06', 0)], '2026-12-06')).toBe('2026-12-06');
  });
});

describe('pgaCupDecider', () => {
  it('(d) returns the TOUR Championship with a winner, else null', () => {
    const tc = ev('TOUR Championship', '2026-08-23', 2000, 'w1');
    expect(pgaCupDecider([ev('RSM Classic', '2026-11-23', 500, 'x'), tc])).toBe(tc);
    expect(pgaCupDecider([ev('TOUR Championship', '2026-08-23', 2000, null)])).toBeNull();
    expect(pgaCupDecider([ev('RSM Classic', '2026-11-23', 500, 'x')])).toBeNull();
  });
});

describe('freshPgaStandings against the anchor', () => {
  it('(e) fresh against the points anchor, stale against the final event', async () => {
    statRows = [{ player_id: 'a', fedex_points: 4986, updated_at: '2026-12-04T06:35:00Z' }];
    expect((await freshPgaStandings('season-1', '2026-11-23'))?.rows.length).toBe(1);
    expect(await freshPgaStandings('season-1', '2026-12-06')).toBeNull();
  });
});

const slide = (tourSlug: string): HeroSlide => ({ type: 'completed', tournament: {
  id: 't1', tourSlug, seasonYear: 2026, name: 'Final event', status: 'closed', startDate: '2026-12-03', endDate: '2026-12-06', venueName: 'Venue',
} as unknown as HeroSlide['tournament'] });
const data = (champion: SeasonRecapData['champion']): SeasonRecapData => ({
  events: 40, winners: 30, maxWins: 3, mostWinsSurname: null, tiedLeaders: 1,
  standings: [{ position: 1, name: 'Player B', points: 4986, playerId: 'b' }],
  standingsSource: { table: 'sr_player_statistics', date: '2026-12-04' }, cardLine: null, cardEarners: [], champion,
});
const show = (tour: string, d: SeasonRecapData) => render(<I18nextProvider i18n={i18n}><QueryClientProvider client={new QueryClient()}><MemoryRouter>
  <HybridRecapPhoto slide={slide(tour)} state={'completed' as never} data={d} now={new Date('2026-12-10T12:00:00Z')} onOpen={() => {}} />
</MemoryRouter></QueryClientProvider></I18nextProvider>);

describe('(f) HybridRecapPhoto champion', () => {
  it('pga shows the TOUR Championship winner, not the points leader', () => {
    show('pga', data({ name: 'Player A' }));
    expect(screen.getByText('FEDEXCUP CHAMPION')).toBeTruthy();
    expect(screen.getByText('Player A')).toBeTruthy();
    expect(screen.queryByText('Player B')).toBeNull();
  });
  it('pga without a champion falls back to the season card', () => {
    show('pga', data(null));
    expect(screen.getByText('THE 2026 SEASON')).toBeTruthy();
  });
  it('euro still shows standings[0]', () => {
    show('euro', data(null));
    expect(screen.getByText('Player B')).toBeTruthy();
  });
});
