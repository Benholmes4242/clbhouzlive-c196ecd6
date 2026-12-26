/**
 * SEASON RECAP RULES (BUILD Season recap, signed-off mock season-recap.html).
 *
 * BRIEF 213 — WHEN SEASON IN REVIEW SHOWS (every overview tour: pga, lpga,
 * euro, champ, pgad; no per-tour exceptions). A tour shows Season in review
 * only when ALL of these hold:
 *  a) The season is over: the season of its most recent finished event has no
 *     events left to play (isSeasonOver / OverviewRecapCandidate.seasonOver).
 *  b) The results handover is over: the final event ended more than
 *     RECAP_AFTER_DAYS ago, or its tour_races row for that season is 'final'.
 *  c) It is before the halfway point: now is earlier than the midpoint between
 *     the final event's end date and the start date of the first event of the
 *     next season (both read as UTC midnight of that date; midpoint =
 *     end + (start - end) / 2, see reviewEndsAt). When no event of the next
 *     season is loaded, the review stays.
 * Otherwise the tour shows its normal states: live wins; then the results
 * handover for its last event; then the standard upcoming state for its next
 * scheduled event, at any distance.
 * If the halfway point falls before the results handover ends, the tour never
 * shows a review that season: results handover, then upcoming.
 * A break inside a season, however long, never shows the review.
 * There is no 21-day window and no 1 January rule: the midpoint replaced both.
 *
 * FRESH STANDINGS ONLY: the race winner, the final board, the card list and the
 * CARDS / YOUNGEST cells read a standings source only when that source's own
 * date is on or after the final event's end date: tour_season_rankings.scraped_at
 * (lpga/pgad/champ/euro) or max sr_player_statistics.updated_at (pga).
 * For pga the date compared is pgaPointsAnchor (the last event carrying FedExCup
 * points), not the final event's end, because unofficial late events carry none.
 * The pga champion is the TOUR Championship winner (pgaCupDecider), never the points leader.
 * tour_standings_snapshots is NOT a source: it re-dates copies, so its date proves nothing.
 * Otherwise the recap falls back to the winners sentence and the EVENTS /
 * WINNERS / MOST WINS facts. A stale list is never shown as FINAL.
 */
import type { TourId } from '../../hooks/useOverviewData';
import { RESULTS_HANDOVER_DAYS } from './HybridHero.utils';

export const RECAP_AFTER_DAYS = RESULTS_HANDOVER_DAYS;
export const REVIEW_CLOSED_AT = '2026-12-26';
/** One-off (Ben, 26 Dec 2026): any season whose final event ended before this date stops showing its review from this date. Seasons ending on or after it keep the normal rule. */
export function closedEarly(lastEnd: string | null | undefined, now: Date): boolean {
  if (!lastEnd) return false;
  const cut = Date.parse(`${REVIEW_CLOSED_AT}T00:00:00Z`);
  const end = Date.parse(lastEnd.length <= 10 ? `${lastEnd}T00:00:00Z` : lastEnd);
  return Number.isFinite(end) && end < cut && now.getTime() >= cut;
}
const DAY = 86_400_000;

export interface BetweenSeasonsInput {
  /** End date of the tour's most recent finished event. */
  lastEnd: string | null;
  /** a) That event's season has no events left to play. */
  seasonOver?: boolean;
  /** b) tour_races says that season is final. */
  raceFinal: boolean;
  /** Start date of the first event of the next season; null when none is loaded. */
  nextSeasonStart?: string | null;
  now: Date;
}

const dayStart = (iso: string) => Date.parse(iso.length <= 10 ? `${iso}T00:00:00Z` : iso);
const utcMidnight = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);

/** c) The halfway point between the final event's end date and the next
 * season's first start date, both at UTC midnight: end + (start - end) / 2.
 * An odd number of days puts that at midday; the review ends at the start of
 * that UTC day, so the whole day reads the same for everyone. Null when the
 * next season's start is not loaded or either date is unreadable. */
export function reviewEndsAt(lastEnd: string | null | undefined, nextSeasonStart: string | null | undefined): Date | null {
  if (!lastEnd || !nextSeasonStart) return null;
  const end = utcMidnight(lastEnd);
  const start = utcMidnight(nextSeasonStart);
  if (!Number.isFinite(end) || !Number.isFinite(start)) return null;
  const mid = end + (start - end) / 2;
  return new Date(Math.floor(mid / DAY) * DAY);
}

