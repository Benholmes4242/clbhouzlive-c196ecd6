/**
 * The leaderboard replaces the page's Your courses dropdown without a
 * five-played gate. Standalone Your hundred consumers remain untouched.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const f = vi.hoisted(() => ({
  courses: vi.fn(),
  enrichment: vi.fn(),
  progress: vi.fn(),
  baseline: vi.fn(),
  career: vi.fn(),
}));

vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/useGolfCoursesInfinite', () => ({ useGolfCoursesInfinite: f.courses }));
vi.mock('@/hooks/top100/useTop100Enrichment', () => ({ useTop100Enrichment: f.enrichment }));
vi.mock('@/hooks/useTop100ProgressForUser', () => ({ useTop100ProgressForUser: f.progress }));
vi.mock('@/hooks/top100/useTop100GolferBaseline', () => ({ useTop100GolferBaseline: f.baseline }));
vi.mock('./browse/PageLoadGate', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./browse/PageLoadGate')>()),
  PageLoadGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  usePageRevealed: () => true,
  useSectionReady: () => {},
}));
vi.mock('./BrowseCourseCard', () => ({ default: () => null }));
vi.mock('./top100/Top100RaceSection', () => ({ Top100RaceSection: () => null }));
// Preserve all module exports while stubbing the canonical board reads.
vi.mock('@/hooks/top100/useTop100Race', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/hooks/top100/useTop100Race')>()),
  useTop100Race: () => ({ data: [{ pos: 3, value: 5, total: 100, total_members: 35, is_viewer: true, user_id: 'u1' }], isPending: false, isPlaceholderData: false, isError: false }),
  useCareerBoard: f.career,
}));
vi.mock('@/hooks/gam/useTop100ListProgress', () => ({ useTop100ListProgress: () => ({ data: undefined, isPending: false }) }));

import Top100CoursesHubPanel from './Top100CoursesHubPanel';

const COURSES = Array.from({ length: 6 }, (_, i) => ({
  id: `c${i + 1}`,
  name: `Course ${i + 1}`,
  country: 'England',
  region: null,
  sub_country: null,
  thumbnail_image: null,
  global_rank: i + 1,
  regional_rank: null,
  list_memberships: [
    { list_slug: 'global', rank: i + 1 },
    { list_slug: 'gb-i', rank: i + 1 },
  ],
}));

function progressData(globalPlayed: number, gbiPlayed: number) {
  return {
    lists: [
      { listSlug: 'global', played: globalPlayed, rated: 0, total: 100 },
      { listSlug: 'gb-i', played: gbiPlayed, rated: 0, total: 100 },
    ],
  };
}

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <Top100CoursesHubPanel />
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="course-location">{location.pathname}</output>;
}

beforeEach(() => {
  sessionStorage.clear();
  f.career.mockReturnValue({ data: [], isPending: false, isFetched: true, isPlaceholderData: false, isError: false });
  Element.prototype.scrollIntoView = vi.fn();
  f.courses.mockReturnValue({
    data: { pages: [COURSES] },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    isPlaceholderData: false,
  });
  f.enrichment.mockReturnValue({ data: new Map(), isLoading: false });
  f.baseline.mockReturnValue(new Map());
});

afterEach(cleanup);

describe('leaderboard replaces the page dropdown', () => {
  it('the panel never mounts the Your courses dropdown, at four or nine played', () => {
    for (const played of [4, 9]) {
      f.progress.mockReturnValue({ data: progressData(played, 0), isLoading: false, isFetchedAfterMount: true });
      const { container, unmount } = mount();
      expect(screen.queryByRole('button', { name: /Your courses/ })).toBeNull();
      expect(container.querySelector('[data-your-courses]')).toBeNull();
      unmount();
    }
  });

  it('the leaderboard card shows with four played', () => {
    f.progress.mockReturnValue({ data: progressData(4, 0), isLoading: false, isFetchedAfterMount: true });
    f.career.mockReturnValue({ data: [{ pos: 1, is_tie: false, user_id: 'u1', display_name: 'Member', photo_url: null, value: 4, total_members: 1, is_viewer: true }], isPending: false, isFetched: true, isPlaceholderData: false, isError: false });
    mount();
    expect(screen.getByRole('button', { name: /Who's played the most/ })).toBeInTheDocument();
  });
});

/* BRIEF_TOP100_GOLFERS_VS_OFFICIAL — the argument section against the panel. */
const ARG_COURSES = [
  { id: 'c1', rankGlobal: 1, rankGbi: 1, rating: 9 },
  { id: 'c2', rankGlobal: 2, rankGbi: 2, rating: 5 },
  { id: 'c3', rankGlobal: 3, rankGbi: 3, rating: 6 },
  { id: 'c4', rankGlobal: 4, rankGbi: null, rating: 7 },
].map(({ id, rankGlobal, rankGbi, rating }) => ({
  id,
  name: `Course ${id.slice(1)}`,
  country: 'England',
  region: null,
  sub_country: null,
  thumbnail_image: null,
  global_rank: rankGlobal,
  regional_rank: null,
  rating,
  list_memberships: [
    { list_slug: 'global', rank: rankGlobal },
    ...(rankGbi == null ? [] : [{ list_slug: 'gb-i', rank: rankGbi }]),
  ],
}));

