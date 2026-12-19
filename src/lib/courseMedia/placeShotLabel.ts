/** Brief 222 §3: the name a place shot carries on the Courses page's Latest shots rail and in
 * the viewer it opens. `other`, an empty value and any value not in the list read
 * "Around the club". Icons stay with COURSE_PLACES (places.ts); this file holds words only. */
const NAMES: Record<string, string> = {
  clubhouse: 'Clubhouse', food_drink: 'Food & drink', practice: 'Practice', pro_shop: 'Pro shop',
  views: 'Views', golfers: 'Golfers', conditions: 'Conditions', stay: 'Stay',
};
export const AROUND_THE_CLUB = 'Around the club';
export function placeShotLabel(place: string | null | undefined): string {
  return (place && Object.prototype.hasOwnProperty.call(NAMES, place) ? NAMES[place] : undefined) ?? AROUND_THE_CLUB;
}
