/** Brief 65: Tour overview below Coming up — one News section (lead card,
 * pair, rows) and the World rankings card. Structure only, never words. */
import { render, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import type { TourStory } from '@/features/tourhub/news/useTourStories';
import type { RankingsRow } from '@/features/tourhub/overview/data/useRankingsBoards';

// Copied in full from src/test/profileCoursesRecord.test.tsx:34; Trans is
// added because WorldRankings' climb line imports it (stand-in completion).
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }), Trans: () => null }));
vi.mock('@/features/tourhub/overview/data/useRankingsBoards', () => ({ useRankingsBoards: vi.fn() }));
vi.mock('@/features/tourhub/overview/data/useFollowedBoardRows', () => ({ useFollowedBoardRows: vi.fn() }));
vi.mock('@/features/tourhub/overview/data/useClimberRankHistory', () => ({ useClimberRankHistory: vi.fn() }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: vi.fn() }));

import { buildOverviewNewsItems, OverviewNewsSection, selectOverviewNews } from '@/features/tourhub/overview/sections/OverviewNews';
import { WorldRankings } from '@/features/tourhub/overview/sections/WorldRankings';
import { useRankingsBoards } from '@/features/tourhub/overview/data/useRankingsBoards';
import { useFollowedBoardRows } from '@/features/tourhub/overview/data/useFollowedBoardRows';
import { useClimberRankHistory } from '@/features/tourhub/overview/data/useClimberRankHistory';
import { useTourPlayerFollows } from '@/features/tourhub/leaderboard/useTourPlayerFollows';
import pageSource from '@/features/tourhub/components/tabs/OverviewPageV3.tsx?raw';
import { readFileSync } from 'node:fs';
// ?raw CSS imports load empty under the test CSS pipeline; read the file itself.
const css = readFileSync('src/features/tourhub/overview/sections/overview65.css', 'utf8');
import rankingsSource from '@/features/tourhub/overview/sections/WorldRankings.tsx?raw';

const story = (id: string, image: string | null = `/${id}.jpg`): TourStory => ({ id, slug: id, headline: id, standfirst: 'Deck', kicker: 'K', body_blocks: [], image_url: image, image_credit: null, tour_slug: 'pga', tournament_id: null, published_at: '2026-11-03T12:00:00Z' });
const row = (over: Partial<RankingsRow>): RankingsRow => ({ rank: 1, playerId: 'p', playerName: 'Player', country: 'USA', photoUrl: null, points: 100, movement: null, wins: null, ...over } as RankingsRow);
const WORLD = [
  row({ rank: 1, playerId: 's', playerName: 'Scottie Scheffler', points: 700, movement: 0 }),
  row({ rank: 2, playerId: 'm', playerName: 'Rory McIlroy', points: 350, movement: 2 }),
  row({ rank: 3, playerId: 'f', playerName: 'Matt Fitzpatrick', points: 175, movement: -1 }),
  row({ rank: 4, playerId: 'y', playerName: 'Cameron Young', points: 140, movement: 0 }),
  row({ rank: 5, playerId: 'c', playerName: 'Wyndham Clark', points: 70, movement: 0 }),
  row({ rank: 27, playerId: 'rh', playerName: 'Rasmus Højgaard', points: 50, movement: 18 }),
];
function mountRankings(follows: string[] = [], followedRows: RankingsRow[] = []) {
  vi.mocked(useRankingsBoards).mockReturnValue({ data: { rows: WORLD, basisDays: 91, comparisonDate: '2026-07-27', latestDate: '2026-10-26', comparisonRanks: {}, eventsLeft: null }, isLoading: false } as never);
  vi.mocked(useFollowedBoardRows).mockReturnValue({ data: followedRows } as never);
  vi.mocked(useClimberRankHistory).mockReturnValue({ data: [] } as never);
  vi.mocked(useTourPlayerFollows).mockReturnValue({ ids: new Set(follows), busy: false, error: null, toggle: vi.fn() } as never);
  return render(<MemoryRouter><WorldRankings /></MemoryRouter>);
}
const EMPTY = { hero: null, features: [], rows: [] };
beforeEach(() => { vi.clearAllMocks(); });
afterEach(() => cleanup());

