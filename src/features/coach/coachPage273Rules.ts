/** Brief 273: the coach profile restructure. The results card carries the golfer count and average time coached, so visitors lose the lead that said the same. */
import type { CoachResults } from './contracts';
import { coachMeasured } from './coaching108Rules';

/** True when CoachResultsCard renders for these results. */
export function resultsCardShows(r: CoachResults | null | undefined): r is CoachResults {
  return !!r && r.hidden !== true && coachMeasured(r) && r.avg_change != null;
}

/** "3y 4m", "3y", "4m"; null below one month or for anything not a finite number. */
export function shortCoached(avgMonths: unknown): string | null {
  if (typeof avgMonths !== 'number' || !Number.isFinite(avgMonths)) return null;
  const total = Math.round(avgMonths);
  if (total < 1) return null;
  const y = Math.floor(total / 12), m = total % 12;
  return y && m ? `${y}y ${m}m` : y ? `${y}y` : `${m}m`;
}

export type ResultsStrip = { golfers: number; golfersWord: string; now: number | null; time: string | null; timeWord: string };

/** The line above the split bar: golfer count on the left, average time coached on the right. */
export function resultsStrip(r: CoachResults, own: boolean): ResultsStrip | null {
  const coached = typeof r.coached === 'number' && Number.isFinite(r.coached) ? r.coached : null;
  const ever = typeof r.coached_ever === 'number' && Number.isFinite(r.coached_ever) ? r.coached_ever : null;
  const time = shortCoached(r.avg_months);
  // Visitors with past golfers: "20 golfers, 13 now". The owner keeps "13 golfers now"; the lead already counts former golfers.
  if (!own && coached != null && coached >= 1 && ever != null && ever > coached) {
    return { golfers: ever, golfersWord: 'golfers', now: coached, time, timeWord: 'coached on average' };
  }
  const golfers = coached != null && coached >= 1 ? coached : ever != null && ever >= 1 ? ever : null;
  if (golfers == null && !time) return null;
  const single = golfers === 1 && (ever == null || ever <= 1);
  return {
    golfers: golfers ?? 0,
    golfersWord: `${golfers === 1 ? 'golfer' : 'golfers'}${own && coached != null && coached >= 1 ? ' now' : ''}`,
    now: null, time, timeWord: single ? 'coached' : 'coached on average',
  };
}