/** b) alone: the final event ended more than RECAP_AFTER_DAYS ago. */
export function isResultsHandoverOver(lastEnd: string | null | undefined, now: Date): boolean {
  if (!lastEnd) return false;
  const end = dayStart(lastEnd);
  return Number.isFinite(end) && now.getTime() - end > RECAP_AFTER_DAYS * DAY;
}

export function isBetweenSeasons({ lastEnd, seasonOver, raceFinal, nextSeasonStart, now }: BetweenSeasonsInput): boolean {
  if (!lastEnd || seasonOver !== true) return false;
  if (!(isResultsHandoverOver(lastEnd, now) || raceFinal)) return false;
  const ends = reviewEndsAt(lastEnd, nextSeasonStart ?? null);
  return ends == null || now.getTime() < ends.getTime();
}

/** BRIEF 208 §3 — WHEN A SEASON IS OVER (every tour).
 * A season is over only when its final event has finished AND no event of a
 * later season has finished. A gap week inside a season, however long, is
 * mid-season and never shows the review (Brief 213): isBetweenSeasons above
 * requires this to be true. `events` is every event known for
 * the tour around that season: finished ones and those still to be played
 * (cancelled events left out by the caller). */
export interface TourSeasonEventState { seasonYear: number | null; finished: boolean }
export function isSeasonOver(seasonYear: number | null, events: TourSeasonEventState[]): boolean {
  if (seasonYear == null) return false;
  const own = events.filter((e) => e.seasonYear === seasonYear);
  if (own.length === 0 || own.some((e) => !e.finished)) return false;
  return !events.some((e) => e.seasonYear != null && e.seasonYear > seasonYear && e.finished);
}

export interface RecapSeasonEvent { name: string | null; endDate: string | null; points: number | null; winnerId: string | null }

/** Date FedExCup points stop moving: latest end among events with points > 0, else TOUR Championship end, else finalEnd. */
export function pgaPointsAnchor(events: RecapSeasonEvent[], finalEnd: string): string {
  let best: string | null = null;
  for (const e of events) if (Number(e.points) > 0 && e.endDate && (!best || e.endDate > best)) best = e.endDate;
  if (best) return best;
  const tc = events.find((e) => /tour championship/i.test(e.name ?? '') && e.endDate);
  return tc?.endDate ?? finalEnd;
}

/** Brief 149: official PGA events are those with FedExCup points > 0; when no event carries points (data missing), all events are kept. */
export function pgaOfficialEvents<T extends { points: number | null }>(events: T[]): T[] {
  const official = events.filter((e) => Number(e.points) > 0);
  return official.length > 0 ? official : events;
}

/** The TOUR Championship with a winner decides the FedExCup; null otherwise. */
export function pgaCupDecider(events: RecapSeasonEvent[]): RecapSeasonEvent | null {
  return events.find((e) => /tour championship/i.test(e.name ?? '') && !!e.winnerId) ?? null;
}

/** Standings source date (scraped_at / snapshot_date) on or after the final event's end date. */
export function isFreshStandings(sourceDate: string | null | undefined, finalEnd: string | null | undefined): boolean {
  if (!sourceDate || !finalEnd) return false;
  return sourceDate.slice(0, 10) >= finalEnd.slice(0, 10);
}

/** BRIEF 208 §13.2 — a snapshot can name a season's CHAMPION only when it was
 * taken after the final event finished: on or after the day following that
 * event's end date (UTC), the same line the standings job uses to decide a
 * finished season needs one more fetch. isFreshStandings above compares days,
 * so a list fetched on the final morning passes it while still showing the
 * leader going into the last round. */
export function isPostFinalSnapshot(sourceDate: string | null | undefined, finalEnd: string | null | undefined): boolean {
  if (!sourceDate || !finalEnd) return false;
  const taken = dayStart(sourceDate);
  const cutoff = dayStart(finalEnd.slice(0, 10)) + DAY;
  return Number.isFinite(taken) && Number.isFinite(cutoff) && taken >= cutoff;
}

/** §13.2: the season is over but its stored list predates the final event's
 * finish. The card then reads "Final standings pending" and no list part
 * names a leader. pga is exempt: its champion is the TOUR Championship
 * winner, never a snapshot's first row. Absent standingsFinal reads as final. */
export function finalStandingsPending(tour: TourId, seasonOver: boolean, data: { standingsFinal?: boolean } | null | undefined): boolean {
  return seasonOver && tour !== 'pga' && data?.standingsFinal === false;
}

