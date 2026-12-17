/** Brief 215: the only two dates in the pro listing feature, both London days.
 * "sent 17 Dec" comes from a timestamp. "ask again from 16 Jan" comes from a
 * calendar day the database has already worked out: it is read from its parts
 * and never handed to Date, which would treat it as UTC midnight and can show
 * the day before. Nothing here adds days; the one comparison decides the year.
 */
const LONDON_PARTS = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Europe/London' });
const MONTHS = Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, month, 15))));

interface Day { year: number; month: number; day: number }
function londonDay(date: Date): Day | null {
  if (Number.isNaN(date.getTime())) return null;
  const parts = LONDON_PARTS.formatToParts(date);
  const read = (type: string) => Number(parts.find(part => part.type === type)?.value);
  const day = { year: read('year'), month: read('month'), day: read('day') };
  return Number.isFinite(day.year) && Number.isFinite(day.month) && Number.isFinite(day.day) ? day : null;
}
/** Ben's ruling (17 Dec 2026, the mock wins): no year when the day is within
 * twelve months of today in either direction; the year only when further away.
 * Whole calendar months apart, so exactly twelve months away still has no year. */
function withinTwelveMonths(day: Day, today: Day): boolean {
  const months = (day.year - today.year) * 12 + (day.month - today.month);
  if (Math.abs(months) < 12) return true;
  if (Math.abs(months) > 12) return false;
  return months > 0 ? day.day <= today.day : day.day >= today.day;
}
function label(day: Day, now: Date): string {
  if (day.month < 1 || day.month > 12 || day.day < 1 || day.day > 31) return '';
  const today = londonDay(now);
  const year = today && withinTwelveMonths(day, today) ? '' : ` ${day.year}`;
  return `${day.day} ${MONTHS[day.month - 1]}${year}`;
}

/** "17 Dec" for a created_at timestamp, read as a London day. */
export function sentDay(timestamp: string | null | undefined, now: Date = new Date()): string {
  const day = timestamp ? londonDay(new Date(timestamp)) : null;
  return day ? label(day, now) : '';
}

/** "16 Jan" for the database's 'YYYY-MM-DD', read from its parts. */
export function askAgainDay(day: string | null | undefined, now: Date = new Date()): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(day ?? '');
  return match ? label({ year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }, now) : '';
}
