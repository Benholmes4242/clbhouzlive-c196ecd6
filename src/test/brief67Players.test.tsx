import fs from 'node:fs';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null, session: null, loading: false }) }));
vi.mock('@/features/tourhub/players-v2/you/useYouAndTour', () => ({ useTourHoleAverages: () => ({ data: null }), useMyHoleScoring: () => ({ data: null }) }));

const lp = vi.hoisted(() => ({ picks: [] as unknown[], result: null as unknown, callers: [] as unknown[] }));
vi.mock('@/features/tourhub/players-v2/picks/useLinePicks', () => ({ useLinePicks: () => ({ picks: { data: lp.picks }, result: { data: lp.result }, callers: { data: lp.callers }, toggle: { mutate: vi.fn() } }) }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ useGuestActionGate: () => () => false }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { HybridHead } from '@/features/tourhub/components/overview-v3/OverviewHybridSections';
import { FrontPage, heroKicker, heroTiles } from '@/features/tourhub/players-v2/front/FrontPage';
import { PlayersRow } from '@/features/tourhub/players-v2/PlayersRow';
import { lineHead, type Stake } from '@/features/tourhub/players-v2/playersRules';
import type { PageActions, PageData } from '@/features/tourhub/players-v2/pageModel';
import type { PlayerView } from '@/features/tourhub/players-v2/playersModel';

function player(i: number, over: Partial<PlayerView> = {}): PlayerView {
  return {
    key: `p${i}`, playerId: `p${i}`, rank: i, name: `Player ${i}`, rawName: `Player ${i}`, points: 2000 - i * 10, wins: i === 1 ? 2 : 0, top10s: 1, events: 20,
    country: null, tourCode: 'pga', photoUrl: null, followed: false, moved: null, world: null, form: [],
    source: { pga: { scoring_average: 0 } } as never, ...over,
  } as PlayerView;
}
const STAKE: Stake = { after_position: 100, explainer: 'Full card for 2027.', featured: true, foot: null, kicker: 'THE 100 LINE', line_label: 'The 100 line', pill_label: null, side: null, sort: 1 };
const LIVE = { title: 'FedEx Cup', status: 'live', phase_label: 'FedExCup Fall', phase_start: '2026-09-01', closes_on: '2999-01-01', season_year: 2026, tour_code: 'pga', updated_at: '' };

function data(over: Partial<PageData> = {}): PageData {
  return { tour: 'pga' as never, isPga: true, title: 'FedEx Cup', players: Array.from({ length: 110 }, (_, i) => player(i + 1)), race: LIVE as never, stakes: [STAKE], events: [{ id: 'e1', name: 'A', startDate: '2026-09-01', finished: true }, { id: 'e2', name: 'B', startDate: '2026-12-01', finished: false }] as never, scorecard: undefined, form: [], live: {} as never, updatedAt: null, ...over };
}
function mount(d: PageData, actions: Partial<PageActions> = {}) {
  const a: PageActions = { openAll: vi.fn(), goPlayer: vi.fn(), ...actions };
  return { a, ...render(<MemoryRouter><div className="pl67"><FrontPage data={d} actions={a} /></div></MemoryRouter>) };
}

beforeEach(() => cleanup());

describe('Brief 67 shared opt-ins', () => {
  it('HybridPhotoFrame draws the backdrop without a band fade', () => {
    const { container } = render(<HybridPhotoFrame title="T" kicker="K" image={null} stateKey="s" backdrop={<i data-test-backdrop />} />);
    expect(container.querySelector('[data-test-backdrop]')).not.toBeNull();
    expect(container.querySelector('[data-photo-band-fade]')).toBeNull();
  });
  it('HybridPhotoFrame without a backdrop is unchanged', () => {
    const a = render(<HybridPhotoFrame title="T" kicker="K" image={null} stateKey="s" />).container.innerHTML;
    cleanup();
    const b = render(<HybridPhotoFrame title="T" kicker="K" image={null} stateKey="s" backdrop={undefined} />).container.innerHTML;
    expect(a).toBe(b);
    expect(a).not.toContain('data-photo-backdrop-slot');
  });
  it('HybridHead renders the note only without an action', () => {
    const one = render(<HybridHead eyebrow="E" title="T" note="N" />);
    expect(one.container.querySelector('[data-hero-head-note]')).not.toBeNull();
    cleanup();
    const two = render(<HybridHead eyebrow="E" title="T" note="N" action="All" onAction={() => {}} />);
    expect(two.container.querySelector('[data-hero-head-note]')).toBeNull();
  });
  it('the note span is capped at 45vw and keeps nowrap and ellipsis', () => {
    const { container } = render(<HybridHead eyebrow="E" title="T" note="N" />);
    const note = container.querySelector('[data-hero-head-note]') as HTMLElement;
    expect(note.style.maxWidth).toBe('45vw');
    expect(note.style.whiteSpace).toBe('nowrap');
    expect(note.style.textOverflow).toBe('ellipsis');
  });
});

describe('Brief 67 hero, tiles and search', () => {
  it('the kicker reads final, live phase and no race', () => {
    expect(heroKicker('FedEx Cup', { ...LIVE, status: 'final' }, '2026-11-30')).toBe('FedEx Cup · Final standings');
    expect(heroKicker('FedEx Cup', LIVE, '2026-11-30')).toBe('FedEx Cup · FedExCup Fall');
    expect(heroKicker('FedEx Cup', null, '2026-11-30')).toBe('FedEx Cup · Standings');
  });
  it('tiles are two without scoring and three with it', () => {
    const d = data();
    expect(heroTiles(d, d.players[0]).map((t) => t.key)).toEqual(['points', 'wins']);
    const leader = player(1, { source: { pga: { scoring_average: 69.5 } } as never });
    expect(heroTiles(d, leader).map((t) => t.key)).toEqual(['points', 'wins', 'scoring']);
  });
  it('the search row opens the full field with search', () => {
    const { container, a } = mount(data());
    fireEvent.click(container.querySelector('[data-players-search]')!);
    expect(a.openAll).toHaveBeenCalledWith({ from: 'search', search: true });
  });
});

describe('Brief 67 line sections', () => {
  it('lineHead for side set, side null and gap null', () => {
    expect(lineHead({ ...STAKE, side: 'Into the top 10' }, 12)).toEqual({ eyebrow: 'THE 100 LINE', title: '12 points between 100th and 101st', note: 'Into the top 10', lede: 'Full card for 2027.' });
    expect(lineHead(STAKE, 1)).toEqual({ eyebrow: 'THE 100 LINE', title: '1 point between 100th and 101st', note: 'Full card for 2027', lede: null });
    expect(lineHead({ ...STAKE, kicker: null }, null).title).toBe('The 100 line');
  });
  it('the section has six rows, the drawn line fourth, and the foot', () => {
    const { container } = mount(data({ stakes: [{ ...STAKE, foot: 'Foot text' }] }));
    const sec = container.querySelector('[data-front-card="line"]')!;
    const minis = sec.querySelector('[data-minis]')!;
    expect([...minis.querySelectorAll('[data-mini-row]')].map((r) => r.getAttribute('data-mini-row'))).toEqual(['98', '99', '100', '101', '102', '103']);
    expect(minis.children[3].hasAttribute('data-drawn-line')).toBe(true);
    expect(minis.children[3].textContent).toBe('100th · 1,000 PTS');
    expect(sec.querySelector('[data-card-foot]')).not.toBeNull();
  });
});

describe('Brief 67 PlayersRow', () => {
  it('white star, sub and bar slots, movement tones', () => {
    const { container } = render(<div>
      <PlayersRow p={player(1, { followed: true, moved: 3 })} sub="Sub" bar={100} onClick={() => {}} />
      <PlayersRow p={player(2, { moved: -2 })} onClick={() => {}} />
      <PlayersRow p={player(3)} onClick={() => {}} />
    </div>);
    const rows = container.querySelectorAll('.pl67-row');
    expect(rows[0].querySelector('[data-followed-star]')!.className).toBe('pl67-star');
    expect(rows[0].querySelector('[data-player-sub]')).not.toBeNull();
    expect(rows[0].querySelector('[data-points-bar]')).not.toBeNull();
    expect(rows[1].querySelector('[data-player-sub], [data-points-bar]')).toBeNull();
    expect([...rows].map((r) => r.querySelector('[data-move]')!.getAttribute('data-move'))).toEqual(['up', 'down', 'none']);
  });
  it('the star is white and the separator rule skips first, after-line and after-label rows', () => {
    const css = fs.readFileSync('src/features/tourhub/players-v2/players67.css', 'utf8');
    expect(css).toContain('.pl67 .pl67-star { flex:none; margin-left:4px; font-size:11px; color:#F8FAFC; }');
    expect(css).toContain('.pl67 .pl67-row:first-child, .pl67 [data-drawn-line] + .pl67-row, .pl67 .pl67-grp + .pl67-row { border-top:0; }');
  });
});

describe('Brief 67 in season only', () => {
  it('final shows no situation sentence or clock', () => {
    const { container } = mount(data({ race: { ...LIVE, status: 'final' } as never }));
    expect(container.querySelector('[data-situation]')).toBeNull();
    expect(container.querySelector('[data-race-clock]')).toBeNull();
  });
  it('live with a phase shows the sentence then the clock', () => {
    const { container } = mount(data());
    const s = container.querySelector('[data-situation]');
    expect(s).not.toBeNull();
    expect(s!.nextElementSibling!.hasAttribute('data-race-clock')).toBe(true);
  });
});

// ── Brief 67A ────────────────────────────────────────────────────────────
import { splitFirstSentence, settledTitle } from '@/features/tourhub/players-v2/picks/linePicksRules';
import { raceTitle } from '@/features/tourhub/players-v2/playersRules';

describe('Brief 67A helpers', () => {
  it('splitFirstSentence, settledTitle and raceTitle', () => {
    expect(splitFirstSentence('The RSM Classic is under way. Settled when it finishes on Sunday 22 Nov.')).toEqual(['The RSM Classic is under way', 'Settled when it finishes on Sunday 22 Nov.']);
    expect(splitFirstSentence('One sentence.')).toEqual(['One sentence', '']);
    expect(settledTitle({ all_correct: 4, total_pickers: 37 })).toBe('4 of 37 members called all three');
    const rows = [player(1), player(2, { points: 1900 }), player(3), player(4), player(5, { points: 1166 })];
    expect(raceTitle(rows, 'FedEx Cup standings')).toBe('Only 734 points cover 2nd to 5th');
    expect(raceTitle([player(1)], 'FedEx Cup standings')).toBe('FedEx Cup standings');
  });
});

describe('Brief 67A race section', () => {
  it('no group with no follows or only top-five follows; group with behind sub otherwise', () => {
    const a = mount(data());
    expect(a.container.querySelector('[data-your-players]')).toBeNull();
    cleanup();
    const players = Array.from({ length: 110 }, (_, i) => player(i + 1, { followed: i + 1 === 2 }));
    const b = mount(data({ players }));
    expect(b.container.querySelector('[data-your-players]')).toBeNull();
    expect(b.container.querySelector('[data-front-card="race"] [data-mini-row="2"] [data-followed-star]')).not.toBeNull();
    cleanup();
    const players2 = Array.from({ length: 110 }, (_, i) => player(i + 1, { followed: [2, 12].includes(i + 1) }));
    const c = mount(data({ players: players2 }));
    const g = c.container.querySelector('[data-front-card="race"] [data-your-players]')!;
    expect(g.textContent).toBe('Your players · 2 followed');
    expect(g.nextElementSibling!.getAttribute('data-mini-row')).toBe('12');
    expect(g.nextElementSibling!.querySelector('[data-player-sub]')!.textContent).toBe('110 behind');
  });
  it('there is no Your players card', () => {
    const players = Array.from({ length: 110 }, (_, i) => player(i + 1, { followed: i === 20 }));
    const { container } = mount(data({ players }));
    expect(container.querySelector('[data-front-card="your_players"]')).toBeNull();
    expect(fs.readFileSync('src/features/tourhub/players-v2/front/FrontPage.tsx', 'utf8')).not.toContain('YourPlayersCard');
  });
});

import { LinePicksCard } from '@/features/tourhub/players-v2/picks/LinePicksCard';

describe('Brief 67A picks section', () => {
  const PSTAKE: Stake = { ...STAKE, picks: true, picks_title: 'WHO KEEPS THEIR CARD?', settled_at: null };
  const RACE = { ...LIVE, picks_close_at: '2026-11-19T12:00:00Z' };
  const pk = (rank: number, mine = false, extra: Record<string, unknown> = {}) => ({ player_key: `p${rank}`, player_name: `Player ${rank}`, pickers: 10, total_pickers: 37, mine, position_at_pick: rank, result: null, final_position: null, ...extra });
  const caller = (rank: number, viewer = false) => ({ user_id: `u${rank}`, username: `u${rank}`, display_name: `User ${rank}`, profile_photo_url: '', rank, correct: 3, picks: 3, last_picked_at: '2026-11-03T10:00:00Z', is_viewer: viewer });
  const card = (stake: Stake, race: object, now: Date) => render(<MemoryRouter><div className="pl67"><LinePicksCard stake={stake} data={data({ race: race as never, events: [{ id: 'e', name: 'The RSM Classic', startDate: '2026-11-19', endDate: '2026-11-22', finished: false }] as never })} now={now} /></div></MemoryRouter>);
  const q = (c: HTMLElement, s2: string) => c.querySelector(s2);
  beforeEach(() => { lp.picks = [pk(98), pk(99), pk(100), pk(101), pk(102), pk(103)]; lp.result = null; lp.callers = []; });

  it('open: title, lede and closes note', () => {
    const { container } = card(PSTAKE, RACE, new Date('2026-11-10T12:00:00Z'));
    expect(q(container, '[data-picks-title]')!.textContent).toBe('Pick up to three players from 98th to 103rd to finish inside the top 100');
    expect(q(container, '[data-picks-line]')!.textContent).toBe('The bar is how many clbhouz members picked them.');
    expect(q(container, '[data-hero-head-note]')!.textContent).toMatch(/^Closes /);
    expect(container.querySelectorAll('[data-pick-row]')).toHaveLength(6);
    expect(container.querySelector('[data-pick-rows] [data-drawn-line]')!.textContent).toBe('The line');
  });
  it('closed: title, lede and Picks closed note', () => {
    const { container } = card(PSTAKE, RACE, new Date('2026-11-20T12:00:00Z'));
    expect(q(container, '[data-picks-title]')!.textContent).toBe('The RSM Classic is under way');
    expect(q(container, '[data-hero-head-note]')!.textContent).toBe('Picks closed');
  });
  it('settled for a picker: verdicts, then the group label, then callers', () => {
    lp.picks = [pk(100, true, { final_position: 99, result: 'kept' })];
    lp.result = { total_pickers: 37, all_correct: 4, viewer_picks: 1, viewer_correct: 1, settled: true };
    lp.callers = [caller(1), caller(2, true)];
    const { container } = card({ ...PSTAKE, settled_at: '2026-11-23T06:00:00Z' }, { ...RACE, status: 'final' }, new Date('2026-11-24T12:00:00Z'));
    expect(q(container, '[data-picks-title]')!.textContent).toBe('4 of 37 members called all three');
    expect(q(container, '[data-hero-head-note]')).toBeNull();
    expect(q(container, '[data-picks-line]')!.textContent).toMatch(/^You called 1 of 1\. Settled .+\. Ranked by correct picks, then by who picked first\.$/);
    expect(q(container, '[data-card-foot]')).toBeNull();
    const kids = [...q(container, '.ov48-card')!.children];
    expect(kids[0].hasAttribute('data-verdict-row')).toBe(true);
    expect(kids[1].textContent).toBe('Who called it');
    expect(kids[2].getAttribute('data-caller-row')).toBe('1');
    const me = q(container, '[data-caller-viewer]')!;
    expect(me.querySelector('[data-caller-figure]')!.textContent).toBe('3/3');
    expect(me.querySelector('[data-caller-sub]')!.textContent).toMatch(/^Picked \w{3} \d{1,2} \w{3}$/);
    expect(me.querySelector('.pl67-caller-name')!.className).toContain('pl67-amber');
  });
  it('settled for a non-picker: callers directly, no label', () => {
    lp.picks = [];
    lp.result = { total_pickers: 37, all_correct: 4, viewer_picks: 0, viewer_correct: 0, settled: true };
    lp.callers = [caller(1), caller(2)];
    const { container } = card({ ...PSTAKE, settled_at: '2026-11-23T06:00:00Z' }, { ...RACE, status: 'final' }, new Date('2026-11-24T12:00:00Z'));
    expect(q(container, '[data-picks-group]')).toBeNull();
    expect(q(container, '.ov48-card')!.firstElementChild!.getAttribute('data-caller-row')).toBe('1');
    expect(q(container, '[data-picks-line]')!.textContent).toMatch(/^Settled /);
  });
});

// ── Brief 67B ────────────────────────────────────────────────────────────
import { FormTiles } from '@/features/tourhub/players-v2/field/FormTiles';
import { formTitle, statLeadersTitle, PGA_TILE_KEYS } from '@/features/tourhub/players-v2/playersRules';
import { statList } from '@/features/tourhub/players-v2/playersModel';

describe('Brief 67B', () => {
  it('the you tone colours the eyebrow amber; the default does not', () => {
    const a = render(<HybridHead tone="you" eyebrow="E" title="T" />);
    expect((a.container.querySelector('[data-hero-head-eyebrow] > span') as HTMLElement).style.color).toBe('rgb(247, 147, 30)');
    cleanup();
    const b = render(<HybridHead eyebrow="E" title="T" />);
    expect((b.container.querySelector('[data-hero-head-eyebrow] > span') as HTMLElement).style.color).toBe('');
  });
  it('the you card has no amber border and its head reads the total and rounds', () => {
    const src = fs.readFileSync('src/features/tourhub/players-v2/you/YouAndTourCard.tsx', 'utf8');
    expect(src).not.toContain('rgba(247,147,30');
    expect(src).toContain('title={`You give away ${b.total.toFixed(1)} shots a round`}');
    expect(src).toContain('note={`Your last ${me.rounds} rounds`}');
  });
  it('formTitle and statLeadersTitle', () => {
    expect(formTitle({ row: { name: 'Scottie Scheffler' }, avg: 3.4, starts: [1, 2, 3, 4, 5] })).toBe('Scheffler averages 3.4 over five starts');
    const t = (keys: string[]) => keys.map((k) => ({ leaderKey: k, leaderName: `Tom ${k}` }));
    expect(statLeadersTitle(t(['a', 'a', 'a', 'b', 'c', 'd']))).toBe('a leads three of six');
    expect(statLeadersTitle(t(['a', 'b', 'c', 'd', 'e', 'f']))).toBe('Six different leaders');
  });
  it('In form rows use 22px tiles with labels; FormTiles default unchanged', () => {
    const st = (p: number) => ({ label: String(p), position: p, missed: false, date: '2026-11-01', eventName: 'E' });
    const form = [{ row: player(1), avg: 3.4, starts: [st(1), st(2), st(3), st(4), st(5)] }];
    const { container } = mount(data({ form: form as never }));
    const row = container.querySelector('[data-front-card="in_form"] [data-form-row]')!;
    const tile = row.querySelector('[data-form-tile]') as HTMLElement;
    expect(tile.style.width).toBe('22px');
    expect(tile.style.fontSize).toBe('10px');
    expect(tile.textContent).toBe('1');
    cleanup();
    const d = render(<FormTiles starts={[st(1)]} />);
    const dt = d.container.querySelector('[data-form-tile="win"]') as HTMLElement;
    expect(dt.style.width).toBe('24px');
    expect((d.container.querySelector('[data-form-tiles]') as HTMLElement).style.gridTemplateColumns).toBe('repeat(5, 24px)');
  });
  it('stat tiles carry the tile material', () => {
    const css = fs.readFileSync('src/features/tourhub/players-v2/players67.css', 'utf8');
    expect(css).toContain('.pl67 .pl67-stat { background:var(--ov48-tile); border-radius:18px; border:0; padding:12px 12px 11px;');
    const leader = player(1, { source: { pga: { scoring_average: 69.1 } } as never });
    const { container } = mount(data({ players: [leader, ...Array.from({ length: 20 }, (_, i) => player(i + 2))] }));
    const tiles = container.querySelectorAll('[data-front-card="stat_leaders"] [data-stat-tile]');
    const fixture = [leader, ...Array.from({ length: 20 }, (_, i) => player(i + 2))];
    const expected = PGA_TILE_KEYS.filter((k) => statList(k, fixture, true, undefined).length > 0).length;
    expect(expected).toBeGreaterThan(0);
    expect(tiles.length).toBe(expected);
    for (const t of tiles) expect(t.className).toBe('pl67-stat');
  });
  it('All players is a card and the caption follows', () => {
    const { container } = mount(data());
    const all = container.querySelector('[data-all-players]')!;
    expect(all.className).toBe('ov48-card pl67-all');
    expect(all.nextElementSibling!.className).toBe('pl67-cap');
  });
});

// ── Brief 67C ────────────────────────────────────────────────────────────
import { FullField } from '@/features/tourhub/players-v2/field/FullField';

describe('Brief 67C All players', () => {
  const st = (p: number) => ({ label: String(p), position: p, missed: false, date: '2026-11-01', eventName: 'E' });
  function field(lens: 'standings' | 'form' | 'stats', over: Partial<PageData> = {}, search = '') {
    const onSearch = vi.fn();
    const players = Array.from({ length: 110 }, (_, i) => player(i + 1, { followed: i === 4, source: { pga: { scoring_average: 69 + i / 100 } } as never }));
    const d = data({ players, form: [{ row: players[0], avg: 2.4, starts: [st(1), st(2), st(3), st(4), st(5)], formRank: 1 }] as never, ...over });
    const ref = { current: null };
    const v = render(<MemoryRouter><div className="pl67"><FullField data={d} actions={{ openAll: vi.fn(), goPlayer: vi.fn() }} lens={lens} stat="scoring_avg" onLens={vi.fn()} onStat={vi.fn()} onBack={vi.fn()}
      search={search} onSearch={onSearch} searchOpen={false} onSearchOpen={vi.fn()} searchRef={ref} query={search.toLowerCase()} /></div></MemoryRouter>);
    return { ...v, onSearch };
  }
  const css = () => fs.readFileSync('src/features/tourhub/players-v2/players67.css', 'utf8');

  it('head: back, eyebrow, title; the board field always shows and clears', () => {
    const { container, onSearch } = field('standings', {}, 'pl');
    expect(container.querySelector('.pl67-ah [aria-label="Back"]')).not.toBeNull();
    expect(container.querySelector('[data-field-eyebrow]')!.textContent).toBe('FedEx Cup');
    expect(container.querySelector('.pl67-ah-title')!.textContent).toBe('All 110 players');
    expect(container.querySelector('[data-field-search] [data-search-variant="board"]')).not.toBeNull();
    expect((container.querySelector('[data-field-search] input') as HTMLInputElement).placeholder).toBe('Search all 110 players');
    fireEvent.click(container.querySelector('[data-field-search] [aria-label="Clear"]')!);
    expect(onSearch).toHaveBeenCalledWith('');
  });
  it('the selected lens chip carries aria-selected and the white fill', () => {
    const { container } = field('form');
    const sel = container.querySelector('[role="tablist"] [aria-selected="true"]')!;
    expect(sel.className).toBe('lb63-chip');
    expect(sel.textContent).toBe('Form');
    expect(css()).toContain(".pl67 .lb63-chip[aria-selected='true'] { background:#F8FAFC; border-color:#F8FAFC; }");
  });
  it('pills take the new skin and Yours is not amber', () => {
    const { container } = field('standings');
    const yours = container.querySelector('[data-pill="yours"]') as HTMLElement;
    expect(yours.className).toBe('pl67-pill');
    expect(yours.style.color).toBe('');
    expect(css()).toContain('.pl67 .pl67-pill { flex:none; height:30px; padding:0 12px; border-radius:10px; border:1px solid rgba(255,255,255,.12); background:none; font-size:12.5px; font-weight:600; color:rgba(248,250,252,.72);');
  });
  it('the header row for each lens', () => {
    const cells = (lens: 'standings' | 'form' | 'stats') => { const v = field(lens); const r = [...v.container.querySelector('[data-cols]')!.children].map((c) => c.textContent); cleanup(); return r; };
    expect(cells('standings')).toEqual(['#', '', 'PLAYER', 'MOVE', 'PTS']);
    expect(cells('form')).toEqual(['#', '', 'PLAYER', 'LAST FIVE · LATEST RIGHT']);
    expect(cells('stats').slice(0, 3)).toEqual(['#', '', 'PLAYER']);
  });
  it('the drawn line label follows its stake row', () => {
    const { container } = field('standings');
    const row = container.querySelector('[data-field-row="100"]')!;
    expect(row.nextElementSibling!.getAttribute('data-field-line')).toBe('100');
    expect(row.nextElementSibling!.textContent).toBe('The 100 line · 1,000 PTS');
  });
  it('form list rows use FormTiles at 22', () => {
    const { container } = field('form');
    const tile = container.querySelector('[data-field-row] [data-form-tile]') as HTMLElement;
    expect(tile.style.width).toBe('22px');
  });
});
