/* Brief 75 — event switcher. Structure only; setup copied from overviewCloseTheGap. */

import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { HeroSlide } from '@/features/tourhub/hooks/useHeroCarouselData';

const f = vi.hoisted(() => ({
  slides: [] as HeroSlide[],
  rows: { future: [] as unknown[], past: [] as unknown[], players: [] as unknown[] },
  calls: [] as string[],
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  const builder = (table: string) => {
    let kind = table;
    const q: Record<string, unknown> = {};
    const chain = () => q;
    Object.assign(q, {
      select: chain, eq: chain, gte: chain, lte: chain, order: chain, limit: chain,
      in: (col: string, vals: string[]) => { if (col === 'status') kind = vals.includes('closed') ? 'past' : 'future'; return q; },
      then: (res: (v: unknown) => void) => {
        f.calls.push(kind);
        res({ data: kind === 'future' ? f.rows.future : kind === 'past' ? f.rows.past : f.rows.players, error: null });
      },
    });
    return q;
  };
  return { supabase: { from: (t: string) => builder(t) } };
});
vi.mock('@/features/tourhub/hooks/useHeroCarouselData', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/tourhub/hooks/useHeroCarouselData')>();
  return { ...actual, useHeroCarouselData: () => ({ data: f.slides, isLoading: false }) };
});
vi.mock('@/features/tourhub/components/overview-v3/useOverviewFallbackSlides', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/tourhub/components/overview-v3/useOverviewFallbackSlides')>();
  return { ...actual, useOverviewFallbackSlides: () => ({ data: [], isLoading: false }) };
});
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/context/TourSelectionContext', () => ({ useTourSelection: () => ({ selectedTourSlug: 'all', selectedTournamentId: null, selectionNonce: 0, setViewingTourSlug: vi.fn(), setViewingTournamentId: vi.fn(), setViewingIsLive: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/components/overview-v3/useHeroFullBoard', () => ({ useHeroFullBoard: () => ({ open: false, onOpen: vi.fn(), onClose: vi.fn(), meta: null }) }));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: () => null }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHero', () => ({ HybridHero: () => <div data-order="band" /> }));
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand')>();
  return { ...actual, HeroBoardSection: () => <div data-order="board" /> };
});
vi.mock('@/features/tourhub/components/overview-v3/useOverviewChampion', () => ({
  OverviewChampionBlock: ({ slide }: { slide: HeroSlide }) => (slide.type === 'completed' ? <div data-overview-champion data-order="champion" /> : null),
}));

import { OverviewHero } from '@/features/tourhub/components/overview-v3/OverviewHero';
import { fireEvent, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { eventSwitcherName, eventSwitcherPlace } from '@/features/tourhub/components/overview-v3/hybridOverviewRules';

const DAY = 86_400_000;
const iso = (d: number) => new Date(Date.now() + d * DAY).toISOString().slice(0, 10);
const up = (id: string, tourSlug: string, name: string, venueCity: string | null, venueCountry: string | null): HeroSlide => ({
  type: 'upcoming',
  tournament: { id, name, tourSlug, eventType: 'stroke', status: 'scheduled', startDate: iso(2), endDate: iso(5), venueCity, venueCountry, venueName: null, winnerId: null, winnerName: null } as HeroSlide['tournament'],
});
const mount = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><OverviewHero /></MemoryRouter>
  </QueryClientProvider>,
);
const events = () => document.querySelector('[role="group"][aria-label="Event"]');
const segs = () => Array.from(events()?.querySelectorAll('button') ?? []);
const pressed = () => segs().map(b => b.getAttribute('aria-pressed'));
const tourBtn = (i: number) => document.querySelectorAll('[aria-label="Tour"] button')[i] as HTMLElement;
const swipeLeft = () => { const fr = document.querySelector('[data-overview-hero-frame]')!; fireEvent.touchStart(fr, { touches: [{ clientX: 300 }] }); fireEvent.touchMove(fr, { touches: [{ clientX: 100 }] }); fireEvent.touchEnd(fr); };

