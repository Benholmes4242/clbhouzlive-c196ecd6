import React from 'react';
import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import { BoardTable, computeBoardColumns } from '@/features/tourhub/leaderboard/BoardTable';
import { LiveBoard } from '@/features/tourhub/leaderboard/LiveBoard';
import type { TournamentMeta } from '@/features/tourhub/leaderboard/useTournamentMeta';
import { FullBoardSheet } from '@/features/tourhub/tournament-v2/sections/FullBoardSheet';
import {
  filterFullBoard,
  formatFieldScore,
  fullBoardFieldAverage,
  fullBoardKicker,
  fullBoardMetaLine,
  fullBoardTiles,
  thruRowIsOnCourse,
} from '@/features/tourhub/tournament-v2/sections/fullBoardRules';

const f = vi.hoisted(() => ({ follows: new Set<string>() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/components/ui/BottomSheet', () => ({ BottomSheet: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: () => null }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: f.follows, toggle: vi.fn() }) }));
vi.mock('@/features/tourhub/hooks/useAIPredictions', () => ({ useAIPredictions: () => ({ data: null }) }));
vi.mock('@/features/tourhub/tournament-v2/sections/HeroRoundPanel', () => ({ HeroRoundPanel: () => <div data-hero-round-panel /> }));

const noneCut = { kind: 'none' as const, cutline: null, extraCount: 0 };
const named = (
  id: string,
  fullName: string,
  position: number | null,
  score: number | null,
  rounds: Array<number | null> = [null, null, null, null],
  extra: Partial<BoardEntry> = {},
): BoardEntry => ({
  id,
  position,
  position_tied: false,
  score,
  round_1: rounds[0],
  round_2: rounds[1],
  round_3: rounds[2],
  round_4: rounds[3],
  player: { id, sr_id: id, full_name: fullName },
  ...extra,
});

const meta = (extra: Partial<TournamentMeta> = {}): TournamentMeta => ({
  id: 'event', name: 'Nedbank Golf Challenge in honour of Gary Player',
  venue_name: 'Gary Player CC', venue_course_name: null, venue_city: 'Sun City', venue_country: 'ZA', venue_state: null,
  golf_course_id: null, course_sub_country: null, course_place: null, venue_par: 72, venue_yardage: null,
  start_date: '2026-12-03', end_date: '2026-12-06', current_round: 4, current_round_status: null,
  status: 'closed', cutline: null, projected_cutline: null, cut_round: null, purse: null,
  winner_id: 'p1', event_type: 'stroke', defending_champion: null, timezone: null,
  tour_code: 'euro', tour_full_name: 'DP World Tour', ...extra,
});

const finishedRows = (): BoardEntry[] => [
  named('p1', 'David Puig', 1, -8, [-3, -1, -1, -3], { thru: 18 }),
  named('p2', 'Justin Rose', 2, -7, [-1, -3, -2, -1], { thru: 18 }),
  named('p3', 'Daniel Bryant', 3, -5, [-6, -2, 1, 2], { thru: 18 }),
  named('p4', 'Wyndham Clark', 4, -4, [-6, 2, -1, 1], { thru: 18 }),
  ...Array.from({ length: 8 }, (_, index) => named(`p${index + 5}`, `Player ${index + 5}`, index + 5, index, [0, 0, 0, 0], { thru: 18 })),
];

const liveRows = (): BoardEntry[] => [
  named('p1', 'David Puig', 1, -6, [-3, -1, -2, null], { today: -2, today_round: 3, thru: 14 }),
  named('p2', 'Justin Rose', 2, -5, [-1, -3, -1, null], { today: -1, today_round: 3, thru: 16 }),
  named('p3', 'Daniel Bryant', 3, -5, [-6, -2, 3, null], { today: 3, today_round: 3, thru: 18 }),
  ...Array.from({ length: 9 }, (_, index) => named(`p${index + 4}`, `Player ${index + 4}`, index + 4, 0, [0, 0, 0, null], { today: 0, today_round: 3, thru: 9 })),
];
const liveMeta = () => meta({ status: 'inprogress', winner_id: null, current_round: 3 });
const columnsFor = (rows: BoardEntry[], metaValue: TournamentMeta) => computeBoardColumns(rows, metaValue.current_round, metaValue.status === 'closed' || !!metaValue.winner_id);
const tile = (rows: BoardEntry[], metaValue: TournamentMeta, key: string) => fullBoardTiles(rows, metaValue, columnsFor(rows, metaValue)).find(item => item.key === key);
const mountSheet = (rows = finishedRows(), metaValue: TournamentMeta | null = meta()) => render(<FullBoardSheet open onClose={() => {}} tournamentId="event" entries={rows} meta={metaValue} />);

beforeEach(() => { f.follows = new Set(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Brief 117 head and meta', () => {
  it.each([
    [meta(), { kind: 'finished', text: 'FINAL BOARD' }],
    [liveMeta(), { kind: 'live', text: 'LIVE · ROUND 3' }],
    [meta({ status: 'scheduled', winner_id: null, current_round: 1 }), { kind: 'full', text: 'FULL BOARD' }],
  ] as const)('renders the $text kicker state', (metaValue, expected) => {
    expect(fullBoardKicker(metaValue, { liveRound: expected.kind === 'live' ? 3 : null })).toMatchObject(expected);
  });

  it('winner_id is final even if a stale status still says in progress', () => {
    expect(fullBoardKicker(meta({ status: 'inprogress', winner_id: 'p1' }), { liveRound: 4 } as never)).toMatchObject({ kind: 'finished' });
  });

  it('joins the venue, city, spaced date range and existing player count', () => {
    expect(fullBoardMetaLine(meta(), '66 players')).toBe('Gary Player CC · Sun City · 3 – 6 Dec · 66 players');
  });

  it('drops missing meta parts and falls back to venue_course_name', () => {
    expect(fullBoardMetaLine(meta({ venue_name: null, venue_course_name: 'Course name', venue_city: null, start_date: null, end_date: null }), '66 players')).toBe('Course name · 66 players');
  });

  it('renders the signed-off title and no duplicate board kicker', () => {
    const view = mountSheet();
    expect(view.container.querySelector('#tournament-full-board-sheet-title')?.textContent).toBe(meta().name);
    expect(view.container.querySelector('[data-fb117-kicker]')).toHaveAttribute('data-fb117-kicker', 'finished');
    expect(view.container.querySelector('.tour-board-kicker')).toBeNull();
  });

  it('other LiveBoard callers retain their kicker', () => {
    const view = render(<LiveBoard tournamentId="event" entries={finishedRows()} currentRound={4} complete cutState={noneCut} onFull={() => {}} />);
    expect(view.container.querySelector('.tour-board-kicker')).not.toBeNull();
  });

  it('shows head, tile and eight row bones while data is absent', () => {
    const view = mountSheet([], null);
    expect(view.container.querySelector('[data-fb117-loading-head]')).not.toBeNull();
    expect(view.container.querySelectorAll('[data-fb117-tile-bones] > div')).toHaveLength(3);
    expect(view.container.querySelectorAll('[data-fb117-row-bone]')).toHaveLength(8);
  });
});

describe('Brief 117 finished tiles', () => {
  it('winner uses total to-par and the second-best margin', () => {
    expect(tile(finishedRows(), meta(), 'winner')).toMatchObject({ value: '−8', caption: 'D. Puig, by 1', underPar: true });
  });

  it('a tied second-best total reads as a playoff', () => {
    const rows = finishedRows().map(row => row.id === 'p2' ? { ...row, score: -8 } : row);
    expect(tile(rows, meta(), 'winner')?.caption).toBe('D. Puig, in a playoff');
  });

  it('low round becomes strokes when venue par is known, without a low-score ring', () => {
    const result = tile(finishedRows(), meta(), 'low-round');
    expect(result).toMatchObject({ value: '66', underPar: false });
    const view = mountSheet();
    const value = view.container.querySelector('[data-fb117-tile="low-round"] b') as HTMLElement;
    expect(value.style.boxShadow).toBe('');
  });

  it('low round falls back to signed to-par without venue par', () => {
    expect(tile(finishedRows(), meta({ venue_par: null }), 'low-round')).toMatchObject({ value: '−6', underPar: true });
  });

  it('low round caps names at two and lists every winning round', () => {
    const rows = finishedRows();
    rows[4] = { ...rows[4], round_3: -6 };
    const result = tile(rows, meta(), 'low-round');
    expect(result?.caption).toBe('D. Bryant, W. Clark + 1 more · R1, R3');
  });

  it('field is the mean of every played round and names the hardest round', () => {
    const rows = [
      named('p1', 'David Puig', 1, 4, [1, 3], { thru: 18 }),
      named('p2', 'Justin Rose', 2, 1, [0, 1], { thru: 18 }),
    ];
    expect(tile(rows, meta(), 'field')).toMatchObject({ value: '+1.3', caption: 'per round · R2 hardest' });
  });

  it('team captions use resolveBoardEntity', () => {
    const rows = finishedRows();
    rows[0] = { ...rows[0], player: null, team: { display_name: 'Puig / Rose', abbr_name: 'P / R' } };
    expect(tile(rows, meta({ event_type: 'team', winner_id: null }), 'winner')?.caption).toContain('Puig / Rose');
  });

  it('no tiles render before any round has a score', () => {
    const rows = [named('p1', 'David Puig', null, null)];
    expect(fullBoardTiles(rows, meta({ status: 'scheduled', winner_id: null }), columnsFor(rows, meta()))).toEqual([]);
    expect(mountSheet(rows, meta({ status: 'scheduled', winner_id: null })).container.querySelector('[data-fb117-tiles]')).toBeNull();
  });
});

describe('Brief 117 live tiles', () => {
  it('leader shows the margin clear', () => {
    expect(tile(liveRows(), liveMeta(), 'leader')).toMatchObject({ value: '−6', caption: 'D. Puig, 1 clear' });
  });

  it('a tied lead shows the tied count instead of a margin', () => {
    const rows = liveRows().map(row => row.id === 'p2' ? { ...row, score: -6 } : row);
    expect(tile(rows, liveMeta(), 'leader')?.caption).toBe('2 tied');
  });

  it('low today names the player and thru', () => {
    expect(tile(liveRows(), liveMeta(), 'low-today')).toMatchObject({ value: '−2', caption: 'D. Puig, thru 14' });
  });

  it('low today uses F for a finished player', () => {
    const rows = liveRows().map(row => row.id === 'p1' ? { ...row, thru: 18 } : row);
    expect(tile(rows, liveMeta(), 'low-today')?.caption).toBe('D. Puig, F');
  });

  it('low today caps shared names at one plus the remaining count', () => {
    const rows = liveRows().map(row => row.id === 'p2' ? { ...row, today: -2 } : row);
    expect(tile(rows, liveMeta(), 'low-today')?.caption).toBe('D. Puig + 1 more');
  });

  it.each([
    { today: 2, r1: [0, 0], r2: [1, 1], caption: 'hardest round so far' },
    { today: -2, r1: [0, 0], r2: [1, 1], caption: 'easiest round so far' },
    { today: 1, r1: [0, 0], r2: [2, 2], caption: 'per player today' },
  ])('field today caption: $caption', ({ today, r1, r2, caption }) => {
    const rows = [
      named('p1', 'David Puig', 1, 0, [r1[0], r2[0], today], { today, today_round: 3, thru: 9 }),
      named('p2', 'Justin Rose', 2, 0, [r1[1], r2[1], today], { today, today_round: 3, thru: 9 }),
    ];
    expect(tile(rows, liveMeta(), 'field-today')?.caption).toBe(caption);
  });
});

describe('Brief 117 field average', () => {
  it('requires at least ten rows with a score in at least one round', () => {
    const nine = finishedRows().slice(0, 9);
    expect(fullBoardFieldAverage(nine, columnsFor(nine, meta()), 4)).toBeNull();
    expect(fullBoardFieldAverage(finishedRows(), columnsFor(finishedRows(), meta()), 4)).not.toBeNull();
  });

  it('formats every round, E, the hardest round and the sum of means', () => {
    const rows = Array.from({ length: 10 }, (_, index) => named(`p${index}`, `Player ${index}`, index + 1, index, [0, index === 0 ? 1 : 0], { thru: 18 }));
    const result = fullBoardFieldAverage(rows, computeBoardColumns(rows, 2, true), 2)!;
    expect(result.rounds.map(round => round.text)).toEqual(['E', '+0.1']);
    expect(result.rounds[1].hardest).toBe(true);
    expect(result.totalText).toBe('+0.1');
    expect(formatFieldScore(-0.01)).toBe('E');
  });

  it('the live round uses todayFromEntry rather than stale round_n', () => {
    const rows = Array.from({ length: 10 }, (_, index) => named(`p${index}`, `Player ${index}`, index + 1, 0, [0, 5], { today: -1, today_round: 2, thru: 9 }));
    const result = fullBoardFieldAverage(rows, computeBoardColumns(rows, 2, false), 2)!;
    expect(result.rounds[1].text).toBe('−1.0');
  });

  it('renders directly below the sticky header with hardest ink and an empty THRU/prize slot', () => {
    const rows = liveRows();
    const average = fullBoardFieldAverage(rows, computeBoardColumns(rows, 3, false), 3);
    const withPrize = rows.map(row => ({ ...row, money: 100 }));
    const view = render(<BoardTable entries={withPrize} cutState={noneCut} currentRound={3} fieldAverage={average} />);
    const field = view.container.querySelector('[data-fb117-field]') as HTMLElement;
    expect(field.previousElementSibling).toHaveAttribute('data-board-sticky-header');
    expect(field.querySelector('[data-fb117-hardest]')).toHaveStyle({ color: 'rgb(248,250,252)' });
    expect(field.children).toHaveLength(1 + 3 + 1 + 1 + 1);
  });

  it('uses FIELD AVG below 360 wide', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 320, height: 0, x: 0, y: 0, top: 0, right: 320, bottom: 0, left: 0, toJSON: () => ({}) } as DOMRect);
    const rows = finishedRows();
    const average = fullBoardFieldAverage(rows, computeBoardColumns(rows, 4, true), 4);
    const view = render(<BoardTable entries={rows} cutState={noneCut} currentRound={4} complete fieldAverage={average} />);
    expect(view.container.querySelector('[data-fb117-field]')?.firstElementChild?.textContent).toBe('FIELD AVG');
  });
});

describe('Brief 117 search and section headings', () => {
  it('filters trimmed case-insensitive full names and shows the count', () => {
    expect(filterFullBoard(finishedRows(), '  pUiG ')).toHaveLength(1);
    const view = mountSheet();
    fireEvent.click(view.container.querySelector('[data-fb117-search]')!);
    const input = view.container.querySelector('input')!;
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: ' pUiG ' } });
    expect(view.container.querySelector('[data-fb117-count]')?.textContent).toBe('1 of 12');
    expect(view.container.querySelectorAll('[data-board-row]')).toHaveLength(1);
    expect(view.container.querySelector('[data-fb117-tiles]')).not.toBeNull();
  });

  it('closing clears the query', () => {
    const view = mountSheet();
    fireEvent.click(view.container.querySelector('[data-fb117-search]')!);
    fireEvent.change(view.container.querySelector('input')!, { target: { value: 'Rose' } });
    fireEvent.click(view.container.querySelector('[data-fb117-search]')!);
    fireEvent.click(view.container.querySelector('[data-fb117-search]')!);
    expect(view.container.querySelector('input')).toHaveValue('');
  });

  it('shows the exact no-match line', () => {
    const view = mountSheet();
    fireEvent.click(view.container.querySelector('[data-fb117-search]')!);
    fireEvent.change(view.container.querySelector('input')!, { target: { value: 'Nobody' } });
    expect(view.container.querySelector('[data-fb117-no-match]')?.textContent).toBe('No players match "Nobody"');
  });

  it('search hides the field row, cut line and Your players while preserving tiles', () => {
    f.follows = new Set(['p2']);
    const view = mountSheet(finishedRows(), meta({ cutline: -2 }));
    expect(view.container.querySelector('[data-fb117-field]')).not.toBeNull();
    expect(view.container.querySelector('[data-board-cut]')).not.toBeNull();
    expect(view.container.querySelector('section')).not.toBeNull();
    expect(view.container.querySelector('[data-fb117-everyone]')?.textContent).toBe('EVERYONE12');
    fireEvent.click(view.container.querySelector('[data-fb117-search]')!);
    fireEvent.change(view.container.querySelector('input')!, { target: { value: 'Puig' } });
    expect(view.container.querySelector('[data-fb117-field]')).toBeNull();
    expect(view.container.querySelector('[data-board-cut]')).toBeNull();
    expect(view.container.querySelector('section')).toBeNull();
    expect(view.container.querySelector('[data-fb117-everyone]')).toBeNull();
    expect(view.container.querySelector('[data-fb117-tiles]')).not.toBeNull();
  });

  it('without Your players there is no EVERYONE heading', () => {
    expect(mountSheet().container.querySelector('[data-fb117-everyone]')).toBeNull();
  });

  it('the search control is a native 28px button', () => {
    const button = mountSheet().container.querySelector('[data-fb117-search]') as HTMLButtonElement;
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(button.style.width).toBe('28px');
    expect(button.style.height).toBe('28px');
  });
});

