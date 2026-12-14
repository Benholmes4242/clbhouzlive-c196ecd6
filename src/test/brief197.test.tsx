/**
 * Brief 197 — Your courses fixes, part two: avg_gross is a mean, so the How it
 * plays tile says "average", never "typical" (which means the middle value
 * elsewhere in the app).
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ClubAnalyticsHole, ClubCourseAnalytics } from '@/features/business/clubAnalytics/types';

const d = vi.hoisted(() => ({ row: null as unknown }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { id: 'business', name: 'Sundridge Park Golf Club', club_id: 'club', is_verified: true, category: 'Golf Club' }, isLoading: false }) }));
vi.mock('@/features/business/clubAnalytics/useClubCourseLink', () => ({ useClubCourseLink: () => ({ data: { state: 'seed', courseId: 'east', courseName: 'East' }, isLoading: false }) }));
vi.mock('@/features/business/clubAnalytics/useClubCourseAnalytics', () => ({ useClubCourseAnalytics: () => ({ data: { state: 'ok', data: d.row }, isLoading: false }) }));
vi.mock('@/features/business/claimClub', () => ({ fetchGolfClub: async () => ({ name: 'Sundridge Park Golf Club' }) }));
vi.mock('@/components/business/RequestAnotherCourseSheet', () => ({ RequestAnotherCourseSheet: () => null }));

import ClubAnalyticsPage from '@/pages/ClubAnalyticsPage';
import { CourseHero, courseKpis } from '@/features/business/clubAnalytics/courseHero';

function hole(n: number): ClubAnalyticsHole {
  return { hole_no: n, par: 4, stroke_index: ((n + 4) % 18) + 1, measured_rank: n, avg_to_par: (19 - n) / 18, rounds: 1521, yards: 380,
    low_to_par: null, low_rows: 0, high_to_par: null, high_rows: 0, spread: null, si_should_be: null, places_gap: null, shots_gap: null,
    birdie_plus: 70, par_count: 540, bogey: 592, double_plus: 319 };
}
function payload(over: Partial<ClubCourseAnalytics> = {}): ClubCourseAnalytics {
  return { course_id: 'east', course_name: 'Sundridge Park Golf Club (East Course)', club_courses: [], rounds: 1751, members: 21,
    complete_rounds: 1521, hole_rows: 27382, first_round: '2018-03-01', last_round: '2026-12-01', avg_gross: 85.3,
    holes: Array.from({ length: 18 }, (_, i) => hole(i + 1)),
    outcomes: { ace: 0, albatross: 0, eagle: 24, birdie: 1275, par: 9725, bogey: 10653, double_plus: 5705 }, outcomes_total: 27382,
    months: [{ month: 6, rounds: 300 }, { month: 12, rounds: 40 }], weekdays: [{ dow: 6, rounds: 500 }, { dow: 2, rounds: 60 }],
    years: [{ year: 2025, rounds: 400 }, { year: 2026, rounds: 420 }], tees: [],
    handicap_bands: [{ label: 'Plus', rounds: 153, members: 2 }, { label: '28 and above', rounds: 300, members: 2 }],
    handicap_rounds: 453, competition: null, record_book: null, ...over } as unknown as ClubCourseAnalytics;
}
const firstTile = () => screen.getByTestId('course-kpis').firstElementChild as HTMLElement;
const hero = (over: Partial<ClubCourseAnalytics> = {}) => <CourseHero data={payload(over)} courseCount={1} businessName="Sundridge Park Golf Club" />;
const mountPage = () => render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><ClubAnalyticsPage /></QueryClientProvider></MemoryRouter>);
afterEach(cleanup);

describe('Brief 197 — 85.3 is an average', () => {
  it('with a figure the hero reads "average 18-hole score"', () => {
    render(hero());
    expect(firstTile().firstElementChild?.textContent).toBe('85.3');
    expect(firstTile().lastElementChild?.textContent).toBe('average 18-hole score');
    expect(courseKpis(payload())[0]).toEqual({ id: 'average', figure: '85.3', label: 'average 18-hole score' });
  });
  it('without a figure the hero reads "average 18-hole score, once a full round is in"', () => {
    render(hero({ avg_gross: null }));
    expect(firstTile().firstElementChild?.textContent).toBe('–');
    expect(firstTile().lastElementChild?.textContent).toBe('average 18-hole score, once a full round is in');
  });
  it('the figures beside it in the hero are par or better, rounds and golfers', () => {
    const kpis = courseKpis(payload());
    expect(kpis[1].label).toBe('of holes in par or better');
    expect(kpis.map(kpi => kpi.id)).toEqual(['average', 'par', 'rounds', 'golfers']);
  });
  it.each([['with a figure', {}], ['without a figure', { avg_gross: null }]])('the word "typical" appears nowhere on the page, %s', (_name, over) => {
    d.row = payload(over as Partial<ClubCourseAnalytics>);
    const view = mountPage();
    expect(screen.getByTestId('how-it-plays')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hole 1' }));
    expect(view.container.textContent).toContain('average 18-hole score');
    expect(view.container.textContent).not.toMatch(/typical/i);
  });
  it('no "typical" is written in the page or its sections', () => {
    for (const file of ['src/pages/ClubAnalyticsPage.tsx', 'src/features/business/clubAnalytics/sections.tsx', 'src/features/business/clubAnalytics/courseHero.tsx', 'src/features/business/clubAnalytics/courseLead.ts', 'src/features/business/clubAnalytics/whoPlaysLead.ts']) {
      expect(readFileSync(file, 'utf8')).not.toMatch(/typical/i);
    }
  });
});
