/** Brief 80B: server played-state drives list tick/pill and review refresh. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { PlayedEntry } from '@/hooks/played/playedRules';
const f = vi.hoisted(() => ({ played: [] as PlayedEntry[], rpc: vi.fn(), toast: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ isGuestUser: () => false }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign((...a: unknown[]) => f.toast(...a), { error: vi.fn(), success: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => f.rpc(...a), functions: { invoke: vi.fn(() => Promise.resolve({})) } } }));
import { BrowseCourseCard } from '@/components/courses/BrowseCourseCard';
import { CourseListRow } from '@/components/courses/CourseListRow';
import { invalidateCourseRatingCaches } from '@/utils/invalidateCourseRatingCaches';
import { viewerPill, lockedReason } from '@/hooks/played/playedRules';
import type { StatBrowseRow } from '@/components/courses/useStatBrowse';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildAreaTabs } from '@/components/courses/browse/playedRings';
const playedCss = readFileSync(resolve(__dirname, '../features/played/played.css'), 'utf8');
const entry = (p: Partial<PlayedEntry> = {}): PlayedEntry => ({ course_id: 'c', via_rating: false, via_round: false, via_tick: false, rating: null, ticked_at: null, can_untick: true, rounds: 0, ...p });
const row = { course_id: 'c', name: 'Muirfield', region: 'East Lothian', sub_country: 'Scotland', country: 'Britain & Ireland', image_url: null, community_rating: null, review_count: 0, rounds: 0, members: 0, all_rounds: 0, played_members: 0, avg_to_par: null, course_record: null, design_score: null, condition_score: null, clubhouse_score: null, facilities_score: null, memberships: [] } as unknown as StatBrowseRow;
let qc: QueryClient;
function mount(source: 'top100_list' | 'courses_list' = 'top100_list', variant: 'card' | 'row' = 'card') {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><MemoryRouter>{variant === 'card' ? <BrowseCourseCard row={row} variant="top100" playedTick={source} onClick={() => {}} /> : <CourseListRow row={row} lens="played" playedTick={source} onClick={() => {}} />}</MemoryRouter></QueryClientProvider>);
}
beforeEach(() => {
  f.played = []; f.toast.mockReset(); f.rpc.mockReset();
  f.rpc.mockImplementation((name: string, args?: { p_played: boolean }) => {
    if (name === 'set_course_played') f.played = args?.p_played ? [entry({ via_tick: true })] : [];
    return Promise.resolve({ data: name === 'get_my_played_courses' ? f.played : [], error: null });
  });
});
afterEach(cleanup);
describe('80B list state', () => {
  it('Iran courses land in the Middle East pill', () => {
    expect(buildAreaTabs([{ id: 'iran-course', country: 'Middle East', subCountry: 'Iran', region: null, continent: null, lat: null, lng: null }], null)).toEqual([{ id: 'middle-east', label: 'Middle East', courseIds: ['iran-course'] }]);
  });
  it('card circle is 29px (36px reduced 20%) with the unchanged 44px target and pinned corner', async () => {
    const style = document.createElement('style');
    style.textContent = playedCss;
    document.head.append(style);
    try {
      mount();
      const tick = await screen.findByRole('button', { name: 'Mark Muirfield as played' });
      const circle = tick.querySelector('span');
      if (!circle) throw new Error('Card tick circle missing');
      const target = getComputedStyle(tick);
      const visible = getComputedStyle(circle);
      expect(target.width).toBe('44px');
      expect(target.height).toBe('44px');
      expect(visible.width).toBe(`${Math.round(36 * 0.8)}px`);
      expect(visible.height).toBe('29px');
      expect(target.top).toBe('6px');
      expect(target.right).toBe('6px');
      expect(visible.marginTop).toBe('4px');
      expect(visible.marginRight).toBe('4px');
      expect(visible.justifySelf).toBe('end');
      expect(visible.alignSelf).toBe('start');
      expect(circle.querySelector('svg')).toHaveAttribute('width', '12.8');
      expect(circle.querySelector('path')).toHaveAttribute('stroke-width', '2.6');
    } finally {
      style.remove();
    }
  });
  it.each(['card', 'row'] as const)('reviewed %s has a reviewed pill and no tick', async (variant) => {
    f.played = [entry({ via_rating: true, rating: 9, can_untick: false })];
    const { container } = mount('top100_list', variant);
    await waitFor(() => expect(container.querySelector('[data-viewer-pill="rated"]')).not.toBeNull());
    expect(container.querySelector('.pl-tk, .pl-rtk')).toBeNull();
    expect(viewerPill(f.played[0])).toBe('rated');
  });
  it('played by tap has a green tick, no pill and unticks through the existing write', async () => {
    f.played = [entry({ via_tick: true })];
    const { container } = mount();
    const tick = await screen.findByRole('button', { name: 'Muirfield played' });
    expect(tick).toHaveAttribute('data-on', 'true');
    expect(container.querySelector('[data-viewer-pill]')).toBeNull();
    fireEvent.click(tick);
    await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('set_course_played', { p_course_id: 'c', p_played: false }));
    expect(await screen.findByRole('button', { name: 'Mark Muirfield as played' })).toHaveAttribute('data-on', 'false');
  });
  it('via_round stays green, refuses writes and explains the handicap-record lock', async () => {
    f.played = [entry({ via_round: true, rounds: 2, can_untick: false })];
    mount();
    const tick = await screen.findByRole('button', { name: 'Muirfield played' });
    expect(tick).toHaveAttribute('data-on', 'true');
    fireEvent.click(tick);
    expect(f.toast).toHaveBeenCalledWith('Played via your handicap record');
    expect(lockedReason(f.played[0])).toBe('Played via your handicap record');
    expect(f.rpc).not.toHaveBeenCalledWith('set_course_played', expect.anything());
  });
  it('not played has a grey tick and no pill', async () => {
    const { container } = mount();
    const tick = await screen.findByRole('button', { name: 'Mark Muirfield as played' });
    expect(tick).toHaveAttribute('data-on', 'false');
    expect(container.querySelector('[data-viewer-pill]')).toBeNull();
  });
  it.each([true, false])('top100_list never reserves a you-line when reviewed=%s', async (reviewed) => {
    f.played = [entry({ via_rating: reviewed, rating: reviewed ? 9 : null, via_tick: !reviewed })];
    const { container } = mount();
    await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('get_my_played_courses', {}));
    await waitFor(() => expect(container.querySelector('[data-viewer-pill="rated"], .pl-tk[data-on="true"]')).not.toBeNull());
    expect(container.querySelector('[data-you-line]')).toBeNull();
  });
  it('courses_list retains its existing you-line', async () => {
    f.played = [entry({ via_tick: true })];
    const { container } = mount('courses_list');
    await screen.findByRole('button', { name: 'Rate it ›' });
    expect(container.querySelector('[data-you-line="unrated"]')).not.toBeNull();
  });
  it.each([true, false])('review-delete invalidation restores the tick with remaining played=%s', async (stillPlayed) => {
    f.played = [entry({ via_rating: true, rating: 9, can_untick: false })];
    const { container } = mount();
    await waitFor(() => expect(container.querySelector('[data-viewer-pill="rated"]')).not.toBeNull());
    f.played = stillPlayed ? [entry({ via_round: true, rounds: 1, can_untick: false })] : [];
    invalidateCourseRatingCaches(qc);
    const tick = await screen.findByRole('button', { name: stillPlayed ? 'Muirfield played' : 'Mark Muirfield as played' });
    expect(tick).toHaveAttribute('data-on', String(stillPlayed));
    expect(container.querySelector('[data-viewer-pill]')).toBeNull();
  });
});