describe('Brief 117 shared THRU rule', () => {
  it('a finished board never shows THRU even with mid-round rows', () => {
    const rows = liveRows();
    const columns = computeBoardColumns(rows, 3, true);
    expect(columns.showThru).toBe(false);
    const view = render(<BoardTable entries={rows} cutState={noneCut} currentRound={3} complete />);
    expect(view.container.querySelector('[data-board-thru-header]')).toBeNull();
    expect(view.container.querySelector('[data-board-thru-cell]')).toBeNull();
  });

  it('a live mid-round board shows THRU', () => {
    expect(computeBoardColumns(liveRows(), 3, false).showThru).toBe(true);
  });

  it('an all-finished or zero-thru live board hides THRU', () => {
    expect(computeBoardColumns(liveRows().map(row => ({ ...row, thru: 18 })), 3, false).showThru).toBe(false);
    expect(computeBoardColumns(liveRows().map(row => ({ ...row, thru: 0 })), 3, false).showThru).toBe(false);
  });

  it('demoted and unstarted rows cannot switch THRU on', () => {
    const demoted = { ...liveRows()[0], status: 'WD' };
    expect(thruRowIsOnCourse(demoted, 3)).toBe(false);
    expect(thruRowIsOnCourse({ ...liveRows()[0], today: null, round_3: null }, 3)).toBe(false);
  });

  it('panel and story boards consume the same finished/live predicate', () => {
    const panel = fs.readFileSync('src/features/tourhub/tournament-v2/sections/MiniBoard.tsx', 'utf8');
    const story = fs.readFileSync('src/features/tourhub/news/StoryBody.tsx', 'utf8');
    expect(panel).toContain("phase !== 'completed' && heroCols.showThru");
    expect(story).toContain('complete={tournamentIsFinished(status)}');
  });
});
