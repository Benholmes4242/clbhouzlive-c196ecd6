/** Brief 245 — every Top coach wording rule, in one pure module so the hero
 *  line, the card, the checklist and the Activity row cannot disagree. No
 *  requirement is written here: each check arrives with its own words. */
import type { CoachCheck, CoachStatus } from './coachStatusTypes';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function dayParts(iso: string | null | undefined): { d: number; m: number; y: number } | null {
  const hit = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  if (!hit) return null;
  const m = Number(hit[2]) - 1;
  return m >= 0 && m < 12 ? { y: Number(hit[1]), m, d: Number(hit[3]) } : null;
}
/** "1 April". */
export function checkDay(iso: string | null | undefined): string {
  const p = dayParts(iso);
  return p ? `${p.d} ${MONTHS[p.m]}` : '';
}
/** The day before: "31 March". */
export function dayBefore(iso: string | null | undefined): string {
  const p = dayParts(iso);
  if (!p) return '';
  const date = new Date(Date.UTC(p.y, p.m, p.d - 1));
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

export const holdsTopCoach = (status: CoachStatus | null | undefined): status is CoachStatus =>
  !!status && status.visible !== false && status.held === true;

/** Brief 248: Top coach is worked out live, so no quarter is printed anywhere;
 *  the read still sends its quarter fields and nothing here reads them. */
export const heroLine = (_status?: CoachStatus): string => 'Top coach';
export const cardTitle = (own: boolean): string => (own ? "You're a Top coach" : 'Top coach');
/** The average change as a size: "5.4". */
export const averageSize = (n: number | null | undefined): string => (n == null || !Number.isFinite(Number(n)) ? '' : Math.abs(Number(n)).toFixed(1));
export const pctText = (n: number | null | undefined): string => (n == null || !Number.isFinite(Number(n)) ? '' : `${Math.round(Number(n))}%`);

export const CARD_ROWS = ['5+ golfers with a measured change', '60%+ of them improved'] as const; // the mock's two rows, as worded for sign-off
export const VISITOR_NOTE = "Every coach on clbhouz is checked live against the last 12 months. A golfer's change comes from their official handicap record while they were coached.";
export const ownNote = (_status?: CoachStatus): string => 'Checked live against the last 12 months. Keep both to stay Top coach.';

export const checklistEyebrow = (_status?: CoachStatus): string => 'Top coach · Checked live';
export const checksOf = (status: CoachStatus | null | undefined): CoachCheck[] => (Array.isArray(status?.checks) ? (status!.checks as CoachCheck[]).slice(0, 2) : []);
/** The owner's checklist is drawn only with both checks to show. */
export const showsChecklist = (status: CoachStatus | null | undefined): status is CoachStatus =>
  !!status && status.visible !== false && status.own !== false && checksOf(status).length === 2;
/** The line under the two checks: only when held with both met; otherwise none. */
export const trackNote = (status: CoachStatus): string | null =>
  (status.held === true && status.on_track === true ? "Both met: you're a Top coach." : null);
export const ADD_GOLFERS_NOTE = 'Add the golfers you coach. Each one counts once they confirm you, and their change shows from their handicap record.';
/** Not on track and short of golfers with a measured change: the first check is the one unmet. */
export const needsGolfers = (status: CoachStatus): boolean => status.on_track !== true && checksOf(status)[0]?.met === false;

/** `?honour=top_coach`: the Activity row and the push open the card. */
export const TOP_COACH_KIND = 'top_coach';
