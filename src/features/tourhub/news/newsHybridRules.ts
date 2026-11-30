/** Brief 64 presentation only. Story pools remain newsPageRules-owned; these
 * descriptors expose dynamic title inputs without forking translation copy. */
import type { TourStory } from './useTourStories';
import type { NewsPresentation } from '../overview/sections/overviewNewsRules';
import { numberWord } from '../_shared/numberLanguage';
import { storiesThisWeek } from './newsPageRules';
import { tourDisplayLabel } from '../components/tourIslandRules';

/** Brief 64A: title/scope inputs only; useNewsSearch retains all read ownership. */
export function newsSearchTitle(count: number, query: string) {
  return { key: `news.hybrid.search.${count === 0 ? 'empty' : count === 1 ? 'matches_one' : 'matches_other'}`, values: { count, query } };
}
export function newsSearchScope(tourLens: string | null) {
  return tourLens && tourLens !== 'all'
    ? { key: 'news.hybrid.search.tourScope', values: { tour: tourDisplayLabel(tourLens) } }
    : { key: 'news.hybrid.search.allScope', values: {} };
}

const capitalCount = (n: number) => { const word = numberWord(n); return word[0].toUpperCase() + word.slice(1); };
export function newsPlayersTitle(players: Array<NewsPresentation['followedPlayer']>) {
  const distinct = [...new Map(players.flatMap(p => p ? [[p.id, p.surname] as const] : [])).values()];
  const key = distinct.length === 1 ? 'playerOne' : distinct.length === 2 ? 'playerTwo' : 'playerMany';
  return { key: `news.hybrid.${key}`, values: { first: distinct[0] ?? '', second: distinct[1] ?? '', count: capitalCount(distinct.length) }, count: distinct.length };
}
export function newsTopTitle(stories: TourStory[], now = new Date()) {
  return { key: storiesThisWeek(stories, now) === stories.length ? 'news.hybrid.topWeek' : 'news.hybrid.topStories', values: { count: capitalCount(stories.length) } };
}
/** Brief 64B: same week boundary/count grammar; independent story locale namespace. */
export function newsStoryMoreTitle(stories: TourStory[], now = new Date()) {
  return { key: storiesThisWeek(stories, now) === stories.length ? 'news.hybrid.story.moreWeek' : 'news.hybrid.story.moreStories', values: { count: capitalCount(stories.length) } };
}
export function newsEventTitle(event: string, count: number) {
  return { key: /^the /i.test(event) ? 'news.hybrid.eventThe' : 'news.hybrid.event', values: { event, count: capitalCount(count) } };
}
/** News fixes: the "This week" tile is gone; storiesThisWeek still feeds section titles.
 * The fifth argument is accepted and ignored so existing callers stay valid. */
export function newsHybridTiles(available: boolean, newCount: number, member: boolean, yourCount: number, _weekCount?: number) {
  return [
    available && newCount > 0 ? { key: 'new', labelKey: 'news.hybrid.new', value: newCount } : null,
    member && yourCount > 0 ? { key: 'players', labelKey: 'news.hybrid.aboutPlayers', value: yourCount } : null,
  ].filter(cell => cell != null);
}