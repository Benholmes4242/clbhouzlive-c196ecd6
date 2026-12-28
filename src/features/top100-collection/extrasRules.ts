/** Brief 269 — the rules behind the collection page's six additions, kept pure so they can be tested. */
import { formatNumber } from '@/i18n/format';
import type { CollectionCourse, CollectionNation } from './collectionRules';

/** Great-circle distance in miles. */
export function milesBetween(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const milesLabel = (miles: number): string => (miles < 1 ? 'Under 1 mi' : `${formatNumber(Math.round(miles))} mi`);

/** The three nearest courses you have not collected, from home. */
export function closestToCollect(courses: CollectionCourse[], home: { lat: number; lng: number } | null, n = 3): { course: CollectionCourse; miles: number }[] {
  if (!home) return [];
  return courses
    .filter((c) => !c.collected && c.lat != null && c.lng != null)
    .map((course) => ({ course, miles: milesBetween(home.lat, home.lng, course.lat as number, course.lng as number) }))
    .sort((a, b) => a.miles - b.miles || a.course.rank - b.course.rank)
    .slice(0, n);
}

export interface LevelLine { label: string; to_go: number; from: number; at: number; pct: number; done: boolean }

/** "Silver at 50 · 25 to go", with how far through the current step the bar sits. */
export function levelLine(collected: number, tiers: { bronze: number; silver: number; gold: number }, total = 100): LevelLine {
  const steps: [string, number][] = [['Bronze', tiers.bronze], ['Silver', tiers.silver], ['Gold', tiers.gold], [`All ${total}`, total]];
  let from = 0;
  for (const [name, at] of steps) {
    if (collected < at) {
      const pct = Math.max(0, Math.min(100, ((collected - from) / Math.max(1, at - from)) * 100));
      return { label: name.startsWith('All') ? `${name}` : `${name} at ${at}`, to_go: at - collected, from, at, pct, done: false };
    }
    from = at;
  }
  return { label: `All ${total} collected`, to_go: 0, from: total, at: total, pct: 100, done: true };
}

/** A stamp is rare when fewer than one in ten of the list's collectors hold it. */
export const isRare = (pct: number | null | undefined): boolean => pct != null && pct > 0 && pct < 10;

/** The rarest stamp you hold, by share of collectors. */
export function rarestStamp(courses: CollectionCourse[], rarity: Record<string, number>): { course: CollectionCourse; pct: number } | null {
  let best: { course: CollectionCourse; pct: number } | null = null;
  for (const course of courses) {
    const pct = rarity[course.course_id];
    if (!course.collected || pct == null) continue;
    if (!best || pct < best.pct || (pct === best.pct && course.rank < best.course.rank)) best = { course, pct };
  }
  return best;
}

export const pctLabel = (pct: number): string => (pct < 1 ? 'under 1%' : `${Math.round(pct)}%`);

export const isNationComplete = (n: CollectionNation): boolean => n.total > 0 && n.collected >= n.total;

/** The first nation you have completed but not yet seen celebrated. */
export function nationToCelebrate(nations: CollectionNation[], seen: string[] | null): CollectionNation | null {
  if (!seen) return null;
  return nations.find((n) => isNationComplete(n) && !seen.includes(n.nation)) ?? null;
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

/** "2nd of 14 friends" and "Andrew is 3 ahead" / "You lead your friends" / "Level with Mark". */
export function standingLines(rows: { name: string; count: number; place: number; you: boolean }[], place: number, of: number): { title: string; sub: string } {
  const first = (s: string) => s.trim().split(/\s+/)[0] || s;
  const me = rows.find((r) => r.you);
  const mine = me?.count ?? 0;
  const others = of - 1;
  if (others <= 0) return { title: 'None of your friends collecting yet', sub: 'Invite a friend to race you round the list' };
  const title = `${ordinal(place)} of ${of} friends`;
  const ahead = rows.filter((r) => !r.you && r.count > mine).sort((a, b) => a.count - b.count)[0];
  if (ahead) return { title, sub: `${first(ahead.name)} is ${ahead.count - mine} ahead` };
  const level = rows.find((r) => !r.you && r.count === mine);
  if (level) return { title, sub: `Level with ${first(level.name)}` };
  const next = rows.filter((r) => !r.you).sort((a, b) => b.count - a.count)[0];
  return { title, sub: next ? `You lead ${first(next.name)} by ${mine - next.count}` : 'You lead your friends' };
}
