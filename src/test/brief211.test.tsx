/**
 * BRIEF 211 — a stale tour shows on the Command centre (a seventh "Tours"
 * cell) and on the Tour data "Season rankings" row. Staleness is the
 * server's: get_admin_feeds_health()->'rankings' freshness / stale_tours.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const s = vi.hoisted(() => ({ rpc: vi.fn(), pushStatus: 'green' }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: s.rpc, from: () => ({ select: () => ({ eq: () => ({ order: () => ({ range: async () => ({ data: [], error: null }) }) }) }) }) },
}));
vi.mock('@/features/admin/hooks/useCommandCentreV2', () => ({ useCommandCentreV2: () => ({ isLoading: true, isError: false, data: undefined }) }));
vi.mock('@/features/admin/hooks/useCcEngine', () => ({ useCcEngine: () => ({ isLoading: true, isError: false, data: undefined }) }));
vi.mock('@/features/admin/hooks/useDashboard', () => ({ useDashboard: () => ({ egSyncHealth: { isLoading: false, isError: false, data: { status: 'green', freshest_hours_ago: 1, status_ok_count: 31, total_connected: 31, auth_failed: 0, eg_unavailable: 0, stale_12h_count: 0, cron_hours_ago: 2 } } }) }));
vi.mock('@/features/admin/hooks/useEchoEngineHealth', () => ({ useEchoEngineHealth: () => ({ isLoading: false, isError: false, data: { latest: [{ ok: true }] } }) }));
vi.mock('@/features/admin/hooks/usePushHealth', () => ({ usePushHealth: () => ({ isLoading: false, isError: false, data: { status: s.pushStatus } }) }));
vi.mock('@/features/admin/hooks/useStability', () => ({ useErrorCount24h: () => ({ data: 0, isLoading: false, isError: false }) }));
vi.mock('@/features/admin/hooks/useOpsHealth', () => ({ useOpsHealth: () => ({ isLoading: false, isError: false, data: { pipeline: { unprocessed: 0, oldest_wait_sec: 0, errored: 0 }, errors: { errors_24h: 0, sessions_24h: 20 } } }) }));
vi.mock('@/features/admin/hooks/useOverviewMetrics', () => ({ useLiveInApp: () => ({ data: { count: 1 }, isLoading: false, isError: false }) }));
vi.mock('@/features/admin/hooks/useActiveWindows', () => ({ useActiveWindows: () => ({ isLoading: true, isError: false, data: undefined }) }));
vi.mock('@/features/admin/hooks/useRetention', () => ({ useRetention: () => ({ isLoading: true, isError: false, data: undefined }) }));

import DashboardPage from '@/features/admin/pages/DashboardPage';
import TourDataSection from '@/features/admin/components/content/TourDataSection';
import { rankingTourLabel, rankingsFreshness, staleToursLine } from '@/features/admin/lib/tourDataDisplay';

const now = new Date().toISOString();
const TOURS = ['champ', 'euro', 'lpga', 'pgad'];
/** The server's answer: `stale` maps a tour code to its hours since the last fetch. */
function feeds(stale: Record<string, number> = {}) {
  const freshness = TOURS.map(tour => ({ tour, season: 2027, last_fetch: now, hours_since: stale[tour] ?? 3, limit_hours: tour === 'euro' ? 30 : 192, stale: tour in stale }));
  return {
    players: { last_sync: now, count: 3078, countries: 96 },
    rankings: { season: 2027, rows: 640, tours: 4, last_update: now, by_tour: [], freshness, stale_tours: Object.keys(stale).length },
    round_results: {}, failures_24h: 0,
  };
}
const answer = (value: unknown) => s.rpc.mockImplementation(async () => ({ data: value, error: null }));
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
const dashboard = (qc = client()) => render(<MemoryRouter><QueryClientProvider client={qc}><DashboardPage /></QueryClientProvider></MemoryRouter>);
const tourData = (qc = client()) => render(<QueryClientProvider client={qc}><TourDataSection syncing={false} syncLabel="" onRunSync={async () => {}} onAddPhoto={() => {}} onOpenDirectory={() => {}} onOpenPlayer={() => {}} noPhotoSet={0} /></QueryClientProvider>);
const cell = (c: HTMLElement, label: string) => [...c.querySelectorAll<HTMLElement>('.status-cell')].find(x => x.querySelector('.ml')?.textContent === label);
const labels = (c: HTMLElement) => [...c.querySelectorAll('.status-cell .ml')].map(e => e.textContent);

