/** Brief 259 — pure GB&I collection rules. The response supplies every tier
 * threshold and count; this module never invents a qualification rule. */

export const GB_I_SLUG = 'gb-i';
export const GB_I_DISPLAY_NAME = 'GB&I Top 100';
export const COLLECTION_PAPER = '#ECE6D8';
export const COLLECTION_INK = '#1D2533';
export const MAP_OUTLINE_URL = 'https://ybxkehyomcakqjvuhnna.supabase.co/storage/v1/object/public/course-logos/maps/gb-i.svg';

export const WORLD_SLUG = 'global';
export const WORLD_DISPLAY_NAME = 'Worldwide Top 100';
export const EUROPE_SLUG = 'europe';
export const USA_SLUG = 'usa';
export const COLLECTION_LIST_CONFIG = {
  [GB_I_SLUG]: { displayName: GB_I_DISPLAY_NAME, introLines: ['GB&I', 'Top 100'], mapUrl: MAP_OUTLINE_URL, layout: 'gbi' },
  [WORLD_SLUG]: { displayName: WORLD_DISPLAY_NAME, introLines: ['Worldwide', 'Top 100'], mapUrl: 'https://ybxkehyomcakqjvuhnna.supabase.co/storage/v1/object/public/course-logos/maps/world.svg', layout: 'world' },
  [EUROPE_SLUG]: { displayName: 'Europe Top 100', introLines: ['Europe', 'Top 100'], mapUrl: '/maps/top100-europe.svg', layout: 'gbi' },
  [USA_SLUG]: { displayName: 'USA Top 100', introLines: ['USA', 'Top 100'], mapUrl: 'https://ybxkehyomcakqjvuhnna.supabase.co/storage/v1/object/public/course-logos/maps/usa.svg', layout: 'world' },
} as const;

export function listDisplayName(slug: string): string {
  return (COLLECTION_LIST_CONFIG[slug as keyof typeof COLLECTION_LIST_CONFIG] ?? COLLECTION_LIST_CONFIG[GB_I_SLUG]).displayName;
}

export function projectWorldPoint(lat: number | null, lng: number | null): { x: number; y: number } | null {
  return lat == null || lng == null ? null : { x: lng + 170, y: 72 - lat };
}

export function isCollectionTop100Honour(kind: string, scope: string | null | undefined): boolean {
  return kind === 'top100' && (scope === GB_I_SLUG || scope === WORLD_SLUG || scope === EUROPE_SLUG || scope === USA_SLUG);
}

/** Brief 274: the soft-edged Europe map (32°W to 62°E, 73°N to 28°N, 100 × 77.8). The land runs past Europe and
 *  fades into the page, so the outline has no straight edges. Same projection as public/maps/top100-europe.svg. */
export const EUROPE_VIEW = { width: 100, height: 77.8 } as const;
const EUROPE_X = 100 / 94;
const EUROPE_S = 100 / (94 * Math.cos(52 * Math.PI / 180));
export function projectEuropePoint(lat: number | null, lng: number | null): { x: number; y: number } | null {
  return lat == null || lng == null ? null : { x: (lng + 32) * EUROPE_X, y: (73 - lat) * EUROPE_S };
}

const USA_K = Math.cos(37.5 * Math.PI / 180);
const USA_S = 350 / (58.6 * USA_K);
const USA_HAWAII_K = Math.cos(20.5 * Math.PI / 180);
export function projectUsaPoint(lat: number | null, lng: number | null): { x: number; y: number } | null {
  if (lat == null || lng == null) return null;
  if (lng < -150 && lat < 30) return { x: 4 + (lng + 160.35) * USA_HAWAII_K * USA_S * 1.25, y: 156.5 + (22.3 - lat) * USA_S * 1.25 };
  return { x: (lng + 125.2) * USA_K * USA_S, y: (49.6 - lat) * USA_S };
}

export type CollectionSort = 'az' | 'rank' | 'recent';
export type CollectionHow = 'played' | 'rated' | 'ticked';

export interface CollectionCourse {
  course_id: string;
  rank: number;
  name: string;
  short_name: string;
  logo_url: string | null;
  lat: number | null;
  lng: number | null;
  nation: string | null;
  collected: boolean;
  date: string | null;
  how: CollectionHow | null;
  /** Brief 281: the moment behind the stamp (a review's or tick's own time; a round from the start of its day). */
  at?: string | null;
}

