/**
 * Brief 151 — pure row text for the search overlay: recent-entity builders,
 * tour-player country casing and the Your courses figures line.
 */
import type { RecentEntity } from '../hooks/useRecentSearchesV2';
import type { ClubHit, CourseHit, PersonHit, PlayerHit } from './searchNavigation';

const SMALL = new Set(['of', 'and', 'the']);

/** §8: an all-caps country is title-cased; all-caps words of ≤3 letters stay
 *  (USA, UAE); of/and/the lower case inside a name. Mixed case is left alone. */
export function countryCase(country: string | null | undefined): string | null {
  const c = (country ?? '').trim();
  if (!c) return null;
  if (c !== c.toUpperCase()) return c;
  return c
    .split(/(\s+|-)/)
    .map((w, i) => {
      if (!/[A-Z]/.test(w)) return w;
      const lower = w.toLowerCase();
      if (i > 0 && SMALL.has(lower)) return lower;
      if (w.length <= 3) return w;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');
}

export const personEntity = (p: PersonHit): RecentEntity => ({
  kind: 'person',
  hit: p as RecentEntity['hit'],
  title: p.display_name ?? p.username ?? 'Unknown',
  sub: p.username ? `Golfer · @${p.username}` : 'Golfer',
  image: p.profile_photo_url ?? null,
});
export const proEntity = (p: PersonHit, sub: string): RecentEntity => ({
  kind: 'pro',
  hit: p as RecentEntity['hit'],
  title: p.display_name ?? p.username ?? 'Unknown',
  sub,
  image: p.profile_photo_url ?? null,
});
export const clubEntity = (c: ClubHit): RecentEntity => ({
  kind: 'club',
  hit: c as RecentEntity['hit'],
  title: c.name,
  sub: c.city ? `Club · ${c.city}` : 'Club',
  image: c.logo_url ?? null,
});
export const businessEntity = (c: ClubHit, sub: string | null): RecentEntity => ({
  kind: 'business',
  hit: c as RecentEntity['hit'],
  title: c.name,
  sub: sub ?? '',
  image: c.logo_url ?? null,
});
export const courseEntity = (c: CourseHit, thumb: string | null = null): RecentEntity => {
  const where = c.sub_country ?? c.country ?? null;
  return {
    kind: 'course',
    hit: c as RecentEntity['hit'],
    title: c.name,
    sub: where ? `Course · ${where}` : 'Course',
    image: thumb,
  };
};
export const playerEntity = (p: PlayerHit): RecentEntity => {
  const country = countryCase(p.country);
  return {
    kind: 'player',
    hit: p as RecentEntity['hit'],
    title: p.full_name,
    sub: country ? `Tour player · ${country}` : 'Tour player',
    image: null,
  };
};

/** §6 to par: one decimal, sign, true minus; 0 → "level". */
export function toParText(v: number): string {
  const r = Math.round(v * 10) / 10;
  if (r === 0) return 'level';
  return r > 0 ? `+${r.toFixed(1)}` : `\u2212${Math.abs(r).toFixed(1)}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** §6 date: "3 Dec"; with the year when not this year ("14 Sep 2025"). */
export function lastPlayedText(iso: string, now: Date = new Date()): string | null {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (!Number.isFinite(d.getTime())) return null;
  const day = d.getUTCDate();
  const mon = MONTHS[d.getUTCMonth()];
  return d.getUTCFullYear() === now.getUTCFullYear() ? `${day} ${mon}` : `${day} ${mon} ${d.getUTCFullYear()}`;
}

export interface YourCoursesParts { rounds: string | null; rest: string[] }

/** §6 "{n} rounds · avg {to par} · last {date}"; missing pieces dropped. */
export function yourCoursesParts(
  c: { rounds_count?: number | null; avg_to_par?: number | null; last_played?: string | null },
  now: Date = new Date(),
): YourCoursesParts {
  const n = c.rounds_count ?? 0;
  const rounds = n > 0 ? `${n} ${n === 1 ? 'round' : 'rounds'}` : null;
  const rest: string[] = [];
  if (c.avg_to_par != null && Number.isFinite(Number(c.avg_to_par))) rest.push(`avg ${toParText(Number(c.avg_to_par))}`);
  const last = c.last_played ? lastPlayedText(c.last_played, now) : null;
  if (last) rest.push(`last ${last}`);
  return { rounds, rest };
}

export const roundsWord = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`;
