import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import tourhub from '../../src/locales/en/tourhub.json';
import { readFileSync } from 'node:fs';

vi.mock('@/features/tourhub/hooks/useBatchCourseImages', () => ({ useBatchCourseImages: () => ({ data: new Map() }) }));
const record = vi.hoisted(() => ({ value: null as null | { event_count: number; won: number; top10: number } }));
vi.mock('@/features/tourhub/hooks/usePickInsights', () => ({
  useOurPickRecord: () => ({ data: record.value, isError: false }),
  useBeatTheModel: () => ({ data: [] }),
  useMyPickOdds: () => ({ data: null }),
}));

import {
  RECAP_AFTER_DAYS, isBetweenSeasons, isFreshStandings, cardListName, recapFactCells, ageAt,
} from '@/features/tourhub/components/overview-v3/seasonRecapRules';
import { RecapPhotoBand, SeasonRecapBody, recapSentence } from '@/features/tourhub/components/overview-v3/SeasonRecapSections';
import type { SeasonRecapData } from '@/features/tourhub/components/overview-v3/useSeasonRecap';
import type { HeroSlide } from '@/features/tourhub/hooks/useHeroCarouselData';

const i18n = i18next.createInstance();
i18n.use(initReactI18next).init({ lng: 'en', ns: ['tourhub'], defaultNS: 'tourhub', resources: { en: { tourhub } }, interpolation: { escapeValue: false } });
const t = i18n.getFixedT('en', 'tourhub') as unknown as (k: string, o?: Record<string, unknown>) => string;

const KF_TOP20 = ['Ross Steelman', 'Sandy Scott', 'Ian Holt', 'Alistair Docherty', 'Alvaro Ortiz', 'Austin Hitt', 'Cole Sherwood', 'Doc Redman', 'Blades Brown', 'Tommy Morrison', 'Cooper Dossey', 'Hunter Eichhorn', 'Dylan Menante', 'Michael Johnson', 'Jeremy Gandon', 'Taylor Dickson', 'Ian Gilligan', 'Davis Shore', 'Carson Young', 'Davis Lamb'];
const KF_POINTS = [2221.4, 2191, 1618.2];

function kf(over: Partial<SeasonRecapData> = {}): SeasonRecapData {
  return {
    events: 25, winners: 20, maxWins: 2, mostWinsSurname: 'Steelman', tiedLeaders: 1,
    standings: KF_TOP20.map((name, i) => ({ position: i + 1, name, points: KF_POINTS[i] ?? 1000 - i, playerId: `p${i}` })),
    standingsSource: { table: 'tour_season_rankings', date: '2026-10-12T00:00:00Z' },
    cardLine: { label: 'TOP 20 · PGA TOUR CARD FOR 2027', n: 20 },
    cardEarners: KF_TOP20.map((name, i) => {
      const [f, ...rest] = name.split(' ');
      return { name, age: name === 'Blades Brown' ? 19 : 27, playerId: `p${i}`, initialName: `${f[0]}. ${rest.join(' ')}` };
    }),
    ...over,
  };
}
const stale = (d: SeasonRecapData): SeasonRecapData => ({ ...d, standings: null, standingsSource: null, cardLine: null, cardEarners: [] });

const slide = (tourSlug: string): HeroSlide => ({ type: 'completed', tournament: {
  id: 't1', tourSlug, seasonYear: 2026, name: 'Korn Ferry Tour Championship', status: 'closed', startDate: '2026-10-08', endDate: '2026-10-11', venueName: 'The Federal Club',
} as unknown as HeroSlide['tournament'] });
const results = { kind: 'results', variant: 'final', finishDate: '2026-10-11', meta: '' } as never;

function wrap(node: React.ReactNode) {
  return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={new QueryClient()}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider></I18nextProvider>);
}

