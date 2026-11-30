import fs from 'node:fs';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: null, session: null, loading: false }) }));
vi.mock('@/features/tourhub/players-v2/you/useYouAndTour', () => ({ useTourHoleAverages: () => ({ data: null }), useMyHoleScoring: () => ({ data: null }) }));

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