beforeEach(() => { vi.clearAllMocks(); s.pushStatus = 'green'; });
afterEach(cleanup);

describe('Brief 211 §1 the Tours cell', () => {
  it('reads 4/4 with an ok dot when no tour is stale, after Errors', async () => {
    s.pushStatus = 'red'; answer(feeds());
    const { container } = dashboard();
    await waitFor(() => expect(cell(container, 'Tours')?.querySelector('.value')?.textContent).toBe('4/4'));
    expect(labels(container)).toEqual(['EG sync', 'Cron', 'Echo', 'Push', 'Queue', 'Errors', 'Tours']);
    expect(cell(container, 'Tours')?.querySelector('.dot')?.className).toBe('dot small');
    expect(screen.getByRole('link', { name: /1 need attention/ })).toBeTruthy();
  });

  it('stays out of sight, with the rest, while every system is normal', async () => {
    answer(feeds());
    const { container } = dashboard();
    await waitFor(() => expect(s.rpc).toHaveBeenCalledWith('get_admin_feeds_health', {}));
    await waitFor(() => expect(screen.getByRole('link', { name: /All systems normal/ })).toBeTruthy());
    expect(container.querySelector('[data-cc-status-cells]')).toBeNull();
  });

  it('reads 3/4 in the bad tone and counts toward "need attention"', async () => {
    answer(feeds({ euro: 31 }));
    const { container } = dashboard();
    await waitFor(() => expect(cell(container, 'Tours')?.querySelector('.value')?.textContent).toBe('3/4'));
    expect(cell(container, 'Tours')?.querySelector('.dot')?.className).toContain('bad');
    expect(screen.getByRole('link', { name: /1 need attention/ })).toBeTruthy();
  });

  it('adds to the count alongside another failing cell', async () => {
    s.pushStatus = 'red'; answer(feeds({ euro: 31, lpga: 200 }));
    const { container } = dashboard();
    await waitFor(() => expect(cell(container, 'Tours')?.querySelector('.value')?.textContent).toBe('2/4'));
    expect(screen.getByRole('link', { name: /2 need attention/ })).toBeTruthy();
  });

  it('goes to Tour data, while the other cells still go to Health', async () => {
    answer(feeds({ euro: 31 }));
    const { container } = dashboard();
    await waitFor(() => expect(cell(container, 'Tours')).toBeTruthy());
    expect(cell(container, 'Tours')?.getAttribute('href')).toBe('/admin-v2/content?section=tour');
    expect(cell(container, 'Errors')?.getAttribute('href')).toBe('/admin-v2/health');
  });

  it('is idle while loading and does not count', async () => {
    s.pushStatus = 'red'; s.rpc.mockImplementation(() => new Promise(() => {}));
    const { container } = dashboard();
    await waitFor(() => expect(cell(container, 'Tours')).toBeTruthy());
    expect(cell(container, 'Tours')?.querySelector('.dot')?.className).toContain('idle');
    expect(cell(container, 'Tours')?.querySelector('.value')?.textContent).toBe('—');
    expect(screen.getByRole('link', { name: /1 need attention/ })).toBeTruthy();
  });

  it('is not shown and does not count when the server refuses the caller (42501)', async () => {
    s.pushStatus = 'red'; s.rpc.mockImplementation(async () => ({ data: null, error: { code: '42501', message: 'full admins only' } }));
    const { container } = dashboard();
    await waitFor(() => expect(labels(container)).toEqual(['EG sync', 'Cron', 'Echo', 'Push', 'Queue', 'Errors']));
    expect(screen.getByRole('link', { name: /1 need attention/ })).toBeTruthy();
  });

  it('a refusal alone leaves the board normal, never an error state', async () => {
    s.rpc.mockImplementation(async () => ({ data: null, error: { code: '42501', message: 'full admins only' } }));
    const { container } = dashboard();
    await waitFor(() => expect(s.rpc).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole('link', { name: /All systems normal/ })).toBeTruthy());
    expect(container.querySelector('[data-cc-status-cells]')).toBeNull();
  });

  it('shares one request with the Tour data section', async () => {
    answer(feeds({ euro: 31 }));
    const qc = client();
    const a = dashboard(qc); tourData(qc);
    await waitFor(() => expect(cell(a.container, 'Tours')?.querySelector('.value')?.textContent).toBe('3/4'));
    await waitFor(() => expect(document.querySelector('[data-feed="rankings"]')).toBeTruthy());
    expect(s.rpc.mock.calls.filter(c => c[0] === 'get_admin_feeds_health')).toHaveLength(1);
  });

  it('the grid cannot overflow at 320pt: equal shrinking columns, shrinking cells, no new styling', () => {
    const css = readFileSync(resolve('src/features/admin/pages/commandCentreV3.css'), 'utf8');
    expect(css).toContain('.admin-cc-v3 .status-grid { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:4px; }');
    expect(css).toMatch(/\.admin-cc-v3 \.status-cell \{[^}]*min-width:0;/);
    expect(css).not.toMatch(/\.status-(grid|cell)[^{]*\{[^}]*(min-width:[1-9]|white-space:nowrap|[ ;]width:\d)/);
    expect(css.match(/\.status-grid/g)).toHaveLength(1);
  });
});

