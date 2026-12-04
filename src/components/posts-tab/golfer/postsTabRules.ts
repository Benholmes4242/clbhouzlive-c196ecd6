/**
 * Brief 99 — the golfer Posts tab's pure rules: one kind per post, the chip
 * list, the section-head sentence, month labels and card date labels.
 * No reads, no DOM. Pinned by src/test/profile99.test.tsx.
 */
import type { FeedPost } from '@/components/media-system/types/media';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { formatRatingValue } from '@/utils/formatters';
import {
  formatDayMonthYearShortGB, formatMonthYearLongGB, formatWeekdayDayMonthShortGB, formatWeekdayShortGB,
} from '@/i18n/format';

export type PostKind = 'round' | 'review' | 'top10' | 'video' | 'photo' | 'text';
export type PostChip = 'all' | 'round' | 'photo' | 'video' | 'review' | 'top10';
type KindPost = Pick<FeedPost, 'id' | 'isReview' | 'review' | 'postType' | 'mediaItems'>;
type ScoreIds = Pick<Map<string, string>, 'has'> | undefined | null;

/** Exactly one kind per post, in the brief's precedence. */
export function kindOf(post: KindPost, postScoreIdMap?: ScoreIds): PostKind {
  if (postScoreIdMap?.has(post.id) || post.postType === 'round') return 'round';
  if (post.isReview && post.review) return 'review';
  if (post.postType === 'top_ten') return 'top10';
  const first = post.mediaItems?.[0];
  if (first?.type === 'video') return 'video';
  if (first?.type === 'image') return 'photo';
  return 'text';
}

export const CHIP_ORDER: readonly Exclude<PostChip, 'all'>[] = ['round', 'photo', 'video', 'review', 'top10'];

/** All, then each kind present among the loaded posts, in chip order. Text has no chip. */
export function chipsFor(posts: KindPost[], postScoreIdMap?: ScoreIds): PostChip[] {
  const present = new Set(posts.map((p) => kindOf(p, postScoreIdMap)));
  return ['all', ...CHIP_ORDER.filter((k) => present.has(k))];
}

export const KIND_SINGULAR: Record<Exclude<PostChip, 'all'>, string> = {
  round: 'round', photo: 'photo', video: 'video', review: 'review', top10: 'Top 10 post',
};
export const KIND_PLURAL: Record<Exclude<PostChip, 'all'>, string> = {
  round: 'rounds', photo: 'photos', video: 'videos', review: 'reviews', top10: 'Top 10 posts',
};
export const CHIP_LABEL: Record<PostChip, string> = {
  all: 'All', round: 'Rounds', photo: 'Photos', video: 'Videos', review: 'Reviews', top10: 'Top 10',
};

const DAY = 86_400_000;
const toDate = (d: string | Date) => (d instanceof Date ? d : new Date(d));
const monthKey = (d: Date) => d.getFullYear() * 12 + d.getMonth();

/** "December" in the current year, "June 2025" otherwise. */
export function monthLabel(date: string | Date, today: Date = new Date()): string {
  const d = toDate(date);
  const full = formatMonthYearLongGB(d);
  return d.getFullYear() === today.getFullYear() ? full.replace(/\s*\d{4}$/, '') : full;
}

/** A month's count is final once an older post is loaded or no page remains. */
export function monthComplete(month: string | Date, posts: Pick<FeedPost, 'createdAt'>[], hasNextPage: boolean): boolean {
  if (!hasNextPage) return true;
  const key = monthKey(toDate(month));
  return posts.some((p) => monthKey(toDate(p.createdAt)) < key);
}

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** Today, Yesterday, "Fri 28 Nov" this year, "Sat 14 Jun 2025" before. */
export function dateLabel(date: string | Date, today: Date = new Date()): string {
  const d = toDate(date);
  if (sameDay(d, today)) return 'Today';
  const y = new Date(today); y.setDate(today.getDate() - 1);
  if (sameDay(d, y)) return 'Yesterday';
  if (d.getFullYear() === today.getFullYear()) return formatWeekdayDayMonthShortGB(d);
  return `${formatWeekdayShortGB(d)} ${formatDayMonthYearShortGB(d)}`;
}

export interface TitleInput {
  chip: PostChip;
  /** Loaded, visible posts, newest first. */
  posts: FeedPost[];
  kindOf: (post: FeedPost) => PostKind;
  hasNextPage: boolean;
  today?: Date;
  /** Round posts: the printed gross, from the batched round read. */
  roundGross?: (post: FeedPost) => number | null;
}

const CLAUSE_ORDER: readonly Exclude<PostChip, 'all' | 'photo'>[] = ['round', 'review', 'video', 'top10'];

/** The section-head sentence. Null when the chip has nothing (callers decide). */
export function titleFor({ chip, posts, kindOf: kind, hasNextPage, today = new Date(), roundGross }: TitleInput): string | null {
  if (posts.length === 0) return null;
  if (chip === 'all') {
    const times = posts.map((p) => toDate(p.createdAt).getTime());
    const newest = Math.max(...times);
    const cutoff = today.getTime() - 30 * DAY;
    if (newest < cutoff) return `Last posted in ${monthLabel(new Date(newest), today)}`;
    const within = posts.filter((p) => toDate(p.createdAt).getTime() >= cutoff);
    const n = within.length;
    const complete = !hasNextPage || times.some((t) => t < cutoff);
    if (!complete) return `${n}+ posts in the last 30 days`;
    const base = `${n} post${n === 1 ? '' : 's'} in the last 30 days`;
    let best: (typeof CLAUSE_ORDER)[number] | null = null;
    let m = 0;
    for (const k of CLAUSE_ORDER) {
      const c = within.filter((p) => kind(p) === k).length;
      if (c > m) { m = c; best = k; }
    }
    // Ruling 2: one post names its kind (not photo/text); two of one kind say "both".
    if (n === 1) return best ? `${base}, a ${KIND_SINGULAR[best]}` : base;
    if (!best) return base;
    if (n === 2 && m === 2) return `${base}, both ${KIND_PLURAL[best]}`;
    return m === n ? `${base}, all ${KIND_PLURAL[best]}` : `${base}, ${m} of them ${KIND_PLURAL[best]}`;
  }
  const items = posts.filter((p) => kind(p) === chip);
  const c = items.length;
  if (c === 0) return null;
  const oldest = items.reduce((a, p) => (toDate(p.createdAt) < toDate(a.createdAt) ? p : a));
  let title = `${c} ${c === 1 ? KIND_SINGULAR[chip] : KIND_PLURAL[chip]} since ${monthLabel(oldest.createdAt, today)}`;
  if (chip === 'review' && c >= 2) {
    let top: FeedPost | null = null;
    for (const p of items) {
      const r = p.review?.rating;
      if (r == null || !Number.isFinite(Number(r))) continue;
      if (!top || Number(r) > Number(top.review!.rating) || (Number(r) === Number(top.review!.rating) && toDate(p.createdAt) > toDate(top.createdAt))) top = p;
    }
    if (top) title += `. ${shortCourseName(top.review!.courseName ?? '')} scored highest, ${formatRatingValue(Number(top.review!.rating))}`;
  }
  if (chip === 'round' && c >= 2 && roundGross) {
    const grosses = items.map(roundGross).filter((g): g is number => g != null);
    if (grosses.length) title += `, best ${Math.min(...grosses)}`;
  }
  return title;
}

/** Grid tile: to-par print, E for level. */
export function toParLabel(toPar: number): string {
  return toPar === 0 ? 'E' : toPar > 0 ? `+${toPar}` : `${toPar}`;
}
