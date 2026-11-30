import React from 'react';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({ story: null as any, more: [] as any[], meta: null as any, rows: [] as any[], viewer: null as string | null, count: 0, likeCount: 0, mine: false, unavailable: false, toggle: vi.fn(), boardRead: vi.fn() }));
vi.mock('@/features/tourhub/news/useTourStories', async original => ({ ...await original<typeof import('@/features/tourhub/news/useTourStories')>(), useTourStory: () => ({ data: h.story, isLoading: false }), useMoreFromTheWire: () => ({ data: h.more }) }));
vi.mock('@/features/tourhub/news/StoryLeaderboardStrip', () => ({ default: () => <div data-legacy-strip /> }));
vi.mock('@/features/tourhub/leaderboard/useTournamentMeta', () => ({ useTournamentMeta: () => ({ data: h.meta, isError: false }) }));
vi.mock('@/features/tourhub/hooks/useTourHubData', async original => ({ ...await original<typeof import('@/features/tourhub/hooks/useTourHubData')>(), useTourTournament: () => ({ data: h.meta, isPending: false }), useTourLeaderboard: (id: string) => { h.boardRead(id); return { data: h.rows, isLoading: false, isError: false }; } }));
vi.mock('@/features/tourhub/news/newsPageData', () => ({ useNewsEventBoard: () => ({ data: h.rows, isPending: false }) }));
vi.mock('@/features/tourhub/leaderboard/ScorecardSheet', () => ({ ScorecardSheet: ({ open, target }: any) => open ? <div data-scorecard-player={target?.playerId} /> : null }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.viewer ? { id: h.viewer } : null }) }));
vi.mock('@/features/stories/useStoryEngagement', () => ({ useStoryEngagement: () => ({ engagementFor: () => ({ likeCount: h.likeCount, commentCount: h.count }) }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useContentReactions', () => ({ default: () => ({ stateFor: () => ({ count: h.likeCount, mine: h.mine }), toggle: h.toggle, unavailable: h.unavailable, viewerId: h.viewer }) }));
vi.mock('@/features/comments-v2/CommentsSheetV2', () => ({ CommentsSheetV2: ({ isOpen, targetType, targetId }: any) => isOpen ? <div data-comments-target={targetId} data-comments-type={targetType} /> : null }));

import { StoryArticle, StoryPage } from '@/features/tourhub/news/StoryPage';
import { StoryBody } from '@/features/tourhub/news/StoryBody';
import { StoryEngagementBlock, storyCardComments } from '@/features/stories/StoryEngagementBlock';
import { HybridBoard } from '@/features/tourhub/components/overview-v3/OverviewHybridSections';
import { storyGlassSub } from '@/features/tourhub/news/newsPageRules';
import { storyDayMonth } from '@/features/tourhub/news/storyTime';
import { newsStoryMoreTitle } from '@/features/tourhub/news/newsHybridRules';
import { resolveChrome } from '@/features/chrome-v2/registry';
import { isImmersiveRoute } from '@/components/header/globalHeaderRules';
import { NEWS_LAST_SEEN, NEWS_OPENED } from '@/features/tourhub/news/newsVisit';

const story = (extra: Record<string, unknown> = {}) => ({ id: 'story', slug: 'story', headline: 'Event story', kicker: 'THE WINNER', tour_slug: 'euro', tournament_id: null, published_at: '2026-11-30T12:00:00', image_url: '/photo.jpg', image_credit: 'Getty Images', standfirst: 'Standfirst', body_blocks: [], ...extra });
const rows = () => [
  { id: 'winner', position: 1, position_tied: false, score: -16, today: 0, today_round: 4, thru: 18, round_1: -4, round_2: -8, round_3: -4, round_4: 0, player: { id: 'p1', sr_id: 'sr-p1', full_name: 'Nicolai Von Dellingshausen', country: 'DE' } },
  { id: 'runner', position: 2, position_tied: true, score: -14, thru: 18, round_4: -7, player: { id: 'p2', sr_id: 'sr-p2', full_name: 'Runner Up', country: 'GB' } },
];
function Location() { return <output data-location>{useLocation().pathname}</output>; }
function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  for (const id of ['p1', 'p2', 'missing']) client.setQueryData(['tour-stories', 'player-embed', id], { player: { id, full_name: id, country: 'DE', tour_codes: ['euro'] }, rank: 31 });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/tour/news/story']}>{node}<Location /></MemoryRouter></QueryClientProvider>);
}
beforeEach(() => {
  cleanup(); localStorage.clear(); h.story = story(); h.more = []; h.rows = rows(); h.meta = { id: 'event', name: 'Australian PGA', status: 'closed', current_round: 4, start_date: '2026-11-26', end_date: '2026-11-29', tour_code: 'euro', winner_id: 'sr-p1', event_type: 'stroke', venue_par: 72 };
  h.viewer = null; h.count = 0; h.likeCount = 0; h.mine = false; h.unavailable = false; h.toggle.mockClear(); h.boardRead.mockClear();
});

describe('Brief 64B story article and chrome', () => {
  it('StoryPage removes the legacy bridge and admin preview opts into the real hybrid article', () => {
    const page = readFileSync('src/features/tourhub/news/StoryPage.tsx', 'utf8');
    expect(page).not.toContain('NewsChromeBridge'); expect(page).not.toContain('var(--news-header-h)');
    expect(readFileSync('src/features/admin/components/wire/WireStoryEditor.tsx', 'utf8')).toContain('<StoryArticle story={preview} hybrid />');
  });
  it('story route uses shared dark bleeding history-back islands and is immersive', () => {
    expect(resolveChrome('/tour/news/x', new URLSearchParams())).toMatchObject({ chrome: 'island', left: { kind: 'back', title: null, backTarget: 'history', backFallback: '/tour/news' }, tone: 'dark', bleed: true, scrim: 'soft' });
    expect(isImmersiveRoute('/tour/news/x')).toBe(true); expect(isImmersiveRoute('/tour/news/x/')).toBe(true);
    expect(isImmersiveRoute('/discover/news/x')).toBe(false);
  });
  it('hybrid article renders an inert band, kicker/facts parts and no strip or credit overlay', () => {
    const view = mount(<StoryArticle story={story() as any} hybrid />);
    const band = view.container.querySelector('[data-overview-photo-state="story"]');
    expect(band).not.toBeNull(); expect(band?.getAttribute('role')).toBeNull();
    expect(band?.querySelector('[data-overview-photo-kicker-row]')).not.toBeNull();
    expect(band?.querySelector('[data-hybrid-photo-facts]')).not.toBeNull();
    expect(band?.querySelector('.ov48-venue')).toBeNull(); expect(view.container.querySelector('[data-legacy-strip]')).toBeNull();
    expect(band?.querySelectorAll('[data-hybrid-photo-facts]')).toHaveLength(1);
    expect(band?.querySelector('.ov48-photo-content')?.children).toHaveLength(3);
  });
  it('hybrid article adds event glass only when it has a tournament', () => {
    const view = mount(<StoryArticle story={story({ tournament_id: 'event' }) as any} hybrid />);
    expect(view.container.querySelector('[data-news-event-glass="story"]')).not.toBeNull();
    view.rerender(<QueryClientProvider client={new QueryClient()}><MemoryRouter><StoryArticle story={story() as any} hybrid /></MemoryRouter></QueryClientProvider>);
    expect(view.container.querySelector('[data-news-event-glass]')).toBeNull();
  });
  it('default article retains the tournament strip and does not mount the hybrid band', () => {
    const view = mount(<StoryArticle story={story({ tournament_id: 'event' }) as any} />);
    expect(view.container.querySelector('[data-legacy-strip]')).not.toBeNull(); expect(view.container.querySelector('[data-overview-photo-band]')).toBeNull();
  });
  it('guest page renders the story, marks it opened and never records a news visit', () => {
    localStorage.setItem(NEWS_LAST_SEEN, '100');
    const view = mount(<Routes><Route path="/tour/news/:slug" element={<StoryPage />} /></Routes>);
    expect(view.container.querySelector('[data-story-hybrid]')).not.toBeNull(); expect(view.container.querySelector('[data-story-join]')?.getAttribute('href')).toBe('/join');
    expect(JSON.parse(localStorage.getItem(NEWS_OPENED) ?? '[]')).toContain('story'); expect(localStorage.getItem(NEWS_LAST_SEEN)).toBe('100');
  });
  it('local day-month omits weekday and invalid or absent dates', () => {
    expect(storyDayMonth('2026-11-30T12:00:00')).toBe('30 Nov'); expect(storyDayMonth('2026-01-02T12:00:00')).toBe('2 Jan');
    expect(storyDayMonth(null)).toBe(''); expect(storyDayMonth('invalid')).toBe('');
  });
  it.each([
    ['won-by', { name: 'Winner', sub: 'Won by two · 72 on Sun' }, true, 'Won by two · tap for the full board'],
    ['playoff', { name: 'Winner', sub: 'Won in a playoff' }, true, 'Won in a playoff · tap for the full board'],
    ['leads-by', { name: 'Leader', sub: 'Thru 12 · Leads by 2' }, false, 'Leads by 2 · tap for the full board'],
    ['team-lead', { name: 'Team', sub: 'Lead by 3' }, false, 'Lead by 3 · tap for the full board'],
    ['tied', { name: '2 tied', sub: 'Smith · Jones' }, false, 'Tied for the lead · tap for the full board'],
    ['none', { name: 'Winner', sub: undefined }, true, 'Tap for the full board'],
  ] as const)('story glass sub keeps only the %s margin clause', (_name, card, completed, expected) => {
    expect(storyGlassSub({ label: '', ...card }, completed)).toBe(expected);
  });
});

describe('Brief 64B body and embedded board', () => {
  it('quote mounts as a card with opening mark and attribution, without the legacy rule', () => {
    const view = mount(<div className="nw64"><StoryBody hybrid blocks={[{ type: 'quote', text: 'A quote', attribution: 'Player' }]} /></div>);
    const quote = view.container.querySelector('[data-story-quote]');
    expect(quote?.classList.contains('ov48-card')).toBe(true); expect(quote?.querySelector('[aria-hidden] + p')).not.toBeNull();
    expect(quote?.querySelector('.st64-attribution')).not.toBeNull(); expect(quote?.getAttribute('style')).toBeNull();
  });
  it('embed board omits the head, ends with the full-board door and keeps scorecard row taps', () => {
    const full = vi.fn();
    const view = mount(<div className="nw64"><HybridBoard embed tournamentId="event" entries={h.rows} round={4} completed winnerId="winner" cut={{}} onFullBoard={full} /></div>);
    expect(view.container.querySelector('[data-hero-head]')).toBeNull(); expect(view.container.querySelector('[data-hybrid-cut]')).toBeNull();
    const card = view.container.querySelector('.ov48-card'); expect(card?.lastElementChild?.hasAttribute('data-story-full-board')).toBe(true);
    const door = view.container.querySelector('[data-story-full-board]'); if (door) fireEvent.click(door); expect(full).toHaveBeenCalledOnce();
    fireEvent.click(view.getByRole('button', { name: 'Nicolai Von Dellingshausen' }));
    expect(view.container.querySelector('[data-scorecard-player="p1"]')).not.toBeNull();
  });
  it('default HybridBoard retains its head and has no embedded full-board row', () => {
    const view = mount(<HybridBoard tournamentId="event" entries={h.rows} round={4} completed cut={{}} onFullBoard={() => {}} />);
    expect(view.container.querySelector('[data-hero-head]')).not.toBeNull(); expect(view.container.querySelector('[data-story-full-board]')).toBeNull();
  });
  it('hybrid leaderboard uses the ten-row cap, shared champion and tournament door', () => {
    h.rows = [...h.rows, ...Array.from({ length: 12 }, (_, i) => ({ ...h.rows[1], id: `r${i}`, player: { id: `p${i + 3}`, full_name: `Player ${i}` } }))];
    const view = mount(<div className="nw64"><StoryBody hybrid blocks={[{ type: 'leaderboard', tournament_id: 'event' }]} /></div>);
    expect(view.container.querySelectorAll('[data-hybrid-board-row]')).toHaveLength(10); expect(view.container.querySelector('.ov48-gold')).not.toBeNull();
    const door = view.container.querySelector('[data-story-full-board]'); if (door) fireEvent.click(door);
    expect(view.container.querySelector('[data-location]')?.textContent).toBe('/tourhub/tournament/event');
  });
  it('player figure uses the same cached event board and marks the canonical champion', () => {
    const view = mount(<div className="nw64"><StoryBody hybrid tournamentId="event" blocks={[{ type: 'player', player_id: 'p1' }]} /></div>);
    expect(view.container.querySelector('[data-story-player-champion="true"]')).not.toBeNull(); expect(h.boardRead).toHaveBeenCalledWith('event');
    const player = view.container.querySelector('[data-story-player="p1"]'); if (player) fireEvent.click(player);
    expect(view.container.querySelector('[data-location]')?.textContent).toBe('/tourhub/player/p1');
  });
  it('on-board nonchampion has the right figure without the champion label', () => {
    const view = mount(<div className="nw64"><StoryBody hybrid tournamentId="event" blocks={[{ type: 'player', player_id: 'p2' }]} /></div>);
    expect(view.container.querySelector('[data-story-player-figure]')).not.toBeNull(); expect(view.container.querySelector('[data-story-player-champion]')).toBeNull();
  });
  it('off-board player has no event figure', () => {
    const view = mount(<div className="nw64"><StoryBody hybrid tournamentId="event" blocks={[{ type: 'player', player_id: 'missing' }]} /></div>);
    expect(view.container.querySelector('[data-story-player="missing"]')).not.toBeNull(); expect(view.container.querySelector('[data-story-player-figure]')).toBeNull();
  });
  it('player without a story event has no figure or board read', () => {
    const view = mount(<div className="nw64"><StoryBody hybrid blocks={[{ type: 'player', player_id: 'p1' }]} /></div>);
    expect(view.container.querySelector('[data-story-player-figure]')).toBeNull(); expect(h.boardRead).not.toHaveBeenCalled();
  });
});

describe('Brief 64B engagement cards and More', () => {
  it.each([0, 1, 6])('member discussion cards use the correct count descriptor at %i', count => {
    h.viewer = 'member'; h.count = count;
    expect(storyCardComments(count)).toEqual({ key: count === 0 ? 'story.cards.empty' : count === 1 ? 'story.cards.read_one' : 'story.cards.read_other', values: { count } });
    const view = mount(<div className="nw64"><StoryEngagementBlock targetType="tour_story" storyId="story" variant="cards" /></div>);
    expect(view.container.querySelector('[data-story-discussion]')?.getAttribute('data-story-discussion')).toBe(String(count));
    expect(view.container.querySelectorAll('.ov48-card')).toHaveLength(2); expect(view.container.querySelector('[data-story-comment]')).not.toBeNull();
    const discussion = view.container.querySelector('[data-story-discussion]'); if (discussion) fireEvent.click(discussion);
    expect(view.container.querySelector('[data-comments-target="story"]')).not.toBeNull();
  });
  it('member like uses the existing reaction toggle and pressed state', () => {
    h.viewer = 'member'; h.mine = true; h.likeCount = 24;
    const view = mount(<div className="nw64"><StoryEngagementBlock targetType="tour_story" storyId="story" variant="cards" /></div>);
    const like = view.container.querySelector('[data-story-like]'); expect(like?.getAttribute('aria-pressed')).toBe('true'); if (like) fireEvent.click(like);
    expect(h.toggle).toHaveBeenCalledWith('tour_story', 'story');
  });
  it('guest has a read-only like alone and a join link, without comment count or sheet', () => {
    h.count = 6; h.likeCount = 24;
    const view = mount(<div className="nw64"><StoryEngagementBlock targetType="tour_story" storyId="story" variant="cards" /></div>);
    const actions = view.container.querySelector('[data-story-actions]'); expect(actions?.children).toHaveLength(1);
    const like = view.container.querySelector('[data-story-like-readonly]'); expect(like?.getAttribute('role')).toBeNull(); if (like) fireEvent.click(like);
    expect(h.toggle).not.toHaveBeenCalled(); expect(view.container.querySelector('[data-story-comment], [data-story-discussion], [data-comments-target]')).toBeNull();
    expect(view.container.querySelector('[data-story-join]')?.getAttribute('href')).toBe('/join');
  });
  it('unavailable guest likes omit the first card but retain the join card', () => {
    h.unavailable = true;
    const view = mount(<div className="nw64"><StoryEngagementBlock targetType="tour_story" storyId="story" variant="cards" /></div>);
    expect(view.container.querySelector('[data-story-actions]')).toBeNull(); expect(view.container.querySelector('[data-story-join]')).not.toBeNull();
  });
  it('default engagement retains its legacy layout rather than cards', () => {
    const view = mount(<StoryEngagementBlock targetType="amateur_story" storyId="story" />);
    expect(view.container.querySelector('[data-story-engagement-cards]')).toBeNull(); expect(view.container.querySelector('a[href="/join"]')).not.toBeNull();
  });
  it('More title uses the shared Monday boundary and number-word grammar', () => {
    const now = new Date(2026, 10, 30, 12);
    const current = story({ published_at: new Date(2026, 10, 30, 0).toISOString() }) as any;
    expect(newsStoryMoreTitle([current, current, current], now)).toEqual({ key: 'news.hybrid.story.moreWeek', values: { count: 'Three' } });
    expect(newsStoryMoreTitle([current, story({ published_at: '2026-11-29T12:00:00' }) as any], now).key).toBe('news.hybrid.story.moreStories');
  });
  it('More rows share one list card with history freshness and no live/followed metadata', () => {
    localStorage.setItem(NEWS_LAST_SEEN, '100'); h.more = [story({ id: 'more', slug: 'more' })]; h.likeCount = 4;
    const view = mount(<Routes><Route path="/tour/news/:slug" element={<StoryPage />} /></Routes>);
    const more = view.container.querySelector('[data-story-more]'); expect(more?.querySelectorAll('.ov48-card')).toHaveLength(1);
    expect(more?.querySelector('.nw64-dot')).not.toBeNull(); expect(more?.querySelector('[data-news-likes]')).not.toBeNull();
    expect(more?.querySelector('[data-news-live], [data-news-followed]')).toBeNull(); expect(localStorage.getItem(NEWS_LAST_SEEN)).toBe('100');
  });
});

describe('Brief 64C no-event feature story', () => {
  const feature = (extra: Record<string, unknown> = {}) => story({
    tour_slug: null, image_credit: null, kicker: 'THE CLUBHOUSE',
    headline: 'Fire tears through the clubhouse at Conwy, 93 years after the last',
    published_at: '2026-11-02T12:00:00', ...extra,
  });
  it('no tournament mounts no glass or reserved card child and no board or player figure', () => {
    const view = mount(<StoryArticle story={feature() as any} hybrid />);
    const content = view.container.querySelector('.ov48-photo-content');
    expect(content?.children).toHaveLength(3);
    expect(content?.lastElementChild?.hasAttribute('data-hybrid-photo-facts')).toBe(true);
    expect(view.container.querySelector('[data-news-event-glass], [data-overview-glass-card], [data-story-board], [data-story-player-figure]')).toBeNull();
    expect(h.boardRead).not.toHaveBeenCalled();
  });
  it('no tour tag leaves the story kicker alone without a separator or dot', () => {
    const view = mount(<StoryArticle story={feature() as any} hybrid />);
    const kicker = view.container.querySelector('[data-overview-photo-kicker-row]');
    expect(kicker?.textContent).toBe(feature().kicker);
    expect(kicker?.children).toHaveLength(0);
  });
  it('no photo credit leaves exactly the date and calculated reading time facts', () => {
    const view = mount(<StoryArticle story={feature() as any} hybrid />);
    const facts = view.container.querySelector('[data-hybrid-photo-facts]')?.textContent?.split(' · ');
    expect(facts).toHaveLength(2);
    expect(facts?.[0]).toBe(storyDayMonth(feature().published_at));
    expect(facts?.[1]).toBe('1 min read');
  });
  it('no image still mounts the canonical band and fade without a photo', () => {
    const view = mount(<StoryArticle story={feature({ image_url: null }) as any} hybrid />);
    const band = view.container.querySelector('[data-overview-photo-state="story"]');
    expect(band).not.toBeNull();
    expect(band?.querySelector('.ov48-photo-image')).toBeNull();
    expect(band?.querySelector('[data-photo-band-fade]')).not.toBeNull();
    expect(band?.querySelector('h1')?.textContent).toBe(feature().headline);
  });
  it('image caption and credited source are inline within one figure', () => {
    const caption = 'The links at Conwy, which is unaffected by the fire.';
    const view = mount(<StoryBody hybrid blocks={[{ type: 'image', url: '/conwy.jpg', caption, credit: 'Conwy Golf Club' }]} />);
    const figure = view.container.querySelector('figure');
    expect(figure?.children).toHaveLength(2);
    expect(figure?.querySelector('img')?.getAttribute('src')).toBe('/conwy.jpg');
    const text = figure?.querySelector('figcaption');
    expect(text?.firstChild?.textContent).toBe(caption);
    expect(text?.querySelector('span')?.textContent).toBe('Photo: Conwy Golf Club');
    expect(text?.querySelector('span')?.previousSibling?.textContent).toBe(' ');
  });
  it('a failed inline image removes the figure and its caption together', () => {
    const view = mount(<StoryBody hybrid blocks={[{ type: 'image', url: '/conwy.jpg', caption: 'Caption', credit: 'Club' }]} />);
    const image = view.container.querySelector('img');
    expect(image).not.toBeNull();
    if (image) fireEvent.error(image);
    expect(view.container.querySelector('figure, figcaption, img')).toBeNull();
  });
  it('an already-prefixed image credit is not prefixed twice', () => {
    const view = mount(<StoryBody hybrid blocks={[{ type: 'image', url: '/conwy.jpg', credit: 'Photo: Conwy Golf Club' }]} />);
    expect(view.container.querySelector('figcaption span')?.textContent).toBe('Photo: Conwy Golf Club');
  });
  it('zero-count member cards have two uncounted actions and the empty-discussion descriptor', () => {
    h.viewer = 'member';
    const view = mount(<StoryEngagementBlock targetType="tour_story" storyId="story" variant="cards" />);
    expect(view.container.querySelectorAll('.ov48-card')).toHaveLength(2);
    const actions = view.container.querySelector('[data-story-actions]');
    expect(actions?.children).toHaveLength(2);
    expect(actions?.querySelector('[data-story-like] span')?.textContent).toBe('');
    expect(actions?.querySelector('[data-story-comment] span')?.textContent).toBe('');
    expect(view.container.querySelector('[data-story-discussion]')?.getAttribute('data-story-discussion')).toBe('0');
    expect(storyCardComments(0)).toEqual({ key: 'story.cards.empty', values: { count: 0 } });
    expect(view.container.querySelector('[data-story-join]')).toBeNull();
  });
  it('zero-count guest sees an uncounted read-only like and join, without any comments', () => {
    const view = mount(<StoryEngagementBlock targetType="tour_story" storyId="story" variant="cards" />);
    expect(view.container.querySelector('[data-story-actions]')?.children).toHaveLength(1);
    expect(view.container.querySelector('[data-story-like-readonly] span')?.textContent).toBe('');
    expect(view.container.querySelector('[data-story-comment], [data-story-discussion], [data-comments-target]')).toBeNull();
    expect(view.container.querySelector('[data-story-join]')?.getAttribute('href')).toBe('/join');
  });
});