describe('Brief 211 §2 the Season rankings row', () => {
  const row = () => document.querySelector('[data-feed="rankings"]') as HTMLElement;

  it('is bad with one stale tour while the others are fresh, and names it in hours', async () => {
    answer(feeds({ euro: 31.6 }));
    tourData();
    await waitFor(() => expect(row()).toBeTruthy());
    expect(row().querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('bad');
    expect(row().textContent).toContain('DP World not fetched for 31 hours');
  });

  it('is bad even though the newest update overall is minutes old', async () => {
    const d = feeds({ champ: 200 }); d.rankings.last_update = now;
    answer(d); tourData();
    await waitFor(() => expect(row()).toBeTruthy());
    expect(row().querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('bad');
  });

  it('is ok with the usual sub line when none is stale, however old the newest update', async () => {
    const d = feeds(); d.rankings.last_update = new Date(Date.now() - 5 * 86400000).toISOString();
    answer(d); tourData();
    await waitFor(() => expect(row()).toBeTruthy());
    expect(row().querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('ok');
    expect(row().textContent).toContain('4 tours');
    expect(row().textContent).toContain('640 players');
    expect(row().textContent).not.toContain('not fetched');
  });

  it('words one stale tour in hours under 48 and in days from 48', () => {
    expect(staleToursLine([{ tour: 'euro', hoursSince: 47.9 }])).toBe('DP World not fetched for 47 hours');
    expect(staleToursLine([{ tour: 'euro', hoursSince: 48 }])).toBe('DP World not fetched for 2 days');
    expect(staleToursLine([{ tour: 'lpga', hoursSince: 200 }])).toBe('LPGA not fetched for 8 days');
  });

  it('words several stale tours as not fetched on schedule', () => {
    expect(staleToursLine([{ tour: 'euro', hoursSince: 40 }, { tour: 'lpga', hoursSince: 300 }])).toBe('DP World, LPGA not fetched on schedule');
  });

  it('a stale tour that has never been fetched has no age to print', () => {
    expect(staleToursLine([{ tour: 'pgad', hoursSince: null }])).toBe('Americas not fetched on schedule');
  });

  it('champ has a label', () => {
    expect(rankingTourLabel('champ')).toBe('Champions');
    expect(staleToursLine([{ tour: 'champ', hoursSince: 240 }])).toBe('Champions not fetched for 10 days');
  });

  it('counts fresh and stale from the server answer, and is null without one', () => {
    expect(rankingsFreshness(feeds({ euro: 31 }).rankings)).toEqual({ total: 4, fresh: 3, staleCount: 1, stale: [{ tour: 'euro', hoursSince: 31 }] });
    expect(rankingsFreshness(feeds().rankings)).toEqual({ total: 4, fresh: 4, staleCount: 0, stale: [] });
    expect(rankingsFreshness({ rows: 5, tours: 3 })).toBeNull();
  });
});