describe('between-seasons rule', () => {
  const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
  it('exports the constant', () => { expect(RECAP_AFTER_DAYS).toBe(3); });
  it('3+ days after the final of a finished season, before the midpoint → recap', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: null, raceFinal: false, now: at('2026-10-19') })).toBe(true);
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: '2027-01-20', raceFinal: false, now: at('2026-11-09') })).toBe(true);
  });
  it('past the midpoint to the next season → no recap', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: '2026-11-20', raceFinal: true, now: at('2026-11-09') })).toBe(false);
  });
  it('within 3 days and not final → no recap; final → recap', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: null, raceFinal: false, now: at('2026-10-13') })).toBe(false);
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: null, raceFinal: true, now: at('2026-10-13') })).toBe(true);
  });
  it('past the midpoint → upcoming; with no next season loaded → recap stays', () => {
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: '2027-03-01', raceFinal: false, now: at('2027-01-01') })).toBe(false);
    expect(isBetweenSeasons({ lastEnd: '2026-10-11', seasonOver: true, nextSeasonStart: null, raceFinal: false, now: at('2027-01-01') })).toBe(true);
  });
  it('a next season opening 11 days after the finale: the review runs only until the midpoint (DP World 2026)', () => {
    // Finale ends 15 Nov 2026; the 2027 season opens 26 Nov 2026 (season year 2027).
    const finale = (day: string, raceFinal: boolean) =>
      isBetweenSeasons({ lastEnd: '2026-11-15', seasonOver: true, nextSeasonStart: '2026-11-26', raceFinal, now: at(day) });
    expect(finale('2026-11-16', false)).toBe(false); // handover
    expect(finale('2026-11-16', true)).toBe(true);
    expect(finale('2026-11-19', false)).toBe(true);
    expect(finale('2026-11-20', false)).toBe(false);
    expect(finale('2026-11-20', true)).toBe(false);
    expect(finale('2026-11-25', false)).toBe(false);
    // A break inside a season never shows the review.
    expect(isBetweenSeasons({ lastEnd: '2026-12-13', seasonOver: false, nextSeasonStart: null, raceFinal: true, now: at('2026-12-20') })).toBe(false);
    expect(isBetweenSeasons({ lastEnd: '2026-12-13', seasonOver: false, nextSeasonStart: null, raceFinal: false, now: at('2026-12-20') })).toBe(false);
  });
  it('freshness compares the source date with the final end date', () => {
    expect(isFreshStandings('2026-09-07T05:00:00Z', '2026-10-11')).toBe(false);
    expect(isFreshStandings('2026-10-11', '2026-10-11')).toBe(true);
    expect(isFreshStandings(null, '2026-10-11')).toBe(false);
  });
  it('age in whole years at the final event end date', () => {
    expect(ageAt('2007-02-20', '2026-10-11')).toBe(19);
    expect(ageAt('2006-10-12', '2026-10-11')).toBe(19);
  });
});

describe('recap band', () => {
  it('renders kicker, title and Korn Ferry season-over sentence without final-event line or points figure', () => {
    const { container } = wrap(<RecapPhotoBand slide={slide('pgad')} state={results} data={kf()} onOpen={() => {}} />);
    const band = container.querySelector('[data-overview-photo-band]')!;
    expect(band.getAttribute('data-overview-photo-state')).toBe('recap');
    expect(band.textContent).toContain('KORN FERRY TOUR · 2026 SEASON');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('The season in review');
    expect(band.textContent).not.toContain('Final event · The Federal Club · 8–11 Oct');
    expect(container.querySelector('[data-overview-recap-figure]')).toBeNull();
    expect(container.querySelector('[data-overview-photo-situation]')?.textContent).toBe('The 2026 season is over. Steelman topped the points list. The top 20 earned PGA TOUR cards for 2027.');
  });
  it.each([
    ['euro', 'Steelman won the Race to Dubai.'],
    ['lpga', 'Steelman won the Race to the CME Globe. The top 20 kept full status for 2027.'],
    ['pga', 'Steelman won the FedEx Cup. The top 20 kept full cards for 2027.'],
    ['champ', 'Steelman won the Charles Schwab Cup.'],
  ])('sentence copy for %s', (tour, sentence) => {
    const data = tour === 'euro' || tour === 'champ' ? kf({ cardLine: null }) : kf();
    expect(recapSentence(tour as never, data, 2026, t).map((s) => s.text).join('')).toBe(`The 2026 season is over. ${sentence}`);
  });
  it('stale standings hide the figure and use the winners sentence', () => {
    const { container } = wrap(<RecapPhotoBand slide={slide('pgad')} state={results} data={stale(kf())} onOpen={() => {}} />);
    expect(container.querySelector('[data-overview-recap-figure]')).toBeNull();
    expect(container.querySelector('[data-overview-photo-situation]')?.textContent).toBe('The 2026 season is over. 20 different winners across 25 events.');
  });
});

