/** Brief 63: Leaderboards tab, live state (mock63). Structure only; the
 * react-i18next mock is the canonical one (t returns defaultValue or ''). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import fs from 'node:fs';
import path from 'node:path';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { LeaderboardTab } from '@/features/tourhub/leaderboard/LeaderboardTab';
import { liveTabRoundColumns, liveTabMovement, liveTabCutIndex, liveTabYourPlayersTitle, liveTabFootnoteKeys } from '@/features/tourhub/leaderboard/liveTabRules';

const f = vi.hoisted(() => ({
  entries: [] as BoardEntry[],
  meta: { current_round: 2, status: 'inprogress', cut_round: 2, projected_cutline: -1 } as Record<string, unknown>,
  live: [] as unknown[],
  follows: new Set<string>(),
  hero: vi.fn(),
  sheet: vi.fn(),
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '', i18n: { language: 'en' } }), Trans: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })), from: vi.fn(() => ({ select: () => ({ eq: async () => ({ data: [], error: null }) }) })), channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn() })), removeChannel: vi.fn() } }));
vi.mock('@/features/tourhub/hooks/useLiveTournaments', () => ({ useLiveTournaments: () => ({ data: f.live, isLoading: false }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', () => ({ useTourLeaderboard: () => ({ data: f.entries, isLoading: false }), useTourTeeTimesEnriched: () => ({ data: [] }) }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: f.meta }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: f.follows, toggle: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
vi.mock('@/features/tourhub/hooks/useTournamentPick', () => ({ usePickField: () => ({ data: [], isError: false }) }));
vi.mock('@/features/tourhub/tournament-v2/data/useTournamentCourseHoles', () => ({ useTournamentCourseHoles: () => ({ data: [], isError: false }) }));
vi.mock('@/features/tourhub/components/overview-v3/useOverviewRoundState', () => ({ useOverviewRoundState: () => ({ result: null, meta: null }) }));
vi.mock('@/features/tourhub/components/overview-v3/OverviewHybridPhoto', () => ({ OverviewHybridPhoto: (p: unknown) => { f.hero(p); return <div data-testid="shared-hero" />; } }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: (p: { open: boolean }) => { f.sheet(p); return p.open ? <div data-testid="sheet" /> : null; } }));

const source = (p: string) => fs.readFileSync(path.resolve(process.cwd(), p), 'utf8');
const row = (id: string, position: number, score: number, extra: Partial<BoardEntry> = {}): BoardEntry => ({ id, position, score, thru: 18, today: score, today_round: 2, round_1: 0, round_2: score, player: { id, full_name: `Player ${id}` }, ...extra });
const event = (id: string) => ({ id, name: `Event ${id} Open`, status: 'inprogress', currentRound: 2, tourSlug: 'pga', leaderName: 'Lead Er', leaderCount: 1, leaderToPar: -5 });
function Where() { return <div data-testid="where">{useLocation().search}</div>; }
const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/tourhub?tab=live']}><LeaderboardTab /><Where /></MemoryRouter></QueryClientProvider>);
afterEach(() => { cleanup(); f.hero.mockClear(); f.follows = new Set(); f.meta = { current_round: 2, status: 'inprogress', cut_round: 2, projected_cutline: -1 }; });

describe('Brief 63 live tab', () => {
  it('the hero is the shared OverviewHybridPhoto with live state and no height override', () => {
    f.live = [event('a')]; f.entries = [row('p1', 1, -5)];
    const v = mount();
    expect(v.getByTestId('shared-hero')).toBeTruthy();
    const props = f.hero.mock.calls[0][0] as { state: { kind: string; round: number }; fieldSize: number };
    expect(props.state.kind).toBe('live'); expect(props.state.round).toBe(2); expect(props.fieldSize).toBe(1);
    expect(v.container.querySelector('[data-lb63-hero]')?.getAttribute('style')).toBeNull();
  });
  it('chips render only with more than one live event, under the hero, and set ?event=', () => {
    f.live = [event('a')]; f.entries = [row('p1', 1, -5)];
    let v = mount(); expect(v.container.querySelector('[data-lb63-chips]')).toBeNull(); cleanup();
    f.live = [event('a'), event('b')];
    v = mount();
    const chips = v.container.querySelector('[data-lb63-chips]')!;
    expect(chips.previousElementSibling?.hasAttribute('data-lb63-hero')).toBe(true);
    expect(chips.querySelectorAll('button')).toHaveLength(2);
    fireEvent.click(chips.querySelectorAll('button')[1]);
    expect(v.getByTestId('where').textContent).toContain('event=b');
    expect(chips.querySelectorAll('button')[1].getAttribute('aria-pressed')).toBe('true');
  });
  it('tiles render from the board data: finished ring and low today; field average absent below the gate', () => {
    f.live = [event('a')]; f.entries = [row('p1', 1, -5), row('p2', 2, -3, { thru: 9 })];
    const v = mount();
    const tiles = v.container.querySelector('[data-overview-hybrid-tiles]')!;
    expect(tiles.querySelector('[data-hybrid-tile="finished"] b')?.textContent).toBe('1/2');
    expect(tiles.querySelector('[data-hybrid-tile="low"] b')?.textContent).toBe('−5');
    expect(tiles.querySelector('[data-hybrid-tile="field"]')).toBeNull();
  });
  it('Your players renders only when someone in the field is followed', () => {
    f.live = [event('a')]; f.entries = [row('p1', 1, -5), row('p2', 2, -3)];
    let v = mount(); expect(v.container.querySelector('[data-lb63-your-players]')).toBeNull(); cleanup();
    f.follows = new Set(['p2']);
    v = mount();
    const mine = v.container.querySelector('[data-lb63-your-players]')!;
    expect(mine.querySelectorAll('[data-lb63-row]')).toHaveLength(1);
    expect(mine.querySelector('[data-lb63-head]')).toBeNull();
  });
  it('Your players title: best placed first, plus the wrong side of the cut', () => {
    const t = (k: string, o?: Record<string, unknown>) => k === 'liveTab.yourPlayers.position' ? `${o?.name} ${o?.pos}` : k === 'liveTab.yourPlayers.wrongSide' ? `${o?.name} wrong` : k === 'numberLanguage.tied' ? `tied ${o?.pos}` : k.startsWith('numberLanguage.positions.') ? `pos${k.split('.').pop()}` : k;
    const smith = row('s', 3, -9, { player: { id: 's', full_name: 'Cameron Smith' } });
    const noren = row('n', 4, -7, { position_tied: true, player: { id: 'n', full_name: 'Alex Noren' } });
    const lee = row('l', 72, 0, { position_tied: true, player: { id: 'l', full_name: 'Min Woo Lee' } });
    expect(liveTabYourPlayersTitle(t, [noren], () => false)).toBe('Noren tied pos4');
    expect(liveTabYourPlayersTitle(t, [lee, noren, smith], e => e.id === 'l')).toBe('Smith pos3, Lee wrong');
  });
  it('round columns: previous plus current, R1 alone in round one, previous dropped at ≤340', () => {
    expect(liveTabRoundColumns(1, false)).toEqual([1]);
    expect(liveTabRoundColumns(2, false)).toEqual([1, 2]);
    expect(liveTabRoundColumns(4, false)).toEqual([3, 4]);
    expect(liveTabRoundColumns(4, true)).toEqual([4]);
  });
  it('movement marks: up, down, unchanged, and dashes before round 2', () => {
    expect(liveTabMovement(3, 2)).toEqual({ text: '▲3', tone: 'up' });
    expect(liveTabMovement(-5, 2)).toEqual({ text: '▼5', tone: 'down' });
    expect(liveTabMovement(0, 2).tone).toBe('none');
    expect(liveTabMovement(4, 1)).toEqual({ text: '–', tone: 'none' });
  });
  it('leader wash, projected cut row position and copy, and opacity below the cut', () => {
    // Item 4 final ruling: this is live, not a completed cut round; assertions unchanged.
    f.live = [event('a')]; f.entries = [row('p1', 1, -5, { thru: 12, today: -5 }), row('p2', 2, -1, { thru: 15, today: -1 }), row('p3', 3, 2)];
    const v = mount();
    const board = v.container.querySelector('[data-lb63-board]')!;
    const rows = board.querySelectorAll('[data-lb63-row]');
    expect(rows[0].classList.contains('lb63-lead')).toBe(true);
    expect(rows[1].classList.contains('lb63-lead')).toBe(false);
    const cut = board.querySelector('[data-lb63-cut="projected"]')!;
    expect(cut.nextElementSibling?.getAttribute('data-lb63-row')).toBe('p3');
    expect(rows[2].classList.contains('lb63-out')).toBe(true);
    expect(rows[1].classList.contains('lb63-out')).toBe(false);
    expect(source('src/features/tourhub/leaderboard/liveTab63.css')).toMatch(/\.lb63-out \{ opacity:\.45; \}/);
  });
  it('actual cut: first missed-cut row starts below the line and never projected once past the cut round', () => {
    const rows = [row('a', 1, -5), row('b', 2, -1), row('c', null as never, 3, { status: 'CUT' })];
    expect(liveTabCutIndex(rows, { status: 'inprogress', currentRound: 3, cutRound: 2, cutline: 1, projectedCutline: -1 })).toBe(2);
    expect(liveTabCutIndex(rows, { status: 'inprogress', currentRound: 2, cutRound: 2, cutline: null, projectedCutline: -2 })).toBe(1);
  });
  it('the footnote drops clauses whose marks are absent', () => {
    expect(liveTabFootnoteKeys({ finished: true, movement: false, following: false, pick: false })).toEqual(['tap', 'finished']);
    expect(liveTabFootnoteKeys({ finished: true, movement: true, following: true, pick: true })).toEqual(['tap', 'finished', 'arrows', 'following', 'pick']);
  });
  it('a row tap opens the existing ScorecardSheet', () => {
    f.live = [event('a')]; f.entries = [row('p1', 1, -5)];
    const v = mount();
    fireEvent.click(v.container.querySelector('[data-lb63-board] [data-lb63-row="p1"]')!);
    expect(v.getByTestId('sheet')).toBeTruthy();
  });
  it('the redirect to Overview when nothing is live is unchanged, and FullBoardSheet keeps LiveBoard', () => {
    expect(source('src/features/tourhub/pages/TourHubMainPage.tsx')).toContain("setSearchParams({ tab: 'overview' }, { replace: true });");
    const sheet = source('src/features/tourhub/tournament-v2/sections/FullBoardSheet.tsx');
    expect(sheet).toContain('LiveBoard'); expect(sheet).not.toContain('LiveTabRows');
  });
});
