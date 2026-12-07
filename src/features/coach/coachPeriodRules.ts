/** Brief 113: pure coaching-period rules. Dates are whole months sent as 'YYYY-MM-01'; the server stays authoritative for overlap and confirmation. */
import { c122 } from './coach122Copy';
export const COACH_FLOOR = '2020-11-01';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const pad = (n: number) => String(n).padStart(2, '0');
export const monthNames = MONTHS;
export const monthKey = (year: number, month: number) => `${year}-${pad(month + 1)}-01`;
/** Accepts 'YYYY-MM-DD' or an ISO timestamp; anything else is not a month. */
export function parseMonth(value: unknown): { year: number; month: number; day: number } | null {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return null;
  const year = +m[1], month = +m[2] - 1, day = +m[3];
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}
export const isMonth = (value: unknown): value is string => parseMonth(value) != null;
export const toMonth = (value: string) => { const p = parseMonth(value); return p ? monthKey(p.year, p.month) : value; };
export const floorMonth = () => COACH_FLOOR;
export const latestMonth = (now = new Date()) => monthKey(now.getFullYear(), now.getMonth());
export const isFuture = (month: string, now = new Date()) => toMonth(month) > latestMonth(now);
export const isBeforeFloor = (month: string) => toMonth(month) < COACH_FLOOR;
/** Periods are [start, end) in months; an open end runs on. Ending in the month another starts is not an overlap. */
export function periodsOverlap(aStart: string, aEnd: string | null | undefined, bStart: string, bEnd: string | null | undefined) {
  const as = toMonth(aStart), bs = toMonth(bStart);
  const ae = aEnd ? toMonth(aEnd) : '9999-12-01', be = bEnd ? toMonth(bEnd) : '9999-12-01';
  return as < be && bs < ae;
}
export function monthLabel(value: unknown) { const p = parseMonth(value); return p ? `${MONTHS[p.month]} ${p.year}` : ''; }
export function shortMonth(value: unknown) { const p = parseMonth(value); return p ? `${MONTHS[p.month].slice(0, 3)} ${p.year}` : ''; }
const dayLabel = (p: { year: number; month: number; day: number }, year = true) => `${p.day} ${MONTHS[p.month].slice(0, 3)}${year ? ` ${p.year}` : ''}`;
/** "January 2021" once periods are set; "6 Dec 2026" for a link confirmed before periods existed. */
export function startLabel(value: unknown, periodSet: boolean) { const p = parseMonth(value); if (!p) return ''; return periodSet ? monthLabel(value) : dayLabel(p); }
/** Row form: "Jan 2021" once set, otherwise "2 Dec". */
export function rowStartLabel(value: unknown, periodSet: boolean) { const p = parseMonth(value); if (!p) return ''; return periodSet ? shortMonth(value) : dayLabel(p, false); }
/** A previous start: a day start reads "6 Dec 2026", a month start "January 2021". */
export function wasLabel(value: unknown) { const p = parseMonth(value); if (!p) return ''; return p.day === 1 ? monthLabel(value) : dayLabel(p); }
export function yearOptions(now = new Date()) { const out: number[] = []; for (let y = 2020; y <= now.getFullYear(); y++) out.push(y); return out; }
export function monthDisabled(year: number, month: number, now = new Date()) { const key = monthKey(year, month); return key < COACH_FLOOR || key > latestMonth(now); }
/** Keeps a choice between the floor and this month when the year changes. */
export function clampMonth(year: number, month: number, now = new Date()) {
  const key = monthKey(year, month);
  return key < COACH_FLOOR ? COACH_FLOOR : key > latestMonth(now) ? latestMonth(now) : key;
}
export function monthsBetween(start: unknown, now = new Date()) {
  const p = parseMonth(start); if (!p) return 0;
  let months = (now.getFullYear() - p.year) * 12 + now.getMonth() - p.month;
  if (now.getDate() < p.day) months -= 1;
  return Math.max(0, months);
}
export function durationShort(start: unknown, now = new Date()) {
  const p = parseMonth(start); if (!p) return '';
  const months = monthsBetween(start, now);
  if (months < 1) { const days = Math.max(0, Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(p.year, p.month, p.day)) / 86_400_000)); return `${days} ${days === 1 ? 'day' : 'days'}`; }
  const y = Math.floor(months / 12), m = months % 12;
  return [y ? `${y} ${y === 1 ? 'yr' : 'yrs'}` : '', m ? `${m} mo` : ''].filter(Boolean).join(' ');
}
const word = (n: number) => WORDS[n] ?? String(n);
export function durationWords(months: number) {
  if (!Number.isFinite(months) || months < 0) return '';
  const whole = Math.floor(months);
  if (whole < 12) return `${word(whole)} ${whole === 1 ? 'month' : 'months'}`;
  const y = Math.floor(whole / 12), r = whole % 12;
  if (r >= 9) return `nearly ${word(y + 1)} years`;
  if (r >= 3) return `over ${word(y)} ${y === 1 ? 'year' : 'years'}`;
  return `${word(y)} ${y === 1 ? 'year' : 'years'}`;
}
/** Results lead: "2 years 4 months", numerals, zero parts left out; null when absent or malformed. */
export function averageCoached(avgMonths: unknown) {
  if (typeof avgMonths !== 'number' || !Number.isFinite(avgMonths) || avgMonths < 0) return null;
  const total = Math.round(avgMonths); const y = Math.floor(total / 12), m = total % 12;
  return [y ? `${y} ${y === 1 ? 'year' : 'years'}` : '', m ? `${m} ${m === 1 ? 'month' : 'months'}` : ''].filter(Boolean).join(' ') || null;
}
type Point = { observed_at: string; handicap_index: number };
const sorted = (points: readonly Point[] | null | undefined) => (Array.isArray(points) ? points : []).filter(p => p && typeof p.observed_at === 'string' && typeof p.handicap_index === 'number' && Number.isFinite(p.handicap_index)).sort((a, b) => a.observed_at.localeCompare(b.observed_at));
/** Latest index on or before the 1st of the month, otherwise the first one after it. */
export function indexAtMonth(points: readonly Point[] | null | undefined, month: string) {
  const valid = sorted(points); if (!valid.length) return null;
  const key = toMonth(month); const before = valid.filter(p => p.observed_at.slice(0, 10) <= key);
  return (before.length ? before[before.length - 1] : valid.find(p => p.observed_at.slice(0, 10) > key))?.handicap_index ?? null;
}
export function indexNow(points: readonly Point[] | null | undefined) { const valid = sorted(points); return valid.length ? valid[valid.length - 1].handicap_index : null; }
export const overlapCopy = (coach: string, start: string) => `This overlaps your time with ${coach}, which starts in ${monthLabel(start)}. You can only have one coach at a time, so change one of the dates.`;
export function coachErrorCode(error: unknown) {
  const message = String((error as { message?: string })?.message ?? error ?? '');
  return ['waiting_on_you', 'not_a_coach', 'own_business', 'before_whs', 'in_future', 'end_before_start', 'overlap', 'no_handicap', 'already_pending', 'end_mismatch', 'missing_start', 'not_yours', 'not_signed_in', 'not_found'].find(code => message.includes(code)) ?? 'unknown';
}
/** Toast copy for each period error; overlap and no_handicap have their own surfaces. */
export function coachErrorCopy(code: string, name = '', context: { side?: 'coach' | 'golfer' | 'confirm'; month?: string; his?: string; connected?: boolean } = {}) {
  if (code === 'before_whs') return 'The earliest start is November 2020, when the World Handicap System began.';
  if (code === 'in_future') return 'That date hasn’t happened yet.';
  if (code === 'end_before_start') return 'The end needs to be after the start.';
  if (code === 'already_pending') return `You’ve already asked ${name}. They’ll see it in their requests.`;
  if (code === 'overlap') return c122(context.side === 'coach' ? 'errorOverlapCoach' : context.side === 'confirm' ? 'errorOverlapConfirm' : 'errorOverlapGolfer', { first: name, his: context.his ?? 'their' });
  if (code === 'no_handicap') return c122(context.side === 'coach' ? 'errorNoHandicapCoach' : context.connected === false ? 'errorConnect' : 'errorNoHandicapGolfer', { first: name, month: monthLabel(context.month) });
  if (code === 'waiting_on_you') return c122('errorWaiting', { first: name });
  if (code === 'not_a_coach') return c122('errorNotCoach', { name });
  if (code === 'own_business') return c122('errorOwnBusiness');
  if (code === 'not_found' || code === 'not_yours') return c122('errorChanged');
  return 'Something went wrong. Please try again.';
}
export const coachErrorNeedsRefresh = (code: string) => ['waiting_on_you', 'not_found', 'not_yours'].includes(code);
/** "January 2021" or "January 2021 to February 2023"; null when no valid start. */
export function periodPhrase(start: unknown, end: unknown) {
  if (!isMonth(start)) return null;
  return isMonth(end) ? `${monthLabel(start)} to ${monthLabel(end)}` : monthLabel(start);
}
