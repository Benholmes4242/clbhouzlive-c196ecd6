import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NOT_ROUND_POST_FILTER } from '@/lib/posts/isRoundPost';

const calls: Array<[string, unknown[]]> = [];
let rows: Array<{ id: string; post_type?: string | null }> = [];

vi.mock('@/integrations/supabase/client', () => {
  const builder: Record<string, unknown> = {};
  for (const m of ['from', 'select', 'eq', 'neq', 'is', 'or', 'limit']) {
    builder[m] = (...args: unknown[]) => {
      calls.push([m, args]);
      // Simulate the server's NOT_ROUND_POST_FILTER for the fixture below.
      const data = rows.filter((row) => row.post_type !== 'round');
      return m === 'limit' ? Promise.resolve({ data, error: null }) : builder;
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
  it('applies exactly the grid filters and never excludes review or NULL-type posts', async () => {
    const { result } = run('u1');
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(calls.filter(([m]) => m === 'is')).toEqual([]);
    expect(calls.some(([m, a]) => a[0] === 'source_review_id')).toBe(false);
    expect(calls.some(([m, a]) => m === 'neq' && a[0] === 'post_type')).toBe(false);
    expect(calls).toContainEqual(['from', ['posts']]);
    expect(calls).toContainEqual(['select', ['id, post_media!inner(post_id)']]);
    expect(calls).toContainEqual(['eq', ['status', 'published']]);
    expect(calls).toContainEqual(['or', [NOT_ROUND_POST_FILTER]]);
    expect(calls).toContainEqual(['eq', ['actor_type', 'personal']]);
    expect(calls).toContainEqual(['eq', ['actor_id', 'u1']]);
    expect(calls.filter(([m]) => m === 'eq')).toHaveLength(3);
    expect(calls.filter(([m]) => m === 'or')).toHaveLength(1);
  });

  it('counts 2 normal media posts plus 3 media review posts as 5, de-duplicating joined media rows', async () => {
    rows = [{ id: 'n1' }, { id: 'n1' }, { id: 'n2' }, { id: 'r1' }, { id: 'r2' }, { id: 'r2' }, { id: 'r3' }];
    const { result } = run('u1');
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(5);
  });

  it('counts 3 NULL-type posts plus 2 reviews as 5 while excluding a round post with media', async () => {
    rows = [
      { id: 'n1', post_type: null },
      { id: 'n2', post_type: null },
      { id: 'n3', post_type: null },
      { id: 'r1', post_type: 'review' },
      { id: 'r2', post_type: 'review' },
      { id: 'round', post_type: 'round' },
    ];
    const { result } = run('u1');
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(5);
  });
});
