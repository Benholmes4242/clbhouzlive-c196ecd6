// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const f = vi.hoisted(() => ({ reads: [] as Array<{ table: string; columns: string }>, rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: f.rpc,
  from: (table: string) => ({ select: (columns: string) => {
    f.reads.push({ table, columns });
    const result = Promise.resolve({ data: table === 'stat_browse_base' ? [
      { course_id: 'south', name: 'South', region: 'Algarve', sub_country: 'Portugal', rounds: 0, all_rounds: 36, played_members: 2, avg_to_par: null, image_url: null },
    ] : [], error: null, count: 0 });
    return { in: () => result, range: () => result, eq: () => result };
  } }),
} }));
import { useTop100Enrichment } from '@/hooks/top100/useTop100Enrichment';
import { useCourseBrowseTruth, useStatBrowseFacets, useStatBrowseList } from '@/components/courses/useStatBrowse';
const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;
describe('Brief 51 played source reads', () => {
  it('Top 100 reads all rounds without replacing scored context data', async () => {
    f.rpc.mockResolvedValue({ data: [{ course_id: 'south', rounds_tracked: 0, player_count: 0 }], error: null });
    const { result } = renderHook(() => useTop100Enrichment(['south'], undefined, 'brief51'), { wrapper });
    await waitFor(() => expect(result.current.data.get('south')?.allRounds).toBe(36));
    expect(result.current.data.get('south')).toMatchObject({ playedMembers: 2, roundsTracked: 0, playerCount: 0 });
  });
  it('truth retains unscored rows and requests the new base-row fields', async () => {
    f.rpc.mockResolvedValue({ data: { played_total: 1, scored_total: 0 }, error: null });
    const { result } = renderHook(() => useCourseBrowseTruth(), { wrapper });
    await waitFor(() => expect(result.current.data?.roundsTotal).toBe(36));
    expect(result.current.data?.playedCount).toBe(1);
    expect(f.reads.find(read => read.columns.includes('avg_to_par'))?.columns).toContain('all_rounds, played_members');
  });
  it('facets retain the distinct scored total', async () => {
    f.rpc.mockResolvedValue({ data: { played_total: 67, scored_total: 10 }, error: null });
    const { result } = renderHook(() => useStatBrowseFacets(), { wrapper });
    await waitFor(() => expect(result.current.data?.played_total).toBe(67));
    expect(result.current.data?.scored_total).toBe(10);
  });
  it('list normalizes both appended numeric fields', async () => {
    f.rpc.mockResolvedValue({ data: [{ course_id: 'south', rounds: '0', members: '0', all_rounds: '36', played_members: '2', total_count: 1 }], error: null });
    const { result } = renderHook(() => useStatBrowseList({ lens: 'played', country: 'Portugal', region: null }), { wrapper });
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(result.current.rows[0]).toMatchObject({ rounds: 0, members: 0, all_rounds: 36, played_members: 2 });
  });
});