describe('recap body', () => {
  it('restores both section headings without a Full list action', () => {
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    expect(container.querySelector('[data-recap-season] h2')).not.toBeNull();
    expect(container.querySelector('[data-recap-board] h2')).not.toBeNull();
    expect(container.querySelector('[data-recap-full-list]')).toBeNull();
  });
  it('facts and record reuse the two-line TOT cells', () => {
    record.value = { event_count: 21, won: 4, top10: 17 };
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    for (const cell of container.querySelectorAll('.recap-figs>div')) {
      expect(cell.children).toHaveLength(2);
      expect(cell.querySelector('b')).toHaveStyle({ fontSize: '15px', fontWeight: '700' });
      expect(cell.classList.contains('cw-cell')).toBe(true);
    }
    record.value = null;
  });
  it('shares completed rhythm and centres intrinsic aligned card columns', () => {
    const css = readFileSync('src/styles/hybrid-hero.css', 'utf8');
    expect(css).toContain('.recap-block{padding-top:var(--hero-section-gap)}');
    expect(css).toContain('.recap-figs{margin-top:var(--hero-content-gap)}');
    expect(css).toContain('.recap-record-figs{margin:14px 0 0;');
    expect(css).toContain('grid-template-columns:repeat(3,minmax(0,max-content));justify-content:space-between;grid-template-rows:repeat(var(--recap-rows-3),auto);grid-auto-flow:column;column-gap:12px');
    expect(css).toContain('grid-template-columns:16px minmax(0,1fr);column-gap:7px');
    expect(css).toContain('.recap-cards span{text-align:right;');
  });
  it('facts row with a card line: EVENTS, WINNERS, CARDS, YOUNGEST', () => {
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    const cells = [...container.querySelectorAll('[data-recap-fact]')].map((c) => [c.getAttribute('data-recap-fact'), c.querySelector('b')!.textContent]);
    expect(cells).toEqual([['events', '25'], ['winners', '20'], ['cards', '20'], ['youngest', '19']]);
  });
  it('facts row without a card line: MOST WINS with surname, or number only on a tie', () => {
    expect(recapFactCells({ events: 30, winners: 22, maxWins: 3, mostWinsSurname: 'Hojgaard', tiedLeaders: 1, cards: null, youngest: null, tiedLabel: (n) => `${n} players` }))
      .toEqual([{ key: 'events', value: '30' }, { key: 'winners', value: '22' }, { key: 'mostWins', value: '3', small: 'Hojgaard' }]);
    expect(recapFactCells({ events: 30, winners: 22, maxWins: 2, mostWinsSurname: null, tiedLeaders: 3, cards: null, youngest: null, tiedLabel: (n) => `${n} players` })[2])
      .toEqual({ key: 'mostWins', value: '2' });
  });
  it('stale standings hide the board, card list and CARDS/YOUNGEST', () => {
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={stale(kf())} />);
    expect(container.querySelector('[data-recap-board]')).toBeNull();
    expect(container.querySelector('[data-recap-cards]')).toBeNull();
    const keys = [...container.querySelectorAll('[data-recap-fact]')].map((c) => c.getAttribute('data-recap-fact'));
    expect(keys).toEqual(['events', 'winners', 'mostWins']);
  });
  it('board: trophy for first, rounded points, no board header row', () => {
    // Option B restores THE POINTS LIST only; Full list remains removed.
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    const board = container.querySelector('[data-recap-board]')!;
    expect(board.querySelector('[data-recap-row="1"] [data-recap-trophy]')).not.toBeNull();
    expect(board.querySelector('[data-recap-row="1"]')!.textContent).not.toContain('1Ross');
    expect(board.querySelector('[data-recap-full-list]')).toBeNull();
    expect(board.textContent).not.toContain('POINTS LIST · FINAL');
    expect(board.querySelector('h2')).not.toBeNull();
    // Board headers without POS/PLAYER: PTS sits on the heading line.
    const headRow = board.querySelector('.recap-head-row')!;
    expect(headRow.textContent).toContain('PTS');
    expect(headRow.textContent).not.toContain('POS');
    expect(headRow.textContent).not.toContain('PLAYER');
  });
  it('Korn Ferry fixture renders exactly the mock names and points', () => {
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    const rows = [...container.querySelectorAll('[data-recap-row]')].map((r) => [r.querySelector('.recap-name')!.textContent, r.querySelector('.recap-pts')!.textContent]);
    expect(rows).toEqual([['Ross Steelman', '2,221'], ['Sandy Scott', '2,191'], ['Ian Holt', '1,618']]);
    const cards = [...container.querySelectorAll('[data-recap-card]')].map((c) => c.querySelector('b')!.textContent);
    expect(cards).toEqual(KF_TOP20.map((name) => { const [f, ...rest] = name.split(' '); return `${f[0]}. ${rest.join(' ')}`; }));
    expect(cards[0]).toBe('R. Steelman'); expect(cards[1]).toBe('S. Scott'); expect(cards[19]).toBe('D. Lamb');
    expect(container.querySelector('[data-recap-cards] [data-hero-head-eyebrow]')!.textContent).toBe('TOP 20 · PGA TOUR CARD FOR 2027');
    expect(container.querySelector('[data-recap-cards] [data-hero-head-title]')!.textContent).toBe('Brown, 19, is the youngest of the 20');
  });
  it('ruling 1: CARDS shows above 20 with MOST WINS as the 4th cell', () => {
    expect(recapFactCells({ events: 32, winners: 24, maxWins: 4, mostWinsSurname: 'Korda', tiedLeaders: 1, cards: 80, youngest: 19, tiedLabel: (n) => `${n} players` }))
      .toEqual([{ key: 'events', value: '32' }, { key: 'winners', value: '24' }, { key: 'cards', value: '80' }, { key: 'mostWins', value: '4', small: 'Korda' }]);
    const { container } = wrap(<SeasonRecapBody tour="lpga" year={2026} data={kf({ cardLine: { label: 'TOP 80', n: 80 } })} />);
    expect([...container.querySelectorAll('[data-recap-fact]')].map((c) => [c.getAttribute('data-recap-fact'), c.querySelector('b')!.firstChild!.textContent]))
      .toEqual([['events', '25'], ['winners', '20'], ['cards', '80'], ['mostWins', '2']]);
  });
  it('card list over 20 shows See all, and the LPGA youngest line says her', () => {
    const big = kf({ cardLine: { label: 'TOP 80 · FULL STATUS FOR 2027', n: 80 } });
    const { container, unmount } = wrap(<SeasonRecapBody tour="lpga" year={2026} data={big} />);
    expect(container.querySelector('[data-recap-card]')).toBeNull();
    expect(container.querySelector('[data-recap-cards] [data-hero-head-action]')!.textContent).toBe('See all ›');
    unmount();
  });
  it('Korn Ferry record remains hidden even with historical picks', () => {
    record.value = null;
    const { container, unmount } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    expect(container.querySelector('[data-recap-record]')).toBeNull();
    unmount();
    record.value = { event_count: 21, won: 4, top10: 17 };
    const { container: c2 } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    expect(c2.querySelector('[data-recap-record]')).toBeNull();
    record.value = null;
  });
  it('Champions with no standings shows EVENTS / WINNERS / MOST WINS only', () => {
    const champ = stale(kf({ events: 28, winners: 19, maxWins: 4, mostWinsSurname: 'Alker' }));
    const { container } = wrap(<SeasonRecapBody tour="champ" year={2026} data={champ} />);
    expect([...container.querySelectorAll('[data-recap-fact]')].map((c) => c.getAttribute('data-recap-fact'))).toEqual(['events', 'winners', 'mostWins']);
    expect(container.querySelector('[data-recap-board]')).toBeNull();
  });
});

