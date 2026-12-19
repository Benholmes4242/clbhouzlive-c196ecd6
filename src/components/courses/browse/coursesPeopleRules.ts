/**
 * Brief 222 §4: the words on a Courses page people card. get_courses_people_rail owns the
 * audience, the order and who is left out; these rules only turn one row into its lines.
 * The client never re-sorts, filters or dedupes the rows.
 */
import { businessCategoryLabel } from '@/features/find-people/railRules';
import { isRetiredTour } from '@/features/tourhub/constants/tourMap';

export type PeopleRailKind = 'pros' | 'businesses';
/** One get_courses_people_rail row, as returned (already in display order). */
export interface PeopleRailRow {
  actor_type: 'personal' | 'business' | string;
  actor_id: string;
  name: string | null;
  /** username for a person, slug for a business. */
  handle: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  pro_kind: string | null;
  pro_tour: string | null;
  club_name: string | null;
  category: string | null;
  is_verified: boolean | null;
  place_region: string | null;
  place_nation: string | null;
  tier: number | null;
  is_following: boolean | null;
  last_active_at: string | null;
}

export const PEOPLE_RAIL_LIMIT = 30;
/** Under this many rows the whole section, head included, is left out. */
export const PEOPLE_RAIL_MIN = 3;
export const PEOPLE_RAIL_HEAD: Record<PeopleRailKind, { kicker: string; title: string; gateId: string }> = {
  pros: { kicker: 'Who\u2019s teaching and playing', title: 'Pros & coaches', gateId: 'prosRail' },
  businesses: { kicker: 'On clbhouz', title: 'Clubs & businesses', gateId: 'businessRail' },
};

const text = (value: string | null | undefined) => (value ?? '').trim();
export const isBusinessRow = (row: Pick<PeopleRailRow, 'actor_type'>) => row.actor_type === 'business';

/** "Teaching pro at {club}", "Tour pro · {tour}", or a business's category. */
export function peopleReason(row: Pick<PeopleRailRow, 'actor_type' | 'pro_kind' | 'pro_tour' | 'club_name' | 'category'>): string {
  if (isBusinessRow(row)) return businessCategoryLabel({ category: row.category });
  if (row.pro_kind === 'teaching_pro') {
    const club = text(row.club_name);
    return club ? `Teaching pro at ${club}` : 'Teaching pro';
  }
  if (row.pro_kind === 'tour_pro') {
    const tour = text(row.pro_tour);
    // A retired tour is never named (the shared retirement rule).
    return tour && !isRetiredTour(tour) ? `Tour pro \u00B7 ${tour}` : 'Tour pro';
  }
  return '';
}

/** Region and nation joined with " · "; one alone when the other is empty or the same; else nothing. */
export function peoplePlace(row: Pick<PeopleRailRow, 'place_region' | 'place_nation'>): string {
  const region = text(row.place_region);
  const nation = text(row.place_nation);
  if (region && nation) return region.toLowerCase() === nation.toLowerCase() ? region : `${region} \u00B7 ${nation}`;
  return region || nation;
}

/** The name the guest follow card speaks: a person's first name, a business's whole name. */
export function peopleGuestName(row: Pick<PeopleRailRow, 'actor_type' | 'name'>): string {
  const name = text(row.name);
  return isBusinessRow(row) ? name : name.split(/\s+/)[0] ?? '';
}

/** Personal profile route for a person, the business page for a business. */
export function peoplePath(row: Pick<PeopleRailRow, 'actor_type' | 'actor_id' | 'handle'>): string {
  const handle = text(row.handle) || row.actor_id;
  return isBusinessRow(row) ? `/business/${handle}` : `/profile/${handle}`;
}

export const peopleCardKey = (row: Pick<PeopleRailRow, 'actor_type' | 'actor_id'>) => `${isBusinessRow(row) ? 'b' : 'p'}:${row.actor_id}`;
