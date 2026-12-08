import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { readFileSync } from 'node:fs';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({ stories: [] as any[], viewer: null as { id: string } | null, follows: new Set<string>(), presentations: new Map(), names: new Map(), tournament: null as Record<string, unknown> | null, board: [] as any[], pending: false, lens: null as string | null, search: { active: false, settled: false, debounced: '', results: [] as any[] } }));
vi.mock('@/features/tourhub/news/useTourStories', async original => ({ ...await original<typeof import('@/features/tourhub/news/useTourStories')>(), useTourStories: () => ({ stories: h.stories, isLoading: false }) }));
vi.mock('@/features/stories/useStoryEngagement', () => ({ useStoryEngagement: () => ({ engagementFor: () => ({ likeCount: 0, commentCount: 0 }) }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', () => ({ useTourPlayerFollows: () => ({ ids: h.follows }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.viewer }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => false }));
vi.mock('@/features/tourhub/hooks/useTourLensFromPicker', () => ({ useTourLensFromPicker: () => {} }));
vi.mock('@/features/tourhub/hooks/useTourSelection', () => ({ readStoredTour: () => h.lens }));
vi.mock('@/features/tourhub/overview/sections/useOverviewNewsData', () => ({ useOverviewNewsData: () => h.presentations }));
vi.mock('@/features/tourhub/news/newsPageData', () => ({ useNewsEventNames: () => ({ data: h.names }), useNewsSearch: () => h.search, useNewsEventBoard: () => ({ data: h.board, isPending: h.pending }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', async original => ({ ...await original<typeof import('@/features/tourhub/hooks/useTourHubData')>(), useTourTournament: () => ({ data: h.tournament, isPending: h.pending }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));

import type { TourStory } from '@/features/tourhub/news/useTourStories';
import { HybridPhotoFrame } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { NewsTab } from '@/features/tourhub/news/NewsTab';
import { NewsListRow } from '@/features/tourhub/news/NewsListRow';
import { NewsPairCard } from '@/features/tourhub/news/NewsPairCard';
import { NewsEventGlass, newsEventGlassCard, newsGlassTournament } from '@/features/tourhub/news/NewsEventGlass';
import { newsEventTitle, newsHybridTiles, newsPlayersTitle, newsTopTitle, newsSearchTitle, newsSearchScope } from '@/features/tourhub/news/newsHybridRules';
import { SearchFieldBox } from '@/features/search-v2/components/SearchField';
import { tourDisplayLabel } from '@/features/tourhub/components/tourIslandRules';
import { archiveGroups, storiesThisWeek } from '@/features/tourhub/news/newsPageRules';
import { NEWS_LAST_SEEN, NEWS_OPENED } from '@/features/tourhub/news/newsVisit';
import { resolveChrome } from '@/features/chrome-v2/registry';
import { isImmersiveRoute } from '@/components/header/globalHeaderRules';

function story(id: string, extra: Partial<TourStory> = {}): TourStory {
  return { id, slug: id, headline: id, kicker: id, standfirst: id, body_blocks: [], image_url: '/image.jpg', image_credit: null, tour_slug: 'pga', tournament_id: null, published_at: new Date().toISOString(), ...extra };
}
const tournament = () => ({ id: 'event', name: 'Australian PGA', status: 'closed', start_date: '2026-11-26', end_date: '2026-11-29', tour_code: 'euro', current_round: 4, event_type: 'stroke', venue_par: 72, winner_id: 'sr-winner' });
const board = () => [
  { id: 'winner', position: 1, score: -16, today: 0, today_round: 4, thru: 18, round_4: 0, player: { id: 'winner', sr_id: 'sr-winner', full_name: 'Nicolai Von Dellingshausen', photo_url: null } },
  { id: 'runner', position: 2, score: -14, player: { id: 'runner', full_name: 'Runner Up' } },
];
function Location() { return <output data-location>{useLocation().pathname}</output>; }
function mount() { return render(<MemoryRouter><NewsTab islands immersiveHero={false} /></MemoryRouter>); }
beforeEach(() => {
  cleanup(); localStorage.clear(); h.stories = [story('lead')]; h.viewer = null; h.follows = new Set(); h.presentations = new Map(); h.names = new Map(); h.tournament = null; h.board = []; h.pending = false;
  h.lens = null; h.search = { active: false, settled: false, debounced: '', results: [] };
});

function openSearch() {
  const view = mount();
  fireEvent.click(view.getByRole('button', { name: 'Search stories' }));
  return view;
}

describe('Brief 64A hybrid News search', () => {
  it('opens a board field with focused input, Cancel and no clear control', () => {
    const view = openSearch();
    const field = view.getByTestId('tour-news-searchbar');
    expect(field.querySelector('[data-search-variant="board"]')).not.toBeNull();
    expect(document.activeElement).toBe(view.getByRole('textbox'));
    expect(field.querySelector('[aria-label="Cancel"]')).not.toBeNull();
    fireEvent.change(view.getByRole('textbox'), { target: { value: 'Smith' } });
    expect(field.querySelector('[aria-label="Clear"]')).toBeNull();
    expect(view.container.querySelector('[data-overview-photo-band], [data-news-top-stories], [data-news-archive]')).toBeNull();
  });
  it('Cancel clears the query, closes search, restores the band and returns the page to top', () => {
    const root = document.createElement('div'); root.id = 'root'; document.body.appendChild(root);
    const scrollTo = vi.fn(); root.scrollTo = scrollTo;
    try {
      const view = openSearch();
      fireEvent.change(view.getByRole('textbox'), { target: { value: 'Smith' } });
      fireEvent.click(view.getByRole('button', { name: 'Cancel' }));
      expect(view.queryByTestId('tour-news-searchbar')).toBeNull();
      expect(view.container.querySelector('[data-overview-photo-band]')).not.toBeNull();
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
      fireEvent.click(view.getByRole('button', { name: 'Search stories' }));
      expect((view.getByRole('textbox') as HTMLInputElement).value).toBe('');
    } finally { root.remove(); }
  });
  it('one result selects the singular title with numeric count and debounced query', () => {
    expect(newsSearchTitle(1, 'smith')).toEqual({ key: 'news.hybrid.search.matches_one', values: { count: 1, query: 'smith' } });
  });
  it('multiple results select the plural title with digits, never number words', () => {
    expect(newsSearchTitle(4, 'smith')).toEqual({ key: 'news.hybrid.search.matches_other', values: { count: 4, query: 'smith' } });
  });
  it('settled rows share one card, month below day, highlighted matches and read state', () => {
    h.search = { active: true, settled: true, debounced: 'smith', results: [story('s1', { headline: 'Cameron Smith', published_at: '2026-11-24T12:00:00Z' }), story('s2', { headline: 'Jordan Smith', published_at: '2026-11-18T12:00:00Z' })] };
    localStorage.setItem(NEWS_OPENED, JSON.stringify(['s2']));
    const view = openSearch();
    const result = view.container.querySelector('[data-news-search-results]');
    expect(result?.getAttribute('data-news-search-query')).toBe('smith');
    expect(result?.querySelector('[data-hero-head-title]')).not.toBeNull();
    expect(result?.querySelectorAll('.ov48-card')).toHaveLength(1);
    const card = result?.querySelector('.nw64-search-results');
    expect(card?.querySelectorAll('[data-news-archive-row]')).toHaveLength(2);
    expect(card?.querySelector('.nw64-date b + small')).not.toBeNull();
    expect(card?.querySelectorAll('mark')).toHaveLength(2);
    expect(card?.querySelector('[data-news-archive-row="s2"].read [data-news-read]')).not.toBeNull();
    expect(card?.querySelector('[data-news-group]')).toBeNull();
  });
  it('the all-tour footnote uses the global scope descriptor', () => {
    h.search = { active: true, settled: true, debounced: 'smith', results: [story('match')] };
    expect(newsSearchScope(null)).toEqual({ key: 'news.hybrid.search.allScope', values: {} });
    expect(openSearch().container.querySelector('[data-news-search-scope="all"]')).not.toBeNull();
  });
  it('a lens footnote uses the same tour name as the island', () => {
    h.lens = 'euro'; h.search = { active: true, settled: true, debounced: 'smith', results: [story('match')] };
    expect(newsSearchScope('euro')).toEqual({ key: 'news.hybrid.search.tourScope', values: { tour: tourDisplayLabel('euro') } });
    expect(openSearch().container.querySelector('[data-news-search-scope="euro"]')).not.toBeNull();
  });
  it('no matches render the empty head and footnote without a card', () => {
    h.search = { active: true, settled: true, debounced: 'missing', results: [] };
    expect(newsSearchTitle(0, 'missing')).toEqual({ key: 'news.hybrid.search.empty', values: { count: 0, query: 'missing' } });
    const section = openSearch().container.querySelector('[data-news-search-results]');
    expect(section?.querySelector('[data-hero-head-title]')).not.toBeNull();
    expect(section?.querySelector('.ov48-card')).toBeNull();
    expect(section?.querySelector('[data-news-search-scope]')).not.toBeNull();
  });
  it.each([{ active: false, settled: false }, { active: true, settled: false }])('omits everything below the field when active=$active and settled=$settled', state => {
    h.search = { ...state, debounced: 's', results: [] };
    expect(openSearch().container.querySelector('[data-news-search-results]')).toBeNull();
  });
  it('opening a result marks it opened and navigates through the existing story path', () => {
    h.search = { active: true, settled: true, debounced: 'smith', results: [story('smith-result')] };
    const view = render(<MemoryRouter><NewsTab islands /><Location /></MemoryRouter>);
    fireEvent.click(view.getByRole('button', { name: 'Search stories' }));
    fireEvent.click(view.getByRole('button', { name: 'Read smith-result' }));
    expect(JSON.parse(localStorage.getItem(NEWS_OPENED) ?? '[]')).toContain('smith-result');
    expect(view.container.querySelector('[data-location]')?.textContent).toBe('/tour/news/smith-result');
  });
  it('SearchFieldBox retains its default clear control without the opt-in', () => {
    const onChange = vi.fn();
    const view = render(<SearchFieldBox variant="board" value="smith" onChange={onChange} />);
    fireEvent.click(view.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
});

describe('Brief 64 News rules and shared controls', () => {
  it('freshness dot requires the explicit opt-in and dim tone', () => {
    const props = { title: 'story', kicker: 'kicker', image: null, stateKey: 'news-lead' };
    const v = render(<HybridPhotoFrame {...props} />);
    expect(v.container.querySelector('.nw64-dot')).toBeNull();
    v.rerender(<HybridPhotoFrame {...props} kickerDot />);
    expect(v.container.querySelectorAll('.nw64-dot')).toHaveLength(1);
    v.rerender(<HybridPhotoFrame {...props} kickerDot tone="suspended" />);
    expect(v.container.querySelector('.nw64-dot')).toBeNull();
    v.rerender(<HybridPhotoFrame {...props} kickerDot tone="live" />);
    expect(v.container.querySelector('.nw64-dot')).toBeNull();
    expect(v.container.querySelector('.ov48-live-dot')).not.toBeNull();
  });
  it('the new tile requires available visit storage and a positive count', () => {
    expect(newsHybridTiles(true, 3, false, 0, 0).map(c => [c.key, c.value])).toEqual([['new', 3]]);
    expect(newsHybridTiles(false, 3, false, 0, 0)).toEqual([]);
    expect(newsHybridTiles(true, 0, false, 0, 0)).toEqual([]);
  });
  it('the players tile requires a member and positive story count', () => {
    expect(newsHybridTiles(true, 0, true, 2, 0).map(c => [c.key, c.value])).toEqual([['players', 2]]);
    expect(newsHybridTiles(true, 0, false, 2, 0)).toEqual([]);
    expect(newsHybridTiles(true, 0, true, 0, 0)).toEqual([]);
  });
  it('the tiles are new and players only; This week is gone', () => {
    expect(newsHybridTiles(true, 3, true, 2, 14).map(c => [c.key, c.value])).toEqual([['new', 3], ['players', 2]]);
    expect(newsHybridTiles(true, 0, false, 0, 0)).toEqual([]);
  });
  it('all-zero tiles leave no row and an opened lead has no freshness dot', () => {
    h.stories = [story('lead', { published_at: '2020-01-01' })];
    localStorage.setItem(NEWS_LAST_SEEN, String(Date.now() - 1000));
    localStorage.setItem(NEWS_OPENED, JSON.stringify(['lead']));
    const v = mount();
    expect(v.container.querySelector('[data-overview-hybrid-tiles]')).toBeNull();
    expect(v.container.querySelector('.nw64-dot')).toBeNull();
  });
  it('one distinct followed player selects the one-player title inputs', () => {
    const p = { id: 's', surname: 'Smith', followed: true, live: false };
    expect(newsPlayersTitle([p, p])).toMatchObject({ key: 'news.hybrid.playerOne', count: 1, values: { first: 'Smith' } });
  });
  it('two players preserve story order in the title inputs', () => {
    expect(newsPlayersTitle([{ id: 's', surname: 'Smith', followed: true, live: false }, { id: 'sc', surname: 'Scheffler', followed: true, live: false }])).toMatchObject({ key: 'news.hybrid.playerTwo', count: 2, values: { first: 'Smith', second: 'Scheffler' } });
  });
  it('three distinct players select the count-led title', () => {
    expect(newsPlayersTitle(['s', 'sc', 'r'].map(id => ({ id, surname: id, followed: true, live: false })))).toMatchObject({ key: 'news.hybrid.playerMany', count: 3, values: { count: 'Three' } });
  });
  it('top title uses the week descriptor only when every story qualifies', () => {
    const now = new Date(2026, 10, 30, 12);
    const current = story('current', { published_at: new Date(2026, 10, 30, 0).toISOString() });
    const old = story('old', { published_at: new Date(2026, 10, 29, 23).toISOString() });
    expect(newsTopTitle([current, current], now)).toEqual({ key: 'news.hybrid.topWeek', values: { count: 'Two' } });
    expect(newsTopTitle([current, old], now).key).toBe('news.hybrid.topStories');
  });
  it('event title drops its extra article for names starting with The', () => {
    expect(newsEventTitle('The Open', 6)).toEqual({ key: 'news.hybrid.eventThe', values: { event: 'The Open', count: 'Six' } });
    expect(newsEventTitle('Australian PGA', 6).key).toBe('news.hybrid.event');
  });
  it('Monday midnight is included and Sunday immediately before is excluded', () => {
    const now = new Date(2026, 10, 30, 12);
    const stories = [story('sun', { published_at: new Date(2026, 10, 29, 23, 59, 59).toISOString() }), story('mon', { published_at: new Date(2026, 10, 30, 0).toISOString() })];
    expect(storiesThisWeek(stories, now)).toBe(1);
    expect(archiveGroups(stories, now).find(g => g.key === 'this-week')?.stories.map(s => s.id)).toEqual(['mon']);
  });
  it('archive groups contain read rows with older paging last and chips filter only archive', () => {
    h.stories = Array.from({ length: 20 }, (_, i) => story(String(i), { tournament_id: `e${i % 3}` }));
    h.names = new Map([['e0', 'The Open'], ['e1', 'Event one'], ['e2', 'Event two']]);
    localStorage.setItem(NEWS_OPENED, JSON.stringify(['6']));
    const v = mount();
    const archive = v.container.querySelector('.nw64-archive');
    expect(archive?.querySelector('[data-news-group]')).not.toBeNull();
    expect(archive?.querySelector('[data-news-archive-row="6"].read [data-news-read]')).not.toBeNull();
    expect(archive?.querySelectorAll('[data-news-archive-row]')).toHaveLength(10);
    expect(archive?.lastElementChild?.classList.contains('nw64-older')).toBe(true);
    const older = archive?.querySelector('.nw64-older');
    if (older) fireEvent.click(older);
    expect(archive?.querySelectorAll('[data-news-archive-row]')).toHaveLength(14);
    const chip = v.container.querySelectorAll('.lb63-chip')[1];
    fireEvent.click(chip);
    expect(v.container.querySelectorAll('[data-news-archive-row]')).toHaveLength(5);
    expect(v.container.querySelectorAll('[data-news-pair]')).toHaveLength(2);
  });
  it('chip counts have locale singular and plural definitions', () => {
    const locale = JSON.parse(readFileSync('src/locales/en/tourhub.json', 'utf8'));
    expect(Object.keys(locale.news.hybrid)).toContain('storyCount_one');
    expect(Object.keys(locale.news.hybrid)).toContain('storyCount_other');
  });
  it('All and event chips are native buttons with canonical b-small children and no Button base classes', () => {
    h.stories = Array.from({ length: 20 }, (_, i) => story(String(i), { tournament_id: `e${i % 3}` }));
    h.names = new Map([['e0', 'The Open'], ['e1', 'Event one'], ['e2', 'Event two']]);
    const view = mount();
    const chips = Array.from(view.container.querySelectorAll('.lb63-chip'));
    expect(chips).toHaveLength(4);
    for (const chip of chips) {
      expect(chip.tagName).toBe('BUTTON');
      expect(chip.getAttribute('type')).toBe('button');
      expect(chip.className).toBe('lb63-chip');
      expect(Array.from(chip.children, child => child.tagName)).toEqual(['B', 'SMALL']);
      for (const base of ['inline-flex', 'items-center', 'justify-center', 'gap-2']) {
        expect(chip.classList.contains(base)).toBe(false);
      }
    }
    expect(chips.map(chip => chip.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false']);
    fireEvent.click(chips[1]);
    expect(chips.map(chip => chip.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false']);
    expect(view.container.querySelectorAll('[data-news-archive-row]')).toHaveLength(5);
    fireEvent.click(chips[0]);
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(view.container.querySelectorAll('[data-news-archive-row]')).toHaveLength(10);
  });
  it('list meta omits empty parts and unmounts a failed thumbnail', () => {
    const onOpen = vi.fn();
    const v = render(<NewsListRow story={story('row')} onOpen={onOpen} isNew likes={4} liveRound={2} followedName="Smith" />);
    expect(v.container.querySelectorAll('[data-news-live], [data-news-followed], [data-news-minutes], [data-news-likes]')).toHaveLength(4);
    expect(v.container.querySelector('.nw64-dot')).not.toBeNull();
    const image = v.container.querySelector('img');
    expect(image).not.toBeNull(); if (image) fireEvent.error(image);
    expect(v.container.querySelector('img')).toBeNull();
    v.rerender(<NewsListRow story={story('row')} onOpen={onOpen} isNew={false} likes={0} />);
    expect(v.container.querySelector('[data-news-live], [data-news-followed], [data-news-likes]')).toBeNull();
    fireEvent.click(v.getByRole('button')); expect(onOpen).toHaveBeenCalledOnce();
  });
  it('pair photo unmounts on error rather than leaving a placeholder', () => {
    const v = render(<NewsPairCard story={story('pair')} onOpen={() => {}} isNew={false} likes={0} />);
    const image = v.container.querySelector('img'); expect(image).not.toBeNull(); if (image) fireEvent.error(image);
    expect(v.container.querySelector('img')).toBeNull();
    expect(v.container.querySelector('.nw64-pair-copy')).not.toBeNull();
  });
  it('results use the canonical champion with FINAL event label', () => {
    const tm = newsGlassTournament(tournament());
    const card = newsEventGlassCard(tm, { kind: 'results', variant: 'standard', finishDate: tm.endDate, meta: '' }, board());
    expect(card).toMatchObject({ label: 'Australian PGA · FINAL', champion: true, figure: '−16', under: true });
    expect(card).not.toHaveProperty('faces'); expect(card?.name).toBe('Nicolai Von Dellingshausen');
  });
  it('live card uses the event and current round, never champion', () => {
    const card = newsEventGlassCard(newsGlassTournament(tournament()), { kind: 'live', round: 2, totalRounds: 4 }, board());
    expect(card?.label).toBe('Australian PGA · ROUND 2'); expect(card?.champion).toBe(false);
  });
  it('suspended card has the suspended event label without champion', () => {
    const card = newsEventGlassCard(newsGlassTournament(tournament()), { kind: 'suspended', round: 2, totalRounds: 4, reason: null }, board());
    expect(card?.label).toBe('Australian PGA · SUSPENDED'); expect(card?.champion).toBe(false);
  });
  it('upcoming glass omits figures and faces, and empty board carries a field clause', () => {
    const tm = newsGlassTournament({ ...tournament(), start_date: '2027-01-01' });
    const state = { kind: 'upcoming', variant: 'far', countdown: '', meta: '' } as const;
    const empty = newsEventGlassCard(tm, state, []); const populated = newsEventGlassCard(tm, state, board());
    expect(empty?.figure).toBeUndefined(); expect(empty).not.toHaveProperty('faces');
    expect(empty?.sub?.length).toBeGreaterThan(populated?.sub?.length ?? 0);
    expect(empty?.name).toContain('1 Jan');
  });
  it('cancelled and scoreless live cards render no glass', () => {
    const tm = newsGlassTournament(tournament());
    expect(newsEventGlassCard(tm, { kind: 'results', variant: 'cancelled', finishDate: '', meta: '' }, board())).toBeNull();
    expect(newsEventGlassCard(tm, { kind: 'live', round: 2, totalRounds: 4 }, [])).toBeNull();
  });
  it('glass clicks and Enter/Space stop propagation and navigate to the tournament', () => {
    h.tournament = tournament(); h.board = board();
    const behind = vi.fn();
    const v = render(<MemoryRouter initialEntries={['/tour/news']}><div onClick={behind} onKeyDown={behind}><NewsEventGlass tournamentId="event" variant="news" /></div><Location /></MemoryRouter>);
    const glass = v.getByRole('button');
    expect(glass.querySelector('.ov48-gold')).not.toBeNull();
    fireEvent.keyDown(glass, { key: 'Enter' }); fireEvent.keyDown(glass, { key: ' ' }); fireEvent.click(glass);
    expect(behind).not.toHaveBeenCalled();
    expect(v.container.querySelector('[data-location]')?.textContent).toBe('/tourhub/tournament/event');
  });
  it('pending event reads reserve no space', () => {
    h.tournament = tournament(); h.board = board(); h.pending = true;
    const v = render(<MemoryRouter><NewsEventGlass tournamentId="event" variant="news" /></MemoryRouter>);
    expect(v.container.childElementCount).toBe(0);
  });
  it('standalone News uses the immersive dark history-back registry', () => {
    expect(resolveChrome('/tour/news', new URLSearchParams())).toMatchObject({ chrome: 'island', left: { kind: 'back', title: null, backTarget: 'history', backFallback: '/tourhub?tab=news' }, tone: 'dark', bleed: true, scrim: 'soft' });
    expect(isImmersiveRoute('/tour/news')).toBe(true);
  });
});