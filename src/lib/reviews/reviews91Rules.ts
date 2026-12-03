/** Brief 91 — pure copy and display rules for the Reviews tab. No React.
 *  Spelled numbers stay in fewReviews.ts; this file only composes them. */
import { stripMentionMarkup } from '@/lib/mentions/format';
import { capitalizedRatings, spelledRatings } from './fewReviews';
import type { RaterContext } from './singleReview';

/** Prose collapses above this many words. */
export const READ_MORE_WORDS = 60;

/** The first READ_MORE_WORDS words plus an ellipsis, or null when the text fits. */
export function collapseProse(text: string | null | undefined): string | null {
  const stripped = text ? stripMentionMarkup(text) : '';
  const words = stripped.split(/\s+/).filter(Boolean);
  return words.length > READ_MORE_WORDS ? `${words.slice(0, READ_MORE_WORDS).join(' ')}…` : null;
}

export const playedHereLabel = (n: number): string =>
  `Played here ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}`;

export const coursesRatedLabel = (n: number): string => `${n} ${n === 1 ? 'course' : 'courses'} rated`;

export type MetaItem = { kind: 'text'; text: string } | { kind: 'played'; text: string };

/** Rater facts for the card's meta line. The date shows only when there is no
 *  "Played here" item: the tracked count already dates the rater's knowledge. */
export function metaParts(context: RaterContext | null | undefined): { items: MetaItem[]; showDate: boolean } {
  const items: MetaItem[] = [];
  if (context?.handicap != null) items.push({ kind: 'text', text: `${context.handicap} handicap` });
  const played = context?.roundsHere != null && context.roundsHere > 0;
  if (played) items.push({ kind: 'played', text: playedHereLabel(context!.roundsHere!) });
  if (context?.coursesRated != null) items.push({ kind: 'text', text: coursesRatedLabel(context.coursesRated) });
  return { items, showDate: !played };
}

export interface KnownPerson { name: string | null; rating: number | null }

/** Section 4D title. */
export function knownTitle(people: readonly KnownPerson[]): string {
  if (people.length === 1) {
    const [p] = people;
    const figure = p.rating != null ? ` ${p.rating.toFixed(1)}` : '';
    return `${p.name ?? 'Someone you know'} rated it${figure}`;
  }
  if (people.length === 2 && people.every((p) => p.name)) return `${people[0].name} and ${people[1].name} rated it`;
  return `${capitalizedRatings(people.length)} people you know rated it`;
}

/** Section 4E head. */
export function listHead({ preceded, count }: { preceded: boolean; count: number }): { kicker: string; title: string } {
  if (preceded) return { kicker: 'Everyone else', title: count === 1 ? 'One more review' : `${capitalizedRatings(count)} more reviews` };
  return { kicker: 'The reviews', title: count === 1 ? 'One review' : `${capitalizedRatings(count)} reviews` };
}

/** "Tralee’s"; "Woburns’"; null for a name already possessive ("Royal St George's"). */
export function possessive(name: string): string | null {
  if (/['’]s$/.test(name)) return null;
  if (/s$/.test(name)) return `${name}’`;
  return `${name}’s`;
}

/** Section 4F body, or null without a community score. */
export function ctaBody(count: number, titleName: string, score: number | null | undefined): string | null {
  if (score == null) return null;
  const figure = score.toFixed(1);
  const owner = possessive(titleName);
  const moves = owner ? `moves ${owner} ${figure}` : `moves the ${figure} at ${titleName}`;
  return `Your score joins these ${spelledRatings(count)} and ${moves}.`;
}
