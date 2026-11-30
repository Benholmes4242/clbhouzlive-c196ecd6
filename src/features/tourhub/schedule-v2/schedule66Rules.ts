/**
 * Brief 66–66B pure rules for the hybrid Tour Schedule: the head title, the
 * three tiles, the section list (last/this/next weeks, month sections, the
 * All-tours year divider and single-tour season-break cards) and the one
 * shared "this week" definition the island also counts with.
 *
 * Week bucketing, anchoring, seasonBreakBoundaries and row data are owned by
 * the existing hooks and scheduleRules; nothing here re-decides them.
 */
import { currentWeekKey, weekKey, weekRelation } from './timelineUtils';
import type { SeasonEvent, WeekGroup } from './useSeasonTimeline';
import type { SeasonBreak } from './scheduleRules';

// ─── One definition of "this week" (Brief 66 §5) ─────────────────────────

/** An event is "this week" when it STARTS in the current Monday→Sunday week
 * (noon-UTC week maths, the Schedule's own bucketing). */
export function isThisWeekStart(startDate: string, now: Date = new Date()): boolean {
  return !!startDate && weekKey(startDate) === currentWeekKey(now);
}

/** Count of events starting this week, optionally for one tour. */
export function thisWeekCount(
  events: Array<{ startDate: string; tourSlug?: string | null }>,
  tour: string | null = null,
  now: Date = new Date(),
): number {
  return events.filter(e => isThisWeekStart(e.startDate, now) && (tour == null || e.tourSlug === tour)).length;
}

// ─── Head title (§1) ─────────────────────────────────────────────────────

export type ScheduleHeadTitle =
  | { kind: 'count'; count: number }
  | { kind: 'next'; date: string }
  | { kind: 'none' };

export function scheduleHeadTitle(weekCount: number, events: SeasonEvent[]): ScheduleHeadTitle {
  if (weekCount > 0) return { kind: 'count', count: weekCount };
  const next = events.find(e => e.state === 'upcoming');
  return next ? { kind: 'next', date: next.startDate } : { kind: 'none' };
}

// ─── Tiles (§2) ──────────────────────────────────────────────────────────

export type ScheduleTile =
  | { key: 'played'; played: number; total: number }
  | { key: 'left'; remaining: number }
  | { key: 'major'; days: number }
  | { key: 'nextSeason'; date: string; year: number };

/** Played ring and Left always; the third tile is the next major's countdown
 * (today's nextMajor rule), else the next season's first event, else none. */
export function scheduleTiles(input: {
  currentSeasonEvents: SeasonEvent[];
  total: number;
  allEvents: SeasonEvent[];
  todayIso?: string;
}): ScheduleTile[] {
  const { currentSeasonEvents, total, allEvents } = input;
  const played = currentSeasonEvents.filter(e => e.state === 'completed').length;
  const remaining = currentSeasonEvents.filter(e => e.state === 'upcoming').length;
  const tiles: ScheduleTile[] = [{ key: 'played', played, total }, { key: 'left', remaining }];
  const nextMajor = currentSeasonEvents.find(e => e.state === 'upcoming' && e.isMajor && e.daysAway !== null);
  if (nextMajor) {
    tiles.push({ key: 'major', days: nextMajor.daysAway as number });
    return tiles;
  }
  const nextSeason = allEvents.find(e => e.inCurrentSeason === false && e.state === 'upcoming');
  if (nextSeason) tiles.push({ key: 'nextSeason', date: nextSeason.startDate, year: Number(nextSeason.startDate.slice(0, 4)) });
  return tiles;
}

// ─── Sections (§3, 66A §3–4, 66B §1–2) ───────────────────────────────────

export type ScheduleSection =
  | { kind: 'week'; key: string; relation: 'last' | 'this' | 'next'; weekKey: string; events: SeasonEvent[] }
  | { kind: 'month'; key: string; year: number; month: number; events: SeasonEvent[] }
  | { kind: 'year'; key: string; year: number; tours: number; month: number }
  | { kind: 'break'; key: string; brk: SeasonBreak; played: number; firstUp: SeasonEvent };

/**
 * Last, this and next week stay weeks; every other event groups by the
 * calendar month of its start date. All tours (yearDivider) inserts one year
 * divider before next year's first event; a single tour inserts a break card
 * before each event seasonBreakBoundaries names. Either starts a new section.
 */
export function scheduleSections(
  weeks: WeekGroup[],
  opts: { now?: Date; currentYear: number; breaks?: Map<string, SeasonBreak>; yearDivider?: boolean },
): ScheduleSection[] {
  const now = opts.now ?? new Date();
  const breaks = opts.breaks ?? new Map<string, SeasonBreak>();
  const ordered = [...weeks].sort((a, b) => a.key.localeCompare(b.key));
  const all = ordered.flatMap(w => w.events);
  const out: ScheduleSection[] = [];
  let open: Extract<ScheduleSection, { kind: 'week' | 'month' }> | null = null;
  let yearDone = false;
  for (const week of ordered) {
    const relation = weekRelation(week.key, now);
    for (const evt of week.events) {
      const brk = breaks.get(evt.id);
      if (brk) {
        const played = all.filter(e => e.seasonYear === brk.ending.year && e.state === 'completed').length;
        out.push({ kind: 'break', key: `break-${evt.id}`, brk, played, firstUp: evt });
        open = null;
      }
      const year = Number(evt.startDate.slice(0, 4));
      if (opts.yearDivider && !yearDone && year > opts.currentYear) {
        yearDone = true;
        const month = evt.startDate.slice(0, 7);
        const tours = new Set(all.filter(e => e.startDate.slice(0, 7) === month).map(e => e.tourSlug ?? e.id)).size;
        out.push({ kind: 'year', key: `year-${year}`, year, tours, month: Number(month.slice(5, 7)) });
        open = null;
      }
      const groupKey = relation === 'other' ? `m-${evt.startDate.slice(0, 7)}` : `w-${week.key}`;
      if (!open || open.key !== groupKey) {
        open = relation === 'other'
          ? { kind: 'month', key: groupKey, year, month: Number(evt.startDate.slice(5, 7)), events: [] }
          : { kind: 'week', key: groupKey, relation, weekKey: week.key, events: [] };
        out.push(open);
      }
      open.events.push(evt);
    }
  }
  // Repeated keys (a month resumed after the weeks or a break) stay unique for React.
  const seen = new Map<string, number>();
  return out.map(s => {
    const n = seen.get(s.key) ?? 0; seen.set(s.key, n + 1);
    return n === 0 ? s : { ...s, key: `${s.key}~${n}` } as ScheduleSection;
  });
}
