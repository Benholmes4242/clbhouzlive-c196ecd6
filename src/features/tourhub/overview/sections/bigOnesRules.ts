/** Brief 256/258: calendar/lens selection is member-independent. Photo eligibility
 * selects the season's big ones, no cap; road top-up never substitutes another tour. */
import { getMajorType } from '../../utils/majorScope';
import { mapTourSlug } from '../../_shared/tourOrder';
import { ACTIVE_TOUR_SLUGS, isRetiredTour } from '../../constants/tourMap';
import type { TournamentImageInput } from '../../hooks/useBatchCourseImages';

export interface BigOnesEvent extends TournamentImageInput {
  name: string;
  golf_course?: { name: string } | null;
  start_date: string;
  end_date: string;
  status: string | null;
  event_type?: string | null;
  season: { tour_name: string; year: number } | null;
}
export type BigOnesCard = BigOnesEvent & { photo: string; golf_course_id: string };
export function bigOnesLens(selected: string | null): string {
  return ACTIVE_TOUR_SLUGS.includes(selected as typeof ACTIVE_TOUR_SLUGS[number]) ? selected! : 'all';
}
export function londonCalendarDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
const key = (row: BigOnesEvent) => `${row.name.trim().toLowerCase()}|${row.start_date}`;
const byDate = (a: BigOnesEvent, b: BigOnesEvent) => a.start_date.localeCompare(b.start_date);
function unique(rows: BigOnesEvent[]): BigOnesEvent[] {
  const seen = new Set<string>();
  return rows.filter(row => { const id = key(row); if (seen.has(id)) return false; seen.add(id); return true; });
}
export function isBigOne(row: BigOnesEvent, lens: string): boolean {
  const name = row.name.trim().toLowerCase();
  const major = getMajorType(name);
  const own = mapTourSlug(row.season?.tour_name) === lens;
  if (lens === 'all') return major !== null || ['ryder cup', 'presidents cup', 'solheim cup'].includes(name);
  if (lens === 'pga') return major === 'mens' || ['ryder cup', 'presidents cup'].includes(name) || (own && ['the players championship', 'tour championship'].includes(name));
  if (lens === 'euro') return major === 'mens' || name === 'ryder cup' || (own && (name === 'bmw pga championship' || name.startsWith('dp world tour championship')));
  if (lens === 'lpga') return major === 'womens' || name === 'solheim cup' || (own && name.startsWith('cme group tour championship'));
  if (lens === 'champ') return own && (['senior pga championship', 'regions tradition', 'u.s. senior open', 'senior players championship', 'senior open'].some(n => name.includes(n)) || name.startsWith('charles schwab cup championship'));
  return lens === 'pgad' && own && name.startsWith('korn ferry tour championship');
}
export function bigOnesCandidates(rows: BigOnesEvent[], lens: string, today: string) {
  const eligible = rows.filter(row => row.end_date.slice(0, 10) >= today && row.status?.toLowerCase() !== 'cancelled' && !isRetiredTour(row.season?.tour_name));
  const big = unique(eligible.filter(row => isBigOne(row, lens))).sort(byDate);
  const next = unique(eligible.filter(row => lens === 'all' || mapTourSlug(row.season?.tour_name) === lens)).sort(byDate).slice(0, 12);
  return { big, next, photos: [...new Map([...big, ...next].map(row => [row.id, row])).values()] };
}
export function selectBigOnes(rows: BigOnesEvent[], lens: string, today: string, photos: Map<string, string | null> = new Map()): { state: 'big' | 'road'; cards: BigOnesCard[] } {
  const candidates = bigOnesCandidates(rows, lens, today);
  const withPhotos = (events: BigOnesEvent[]): BigOnesCard[] => events.flatMap(row => row.golf_course_id && photos.get(row.id) ? [{ ...row, golf_course_id: row.golf_course_id, photo: photos.get(row.id)! }] : []);
  const withPhoto = withPhotos(candidates.big);
  const seasonYear = withPhoto[0]?.season?.year;
  const big = withPhoto.filter(row => row.season?.year === seasonYear);
  const state = big.length < 3 ? 'road' : 'big';
  const used = new Set(big.map(key));
  const topUp = state === 'road' ? withPhotos(candidates.next).filter(row => !used.has(key(row))).slice(0, 6 - big.length) : [];
  return { state, cards: [...big, ...topUp].sort(byDate) };
}
export function bigOnesWhen(row: Pick<BigOnesEvent, 'start_date' | 'end_date'>, today: string): string {
  if (today >= row.start_date.slice(0, 10) && today <= row.end_date.slice(0, 10)) return 'THIS WEEK';
  return new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(`${row.start_date.slice(0, 10)}T12:00:00Z`)).toUpperCase();
}