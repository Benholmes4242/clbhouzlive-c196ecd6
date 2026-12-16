/**
 * COMING UP TITLE (Brief 208 §4). "{name} starts {Friday | 15 Jan}".
 *
 * WHEN: a weekday only when the event starts within the next 6 days
 * (tourIslandRules.startsWithinWeek, the island's own rule); otherwise the
 * date. "Team starts Friday" for an event a month away named neither the
 * event nor the day.
 *
 * NAME: the display name (sponsor tail removed) when it is 18 characters or
 * fewer. Only a longer name is shortened to its first distinctive word, and
 * never to a generic one: "Team Cup" is "Team Cup", not "Team". A long name
 * with no distinctive word keeps its display name.
 */
import { displayEventName } from '../../overview/sections/ComingUp';
import { shortDayMonth, startsWithinWeek } from '../tourIslandRules';

export const COMING_UP_NAME_MAX = 18;
const FILLER = new Set(['the', 'at', 'presented', 'by', 'tournament']);
const GENERIC = new Set(['team', 'open', 'championship', 'classic', 'cup', 'masters', 'invitational', 'tour']);

export function comingUpName(name: string): string {
  const display = displayEventName(name ?? '');
  if (display.length <= COMING_UP_NAME_MAX) return display;
  for (const word of display.split(/\s+/).filter(Boolean)) {
    const w = word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (w.length > 2 && !FILLER.has(w) && !GENERIC.has(w)) return word;
  }
  return display;
}

export function comingUpWhen(startDate: string, now: Date = new Date()): string {
  if (!startsWithinWeek(startDate, now)) return shortDayMonth(startDate);
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' })
    .format(new Date(startDate.length === 10 ? `${startDate}T12:00:00Z` : startDate));
}

export function comingUpTitle(name: string, startDate: string, now: Date = new Date()): string {
  return `${comingUpName(name)} starts ${comingUpWhen(startDate, now)}`;
}
