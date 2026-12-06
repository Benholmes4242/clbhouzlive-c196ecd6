/**
 * Brief 37 — profile section titles. Every title under a profile section
 * eyebrow comes from here so own ("Your") and visitor (first name) wording,
 * and the no-pronoun rule, live once. Rendered as SECTION_TITLE,
 * SECTION_TITLE_GAP below its eyebrow row; actions stay on the eyebrow row.
 */
import type { CSSProperties } from 'react';
import { SECTION_TITLE, SECTION_TITLE_GAP } from '@/lib/tokens/type';

const poss = (first: string) => `${first}'s`;
const nameOf = (first?: string | null) => (first ?? '').trim().split(/\s+/)[0] || 'Their';

export const profileTitles = {
  otherClubs: (own: boolean, first?: string | null) => (own ? 'Your other clubs' : `${poss(nameOf(first))} other clubs`),
  courseLegacy: (own: boolean, first?: string | null) => (own ? "Every course you've played" : `Every course ${nameOf(first)} has played`),
  tourYear: (year: string | number) => `${year} results`,
  latestResults: () => 'Latest results',
  careerSoFar: () => 'The career so far',
  proThisWeek: (own: boolean, first?: string | null) => (own ? "Where you're playing" : `Where ${nameOf(first)} is playing`),
  proSeason: () => 'The year so far',
  proHowEyebrow: (own: boolean, first?: string | null) => (own ? 'How you play' : `How ${nameOf(first)} plays`),
  proGame: (own: boolean, first?: string | null) => (own ? 'Your game in numbers' : `${poss(nameOf(first))} game in numbers`),
  proBag: () => "What's in the bag",
  proPartners: (own: boolean, first?: string | null) => (own ? 'Your partners' : `${poss(nameOf(first))} partners`),
  proCareer: (own: boolean, first?: string | null) => (own ? 'How you got here' : `How ${nameOf(first)} got here`),
  proAsk: (first?: string | null) => `Ask ${nameOf(first)} anything`,
  proRanking114: (movement: number, year: number, january: boolean) => january ? `How ${year} went` : movement > 0 ? `Up ${movement} places this year` : movement < 0 ? `Down ${Math.abs(movement)} places this year` : 'Level this year',
  proForm114: (cuts: number, starts: number) => `${cuts === 0 ? 'No cuts' : `${cuts} ${cuts === 1 ? 'cut' : 'cuts'}`} made from ${starts} ${starts === 1 ? 'start' : 'starts'}`,
  proComparison114: (direction: string, year: number) => `${direction === 'better' ? 'Better than' : direction === 'worse' ? 'Behind' : 'Level with'} ${year}`,
  proComparisonFoot114: () => 'Green where this year is better. Scoring is the average strokes per round, as the Official World Golf Ranking publishes them.',
  proBiggest114: (own: boolean, linked: boolean) => linked ? own ? 'Where you finished highest' : 'Where he finished highest' : 'Where the points came from',
  proSeeAll114: (count: number) => `See all ${count} results`,
  proPointsFoot114: (own: boolean, pct: number, total: number) => `${own ? 'Your' : 'His'} three best weeks earned ${pct}% of ${own ? 'your' : 'his'} ${total.toFixed(2)} ranking points this year.`,
  proRankingFoot114: (own: boolean, first: string, careerHigh: boolean, event: string | null, january: number | null) => january != null ? `${january + 1} takes over after ${own ? 'your' : 'his'} first event of the year. Until then the hero tiles and every season section show ${january}.` : `${own ? 'Your' : `${first}'s`} world ranking after every counting event this year, from the Official World Golf Ranking. The green point is ${careerHigh ? own ? 'the highest you have ever been ranked' : 'the highest he has ever been ranked' : own ? 'your highest this year' : 'his highest this year'}${event ? `, after ${event}` : ''}.`,
};

/** The title line. `after` restores the spacing the eyebrow row used to own. */
export function ProfileSectionTitle({ children, after = 0, color, style }: { children: string; after?: number; color?: string; style?: CSSProperties }) {
  return <h3 data-profile-section-title="" style={{ ...SECTION_TITLE, margin: 0, marginTop: SECTION_TITLE_GAP, marginBottom: after, ...(color ? { color } : {}), ...style }}>{children}</h3>;
}
