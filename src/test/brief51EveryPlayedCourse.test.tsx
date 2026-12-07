// @vitest-environment jsdom
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import courses from '@/locales/en/courses.json';
import { BrowseCourseCard } from '@/components/courses/BrowseCourseCard';
import { CourseListRow } from '@/components/courses/CourseListRow';
import { browseFiguresForScope, type StatBrowseRow } from '@/components/courses/useStatBrowse';
import StatBrowse from '@/components/courses/StatBrowse';

const f = vi.hoisted(() => ({ rows: [] as unknown[], lens: '', country: null as string | null }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null, loading: false }) }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => ({ settled: true, noHandicap: true }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/courses/useCourseRecordHolders', () => ({ useCourseRecordHolders: () => ({ map: new Map(), players: new Map() }) }));
vi.mock('@/components/courses/useStatBrowse', async original => ({
  ...await original<Record<string, unknown>>(),
  useCourseBrowseTruth: () => ({ data: { baseRows: [] } }),
  useStatBrowseList: (args: { lens: string; country: string | null }) => {
    f.lens = args.lens; f.country = args.country;
    return { rows: f.rows, totalCount: f.rows.length, isLoading: false, isPaging: false, loadMore: vi.fn() };
  },
  useStatBrowseFacets: () => ({ data: {
    countries: [
      { country: 'USA', sub_country: 'Texas', courses: 15, directory_total: 30 },
      { country: 'Continental Europe', sub_country: 'Spain', courses: 14, directory_total: 30 },
      { country: 'Continental Europe', sub_country: 'Portugal', courses: 17, directory_total: 30 },
      { country: 'Britain & Ireland', sub_country: 'England', courses: 10, directory_total: 30 },
      { country: 'Middle East', sub_country: 'UAE', courses: 6, directory_total: 30 },
      { country: 'Oceania', sub_country: 'Australia', courses: 3, directory_total: 30 },
      { country: 'Rest of World', sub_country: 'South Africa', courses: 2, directory_total: 30 },
    ], regions: [], played_total: 67, scored_total: 10, directory_total: 210,
  } }),
}));

const row: StatBrowseRow = {
  course_id: 'south', name: 'Quinta do Lago (South)', country: 'Continental Europe', sub_country: 'Portugal', region: 'Algarve',
  image_url: null, community_rating: 9.6, review_count: 3, global_rank: null, regional_rank: null,
  rounds: 0, members: 0, all_rounds: 36, played_members: 2, avg_to_par: null,
  total_yards: null, tee_label: null, course_record: null, open_crowns: 0, total_count: 1,
  design_score: null, condition_score: null, clubhouse_score: null, facilities_score: null,
  difficulty_percentile: null, memberships: [],
};
const translations = createInstance();
await translations.use(initReactI18next).init({ lng: 'en', resources: { en: { courses } }, interpolation: { escapeValue: false } });
function mountBrowse(entry: string) {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <I18nextProvider i18n={translations}><MemoryRouter initialEntries={[entry]}><StatBrowse onOpenDirectory={vi.fn()} /></MemoryRouter></I18nextProvider>
  </QueryClientProvider>);
}
beforeEach(() => { f.rows = []; localStorage.clear(); });

describe('Brief 51 every played course', () => {
  it('groups Portugal, Spain and Texas after Britain & Ireland by course counts', () => {
    mountBrowse('/courses?lens=played');
    fireEvent.click(screen.getByRole('combobox', { name: 'Select area' }));
    const groups = screen.getAllByRole('group');
    expect(groups.map(group => group.getAttribute('aria-labelledby') ? document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent : '')).toEqual([
      'Britain & Ireland', 'Continental Europe', 'USA', 'Middle East', 'Oceania', 'Rest of World',
    ]);
    expect(within(groups[1]).getAllByRole('option').map(option => option.textContent)).toEqual(['Portugal', 'Spain']);
    expect(within(groups[2]).getByRole('option', { name: 'Texas' })).toBeInTheDocument();
    expect(within(groups[0]).getByRole('option', { name: 'England' })).toHaveAccessibleName('England');
  });
  it('Most played uses 36 all rounds and two played members, not scored counts', () => {
    const { container } = render(<BrowseCourseCard row={row} lens="played" onClick={vi.fn()} />);
    expect(container.querySelector('.course-list-figure')?.textContent).toBe('36');
    expect(container.querySelector('.course-list-lead-label')?.textContent).toBe('rounds');
    expect(container.querySelector('.course-list-members')?.textContent).toBe('2 members');
  });
  it('rated-only course leads with one member played and no side count', () => {
    const { container } = render(<BrowseCourseCard row={{ ...row, all_rounds: 0, played_members: 1 }} lens="played" onClick={vi.fn()} />);
    expect(container.querySelector('.course-list-figure')?.textContent).toBe('1');
    expect(container.querySelector('.course-list-lead-label')?.textContent).toBe('member played');
    expect(container.querySelector('.course-list-members')).toBeNull();
  });
  it('multiple members with no rounds use members played', () => {
    const { container } = render(<BrowseCourseCard row={{ ...row, all_rounds: 0 }} lens="played" onClick={vi.fn()} />);
    expect(container.querySelector('.course-list-lead-label')?.textContent).toBe('members played');
  });
  it('Most played list column is a dash for zero all rounds', () => {
    const { container } = render(<CourseListRow row={{ ...row, all_rounds: 0 }} lens="played" onClick={vi.fn()} />);
    expect(container.querySelector('.course-list-row-figure')?.textContent).toBe('–');
  });
  it('Toughest side sample and missing-stat fallback still use scored rounds', () => {
    const view = render(<BrowseCourseCard row={{ ...row, rounds: 4, avg_to_par: 2.5 }} lens="toughest" onClick={vi.fn()} />);
    expect(view.container.querySelector('.course-list-members')?.textContent).toBe('4 rounds');
    view.rerender(<BrowseCourseCard row={{ ...row, rounds: 4 }} lens="toughest" onClick={vi.fn()} />);
    expect(view.container.querySelector('.course-list-figure')?.textContent).toBe('4');
  });
  it('Top 100 unscored rounds do not show the no-rounds state', () => {
    const { container } = render(<BrowseCourseCard row={row} variant="top100" onClick={vi.fn()} />);
    expect(container.querySelector('.course-list-no-rounds')).toBeNull();
    expect(container.querySelector('.course-list-figure')?.textContent).toBe('9.6');
  });
  it('scope rounds sum all rounds, holes multiply by 18, average uses scored rounds', () => {
    const base = { course_id: 'one', region: 'Algarve', sub_country: 'Portugal', name: 'One', image_url: null, played_members: 2 };
    const rows = [
      { ...base, rounds: 4, all_rounds: 10, avg_to_par: 2 },
      { ...base, course_id: 'two', rounds: 2, all_rounds: 8, avg_to_par: 8 },
      { ...base, course_id: 'three', rounds: 0, all_rounds: 36, avg_to_par: null },
      { ...base, course_id: 'four', rounds: 0, all_rounds: 0, avg_to_par: null },
    ];
    expect(browseFiguresForScope(rows, { country: 'Portugal' })).toEqual({ courses: 4, rounds: 54, holes: 972, avgToPar: 4 });
  });
  it('Portugal Toughest identifies missing scored rounds and switches to Most played', () => {
    mountBrowse('/courses?country=Portugal&lens=toughest');
    expect(screen.getByText('No scored rounds in Portugal yet.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'See Portugal in Most played' }));
    expect(f.lens).toBe('played');
    expect(f.country).toBe('Portugal');
  });
});