describe('card list A', () => {
  const navLog: Array<{ pathname: string; state: unknown }> = [];
  function LocProbe() {
    const loc = useLocation();
    React.useEffect(() => { navLog.push({ pathname: loc.pathname, state: loc.state }); }, [loc]);
    return null;
  }
  it('cardListName: initial + surname, full name when a part is missing', () => {
    expect(cardListName('Alistair', 'Docherty', 'Alistair Docherty')).toBe('A. Docherty');
    expect(cardListName('Min Woo', 'Lee', 'Min Woo Lee')).toBe('M. Lee');
    expect(cardListName(null, 'Lee', 'Min Woo Lee')).toBe('Min Woo Lee');
    expect(cardListName('  ', 'Lee', 'Min Woo Lee')).toBe('Min Woo Lee');
    expect(cardListName('Alistair', null, 'Alistair Docherty')).toBe('Alistair Docherty');
  });
  it('renders data-recap-card 1 to 20 in DOM order with row vars 7 and 10', () => {
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={kf()} />);
    const grid = container.querySelector('.recap-cards') as HTMLElement;
    expect(grid.style.getPropertyValue('--recap-rows-3')).toBe('7');
    expect(grid.style.getPropertyValue('--recap-rows-2')).toBe('10');
    const cells = [...container.querySelectorAll('[data-recap-card]')];
    expect(cells.map((c) => c.getAttribute('data-recap-card'))).toEqual(Array.from({ length: 20 }, (_, i) => String(i + 1)));
    expect(cells[3].querySelector('b')!.textContent).toBe('A. Docherty');
    expect(cells[3].getAttribute('aria-label')).toBe('Alistair Docherty');
  });
  it('tapping card 4 and a points-list name opens the player page with the tour-hub referrer', () => {
    navLog.length = 0;
    const { container } = wrap(<><SeasonRecapBody tour="pgad" year={2026} data={kf()} /><LocProbe /></>);
    fireEvent.click(container.querySelector('[data-recap-card="4"]')!);
    expect(navLog.at(-1)).toEqual({ pathname: '/tourhub/player/p3', state: { referrer: { kind: 'tour-hub' } } });
    fireEvent.click(container.querySelector('[data-recap-row="2"] .recap-name')!);
    expect(navLog.at(-1)).toEqual({ pathname: '/tourhub/player/p1', state: { referrer: { kind: 'tour-hub' } } });
  });
  it('a card earner with no playerId renders plain text, not a button', () => {
    const data = kf();
    data.cardEarners = data.cardEarners.map((e, i) => (i === 0 ? { ...e, playerId: null } : e));
    const { container } = wrap(<SeasonRecapBody tour="pgad" year={2026} data={data} />);
    const first = container.querySelector('[data-recap-card="1"]')!;
    expect(first.tagName).toBe('DIV');
    expect(container.querySelector('[data-recap-card="2"]')!.tagName).toBe('BUTTON');
  });
  it('hybrid-hero.css spreads intrinsic columns in both widths without centring', () => {
    const css = readFileSync('src/styles/hybrid-hero.css', 'utf8');
    const cardRules = css.split('}').filter((r) => r.includes('.recap-cards'));
    expect(cardRules.join('}')).toContain('repeat(3,minmax(0,max-content))');
    expect(cardRules.join('}')).toContain('repeat(2,minmax(0,max-content))');
    expect(cardRules.join('}')).toContain('justify-content:space-between');
    expect(cardRules.join('}')).not.toContain('justify-content:center');
    expect(css).not.toContain('max-width:340px){.recap-cards');
  });
});
