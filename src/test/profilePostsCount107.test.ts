import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const calls: Array<[string, unknown[]]> = [];
let rows: Array<{ id: string }> = [];

vi.mock('@/integrations/supabase/client', () => {
  const builder: Record<string, unknown> = {};
  for (const m of ['from', 'select', 'eq', 'neq', 'is', 'limit']) {
    builder[m] = (...args: unknown[]) => {
      calls.push([m, args]);
      return m === 'limit' ? Promise.resolve({ data: rows, error: null }) : builder;
    };
  }
  return { supabase: builder };
});

import { usePersonalPostsCount } from '@/hooks/usePersonalPostsCount';

function run(id: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: qc }, children);
  return renderHook(() => usePersonalPostsCount(id), { wrapper });
}

beforeEach(() => { calls.length = 0; rows = []; });

describe('Brief 107 personal posts count mirrors get_profile_posts', () => {
  it('applies exactly the grid filters and never excludes review posts', async () => {
    const { result } = run('u1');
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(calls.filter(([m]) => m === 'is')).toEqual([]);
    expect(calls.some(([m, a]) => a[0] === 'source_review_id')).toBe(false);
    expect(calls).toContainEqual(['from', ['posts']]);
    expect(calls).toContainEqual(['select', ['id, post_media!inner(post_id)']]);
    expect(calls).toContainEqual(['eq', ['status', 'published']]);
    expect(calls).toContainEqual(['neq', ['post_type', 'round']]);
    expect(calls).toContainEqual(['eq', ['actor_type', 'personal']]);
    expect(calls).toContainEqual(['eq', ['actor_id', 'u1']]);
    expect(calls.filter(([m]) => m === 'eq' || m === 'neq')).toHaveLength(4);
  });

  it('counts 2 normal media posts plus 3 media review posts as 5, de-duplicating joined media rows', async () => {
    rows = [{ id: 'n1' }, { id: 'n1' }, { id: 'n2' }, { id: 'r1' }, { id: 'r2' }, { id: 'r2' }, { id: 'r3' }];
    const { result } = run('u1');
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(5);
  });
});
