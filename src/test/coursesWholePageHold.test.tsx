import React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const f = vi.hoisted(() => ({ ready: {} as Record<string, boolean>, user: null as { id: string } | null }));
const section = vi.hoisted(() => async (id: string) => { const { useSectionReady } = await import('@/components/courses/browse/PageLoadGate'); return () => { useSectionReady(id, f.ready[id] === true); return <div data-testid={id} />; }; });
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, loading: false }) }));
vi.mock('@/components/courses/useStatBrowse', () => ({ useCourseBrowseTruth: () => ({ data: null, isFetched: f.ready.figures }) }));
vi.mock('@/components/courses/useBrowseReviews', () => ({ useBrowseReviews: () => ({ pool: [], isPending: !f.ready.latestReviews }) }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: () => vi.fn() }));
vi.mock('@/components/courses/CourseMasthead', () => ({ HERO_FIGURE_LABEL: {}, HERO_FIGURE_VALUE: {} }));
vi.mock('@/components/courses/browse/sectionShells', () => ({ WhoPlayingShell: () => <div data-testid="who-shell" />, ByRegionShell: () => <div data-testid="region-shell" />, LatestCoursesShell: () => <div data-testid="courses-shell" />, FiguresRowShell: () => null, LatestHolesShell: () => <div data-testid="latest-holes-shell" />, ClbhouzTenShell: () => <div data-testid="ten-shell" /> }));
vi.mock('@/components/courses/StatBrowse', async () => ({ default: await section('list') }));
// Brief 206 §3: the clbhouz Ten and Latest holes ride in the played section's `between` slot.
vi.mock('@/components/courses/browse/WhoPlayingSection', async () => { const Who = await section('whoPlaying'); return { WhoPlayingSection: ({ between }: { between?: React.ReactNode }) => <><Who />{between}</> }; });
vi.mock('@/components/courses/browse/ByRegionSection', async () => ({ ByRegionSection: await section('byRegion'), ALL_COURSES_ANCHOR: 'all-courses' }));
vi.mock('@/components/courses/browse/LatestCoursesSection', async () => ({ LatestCoursesSection: await section('latestCourses') }));
vi.mock('@/components/courses/browse/ClbhouzTenSection', async () => ({ ClbhouzTenSection: await section('clbhouzTen') }));
vi.mock('@/components/courses/browse/HardestSection', async () => ({ HardestSection: await section('hardest') }));
vi.mock('@/components/courses/browse/LatestHolesSection', async () => ({ LatestHolesSection: await section('latestHoles') }));
vi.mock('@/components/courses/browse/LatestReviewsSection', () => ({ LatestReviewsSection: () => null }));
// Brief 222 §4: the two people rails join the gate with their own ids.
vi.mock('@/components/courses/browse/CoursesPeopleRail', async () => { const Pros = await section('prosRail'); const Businesses = await section('businessRail'); return { CoursesPeopleRail: ({ kind }: { kind: string }) => (kind === 'pros' ? <Pros /> : <Businesses />) }; });
import CoursesBrowsePage from '@/components/courses/CoursesBrowsePage';
// The page's own reads (the reviews pool's author rounds) need a query client.
const cache = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const tree = () => <QueryClientProvider client={cache}><CoursesBrowsePage onOpenDirectory={() => {}} /></QueryClientProvider>;
beforeEach(() => { f.ready = {}; f.user = null; });
afterEach(cleanup);
it('holds the list and all sections together until the list is ready, preserving the list outside section bleed', () => {
  f.user = { id: 'u' };
  const view = render(tree());
  expect(screen.getByTestId('who-shell')).toBeVisible();
  expect(screen.queryByTestId('region-shell')).toBeNull();
  expect(screen.queryByTestId('courses-shell')).toBeNull();
  expect(screen.queryByTestId('latestCourses')).toBeNull();
  for (const id of ['whoPlaying', 'latestHoles', 'list']) expect(screen.getByTestId(id)).not.toBeVisible();
  f.ready = Object.fromEntries(['whoPlaying', 'clbhouzTen', 'latestHoles', 'prosRail', 'businessRail', 'latestReviews', 'figures'].map(id => [id, true]));
  view.rerender(tree());
  expect(screen.getByTestId('list')).not.toBeVisible();
  f.ready.list = true; view.rerender(tree());
  expect(screen.queryByTestId('region-shell')).toBeNull();
  expect(screen.getByTestId('list')).toBeVisible();
  expect(screen.getByTestId('list').parentElement).toBe(screen.getByTestId('whoPlaying').parentElement?.parentElement);
});
it('the signed-out fallback omits the circle shell', () => { render(tree()); expect(screen.queryByTestId('who-shell')).toBeNull(); expect(screen.queryByTestId('region-shell')).toBeNull(); expect(screen.queryByTestId('courses-shell')).toBeNull(); });
// FIX_COURSES_GUEST_LOADING_SHELL: the guest fallback must show a shell, and it
// must be the shell of the first section a signed-out visitor actually sees.
// Brief 206 §4.3: that section is now the clbhouz Ten.
it('the guest fallback shows the clbhouz Ten shell and the signed-in fallback the circle shell', () => {
  render(tree());
  expect(screen.getByTestId('ten-shell')).toBeVisible();
  expect(screen.queryByTestId('latest-holes-shell')).toBeNull();
  expect(screen.queryByTestId('who-shell')).toBeNull();
  cleanup();
  f.user = { id: 'u' };
  render(tree());
  expect(screen.getByTestId('who-shell')).toBeVisible();
  expect(screen.queryByTestId('ten-shell')).toBeNull();
  expect(screen.queryByTestId('latest-holes-shell')).toBeNull();
});
