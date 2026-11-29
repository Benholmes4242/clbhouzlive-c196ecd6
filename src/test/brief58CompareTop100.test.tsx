/** Brief 58 §6.5: the compare sheet's Top 100 figure is the profile's definition. */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const ACT: Record<string, { course_id: string }[]> = {
  me: [{ course_id: 'a' }, { course_id: 'b' }, { course_id: 'x' }],
  them: [{ course_id: 'a' }],
};
const TOP = [{ course_id: 'a' }, { course_id: 'b' }];
const chain = (table: string) => {
  const st: { user?: string } = {};
  const res = () => {
    if (table === 'user_course_activity') return { data: (ACT[st.user!] ?? []).map((r) => ({ ...r, user_id: st.user })), error: null };
    if (table === 'course_top100_memberships') return { data: TOP, error: null };
    if (table === 'whs_connections') return { data: { id: 'conn-them' }, error: null };
    return { data: [], error: null };
  };
  const q: Record<string, unknown> = {};
  for (const m of ['select', 'in', 'limit', 'order']) q[m] = () => q;
  q.eq = (_c: string, v: string) => { st.user = v; return q; };
  q.maybeSingle = () => Promise.resolve(res());
  q.then = (f: (v: unknown) => unknown) => Promise.resolve(res()).then(f);
  return q;
};
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (t: string) => chain(t) } }));
vi.mock('@/lib/whs/api', () => ({
  fetchTrophyAggregates: () => Promise.resolve({ hole_stats: {}, course_stats: { top100_lists: { global: 99 } } }),
  fetchHandicapHistory: () => Promise.resolve([]),
}));
import { useCompareStats } from '@/components/profile/handicap/whs/sections/compare/useCompareStats';

describe('useCompareStats top100_played', () => {
  it('counts each player with countTop100Played, not the global aggregate', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useCompareStats('me', 'conn-me', 'them', 'Billy'), { wrapper });
    await waitFor(() => expect(result.current.data).toBeTruthy());
    expect(result.current.data!.me.top100_played).toBe(2);
    expect(result.current.data!.them.top100_played).toBe(1);
  });
});
