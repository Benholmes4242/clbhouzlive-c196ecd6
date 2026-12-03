import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({ rpc: vi.fn(), select: vi.fn(), result: { data: [] as any[], error: null as any } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...a: any[]) => { h.rpc(...a); return { select: (c: string) => { h.select(c); return Promise.resolve(h.result); } }; },
  },
}));

import { fetchPlayersByNames, getPlayersByNames } from '@/lib/tour/playersByNames';
import { useScheduleDefendingChampionPhotos } from '@/features/tourhub/hooks/useScheduleDefendingChampionPhotos';

const wrap = (qc: QueryClient) => ({ children }: { children: React.ReactNode }) =>
  React.createElement(QueryClientProvider, { client: qc }, children);
const newQc = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

beforeEach(() => { h.rpc.mockClear(); h.select.mockClear(); h.result = { data: [], error: null }; });

describe('Brief 94 · players by exact name', () => {
  it('1 neither hook builds the ilike or() chain', () => {
    for (const f of ['useHeroCarouselData.ts', 'useScheduleDefendingChampionPhotos.ts']) {
      expect(readFileSync(`src/features/tourhub/hooks/${f}`, 'utf8')).not.toContain('first_name.ilike');
    }
  });

  it('2 one rpc call with deduped, trimmed names and the six columns', async () => {
    await fetchPlayersByNames(['Rory McIlroy', 'rory mcilroy ', 'Shane Lowry']);
    expect(h.rpc).toHaveBeenCalledTimes(1);
    expect(h.rpc).toHaveBeenCalledWith('get_players_by_names', { p_names: ['Rory McIlroy', 'Shane Lowry'] });
    expect(h.select).toHaveBeenCalledWith('sr_id, first_name, last_name, photo_url, pga_tour_id, headshot_override');
  });

  it('3 an empty list makes no rpc call', async () => {
    expect(await fetchPlayersByNames([])).toEqual([]);
    expect(h.rpc).not.toHaveBeenCalled();
  });

  it('4 two reads inside the stale window make one rpc call', async () => {
    const qc = newQc();
    await getPlayersByNames(qc, ['Shane Lowry']);
    await getPlayersByNames(qc, ['Shane Lowry']);
    expect(h.rpc).toHaveBeenCalledTimes(1);
  });

  it('5 schedule hook maps a mixed-case fixture to name and photo', async () => {
    h.result = { data: [{ sr_id: '1', first_name: 'Rory', last_name: 'McIlroy', photo_url: 'r.jpg' }], error: null };
    const ts = [{ id: 'a', defending_champion: 'rory mcilroy' }, { id: 'b', defending_champion: 'Nobody Here' }];
    const { result } = renderHook(() => useScheduleDefendingChampionPhotos(ts), { wrapper: wrap(newQc()) });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data!.get('a')).toEqual({ name: 'rory mcilroy', photoUrl: 'r.jpg' });
    expect(result.current.data!.get('b')).toEqual({ name: 'Nobody Here', photoUrl: null });
  });

  it('6 an rpc error still returns the name-only map', async () => {
    h.result = { data: null as any, error: { message: 'timeout' } };
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = renderHook(() => useScheduleDefendingChampionPhotos([{ id: 'a', defending_champion: 'Shane Lowry' }]), { wrapper: wrap(newQc()) });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data!.get('a')).toEqual({ name: 'Shane Lowry', photoUrl: null });
    warn.mockRestore();
  });
});
