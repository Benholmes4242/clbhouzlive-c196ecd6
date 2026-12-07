import { nationOf } from '@/components/courses/browse/playedRings';

/** Brief 82 §1: "{county} · {nation}" (nation via nationOf, so US courses read
 * "{state} · USA"); never the grouping. No county → the nation alone. */
export function courseHeroKicker(course: { country?: string | null; region?: unknown; sub_country?: unknown }): string | null {
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
  const isUs = (course.country ?? '').trim().toLowerCase() === 'usa';
  const nation = nationOf({ country: course.country ?? null, subCountry: str(course.sub_country) } as never);
  const county = isUs ? str(course.sub_country) : str(course.region);
  const parts = [county, nation].filter((p, i, all): p is string => !!p && all.indexOf(p) === i);
  return parts.length ? parts.join(' · ') : null;
}
