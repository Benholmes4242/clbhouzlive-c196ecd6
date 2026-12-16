/**
 * tourIslandRules — the Tour island's sentence-case display map and caption
 * rules (BRIEF_TOUR_ISLAND §1). Pure and render-free so the island, the tile
 * and the tests share one definition.
 *
 * The sentence-case TOUR_DISPLAY map is NEW here on purpose: useTourShortLabel
 * (uppercase) still serves other surfaces and is unchanged.
 */
import type { TourPickerRow, TourPickerRowStatus } from '../hooks/useTourPickerRows';
import { REGISTRY_TOUR_DISPLAY } from '../constants/tourMap';

/** Sentence-case island labels — never uppercase. */
export const TOUR_DISPLAY: Record<string, string> = {
  all: 'All tours',
  major: 'Majors',
  ...REGISTRY_TOUR_DISPLAY,
};

export function tourDisplayLabel(slug: string): string {
  return TOUR_DISPLAY[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);
}

/** 'YYYY-MM-DD' → 'Thu'. UTC noon pins the weekday against date-line drift. */
export function shortWeekday(startDate: string): string {
  const d = new Date(startDate.length === 10 ? `${startDate}T12:00:00Z` : startDate);
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()];
}

/** 'YYYY-MM-DD' → '17 Jan' (day number, short month, no year). UTC noon pinned. */
export function shortDayMonth(startDate: string): string {
  const d = new Date(startDate.length === 10 ? `${startDate}T12:00:00Z` : startDate);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]}`
    .trim();
}

/**
 * "Starts …" label for an upcoming event. A weekday is only correct when the
 * event starts within the next 6 days; further out (or a past date that is
 * still classed upcoming) the date reads instead: "Starts 17 Jan".
 */
export function startsLabel(startDate: string, now: Date = new Date()): string {
  return startsWithinWeek(startDate, now)
    ? `Starts ${shortWeekday(startDate)}`
    : `Starts ${shortDayMonth(startDate)}`;
}

/** The one "is a weekday enough" test: the event starts today or within the
 *  next 6 days. Shared by startsLabel and the overview's Coming up title
 *  (Brief 208 §4), so the two can never name a weekday for different spans. */
export function startsWithinWeek(startDate: string, now: Date = new Date()): boolean {
  const start = new Date(startDate.length === 10 ? `${startDate}T12:00:00Z` : startDate).getTime();
  const todayNoon = new Date(`${now.toISOString().slice(0, 10)}T12:00:00Z`).getTime();
  const days = Math.round((start - todayNoon) / 86_400_000);
  return days >= 0 && days <= 6;
}

export interface TourCaption {
  /** Sentence case; the island uppercases it with textTransform. */
  text: string;
  live: boolean;
}

/** A single tour (or the active major): live / final / starts / season / none. */
export function singleTourCaption(
  status: TourPickerRowStatus,
  currentRound: number | null,
  startDate: string | null,
): TourCaption {
  switch (status) {
    case 'live':
      return { text: currentRound != null ? `Live · Round ${currentRound}` : 'Live', live: true };
    case 'completed':
      return { text: 'Final', live: false };
    case 'upcoming':
      return { text: startDate ? startsLabel(startDate) : 'Starts', live: false };
    case 'season':
      return { text: 'Season complete', live: false };
    default:
      return { text: 'No event this week', live: false };
  }
}

/**
 * All tours: "{n} live" when any tour row this week is live, otherwise
 * "{n} events this week" over rows with a live, completed or upcoming slide.
 */
export function allToursCaption(rows: TourPickerRow[], weekCount?: number | null): TourCaption {
  const liveCount = rows.filter(r => r.status === 'live').length;
  if (liveCount > 0) return { text: `${liveCount} live`, live: true };
  // Brief 66 §5: with the shared count, the events figure is events STARTING
  // this Monday→Sunday week (the Schedule's THIS WEEK), not tour rows with a
  // slide. Without it (older callers) the row rule is unchanged.
  if (weekCount != null) return weekCaption(weekCount);
  const events = rows.filter(r => r.status === 'completed' || r.status === 'upcoming').length;
  // Settled with nothing on: never print a bare "0 events this week".
  if (events === 0) return { text: 'No events this week', live: false };
  return { text: `${events} events this week`, live: false };
}

/** "{n} events this week" with the one shared count; one reads "1 event". */
export function weekCaption(count: number): TourCaption {
  if (count === 0) return { text: 'No events this week', live: false };
  return { text: `${count} ${count === 1 ? 'event' : 'events'} this week`, live: false };
}

export interface IslandDescriptor {
  label: string;
  caption: string;
  captionLive: boolean;
  /** Tour slug for the white logo chip; null when a glyph chip shows. */
  logoSlug: string | null;
  glyph: 'globe' | 'trophy' | null;
}

/**
 * What the island shows, given the tab and the tour in view. The Leaderboards
 * tab ('live') is deliberately cross-tour: the island reads "Leaderboards"
 * with the trophy glyph and a green live count. Majors apply the single-tour
 * rules to the active major.
 */
export function islandDescriptor(args: {
  activeTab: string;
  activeTourSlug: string;
  rows: TourPickerRow[];
  /** In-progress tournament count (the Leaderboards caption). */
  liveCount: number;
  major: { id: string; name: string; startDate: string; status: 'live' | 'upcoming' } | null;
  /** Live round by tournament id (useLiveTournaments); null when unknown. */
  liveRound: (tournamentId: string | null) => number | null;
  /** useTourPickerRows settled; while false the caption stays empty (no false count). */
  rowsReady?: boolean;
  /** useLiveTournaments settled; gates only the Leaderboards caption. */
  liveReady?: boolean;
  /** Brief 66 §5: events starting this week (useThisWeekCount) for the tour in
   * view; null/absent keeps the previous captions. */
  weekCount?: number | null;
}): IslandDescriptor {
  const { activeTab, activeTourSlug, rows, liveCount, major, liveRound } = args;
  const rowsReady = args.rowsReady ?? true;
  const liveReady = args.liveReady ?? true;

  if (activeTab === 'live') {
    if (!liveReady) return { label: 'Leaderboards', caption: '', captionLive: false, logoSlug: null, glyph: 'trophy' };
    return { label: 'Leaderboards', caption: `${liveCount} live`, captionLive: liveCount > 0, logoSlug: null, glyph: 'trophy' };
  }
  if (activeTourSlug === 'all') {
    if (!rowsReady) return { label: TOUR_DISPLAY.all, caption: '', captionLive: false, logoSlug: null, glyph: 'globe' };
    const c = allToursCaption(rows, args.weekCount);
    return { label: TOUR_DISPLAY.all, caption: c.text, captionLive: c.live, logoSlug: null, glyph: 'globe' };
  }
  if (activeTourSlug === 'major') {
    if (!rowsReady) return { label: TOUR_DISPLAY.major, caption: '', captionLive: false, logoSlug: null, glyph: 'trophy' };
    const c = major
      ? singleTourCaption(major.status, major.status === 'live' ? liveRound(major.id) : null, major.startDate)
      : singleTourCaption('none', null, null);
    return { label: TOUR_DISPLAY.major, caption: c.text, captionLive: c.live, logoSlug: null, glyph: 'trophy' };
  }
  if (!rowsReady) return { label: tourDisplayLabel(activeTourSlug), caption: '', captionLive: false, logoSlug: activeTourSlug, glyph: null };
  // Brief 66B §3: on the Schedule the single-tour island reads this week's count.
  if (activeTab === 'schedule' && args.weekCount != null) {
    const c = weekCaption(args.weekCount);
    return { label: tourDisplayLabel(activeTourSlug), caption: c.text, captionLive: c.live, logoSlug: activeTourSlug, glyph: null };
  }
  const row = rows.find(r => r.slug === activeTourSlug);
  const status = row && row.status !== 'all' ? row.status : 'none';
  const c = singleTourCaption(
    status,
    status === 'live' ? liveRound(row?.tournamentId ?? null) ?? row?.currentRound ?? null : null,
    row?.startDate ?? null,
  );
  return { label: tourDisplayLabel(activeTourSlug), caption: c.text, captionLive: c.live, logoSlug: activeTourSlug, glyph: null };
}
