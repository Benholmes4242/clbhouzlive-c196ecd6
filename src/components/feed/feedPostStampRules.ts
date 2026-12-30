/** Brief 277 — a Top 100 stamp on the review post that earned it (feed_stamp_options.html, option C).
 *  get_top100_post_stamps answers only for a member's FIRST review post of a Top 100 course that the viewer
 *  may see; the list is the regional one where the course has one, else Global. */
import { stampMonth } from '@/components/courses/top100/top100PassportRules';
import { honourParam } from '@/features/honours/honourRules';

export interface FeedPostStamp {
  post_id: string;
  course_id: string;
  list_slug: string;
  logo_url: string | null;
  ordinal: number;
  date: string | null;
  rare: boolean;
}

/** The same list names as the Top 100 tab. */
export const STAMP_LIST_LABEL: Record<string, string> = { global: 'Global', 'gb-i': 'GB&I', europe: 'Europe', usa: 'USA' };

export function stampOrdinal(n: number): string {
  const mod = n % 100;
  const suffix = mod >= 11 && mod <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th';
  return `${n}${suffix}`;
}

/** Only rows the read could have produced: a post id, a course, a known list and a number of 1 or more. */
export function readPostStamps(raw: unknown): FeedPostStamp[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((r): r is FeedPostStamp => !!r && typeof r === 'object'
    && typeof (r as FeedPostStamp).post_id === 'string' && typeof (r as FeedPostStamp).course_id === 'string'
    && typeof (r as FeedPostStamp).list_slug === 'string' && !!STAMP_LIST_LABEL[(r as FeedPostStamp).list_slug]
    && Number.isInteger((r as FeedPostStamp).ordinal) && (r as FeedPostStamp).ordinal >= 1)
    .map(r => ({ ...r, logo_url: typeof r.logo_url === 'string' && r.logo_url ? r.logo_url : null, date: typeof r.date === 'string' ? r.date : null, rare: r.rare === true }));
}

/** "Max earned a stamp" — the first word of the name; "You earned a stamp" on your own post. */
export function stampTitle(displayName: string | null | undefined, own: boolean): string {
  if (own) return STAMP_COPY.you;
  const first = (displayName ?? '').trim().split(/\s+/)[0];
  return first ? STAMP_COPY.them(first) : STAMP_COPY.someone;
}

/** Brief 280: the member's count, never the course's rank. "Their 22nd GB&I Top 100 course"; on your own post
 *  "Your 22nd GB&I Top 100 course". Rarity shows in the passport only, never on the feed, so `rare` is not read. */
export function stampSub(stamp: Pick<FeedPostStamp, 'ordinal' | 'list_slug'>, own = false): string {
  const label = STAMP_LIST_LABEL[stamp.list_slug] ?? STAMP_LIST_LABEL.global;
  return STAMP_COPY.line(own ? 'Your' : 'Their', stampOrdinal(stamp.ordinal), label);
}

/** "DEC 2026", the month the stamp was earned. */
export const stampCaption = (date: string | null | undefined): string | null => stampMonth(date);

/** Your own passport opens on your profile; anyone else's on theirs. */
export function stampPassportHref(slug: string, authorId: string, own: boolean): string {
  const honour = honourParam('top100', slug);
  return own ? `/profile?tab=overview&honour=${honour}` : `/profile/${authorId}?tab=overview&honour=${honour}`;
}

/** Session memory: a stamp swings onto its pin once, the first time its post comes into view. */
const pressed = new Set<string>();
export const stampPressed = (postId: string): boolean => pressed.has(postId);
export const markStampPressed = (postId: string): void => { pressed.add(postId); };
export const resetStampPressedForTests = (): void => { pressed.clear(); };

export const STAMP_COPY = {
  you: 'You earned a stamp',
  them: (first: string) => `${first} earned a stamp`,
  someone: 'A stamp earned',
  line: (whose: 'Your' | 'Their', ordinal: string, label: string) => `${whose} ${ordinal} ${label} Top 100 course`,
  open: 'Passport ›',
  openLabel: (label: string) => `Open the ${label} passport`,
} as const;