/** Per-tour card/status line, picked by after_position (never by label text). DP World and Champions have none. */
export const RECAP_CARD_LINE: Partial<Record<TourId, { afterPosition: number; pronoun: 'his' | 'her' }>> = {
  pgad: { afterPosition: 20, pronoun: 'his' },
  lpga: { afterPosition: 80, pronoun: 'her' },
  pga: { afterPosition: 100, pronoun: 'his' },
};
export const RECAP_CARD_LIST_MAX = 20;

export function recapPronoun(tour: TourId): 'his' | 'her' {
  return tour === 'lpga' ? 'her' : 'his';
}

export function surname(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return parts[parts.length - 1] ?? '';
}

/** "STEELMAN, Ross" → "Ross Steelman"; other names unchanged. */
export function displayName(raw: string): string {
  const m = raw.match(/^\s*([^,]+),\s*(.+)$/);
  if (!m) return raw.trim();
  const cap = (s: string) => s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_x, a, b) => a + b.toUpperCase());
  return `${m[2].trim()} ${cap(m[1].trim())}`;
}

export function fmtPoints(points: number): string {
  return Math.round(points).toLocaleString('en-US');
}

/** Whole years between birth and the reference date. */
export function ageAt(birth: string, at: string): number | null {
  const b = new Date(`${birth.slice(0, 10)}T00:00:00Z`);
  const a = new Date(`${at.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(b.getTime()) || Number.isNaN(a.getTime())) return null;
  let age = a.getUTCFullYear() - b.getUTCFullYear();
  if (a.getUTCMonth() < b.getUTCMonth() || (a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() < b.getUTCDate())) age--;
  return age;
}

export interface SeasonEvent { id: string; winnerId: string | null; endDate: string }

export function seasonWinnerFacts(events: SeasonEvent[]) {
  const wins = new Map<string, number>();
  for (const e of events) if (e.winnerId) wins.set(e.winnerId, (wins.get(e.winnerId) ?? 0) + 1);
  const max = Math.max(0, ...wins.values());
  const leaders = [...wins.entries()].filter(([, n]) => n === max).map(([id]) => id);
  return { events: events.length, winners: wins.size, maxWins: max, leaders };
}

export interface StandingRow { position: number; name: string; points: number | null; playerId: string | null }
export interface CardEarner { name: string; age: number | null; playerId: string | null; initialName: string }

/** CARD LIST A: "A. Docherty" from first/last ("Min Woo" + "Lee" → "M. Lee");
 * the full name unchanged when either part is missing. */
export function cardListName(firstName: string | null | undefined, lastName: string | null | undefined, fullName: string): string {
  const first = (firstName ?? '').trim();
  const last = (lastName ?? '').trim();
  return first && last ? `${first[0]}. ${last}` : fullName;
}

export interface RecapFactCell { key: 'events' | 'winners' | 'cards' | 'youngest' | 'mostWins'; value: string; small?: string }

export function recapFactCells(args: {
  events: number; winners: number; maxWins: number; mostWinsSurname: string | null; tiedLeaders: number;
  cards: number | null; youngest: number | null;
  tiedLabel: (count: number) => string;
}): RecapFactCell[] {
  const out: RecapFactCell[] = [];
  if (args.events > 0) out.push({ key: 'events', value: String(args.events) });
  if (args.winners > 0) out.push({ key: 'winners', value: String(args.winners) });
  // CARDS shows for any card line on a fresh list (ruling 1); the 4th cell is
  // YOUNGEST only when the list is short enough to name (n <= 20).
  if (args.cards != null) out.push({ key: 'cards', value: String(args.cards) });
  if (args.cards != null && args.cards <= RECAP_CARD_LIST_MAX) {
    if (args.youngest != null) out.push({ key: 'youngest', value: String(args.youngest) });
  } else if (args.maxWins > 0) {
    out.push(args.tiedLeaders > 1
      ? { key: 'mostWins', value: String(args.maxWins) }
      : { key: 'mostWins', value: String(args.maxWins), small: args.mostWinsSurname ?? undefined });
  }
  return out;
}

/** The youngest card earner with a birth date; ties keep the higher finisher. */
export function youngestEarner(earners: CardEarner[]): CardEarner | null {
  let best: CardEarner | null = null;
  for (const e of earners) if (e.age != null && (best == null || e.age < (best.age as number))) best = e;
  return best;
}
