/** Brief 110: presentation-only formatting for non-club profiles. Club readers and formatting stay independent. */
import { OPENING_HOURS_DAY_KEYS, OPENING_HOURS_DAY_LABELS, formatOpeningHours, type OpeningHoursEntry } from './openingHours';

const clean = (v: unknown): string => typeof v === 'string' ? v.trim() : '';
const NATIONS: Record<string, string> = { ENG: 'England', SCT: 'Scotland', WLS: 'Wales', NIR: 'Northern Ireland' };
const codeLike = (v: string) => /^\d+$/.test(v) || /^[A-Z]{2,3}$/.test(v);
function countryName(v: unknown) {
  const value = clean(v);
  if (value === 'UK') return 'United Kingdom';
  if (/^[A-Za-z]{2}$/.test(value)) {
    try { return new Intl.DisplayNames('en', { type: 'region' }).of(value.toUpperCase()) ?? value; } catch { return value; }
  }
  return value;
}
const unique = (parts: string[]) => parts.filter((p, i) => p && parts.findIndex(x => x.toLowerCase() === p.toLowerCase()) === i);
export function businessPlace(city?: string | null, region?: string | null, country?: string | null): string {
  const r = clean(region);
  const word = r && !codeLike(r) ? r : NATIONS[r] ?? countryName(country);
  return unique([clean(city), word]).join(', ');
}
export function addressTitle(b: { address_line1?: string | null; city?: string | null; address_label?: string | null; postcode?: string | null; country?: string | null }) {
  if (clean(b.address_line1)) return unique([clean(b.address_line1), clean(b.city)]).join(', ');
  const excluded = new Set([clean(b.postcode), clean(b.country), countryName(b.country), 'England', 'Scotland', 'Wales', 'Northern Ireland', 'United Kingdom', 'UK'].map(x => x.toLowerCase()));
  return unique(clean(b.address_label).split(/,\s*/).map(clean).filter(p => !excluded.has(p.toLowerCase()) && !codeLike(p))).join(', ');
}
const TWO_DIGIT_CC = new Set([20,27,30,31,32,33,34,36,39,40,41,43,44,45,46,47,48,49,51,52,53,54,55,56,57,58,60,61,62,63,64,65,66,81,82,84,86,90,91,92,93,94,95,98]);
export function formatPhoneDisplay(raw: string) {
  let number = raw.replace(/[^\d+]/g, '');
  if (number.startsWith('+44')) number = `0${number.slice(3).replace(/^0/, '')}`;
  if (/^0\d{10}$/.test(number)) {
    const sizes = number.startsWith('07') ? [5,6] : number.startsWith('02') ? [3,4,4] : [5,3,3];
    let i = 0; return sizes.map(n => { const part = number.slice(i, i + n); i += n; return part; }).join(' ');
  }
  if (/^\+\d+$/.test(number)) {
    const digits = number.slice(1);
    const n = /^[17]/.test(digits) ? 1 : TWO_DIGIT_CC.has(Number(digits.slice(0,2))) ? 2 : 3;
    return `+${digits.slice(0,n)} ${digits.slice(n).match(/.{1,3}/g)?.join(' ') ?? ''}`.trim();
  }
  return raw;
}
export const websiteDisplay = (url: string) => url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
const londonParts = (date: Date) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date).map(p => [p.type, p.value]));
export function followSince(iso: string | null | undefined, now = new Date()) {
  if (!iso) return '';
  const date = new Date(iso); if (!Number.isFinite(date.getTime())) return '';
  const thenParts = londonParts(date); const nowParts = londonParts(now);
  const days = (Date.UTC(Number(nowParts.year), Number(nowParts.month)-1, Number(nowParts.day)) - Date.UTC(Number(thenParts.year), Number(thenParts.month)-1, Number(thenParts.day))) / 86_400_000;
  const shortMonth = (days >= 0 && days < 30) || thenParts.year !== nowParts.year;
  const formatted = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', ...(days >= 0 && days < 30 ? { day: 'numeric', month: 'short' } : thenParts.year === nowParts.year ? { month: 'long' } : { month: 'short', year: 'numeric' }) }).format(date);
  return shortMonth ? formatted.replace(/\bSept\b/, 'Sep') : formatted;
}
export const FOLLOWER_BAND_KEYS = ['under5', 'b5', 'b10', 'b15', 'b20'] as const;
type Band = typeof FOLLOWER_BAND_KEYS[number];
const BAND_PHRASES: Record<Band, string> = { under5: 'under 5', b5: '5 to 10', b10: '10 to 15', b15: '15 to 20', b20: '20 or more' };
export function followersHeadline(bands: Partial<Record<Band, number>> | null, count: number, viewerBand?: Band | null) {
  const largest = FOLLOWER_BAND_KEYS.reduce((best, key) => (bands?.[key] ?? 0) > (bands?.[best] ?? 0) ? key : best, FOLLOWER_BAND_KEYS[0] as Band);
  const p = count > 0 ? Math.round(((bands?.[largest] ?? 0) / count) * 100) : 0;
  const phrase = BAND_PHRASES[largest];
  const title = p >= 60 ? `Most play off ${phrase}` : p >= 50 ? `Over half play off ${phrase}` : p >= 40 ? `${p}% play off ${phrase}` : p >= 30 ? `A third play off ${phrase}` : p >= 23 ? `A quarter play off ${phrase}` : `${p}% play off ${phrase}`;
  const lead = `From ${count} ${count === 1 ? 'follower who shows' : 'followers who show'} their handicap publicly.${viewerBand ? viewerBand === largest ? " You're in that group too." : ` You're in the ${BAND_PHRASES[viewerBand]} group.` : ''}`;
  return { title, lead, largest };
}
export function nearbyLead(courses: Array<{ isTop100?: boolean; distanceKm?: number | null }>) {
  const k = courses.filter(c => c.isTop100).length;
  const words = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
  const top = k ? `${k < 10 ? words[k] : k} ${k === 1 ? 'is' : 'are'} in the clbhouz Top 100.` : '';
  const distances = courses.map(c => c.distanceKm).filter((d): d is number => typeof d === 'number' && Number.isFinite(d));
  return [top, distances.length ? `The closest is ${(Math.min(...distances) / 1.609344).toFixed(1)} miles away.` : ''].filter(Boolean).join(' ');
}
export function openingStatus(raw: unknown, now = new Date()) {
  const hours = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, OpeningHoursEntry | undefined> : {};
  const todayKey = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'Europe/London' }).format(now);
  const valid = (h?: OpeningHoursEntry) => !!h && (h.closed === true || (typeof h.open === 'string' && !!h.open && typeof h.close === 'string' && !!h.close));
  const today = hours[todayKey];
  if (!OPENING_HOURS_DAY_KEYS.some(k => valid(hours[k]))) return { title: null, sub: '', todayKey };
  const same = valid(today) && !today?.closed && OPENING_HOURS_DAY_KEYS.every(k => valid(hours[k]) && hours[k]?.closed === false && hours[k]?.open === today?.open && hours[k]?.close === today?.close);
  if (valid(today) && today && !today.closed) return { title: `Open today, ${formatOpeningHours(today, '–')}`, sub: same ? 'Every day' : `Closes at ${today.close}`, todayKey };
  const index = OPENING_HOURS_DAY_KEYS.findIndex(k => k === todayKey);
  let sub = '';
  for (let offset = 1; offset <= 7; offset++) {
    const key = OPENING_HOURS_DAY_KEYS[(index + offset) % 7]; const day = hours[key];
    if (valid(day) && day && !day.closed) { sub = `Opens ${OPENING_HOURS_DAY_LABELS[key]} at ${day.open}`; break; }
  }
  return { title: 'Closed today', sub, todayKey };
}