beforeEach(() => { f.slides = [
  up('ned', 'euro', 'Nedbank Golf Challenge in honour of Gary Player', 'Sun City', 'ZA'),
  up('aus', 'euro', 'Capital.com Australian Open', 'Melbourne', 'Australia'),
  up('pga1', 'pga', 'Hero World Challenge', 'New Providence', 'Bahamas'),
]; f.rows = { future: [], past: [], players: [] }; f.calls = []; });
afterEach(cleanup);

describe('Brief 75 event switcher', () => {
  it('(a) two same-tour slides: two segments with cleaned names and places; one-event tour renders none', () => {
    mount();
    expect(events()).toBeNull(); // PGA (first in tour order) has one event
    fireEvent.click(tourBtn(2));
    expect(segs().map(b => b.querySelector('.ov48-event-name')?.textContent)).toEqual(['Nedbank Golf Challenge', 'Australian Open']);
    expect(segs().map(b => b.querySelector('.ov48-event-place')?.textContent)).toEqual(['Sun City, South Africa', 'Melbourne, Australia']);
    expect((events() as HTMLElement).style.getPropertyValue('--ov48-events')).toBe('2');
  });
  it('(b) tapping the second segment selects it; swiping moves the selection', () => {
    mount();
    fireEvent.click(tourBtn(2));
    expect(pressed()).toEqual(['true', 'false']);
    fireEvent.click(segs()[1]);
    expect(pressed()).toEqual(['false', 'true']);
    fireEvent.click(segs()[1]);
    expect(pressed()).toEqual(['false', 'true']);
    fireEvent.click(tourBtn(0)); fireEvent.click(tourBtn(2));
    expect(pressed()).toEqual(['true', 'false']);
    swipeLeft();
    expect(pressed()).toEqual(['false', 'true']);
    expect(tourBtn(2).getAttribute('aria-pressed')).toBe('true');
  });
  it('(c) switching from DP World to PGA hides the event switcher', () => {
    mount();
    fireEvent.click(tourBtn(2));
    expect(events()).not.toBeNull();
    fireEvent.click(tourBtn(0));
    expect(events()).toBeNull();
  });
  it('(d) name rule', () => {
    expect(eventSwitcherName('Nedbank Golf Challenge in honour of Gary Player')).toBe('Nedbank Golf Challenge');
    expect(eventSwitcherName('Capital.com Australian Open')).toBe('Australian Open');
    expect(eventSwitcherName('RSM Classic Presented By Acme')).toBe('RSM Classic');
    expect(eventSwitcherName('Hero Dubai Desert Classic hosted by Somebody')).toBe('Hero Dubai Desert Classic');
    expect(eventSwitcherName('Alfred Dunhill Championship')).toBe('Alfred Dunhill Championship');
  });
  it('(e) place fallbacks and code conversion', () => {
    expect(eventSwitcherPlace({ venueCity: 'Sun City', venueCountry: 'ZA' })).toBe('Sun City, South Africa');
    expect(eventSwitcherPlace({ venueCity: null, venueCountry: 'Australia' })).toBe('Australia');
    expect(eventSwitcherPlace({ venueCity: 'Melbourne', venueCountry: null })).toBe('Melbourne');
    expect(eventSwitcherPlace({ venueCity: null, venueCountry: null, venueName: 'Gary Player CC' })).toBe('Gary Player CC');
    expect(eventSwitcherPlace({})).toBeNull();
  });
  it('(f) chipOptions no longer exists in OverviewHero.tsx', () => {
    expect(readFileSync('src/features/tourhub/components/overview-v3/OverviewHero.tsx', 'utf8')).not.toContain('chipOptions');
    const rule = readFileSync('src/styles/tour-overview-hybrid.css', 'utf8').match(/\.ov48-switcher-events > button \{[^}]*\}/)?.[0] ?? '';
    expect(rule.replace(/\s/g, '')).toContain('gap:0');
  });
});