function mountWithArgument() {
  f.courses.mockReturnValue({
    data: { pages: [ARG_COURSES] },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    isPlaceholderData: false,
  });
  f.enrichment.mockReturnValue({
    data: new Map(ARG_COURSES.map((c) => [c.id, { rating: c.rating, ratingCount: 5 }])),
    isLoading: false,
  });
  f.progress.mockReturnValue({ data: progressData(0, 0), isLoading: false, isFetchedAfterMount: true });
  return mount();
}

describe('BRIEF_TOP100_GOLFERS_VS_OFFICIAL — panel wiring', () => {
  it('the section renders no golfers-list link and the ranking trigger still reads Official rating', () => {
    mountWithArgument();
    const official = screen.getByRole('button', { name: 'Official' });
    const golfers = screen.getByRole('button', { name: "Golfers'" });
    expect(official).toHaveAttribute('aria-pressed', 'true');
    expect(golfers).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(golfers);
    expect(golfers).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}').ranking).toBe('community');
    expect(screen.queryByText(/See the golfers' list/)).toBeNull();
  });

  it('switching the active list from Global to GB&I recomputes both groups', () => {
    mountWithArgument();
    // Global: four qualify; c4 rises (members 2nd, list 4th), c2 falls.
    expect(document.querySelectorAll('[data-golfers-versus]')).toHaveLength(1);
    expect(screen.getAllByText('Course 4').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Course 4' }));
    expect(screen.getByText((_, el) => el?.textContent === 'Officially ranked 4th, but golfers rank it 2nd')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'GB&I' }));
    // GB&I: c4 is not on the list, so three qualify and the groups recompute.
    const sections = document.querySelectorAll('[data-golfers-versus]');
    expect(sections).toHaveLength(1);
    expect(sections[0].querySelector('.t100b-sub')).toBeNull();
    expect(screen.queryByText('Course 4')).toBeNull();
    const lines = [...document.querySelectorAll('.t100b-crow')].map(b => { fireEvent.click(b); const t = document.querySelector('.t100b-detail-line')?.textContent; fireEvent.click(b); return t; });
    expect(lines).toContain('Officially ranked 3rd, but golfers rank it 2nd');
  });

});

/* BRIEF_TOP100_MONTHLY_MOVE — the baseline hook follows the rendered list. */
describe('BRIEF_TOP100_MONTHLY_MOVE — panel wiring', () => {
  it('the baseline hook is called with the active list slug and re-queries when the list changes', () => {
    mountWithArgument();
    expect(f.baseline).toHaveBeenCalledWith('global');
    fireEvent.click(screen.getByRole('tab', { name: 'GB&I' }));
    expect(f.baseline).toHaveBeenCalledWith('gb-i');
  });

  it('a baseline position prints the trend line under the row’s arrow', () => {
    // Global qualifying set: c1 members 1st, c4 members 2nd (list 4th) — c4 is the riser.
    f.baseline.mockReturnValue(new Map([['c4', 4]]));
    mountWithArgument();
    fireEvent.click(screen.getByRole('button', { name: 'Course 4' }));
    expect(screen.getByText('↑2 this month')).toBeInTheDocument();
  });

  it('an empty baseline renders no trend line', () => {
    mountWithArgument();
    expect(screen.queryByText(/this month/)).toBeNull();
    expect(screen.queryByText('No change')).toBeNull();
  });
});

describe('BRIEF_TOP100_OFFICIAL_RANK_AND_TAP — panel navigation', () => {
  it('argument row opens its course through the scroll-preserving main-list handler', () => {
    const root = document.createElement('div');
    root.id = 'root';
    root.style.overflowY = 'auto';
    root.style.height = '400px';
    document.body.appendChild(root);
    Object.defineProperty(root, 'scrollTop', { value: 237, configurable: true });
    try {
      mountWithArgument();
      fireEvent.click(screen.getByRole('button', { name: 'Course 4' }));
      expect(screen.getByText((_, el) => el?.textContent === 'Officially ranked 4th, but golfers rank it 2nd')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'View course ›' }));
      expect(sessionStorage.getItem('top100-scroll')).toBe('237');
      expect(screen.getByTestId('course-location')).toHaveTextContent('/courses/c4');
    } finally {
      root.remove();
    }
  });
});