export interface CollectionNation {
  nation: string;
  total: number;
  collected: number;
}

export interface CollectionPayload {
  visible: boolean;
  own: boolean;
  list: { slug: string; name: string };
  holder: { name: string; avatar_url: string | null };
  total: number;
  collected: number;
  since: string | null;
  latest: { course_id: string; short_name: string; date: string | null } | null;
  tier: string | null;
  bronze: number;
  silver: number;
  gold: number;
  nations: CollectionNation[];
  courses: CollectionCourse[];
  intro_seen: boolean;
  new_course_ids: string[];
}

export interface LogoDimensions { width: number; height: number }

/** Fit a logo by its area, then cap both axes to the mock's 92% × 70% box. */
export function logoDimensions(size: number, naturalWidth: number, naturalHeight: number): LogoDimensions {
  const widthCap = size * 0.92;
  const heightCap = size * 0.70;
  if (!(naturalWidth > 0) || !(naturalHeight > 0)) return { width: widthCap, height: heightCap };
  const aspect = naturalWidth / naturalHeight;
  const area = 0.5 * widthCap * heightCap;
  let height = Math.sqrt(area / aspect);
  let width = aspect * height;
  if (width > widthCap) {
    const ratio = widthCap / width;
    width = widthCap;
    height *= ratio;
  }
  if (height > heightCap) {
    const ratio = heightCap / height;
    height = heightCap;
    width *= ratio;
  }
  return { width, height };
}

export function fallbackCourseName(shortName: string): string {
  return shortName.replace(/\s*\([^)]*\)/, '').toUpperCase();
}

export function nationLabel(nation: string): string {
  return nation === 'Northern Ireland' ? 'N. Ireland' : nation;
}

export function collectionHowLabel(how: CollectionHow | null): string {
  if (how === 'played') return 'Handicap round';
  if (how === 'rated') return 'Reviewed';
  if (how === 'ticked') return 'Ticked as played';
  return '';
}

export function formatCollectionDate(date: string | null | undefined): string {
  if (!date) return '';
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function formatCollectionMonth(date: string | null | undefined): string {
  if (!date) return '';
  const [year, month] = date.split('-').map(Number);
  if (!year || !month) return date;
  return `${MONTHS[month - 1]} ${year}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function nameForSort(course: CollectionCourse): string {
  return course.short_name.replace(/^the\s+/i, '').trim().toLocaleLowerCase('en-GB');
}

function collectedAtMs(course: CollectionCourse): number {
  const ms = course.at ? Date.parse(course.at) : NaN;
  return Number.isFinite(ms) ? ms : 0;
}

export function sortCollectionCourses(courses: CollectionCourse[], sort: CollectionSort): CollectionCourse[] {
  return [...courses].sort((a, b) => {
    if (sort === 'rank') return a.rank - b.rank || nameForSort(a).localeCompare(nameForSort(b), 'en-GB');
    if (sort === 'recent') {
      const aDate = a.date ?? '';
      const bDate = b.date ?? '';
      /* Brief 281: same-day stamps in the order they were really collected, latest first; rank only as a last tie-break. */
      return bDate.localeCompare(aDate) || collectedAtMs(b) - collectedAtMs(a) || a.rank - b.rank;
    }
    return nameForSort(a).localeCompare(nameForSort(b), 'en-GB') || a.rank - b.rank;
  });
}

export interface CollectionYearGroup { year: string; courses: CollectionCourse[] }

export function groupCollectionByYear(courses: CollectionCourse[]): CollectionYearGroup[] {
  const sorted = sortCollectionCourses(courses, 'recent');
  const groups = new Map<string, CollectionCourse[]>();
  for (const course of sorted) {
    const year = course.date?.slice(0, 4) ?? '';
    const rows = groups.get(year) ?? [];
    rows.push(course);
    groups.set(year, rows);
  }
  return [...groups.entries()].map(([year, rows]) => ({ year, courses: rows }));
}

export function projectCollectionPoint(lat: number | null, lng: number | null): { x: number; y: number } | null {
  if (lat == null || lng == null) return null;
  return { x: (lng + 10.8) * 0.5807029557 * 10, y: (58.75 - lat) * 10 };
}

export function isGbITop100Honour(kind: string, scope: string | null | undefined): boolean {
  return kind === 'top100' && scope === GB_I_SLUG;
}
