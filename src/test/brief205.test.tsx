/** Brief 205: Command centre status tiles say what is wrong. Echo prints
 * passing out of total; Push prints queued out of eligible for the last hour. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ccEchoFigure, ccPushFigure } from '@/features/admin/pages/cc3Rules';

type Watchdog = { notifications_60m_push_eligible: number; missing_60m: number; enqueue_ok: boolean };
const state = vi.hoisted(() => ({
  echo: [] as { ok: boolean }[],
  pushStatus: 'green' as 'green' | 'amber' | 'red',
  watchdog: undefined as Watchdog | undefined,
  rpc: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: state.rpc } }));
vi.mock('@/features/admin/hooks/useDashboard', () => ({ useDashboard: () => ({ egSyncHealth: { isLoading: false, isError: false, data: { status: 'green', freshest_hours_ago: 1, status_ok_count: 31, total_connected: 31, auth_failed: 0, eg_unavailable: 0, stale_12h_count: 0, cron_hours_ago: 2 } } }) }));
vi.mock('@/features/admin/hooks/useEchoEngineHealth', () => ({ useEchoEngineHealth: () => ({ isLoading: false, isError: false, data: { latest: state.echo } }) }));
vi.mock('@/features/admin/hooks/usePushHealth', () => ({ usePushHealth: () => ({ isLoading: false, isError: false, data: { status: state.pushStatus, watchdog: state.watchdog } }) }));
vi.mock('@/features/admin/hooks/useStability', () => ({ useErrorCount24h: () => ({ data: 0, isLoading: false, isError: false }) }));
vi.mock('@/features/admin/hooks/useOpsHealth', () => ({ useOpsHealth: () => ({ isLoading: false, isError: false, data: { pipeline: { unprocessed: 0, oldest_wait_sec: 0, errored: 0 }, errors: { errors_24h: 0, sessions_24h: 20 } } }) }));
vi.mock('@/features/admin/hooks/useOverviewMetrics', () => ({ useLiveInApp: () => ({ data: { count: 1 }, isLoading: false, isError: false }) }));
vi.mock('@/features/admin/hooks/useActiveWindows', () => ({ useActiveWindows: () => ({ isLoading: false, isError: false, data: { dau: { current: 6, previous: 13 }, wau: { current: 38, previous: 28 }, mau: { current: 58, previous: 52 }, stickiness: 60.3, daily: [] } }) }));
vi.mock('@/features/admin/hooks/useRetention', () => ({ useRetention: () => ({ isLoading: false, isError: false, data: { cohort: { d1_eligible: 10, d1_returned: 4, d7_eligible: 0, d7_returned: 0 } } }) }));
import DashboardPage from '@/features/admin/pages/DashboardPage';

const engines = (passing: number, total: number) => Array.from({ length: total }, (_, i) => ({ ok: i < passing }));
async function mount() {
  const view = render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })}><DashboardPage /></QueryClientProvider></MemoryRouter>);
  await waitFor(() => expect(view.container.querySelector('[data-cc-status-cells]')).not.toBeNull());
  const cell = (label: string) => { const el = [...view.container.querySelectorAll<HTMLElement>('.status-cell')].find(c => c.querySelector('.ml')?.textContent === label); if (!el) throw new Error(`Missing ${label}`); return el; };
  return { value: (label: string) => cell(label).querySelector('.value')?.textContent, dot: (label: string) => cell(label).querySelector('.dot')?.className ?? '' };
}
beforeEach(() => { state.echo = engines(4, 4); state.pushStatus = 'green'; state.watchdog = undefined; state.rpc.mockReset(); state.rpc.mockResolvedValue({ data: null, error: new Error('not under test') }); });
afterEach(cleanup);

describe('Brief 205 — Echo tile', () => {
  it('prints 3/4 when one of four engines is failing and keeps the failing tone', async () => {
    state.echo = engines(3, 4);
    const t = await mount();
    expect(t.value('Echo')).toBe('3/4');
    expect(t.dot('Echo')).toContain('bad');
  });
  it('prints 4/4 when every engine passes and keeps the healthy tone', async () => {
    state.pushStatus = 'red';
    const t = await mount();
    expect(t.value('Echo')).toBe('4/4');
    expect(t.dot('Echo')).not.toContain('bad');
  });
  it('counts passing out of total from the latest checks', () => {
    expect(ccEchoFigure(engines(3, 4))).toBe('3/4');
    expect(ccEchoFigure(engines(4, 4))).toBe('4/4');
    expect(ccEchoFigure(engines(0, 2))).toBe('0/2');
    expect(ccEchoFigure([])).toBeNull();
  });
});

describe('Brief 205 — Push tile', () => {
  it('prints 57/59 when two of 59 eligible were not queued in the last hour', async () => {
    state.pushStatus = 'amber';
    state.watchdog = { notifications_60m_push_eligible: 59, missing_60m: 2, enqueue_ok: true };
    const t = await mount();
    expect(t.value('Push')).toBe('57/59');
    expect(t.dot('Push')).toContain('bad');
  });
  it('prints queued out of eligible when healthy too', async () => {
    state.echo = engines(3, 4);
    state.watchdog = { notifications_60m_push_eligible: 59, missing_60m: 0, enqueue_ok: true };
    const t = await mount();
    expect(t.value('Push')).toBe('59/59');
    expect(t.dot('Push')).not.toContain('bad');
  });
  it('prints OK when healthy with nothing eligible', async () => {
    state.echo = engines(3, 4);
    state.watchdog = { notifications_60m_push_eligible: 0, missing_60m: 0, enqueue_ok: true };
    const t = await mount();
    expect(t.value('Push')).toBe('OK');
    expect(t.dot('Push')).not.toContain('bad');
  });
  it('prints a dash when not healthy with nothing eligible', async () => {
    state.pushStatus = 'red';
    state.watchdog = { notifications_60m_push_eligible: 0, missing_60m: 0, enqueue_ok: false };
    const t = await mount();
    expect(t.value('Push')).toBe('—');
    expect(t.dot('Push')).toContain('bad');
  });
  it('chooses the figure from the watchdog and never goes below zero', () => {
    expect(ccPushFigure({ notifications_60m_push_eligible: 59, missing_60m: 2 }, false)).toBe('57/59');
    expect(ccPushFigure({ notifications_60m_push_eligible: 3, missing_60m: 5 }, false)).toBe('0/3');
    expect(ccPushFigure({ notifications_60m_push_eligible: 0, missing_60m: 0 }, true)).toBe('OK');
    expect(ccPushFigure(undefined, true)).toBe('OK');
    expect(ccPushFigure(undefined, false)).toBeNull();
  });
});
