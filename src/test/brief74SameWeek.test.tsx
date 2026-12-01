/* Brief 74 — same-week events on one tour are never dropped from the slides. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { CachedTournament, TournamentsCache } from '@/hooks/useTournamentsCache';
const fx = vi.hoisted(() => ({ cache: { live: [], completed: [], upcoming: [], all: [] } as TournamentsCache, future: [] as unknown[] }));
vi.mock('@/hooks/useTournamentsCache', () => ({ useTournamentsCache: () => ({ data: fx.cache, isLoading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => { let kind = 'other'; const q: Record<string, unknown> = {}; for (const k of ['select', 'gt', 'gte', 'lte', 'not', 'eq', 'or', 'order', 'limit']) q[k] = () => q; q.in = (col: string, v: string[]) => { if (col === 'status') kind = v.includes('scheduled') ? 'future' : 'other'; return q; }; q.then = (r: (v: unknown) => unknown) => Promise.resolve(r({ data: kind === 'future' ? fx.future : [], error: null })); return q; } } }));
import { useHeroCarouselData, type HeroSlide } from '@/features/tourhub/hooks/useHeroCarouselData';
import { isAlsoThisWeek } from '@/features/tourhub/overview/sections/overviewEventSelection';
import { fetchOverviewFallbackSlides } from '@/features/tourhub/components/overview-v3/useOverviewFallbackSlides';

const TODAY = '2026-12-03';
const row = (id: string, start: string, end: string, status = 'scheduled', tour = 'DP World Tour'): CachedTournament => ({ id, name: id, status, start_date: start, end_date: end, event_type: 'stroke', purse: null, winning_share: null, currency: null, venue_id: null, venue_name: null, venue_course_name: null, venue_city: null, venue_state: null, venue_country: null, venue_par: null, venue_yardage: null, winner_id: null, defending_champion: null, champion_narrative: null, season_id: null, current_round: null, current_round_status: null, season: { id: 's', tour_id: 't', tour_name: tour, year: 2026 } });
let client: QueryClient;
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(TODAY + 'T09:00:00Z')); client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } }); fx.cache = { live: [], completed: [], upcoming: [], all: [] }; fx.future = []; });
afterEach(() => { cleanup(); client.clear(); vi.useRealTimers(); });
async function slides(): Promise<HeroSlide[]> {
  const { result } = renderHook(() => useHeroCarouselData(), { wrapper: ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  return result.current.data ?? [];
}
// Picker rows are one per slide of the tour (useTourPickerRows), so the euro slide ids are the picker rows.
const euro = (s: HeroSlide[]) => s.filter(x => x.tournament.tourSlug === 'euro').map(x => [x.tournament.id, x.type]);

describe('Brief 74 same-week events', () => {
  it('(a) two scheduled same-date events: two slides, both Also this week', async () => {
    fx.cache.upcoming = [row('nedbank', '2026-12-04', '2026-12-07'), row('aus', '2026-12-04', '2026-12-07')];
    const s = await slides();
    expect(euro(s)).toEqual([['nedbank', 'upcoming'], ['aus', 'upcoming']]);
    expect(s.every(x => isAlsoThisWeek(x))).toBe(true);
  });
  it('(b) start_date today, still scheduled: both present and eligible; upcoming read keeps them', async () => {
    fx.cache.upcoming = [row('nedbank', TODAY, '2026-12-06'), row('aus', TODAY, '2026-12-06')];
    const s = await slides();
    expect(euro(s)).toHaveLength(2);
    expect(s.filter(x => isAlsoThisWeek(x))).toHaveLength(2);
    const src = readFileSync('src/hooks/useTournamentsCache.ts', 'utf8');
    expect(src).toContain(".gte('end_date', today)");
    expect(src).not.toContain(".gt('start_date', today)");
  });
  it('(c) live plus a sibling starting tomorrow: both, live first', async () => {
    fx.cache.live = [row('nedbank', '2026-12-02', '2026-12-05', 'inprogress')];
    fx.cache.upcoming = [row('aus', '2026-12-04', '2026-12-07')];
    expect(euro(await slides())).toEqual([['nedbank', 'live'], ['aus', 'upcoming']]);
  });
  it('(d) live plus an overlapping sibling that finished yesterday: both', async () => {
    fx.cache.live = [row('nedbank', '2026-12-01', '2026-12-04', 'inprogress')];
    fx.cache.completed = [row('aus', '2026-11-29', '2026-12-02', 'closed')];
    expect(euro(await slides())).toEqual([['nedbank', 'live'], ['aus', 'completed']]);
  });
  it('(e) stale scheduled status whose dates cover today: present and eligible', async () => {
    fx.cache.upcoming = [row('stale', '2026-12-01', '2026-12-04')];
    const s = await slides();
    expect(euro(s)).toEqual([['stale', 'upcoming']]);
    expect(isAlsoThisWeek(s[0])).toBe(true);
  });
  it("(f) last week's completed event does not join this week's live one", async () => {
    fx.cache.live = [row('nedbank', '2026-12-02', '2026-12-05', 'inprogress')];
    fx.cache.completed = [row('lastweek', '2026-11-26', '2026-11-29', 'closed')];
    expect(euro(await slides())).toEqual([['nedbank', 'live']]);
  });
  it('(g) fallback returns both overlapping next events for a missing tour', async () => {
    fx.future = [row('nedbank', '2027-01-08', '2027-01-11'), row('aus', '2027-01-08', '2027-01-11'), row('later', '2027-01-15', '2027-01-18')];
    const s = await fetchOverviewFallbackSlides(['euro'], TODAY);
    expect(s.map(x => x.tournament.id)).toEqual(['nedbank', 'aus']);
  });
});
