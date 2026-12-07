import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const f = vi.hoisted(() => ({ progress: vi.fn() }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
vi.mock('@/hooks/useGolfCoursesInfinite', () => ({ useGolfCoursesInfinite: () => ({ data: { pages: [[]] }, isLoading: false, isError: false, refetch: vi.fn(), isPlaceholderData: false }) }));
vi.mock('@/hooks/top100/useTop100Enrichment', () => ({ useTop100Enrichment: () => ({ data: new Map(), isLoading: false }) }));
vi.mock('@/hooks/useTop100ProgressForUser', async (original) => ({ ...(await original<typeof import('@/hooks/useTop100ProgressForUser')>()), useTop100ProgressForUser: f.progress }));
vi.mock('@/hooks/top100/useTop100GolferBaseline', () => ({ useTop100GolferBaseline: () => new Map() }));
vi.mock('@/components/courses/useCourseRecordHolders', () => ({ useCourseRecordHolders: () => ({ map: new Map() }) }));
vi.mock('@/hooks/top100/useTop100Race', () => ({
  useCareerBoard: () => ({ data: [], isPlaceholderData: false, isError: false, isFetched: true, status: 'success' }),
  TOP100_METRIC: { global: 'top_100_worldwide_distinct', 'gb-i': 'top_100_gbni_distinct', europe: 'top_100_europe_distinct', usa: 'top_100_usa_distinct' },
}));
vi.mock('@/features/played/WaitingForRating', () => ({ WaitingForRating: () => null }));
vi.mock('@/features/played/YourHundredBlock', () => ({ YourHundredBlock: () => null, YOUR_HUNDRED_MIN: 5 }));

import Top100CoursesHubPanel from '@/components/courses/Top100CoursesHubPanel';
import { TOP100_PROGRESS_STALE_TIME } from '@/hooks/useTop100ProgressForUser';

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});
afterEach(cleanup);

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const tree = () => <QueryClientProvider client={client}><MemoryRouter><Top100CoursesHubPanel /></MemoryRouter></QueryClientProvider>;
  return render(tree());
}

describe('Brief 55 fresh cached Top 100 progress', () => {
  it('reveals fresh cached figures without waiting for an after-mount refetch', async () => {
    f.progress.mockReturnValue({ data: { lists: [] }, isLoading: false, isFetchedAfterMount: false, dataUpdatedAt: Date.now() - 1_000 });
    const view = mount();
    await waitFor(() => expect(view.container.querySelector('[data-top100-fallback]')).toBeNull());
  });

  it('holds stale cached figures until the refetch completes', async () => {
    f.progress.mockReturnValue({ data: { lists: [] }, isLoading: false, isFetchedAfterMount: false, dataUpdatedAt: Date.now() - TOP100_PROGRESS_STALE_TIME - 1_000 });
    const view = mount();
    expect(view.container.querySelector('[data-top100-fallback]')).not.toBeNull();

    f.progress.mockReturnValue({ data: { lists: [] }, isLoading: false, isFetchedAfterMount: true, dataUpdatedAt: Date.now() });
    view.rerender(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Top100CoursesHubPanel /></MemoryRouter></QueryClientProvider>);
    await waitFor(() => expect(view.container.querySelector('[data-top100-fallback]')).toBeNull());
  });
});
