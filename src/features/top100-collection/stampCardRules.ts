/** Brief 267 — the stamp sheet's wording, kept pure so it can be tested.
 *  Copy is from passport_stamp_sheet_mock.html (signed off). */
import { formatNumber } from '@/i18n/format';
import type { CardPerson, Top100CourseCard } from './useTop100Card';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_LIST: Record<string, string> = { 'gb-i': 'GB&I', global: 'Worldwide', europe: 'Europe', usa: 'USA' };

export const firstName = (name: string | null | undefined): string => (name ?? '').trim().split(/\s+/)[0] || 'Member';
export const listShortName = (slug: string): string => SHORT_LIST[slug] ?? 'Top 100';

const parse = (iso: string | null | undefined): Date | null => {
  if (!iso) return null;
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function monthYear(iso: string | null | undefined): string | null {
  const d = parse(iso);
  return d ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : null;
}

/** "today", "3 days ago", "2 weeks ago" inside eight weeks; otherwise "Oct 2026". */
export function whenLabel(iso: string | null | undefined, now: Date = new Date()): string | null {
  const d = parse(iso);
  if (!d) return null;
  const days = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  if (days < 0) return monthYear(iso);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return `${days} days ago`;
  if (days < 56) return `${Math.floor(days / 7)} weeks ago`;
  return monthYear(iso);
}

/** "went 2 weeks ago" / "went in Oct 2026". */
export function wentLabel(iso: string | null | undefined, now: Date = new Date()): string | null {
  const w = whenLabel(iso, now);
  if (!w) return null;
  return /ago$|^today$|^yesterday$/.test(w) ? `went ${w}` : `went in ${w}`;
}

export const HOW_LABEL: Record<string, string> = { played: 'Handicap round', rated: 'Reviewed', ticked: 'Ticked as played' };

/** "Alfie", "Alfie and Mark", "Alfie, Mark and Rob", "Alfie, Mark and 8 more". */
export function namesLine(people: CardPerson[], total: number): string {
  const names = people.map((p) => firstName(p.name));
  if (total <= 0 || names.length === 0) return '';
  if (total === 1) return names[0];
  if (total === 2 && names.length >= 2) return `${names[0]} and ${names[1]}`;
  if (total === 3 && names.length >= 3) return `${names[0]}, ${names[1]} and ${names[2]}`;
  return `${names[0]}, ${names[1] ?? ''} and ${total - 2} more`.replace(', ,', ',');
}

/** Faces shown: three, then a "+N" chip for the rest. */
export const faceOverflow = (total: number): number => Math.max(0, total - 3);

export function playedWithSub(source: 'review' | 'post', date: string | null, own: boolean, holderName: string): string {
  const whose = own ? 'your' : `${firstName(holderName)}'s`;
  const m = monthYear(date);
  return `From ${whose} ${source === 'review' ? 'review' : 'post'}${m ? ` · ${m}` : ''}`;
}

export interface MembersLine { title: string; sub: string; rare: boolean }

export function membersLine(card: Pick<Top100CourseCard, 'members' | 'list_collectors' | 'share_pct' | 'rare'>, slug: string): MembersLine {
  const members = Number(card.members) || 0;
  const collectors = Number(card.list_collectors) || 0;
  const list = listShortName(slug);
  if (members <= 0) return { title: 'No member has this stamp yet', sub: 'Be the first on clbhouz', rare: false };
  const title = `${formatNumber(members)} ${members === 1 ? 'member has' : 'members have'} this stamp`;
  const pct = card.share_pct != null ? Math.round(Number(card.share_pct)) : collectors > 0 ? Math.round((members * 100) / collectors) : null;
  if (card.rare) return { title, sub: `Only ${Math.max(1, pct ?? 1)}% of ${list} collectors`, rare: true };
  if (collectors > 0 && members >= collectors) return { title, sub: `Every ${list} collector`, rare: false };
  const oneIn = collectors > 0 ? Math.round(collectors / members) : 0;
  if (oneIn >= 2) return { title, sub: `1 in ${oneIn} ${list} collectors`, rare: false };
  return { title, sub: `${pct ?? 0}% of ${list} collectors`, rare: false };
}

export const statValue = (n: number | null | undefined, decimals = 0): string =>
  n == null || !Number.isFinite(Number(n)) || (decimals === 0 && Number(n) <= 0) ? '—' : Number(n).toFixed(decimals);

/** Brief 268: every way the holder has the stamp, for the sheet's How row.
 *  "Handicap round · Reviewed"; a handicap round outranks a tick; on your own
 *  stamp, no review yet reads "· Not yet reviewed". Null when there is nothing to say. */
export function waysLabel(ways: readonly string[] | null | undefined, own: boolean): string | null {
  if (!ways || ways.length === 0) return null;
  const has = (w: string) => ways.includes(w);
  const parts: string[] = [];
  if (has('played')) parts.push('Handicap round');
  else if (has('ticked')) parts.push('Ticked as played');
  if (has('rated')) parts.push('Reviewed');
  else if (own) parts.push('Not yet reviewed');
  return parts.join(' · ');
}
