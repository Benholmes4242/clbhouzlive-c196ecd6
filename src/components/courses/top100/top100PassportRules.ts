/** Brief 276 — passports on the Top 100 tab: the stamp on a collected card, and the collect filter. */
import type { CollectionCourse, CollectionPayload } from '@/features/top100-collection/collectionRules';
import { isRare } from '@/features/top100-collection/extrasRules';

export interface CardStamp { how: 'played' | 'rated' | 'ticked'; date: string | null; rare: boolean }
export type CollectFilter = 'all' | 'to' | 'got';

/** A handicap round and a tick both read PLAYED; a review reads REVIEWED. */
export const stampWord = (how: CardStamp['how']): string => (how === 'rated' ? 'REVIEWED' : 'PLAYED');

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/** "2025-03-14" -> "MAR 2025"; anything unreadable -> null. */
export function stampMonth(date: string | null | undefined): string | null {
  const m = /^(\d{4})-(\d{2})/.exec(date ?? '');
  if (!m) return null;
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? `${MONTHS[month - 1]} ${m[1]}` : null;
}

/** Stamps by course for the collected courses on this list; rare uses the passport's rule (under 5%, 20+ collectors). */
export function cardStamps(data: CollectionPayload | null | undefined, rarity: Record<string, number> | null | undefined, collectors: number): Map<string, CardStamp> {
  const map = new Map<string, CardStamp>();
  for (const c of data?.courses ?? []) {
    if (!c.collected || !c.how) continue;
    map.set(c.course_id, { how: c.how, date: c.date, rare: isRare(rarity?.[c.course_id], collectors) });
  }
  return map;
}

/** The filter is offered only once the member has a stamp on this list. */
export const showCollectFilter = (data: CollectionPayload | null | undefined): boolean => (data?.collected ?? 0) > 0;

export function passesCollectFilter(filter: CollectFilter, courseId: string, stamps: Map<string, CardStamp>): boolean {
  return filter === 'all' || (filter === 'got' ? stamps.has(courseId) : !stamps.has(courseId));
}

export const collectFilterEmpty = (filter: CollectFilter): string =>
  filter === 'to' ? 'Nothing left to collect on this list.' : 'No stamps on this list yet.';

/** The strip's and filter's words, kept out of the JSX. */
export const PASSPORT_COPY = {
  start: (label: string) => `Start your ${label} passport`,
  startLine: 'Play, review or tick any course on this list to collect your first stamp.',
  open: 'Open ›',
  filterLabel: 'Collect filter',
  filter: { all: 'All', to: 'To collect', got: 'Collected' } as Record<CollectFilter, string>,
} as const;

export type { CollectionCourse };
