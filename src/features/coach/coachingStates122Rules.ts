/** Brief 122: presentation rules only. Reopening, status eligibility and historical figures remain server-owned. */
import { toMonth } from './coachPeriodRules';
import type { PastCoach } from './contracts';
export function addBackPresentation(oldStart: string, oldEnd: string, chosenStart: string, still: boolean) {
  if (!still) return null;
  const start = toMonth(chosenStart), previous = toMonth(oldStart);
  return { resumes: start <= toMonth(oldEnd), start: previous < start ? previous : start };
}
export function formerPreviewOf(spell: Pick<PastCoach, 'start_index' | 'end_index'>) {
  const a = spell.start_index, b = spell.end_index;
  return typeof a === 'number' && Number.isFinite(a) && typeof b === 'number' && Number.isFinite(b) ? { start: a, end: b, change: Math.round((b - a) * 10) / 10 } : null;
}
export const pickerCanChoose = (status: string) => status === 'none' || status === 'former';
