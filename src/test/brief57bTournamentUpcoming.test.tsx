/** Brief 57B — tournament page, upcoming: the overview's upcoming hybrid layout. */
import React from 'react';
import { render, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const data = vi.hoisted(() => ({
  field: [] as Array<{ player_id: string; full_name: string; country: string | null; world_rank: number | null; photo_url: string | null; headshot_override: string | null }>,
  holes: [] as Array<{ hole_no: number; par: number; yards: number; course_par: number; course_name: string }>,
  drawn: [1] as number[],
  groups: [{ teeTime: '2026-12-03T12:52:00Z', startingHole: 1, players: [{ id: 'p1', name: 'Scottie Scheffler' }] }],
  last: [] as Array<{ name: string; rank: string; score: string; country: string | null; year?: string }>,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/features/tourhub/components/TourHubShell', () => ({ TourHubShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/TourPageShell', () => ({ TourPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/tourhub/components/overview-v3/useTournamentPulse', () => ({ useTournamentPulse: () => ({ state: 'upcoming' }) }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: { id: 'e', name: 'Hero World Challenge', event_type: 'stroke', start_date: '2026-12-03', end_date: '2026-12-06', venue_par: 72, current_round: 1, status: 'scheduled', course_timezone: 'America/Nassau' }, isLoading: false, isError: false }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useLeaderboardRealtime', () => ({ useLeaderboardRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentStatusRealtime', () => ({ useTournamentStatusRealtime: () => {} }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: data.field }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/hooks/useTournamentLastYearTop4', () => ({ useTournamentLastYearTop4: () => ({ data: data.last, year: '2025', priorTournamentId: null }) }));
vi.mock('@/features/tourhub/components/overview-v3/usePriorEditionHistory', () => ({ usePriorEditionHistory: () => ({ facts: null, rows: [] }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: new Set() }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentHoleAnalysis', () => ({ useTournamentHoleAnalysis: () => ({ data: null }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: data.holes }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useDrawnRounds', () => ({ useDrawnRounds: () => ({ data: data.drawn }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTeeTimesAll', () => ({ useTeeTimesAll: () => ({ data: data.groups }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentWeekFacts', () => ({ useTournamentWeekFacts: () => ({ data: null, isLoading: false }) }));
/* The shared band (tiles, Your players, Our picks) is the overview's own; the stub marks its place. */
vi.mock('@/features/tourhub/components/overview-v3/HybridHeroBands/HeroBoardBand', () => ({ HeroBoardSection: (p: { phase?: string; tournamentPage?: object }) => p.tournamentPage && p.phase === 'upcoming' ? <div data-tv-section="band" /> : null }));
vi.mock('@/features/tourhub/components/PlayerAvatar', () => ({ PlayerAvatar: (p: { size: number }) => <span data-avatar-size={p.size} /> }));
vi.mock('@/features/tourhub/tournament-v2/sections/FullBoardSheet', () => ({ FullBoardSheet: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/AllTeeTimesSheet', () => ({ AllTeeTimesSheet: () => null }));
vi.mock('@/features/tourhub/tournament-v2/sections/MomentsSection', () => ({ MomentsSection: () => <div data-tv-section="moments" /> }));
import { TournamentPage } from '@/features/tourhub/tournament-v2/TournamentPage';
import { HybridTeeSection as RealTee, HybridFieldSection } from '@/features/tourhub/tournament-v2/sections/TournamentLiveHybrid';
import { OverviewHybridPhoto } from '@/features/tourhub/components/overview-v3/OverviewHybridPhoto';
afterEach(cleanup);

const holes = Array.from({ length: 18 }, (_, i) => ({ hole_no: i + 1, par: [1, 3, 14, 18].includes(i + 1) ? 5 : [4, 7, 12, 15].includes(i + 1) ? 3 : 4, yards: i + 1 === 14 ? 600 : 400 + i, course_par: 72, course_name: 'Albany' }));
const field = Array.from({ length: 8 }, (_, i) => ({ player_id: `p${i}`, full_name: `First Player${i}`, country: null, world_rank: [9, 1, 30, 3, 5, 7, 8, 10][i], photo_url: null, headshot_override: null }));
const page = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub/tournament/e']}><Routes><Route path="/tourhub/tournament/:tournamentId" element={<TournamentPage />} /></Routes></MemoryRouter></QueryClientProvider>);
const meta = { id: 'e', name: 'Hero', event_type: 'stroke', start_date: '2026-12-03', end_date: '2026-12-06', tour_code: 'pga', course_timezone: 'UTC' } as never;

describe('Brief 57B upcoming tournament page', () => {
  it('1. renders hero → band → tees → field → last year → course, with no UpcomingFacts or UpcomingLastYear', () => {
    data.field = field; data.holes = holes; data.last = [{ name: 'Scottie Scheffler', rank: '1', score: '-25', country: null }];
    const { container } = page();
    const order = Array.from(container.querySelectorAll('[data-tv-section],[data-overview-last-year]')).map(n => n.getAttribute('data-tv-section') ?? 'last-year');
    expect(order).toEqual(['hero', 'band', 'tees', 'field', 'last-year', 'course']);
    expect(container.querySelector('[data-upcoming-facts]')).toBeNull();
    expect(container.querySelector('.tv-figures')).toBeNull();
    expect(container.querySelector('[data-tv-section="moments"]')).toBeNull();
  });
  it('2. the glass card carries the countdown, first tee and field; a cup with two teams gets the cup card', () => {
    const tm = { id: 'e', name: 'Hero', status: 'scheduled', startDate: '2026-12-03', endDate: '2026-12-06', tourSlug: 'pga', tourName: 'PGA TOUR', eventType: 'stroke' } as never;
    const state = { kind: 'upcoming', variant: 'far', countdown: '', meta: '' } as never;
    const one = render(<MemoryRouter><OverviewHybridPhoto tournament={tm} state={state} rows={[]} image={null} dates="3–6 Dec" startDay="THURSDAY" roundState={null} first="2026-12-03T11:30:00Z" zone="UTC" fieldSize={20} countdown={[{ value: 5, label: 'days' }] as never} /></MemoryRouter>);
    const card = one.container.querySelector('[data-overview-glass-card]');
    expect(card).not.toBeNull();
    expect(card!.textContent).toContain('5');
    expect(card!.textContent).toContain('11:30');
    expect(card!.textContent).toContain('20');
    one.unmount();
    const cup = { ...(tm as object), eventType: 'cup' } as never;
    const teams = [{ id: 'a', team: { display_name: 'Europe' }, score: null }, { id: 'b', team: { display_name: 'USA' }, score: null }] as never;
    const two = render(<MemoryRouter><OverviewHybridPhoto tournament={cup} state={state} rows={[]} cupRows={teams} image={null} dates={null} startDay={null} roundState={null} first={null} zone={null} fieldSize={0} countdown={[{ value: 5, label: 'days' }] as never} /></MemoryRouter>);
    expect(two.container.querySelector('[data-overview-cup]')).not.toBeNull();
  });
  it('3. the tee card shows the day switch only when R1 and R2 are drawn, and never a score', () => {
    const groups = [{ teeTime: '2026-12-03T12:52:00Z', startingHole: 1, players: [{ id: 'p1', name: 'Scottie Scheffler' }, { id: 'p3', name: 'Xander Schauffele' }] }];
    const rows = [{ id: 'p1', player: { id: 'p1' }, score: -4 }] as never;
    const onRound = vi.fn();
    const props = { groups, round: 1, onAll: () => {}, meta, picks: new Set<string>(), follows: new Set<string>(), field: field.slice(0, 2), defender: 'Scottie Scheffler', rows, phase: 'upcoming' as const, onRound };
    const { container, rerender } = render(<RealTee {...props} rounds={[1, 2]} />);
    const sw = container.querySelector('[data-hybrid-tee-switch]');
    expect(sw).not.toBeNull();
    const buttons = within(sw as HTMLElement).getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(buttons[1]);
    expect(onRound).toHaveBeenCalledWith(2);
    expect(container.querySelector('[data-tee-total]')).toBeNull();
    expect(container.querySelectorAll('[data-hybrid-tee-player]')).toHaveLength(2);
    rerender(<RealTee {...props} rounds={[1]} />);
    expect(container.querySelector('[data-hybrid-tee-switch]')).toBeNull();
  });
  it('4. the field card shows the top six by world rank and its door opens the sheet; empty hides it', () => {
    render(<HybridFieldSection field={field} tour="pga" />);
    const players = document.querySelectorAll('[data-hybrid-field-player]');
    expect(Array.from(players).map(p => p.getAttribute('data-hybrid-field-player'))).toEqual(['p1', 'p3', 'p4', 'p5', 'p6', 'p0']);
    expect(players[0].querySelector('[data-avatar-size="34"]')).not.toBeNull();
    expect(players[0].querySelector('small')?.textContent).toBe('World no. 1');
    const more = document.querySelector('[data-hybrid-field-more]') as HTMLElement;
    expect(more.textContent).toContain('8');
    fireEvent.click(more);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    cleanup();
    const { container } = render(<HybridFieldSection field={[]} tour="pga" />);
    expect(container.innerHTML).toBe('');
  });
  it('5. last year shows from the page reads and hides when there is no last year', () => {
    data.field = field; data.holes = holes; data.last = [{ name: 'Scottie Scheffler', rank: '1', score: '-25', country: null }];
    const a = page();
    expect(a.container.querySelector('[data-overview-last-year]')).not.toBeNull();
    a.unmount();
    data.last = [];
    const b = page();
    expect(b.container.querySelector('[data-overview-last-year]')).toBeNull();
  });
  it('6. the course shows OUT/IN scorecards and the glance tiles, with no All 18 holes action', () => {
    data.field = field; data.holes = holes; data.last = [];
    const { container } = page();
    const course = container.querySelector('[data-tv-section="course"]') as HTMLElement;
    expect(course.querySelectorAll('[data-scorecard-card]')).toHaveLength(2);
    expect(Array.from(course.querySelectorAll('[data-hybrid-tile]')).map(t => t.getAttribute('data-hybrid-tile'))).toEqual(['longest', 'shortest4']);
    expect(course.querySelector('[data-hybrid-tile="longest"] b')?.textContent).toBe('14th');
    expect(within(course).queryAllByRole('button')).toHaveLength(0);
    data.holes = [];
    cleanup();
    expect(page().container.querySelector('[data-tv-section="course"]')).toBeNull();
  });
});
