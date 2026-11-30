/**
 * Brief 66 §5 — the island's "this week" count. One definition (an event
 * STARTS in the current Monday→Sunday week, isThisWeekStart) over one event
 * set (the merged schedule rows the Schedule's All tours list renders, same
 * query key, dedupe and retired-tour filter). Null until the rows settle, so
 * the island never prints a count it has not read.
 */
import { useMemo } from 'react';
import { mergedRowTourSlug, mergedScheduleEvents, useMergedScheduleRows } from './useMergedSchedule';
import { thisWeekCount } from './schedule66Rules';

export function useThisWeekCount(tour: string | null, enabled = true): number | null {
  const rows = useMergedScheduleRows(enabled);
  return useMemo(() => {
    if (!rows.data) return null;
    const events = mergedScheduleEvents(rows.data).map(r => ({ startDate: r.start_date, tourSlug: mergedRowTourSlug(r) as string }));
    return thisWeekCount(events, tour);
  }, [rows.data, tour]);
}