describe('Brief 65 section order', () => {
  it('renders News before World rankings and no longer renders StoryBand or the photo slot', () => {
    const below = pageSource.slice(pageSource.indexOf('<ComingUpSlot />'));
    expect(below.indexOf('<OverviewNewsSection')).toBeGreaterThan(0);
    expect(below.indexOf('<OverviewNewsSection')).toBeLessThan(below.indexOf('<WorldRankings />'));
    expect(pageSource).not.toMatch(/<StoryBand|<OverviewPhotoSlot|<OverviewNews /);
  });
});

describe('Brief 65 News items', () => {
  it('builds lead, pair and rows from band, slot and selection in order without duplicates', () => {
    const [b, s, a, c, d, e] = ['band', 'slot', 'a', 'c', 'd', 'e'].map(id => story(id));
    const items = buildOverviewNewsItems(b, s, { hero: a, features: [c, s], rows: [d, b, e] });
    expect(items.lead?.id).toBe('band');
    expect(items.pair.map(x => x.id)).toEqual(['slot', 'a']);
    expect(items.rows.map(x => x.id)).toEqual(['c', 'd', 'e']);
  });
  it('caps rows at five', () => {
    const list = Array.from({ length: 9 }, (_, i) => story(`s${i}`));
    const items = buildOverviewNewsItems(null, null, { hero: list[0], features: [], rows: list.slice(1) });
    expect(items.pair).toHaveLength(2);
    expect(items.rows).toHaveLength(5);
  });
  it('has no pair below three stories; the second story goes to rows', () => {
    const items = buildOverviewNewsItems(story('band'), story('slot'), EMPTY);
    expect(items.pair).toEqual([]);
    expect(items.rows.map(x => x.id)).toEqual(['slot']);
    expect(buildOverviewNewsItems(null, null, EMPTY).lead).toBeNull();
  });
  it('keeps the selection unchanged when band and slot are absent', () => {
    const list = ['a', 'b', 'c', 'd'].map(id => story(id));
    const sel = selectOverviewNews(list, []);
    const items = buildOverviewNewsItems(null, null, sel);
    expect([items.lead, ...items.pair, ...items.rows].map(x => x?.id)).toEqual([sel.hero, ...sel.features, ...sel.rows].map(x => x?.id));
  });
  it('renders the lead card, the pair and one rows card', () => {
    const items = buildOverviewNewsItems(story('l'), story('p1'), { hero: story('p2'), features: [], rows: [story('r1')] });
    const { container } = render(<MemoryRouter><OverviewNewsSection items={items} /></MemoryRouter>);
    const section = container.querySelector('[data-overview-band="news"]') as HTMLElement;
    expect(section.className).toBe('ov65 nw64');
    const lead = section.querySelector('[data-overview-lead="l"]') as HTMLElement;
    expect(lead.tagName).toBe('BUTTON');
    expect(lead.querySelector('img')).not.toBeNull();
    expect(section.querySelectorAll('[data-overview-news-pair] [data-news-pair]')).toHaveLength(2);
    expect(section.querySelectorAll('.ov48-card[data-overview-news-rows] [data-news-list-row]')).toHaveLength(1);
    expect(section.querySelector('[data-news-likes]')).toBeNull();
  });
  it('drops the lead to a plain in-flow card when its image fails, and reports it settled', () => {
    const settled = vi.fn();
    const { container } = render(<MemoryRouter><OverviewNewsSection items={buildOverviewNewsItems(story('l'), null, EMPTY)} onLeadSettled={settled} /></MemoryRouter>);
    fireEvent.error(container.querySelector('.ov65-lead-img') as HTMLImageElement);
    const lead = container.querySelector('[data-overview-lead="l"]') as HTMLElement;
    expect(lead.querySelector('img')).toBeNull();
    expect(lead.hasAttribute('data-lead-plain')).toBe(true);
    expect(lead.querySelector('h3')).not.toBeNull();
    expect(settled).toHaveBeenCalledWith('l');
  });
  it('reports a lead without a photo settled at once', () => {
    const settled = vi.fn();
    render(<MemoryRouter><OverviewNewsSection items={buildOverviewNewsItems(story('l', null), null, EMPTY)} onLeadSettled={settled} /></MemoryRouter>);
    expect(settled).toHaveBeenCalledWith('l');
  });
  it('gates the stories readiness on the lead image', () => {
    expect(pageSource).toMatch(/StoriesReady ready=\{settled\(storiesQuery\) && leadReady/);
  });
});

describe('Brief 65 World rankings card', () => {
  it('holds the header row, the five rows and the climb as its last element', () => {
    const { container } = mountRankings();
    const card = container.querySelector('[data-rankings-card]') as HTMLElement;
    expect(card.className).toBe('ov48-card ov65-rk-card');
    expect(card.firstElementChild?.hasAttribute('data-col-header')).toBe(true);
    expect(card.querySelector('[data-col-header]')?.children).toHaveLength(5);
    expect(card.querySelectorAll(':scope > [data-rank-row]')).toHaveLength(5);
    expect(card.lastElementChild?.hasAttribute('data-climb-card')).toBe(true);
  });
  it('uses one-line Brief 63 chips with the selected one pressed', () => {
    const { container } = mountRankings();
    const chips = [...container.querySelectorAll('[data-rankings-chips] > button')] as HTMLButtonElement[];
    expect(chips.length).toBeGreaterThanOrEqual(1);
    for (const chip of chips) { expect(chip.className).toBe('lb63-chip'); expect([...chip.children].map(c => c.tagName)).toEqual(['B']); }
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(chips.slice(1).every(c => c.getAttribute('aria-pressed') === 'false')).toBe(true);
  });
  it('sizes bars as points over the leader points, leader filled white', () => {
    const { container } = mountRankings();
    const fills = [...container.querySelectorAll('[data-points-fill]')] as HTMLElement[];
    expect(fills.map(f => f.style.width)).toEqual(['100%', '50%', '25%', '20%', '10%']);
    expect(fills[0].getAttribute('data-leader')).toBe('true');
  });
  it('marks followed players with a white star and lists followed players below five inside the card', () => {
    const { container } = mountRankings(['m', 'v'], [row({ rank: 2, playerId: 'm', playerName: 'Rory McIlroy', points: 350 }), row({ rank: 21, playerId: 'v', playerName: 'Viktor Hovland', points: 40 })]);
    const card = container.querySelector('[data-rankings-card]') as HTMLElement;
    const stars = [...card.querySelectorAll('[data-followed-star]')] as HTMLElement[];
    expect(stars).toHaveLength(2);
    expect(stars.every(s => s.className === 'ov65-rk-star' && s.style.color === '')).toBe(true);
    const mine = card.querySelector('[data-your-players]') as HTMLElement;
    expect(mine.firstElementChild?.className).toBe('ov65-rk-group');
    expect(mine.querySelectorAll('[data-rank-row]')).toHaveLength(1);
    expect(card.lastElementChild?.hasAttribute('data-climb-card')).toBe(true);
  });
  it('has no amber in either section', () => {
    expect(css).not.toMatch(/F7931E|247,\s*147,\s*30/i);
    expect(rankingsSource).not.toMatch(/AMBER|FOLLOWED_WASH|247,\s*147/);
    const { container } = mountRankings(['s']);
    for (const node of container.querySelectorAll<HTMLElement>('*')) expect(`${node.style.color}${node.style.background}`).not.toMatch(/247, 147, 30/);
  });
});
