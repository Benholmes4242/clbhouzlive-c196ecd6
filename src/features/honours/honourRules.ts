/** Brief 225 — every honours wording and ordering rule, in one pure module so
 *  the section, the sheets, the earned moment and the Activity row cannot
 *  disagree. No threshold is written here: they arrive with each payload. */
import { MEDAL_BRONZE, MEDAL_GOLD, MEDAL_SILVER } from '@/lib/tokens/medals';
import type { HonourCrown, HonourItem, HonourRow, HonourTier, UnseenHonour } from './honourTypes';

export const TIERS: HonourTier[] = ['bronze', 'silver', 'gold'];
const TIER_RANK: Record<HonourTier, number> = { bronze: 1, silver: 2, gold: 3 };
export const tierRank = (tier: HonourTier | null | undefined): number => (tier ? TIER_RANK[tier] ?? 0 : 0);
export const tierName = (tier: HonourTier): string => tier[0].toUpperCase() + tier.slice(1);
export const tierTone = (tier: HonourTier): string => (tier === 'gold' ? MEDAL_GOLD : tier === 'silver' ? MEDAL_SILVER : MEDAL_BRONZE);
/** The not-connected tiles' flat tone. */
export const LOCKED_TONE = 'rgba(248,250,252,0.28)';

/** The fixed order inside a tier (Brief 225 §3.1). */
export const HONOUR_ORDER = [
  'course_records', 'crowns', 'course_regular', 'courses_played',
  'top100:global', 'top100:gb-i', 'top100:europe', 'top100:usa',
  'courses_rated', 'hole_photos', 'holes_in_one', 'albatrosses', 'eagles',
] as const;

export const honourKey = (row: { kind: string; scope_key?: string | null }): string =>
  row.kind === 'top100' ? `top100:${row.scope_key || 'global'}` : row.kind;
const orderOf = (row: { kind: string; scope_key?: string | null }): number => {
  const at = (HONOUR_ORDER as readonly string[]).indexOf(honourKey(row));
  return at < 0 ? HONOUR_ORDER.length : at;
};

/** Earned tiles only: gold, then silver, then bronze; the fixed order within. */
export function earnedInOrder(rows: HonourRow[]): HonourRow[] {
  return rows.filter((row) => row.tier != null)
    .sort((a, b) => tierRank(b.tier) - tierRank(a.tier) || orderOf(a) - orderOf(b));
}

export interface ClosestRow { row: HonourRow; value: number; nextAt: number; nextTier: HonourTier; gap: number }

const asClosest = (row: HonourRow): ClosestRow | null => {
  const nextAt = Number(row.next_at);
  if (!(nextAt > 0) || !row.next_tier) return null;
  const value = Number(row.value) || 0;
  return { row, value, nextAt, nextTier: row.next_tier, gap: Math.max(0, nextAt - value) };
};

/** Up to three: value / next_at descending, then the smaller gap first. */
export function closestNext(rows: HonourRow[], limit = 3): ClosestRow[] {
  return rows.map(asClosest)
    .filter((c): c is ClosestRow => c != null && c.value > 0)
    .sort((a, b) => b.value / b.nextAt - a.value / a.nextAt || a.gap - b.gap || orderOf(a.row) - orderOf(b.row))
    .slice(0, limit);
}

/** Nothing earned yet: fewer than three candidates are filled, in this order,
 *  from the member's own rows at their first threshold. A fill kind the
 *  payload does not carry has no threshold to show, so it is left out. */
export const CLOSEST_FILL = ['courses_played', 'courses_rated', 'hole_photos'] as const;
export function closestNextWithFill(rows: HonourRow[], limit = 3): ClosestRow[] {
  const out = closestNext(rows, limit);
  for (const kind of CLOSEST_FILL) {
    if (out.length >= limit) break;
    if (out.some((c) => c.row.kind === kind)) continue;
    const row = rows.find((r) => r.kind === kind);
    if (!row) continue;
    const nextAt = Number(row.next_at ?? row.bronze);
    if (!(nextAt > 0)) continue;
    const value = Number(row.value) || 0;
    out.push({ row, value, nextAt, nextTier: row.next_tier ?? 'bronze', gap: Math.max(0, nextAt - value) });
  }
  return out;
}

/** Brief 235: a Top 100 list not yet earned, under the grid on your own profile. */
export function top100ListLine(value: number, bronze: number): string {
  const v = Number(value) || 0;
  return v > 0 ? `${v} of ${bronze} · ${Math.max(0, bronze - v)} to bronze` : `0 of ${bronze} · none yet`;
}
/** Brief 237: one row of the Top 100 lists block, earned or not. Figures come
 *  from the read; null when an unearned list carries no first step. */
export interface Top100ListRow { tier: HonourTier; locked: boolean; line: string; bar: string }
export function top100ListRow(p: { value: number; tier: string | null; bronze: number | null; next_tier?: string | null; next_at?: number | null }): Top100ListRow | null {
  const value = Number(p.value) || 0;
  if (p.tier == null) {
    const bronze = Number(p.bronze);
    if (!(bronze > 0)) return null;
    return { tier: 'bronze', locked: true, line: top100ListLine(value, bronze), bar: barWidth(value, bronze) };
  }
  const tier = p.tier as HonourTier;
  const nextAt = Number(p.next_at);
  if (p.next_tier && nextAt > 0) {
    return { tier, locked: false, line: `${value} of ${nextAt} · ${Math.max(0, nextAt - value)} to ${p.next_tier}`, bar: barWidth(value, nextAt) };
  }
  return { tier, locked: false, line: `${value} · ${tier}`, bar: barWidth(1, 1) };
}
export const closestLine = (c: ClosestRow): string => `${c.value} of ${c.nextAt} · ${c.gap} to ${c.nextTier}`;
export const fraction = (value: number, of: number): number => (of > 0 ? Math.max(0, Math.min(1, value / of)) : 0);
/** A progress bar's fill, as a CSS width. */
export const barWidth = (value: number, of: number): string => `${Math.round(fraction(value, of) * 100)}%`; // honours-threshold-guard: a percentage, not a tier

/* ------------------------------------------------------------------ units */
const UNITS: Record<string, [string, string]> = {
  courses_played: ['course', 'courses'],
  top100: ['course', 'courses'],
  courses_rated: ['course', 'courses'],
  hole_photos: ['photo', 'photos'],
  eagles: ['eagle', 'eagles'],
  holes_in_one: ['hole in one', 'holes in one'],
  albatrosses: ['albatross', 'albatrosses'],
  course_records: ['record', 'records'],
  crowns: ['crown', 'crowns'],
  course_regular: ['course', 'courses'],
};
export function unit(kind: string, n: number): string {
  const pair = UNITS[kind] ?? ['', ''];
  return Number(n) === 1 ? pair[0] : pair[1];
}
const counted = (kind: string, n: number): string => `${n} ${unit(kind, n)}`.trim();

/** How many courses a Top 100 list holds: the "of 100" in the sheet's sub. */
const TOP100_LIST_SIZE = 100; // honours-threshold-guard: list length, not a tier

/* ------------------------------------------------------------ sheet header */
export function sheetSub(d: { kind: string; tier: HonourTier | null; value: number; total_items?: number | null }): string {
  const lead = d.tier ? tierName(d.tier) : 'Not yet earned';
  const value = Number(d.value) || 0;
  if (d.kind === 'top100') return `${lead} · ${value} of ${TOP100_LIST_SIZE}`;
  if (d.kind === 'crowns') {
    const courses = Number(d.total_items) || 0;
    return `${lead} · ${counted('crowns', value)} at ${courses} ${courses === 1 ? 'course' : 'courses'}`;
  }
  if (d.kind === 'albatrosses') return `${lead} · ${value}`;
  return `${lead} · ${counted(d.kind, value)}`;
}

export const thresholdLine = (kind: string, threshold: number): string => counted(kind, threshold);

/* ------------------------------------------------------------------ rarity */
export function rarityLine(d: { tier: HonourTier | null; holders: number | null; rarity_pct: number | null }): string | null {
  if (!d.tier) return null;
  const holders = d.holders == null ? null : Number(d.holders);
  if (holders != null && holders > 0 && holders <= 10) return `Held by ${holders} ${holders === 1 ? 'member' : 'members'}`;
  if (d.rarity_pct == null) return null;
  const pct = Number(d.rarity_pct);
  if (!Number.isFinite(pct)) return null;
  const held = d.tier === 'gold' ? 'hold gold' : `hold ${d.tier} or better`;
  if (pct < 1) return `Fewer than 1% of members ${held}`;
  return `${Math.round(pct)}% of members ${held}`;
}

/* Brief 225 rulings, 20 Dec 2026: what a kind's sheet leaves out, for anyone. */
/** Ruling 3: Albatross has one tier; the header "Gold · 1" carries it, so no tier rows. */
export const showsTierRows = (kind: string): boolean => kind !== 'albatrosses';
/** Ruling 4: Course regular is held, not built up: no progress block even with a next threshold. */
export const showsProgress = (kind: string): boolean => kind !== 'course_regular';
/** Ruling 5: Crowns, Course records and Course regular carry the explainer only. */
export const showsRarity = (kind: string): boolean => kind !== 'crowns' && kind !== 'course_records' && kind !== 'course_regular';

export function explainer(kind: string, own: boolean): string | null {
  switch (kind) {
    case 'courses_played':
      /* Ruling 6 (20 Dec 2026): a visitor's Courses played sheet carries no explainer. */
      return own ? "A course counts once it's on your handicap record, or once you've rated or ticked it." : null;
    case 'top100':
      return 'Each of the four lists is its own honour: World, GB&I, Europe and USA.';
    case 'crowns':
      return 'A crown is the all-time best at a course for birdies, eagles, aces, albatrosses, Stableford or best round against your handicap. Only courses at least 5 members have played count. Course records sit in their own honour.';
    case 'course_records':
      return "The lowest gross score anyone on clbhouz has posted at the course. Only courses at least 5 members have played count. Women's records are kept separately.";
    case 'course_regular':
      return `${own ? "You're" : "They're"} the regular at a course when ${own ? "you've" : "they've"} played it more than anyone in the last 90 days, at least 3 rounds. A tie holds nothing. It moves as the 90 days roll on.`;
    case 'albatrosses':
      return 'One tier only. The first albatross is gold.';
    default:
      return null;
  }
}

export function listEyebrow(kind: string, own: boolean): string {
  if (kind === 'crowns') return own ? 'Crowns you hold' : 'Crowns held';
  if (kind === 'course_records') return own ? 'Records you hold' : 'Records held';
  if (kind === 'course_regular') return own ? "Where you're the regular" : "Where they're the regular";
  if (kind === 'albatrosses') return own ? 'Yours' : 'Theirs';
  return 'Latest';
}

/* ------------------------------------------------------------------- dates */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** A date-only value is that calendar day; a timestamp is read in London. */
function dateParts(iso: string | null | undefined): { d: number; m: number; y: number } | null {
  if (!iso) return null;
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (plain) return { y: Number(plain[1]), m: Number(plain[2]) - 1, d: Number(plain[3]) };
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { d: get('day'), m: get('month') - 1, y: get('year') };
}
/** "12 Dec", with the year when it is not this year. */
export function shortDate(iso: string | null | undefined, now: Date = new Date()): string {
  const p = dateParts(iso);
  if (!p) return '';
  const thisYear = dateParts(now.toISOString())?.y;
  return `${p.d} ${MONTHS[p.m]}${p.y === thisYear ? '' : ` ${p.y}`}`;
}
/** "3 Aug 2025". */
export function fullDate(iso: string | null | undefined): string {
  const p = dateParts(iso);
  return p ? `${p.d} ${MONTHS[p.m]} ${p.y}` : '';
}
/** "Jun 2023". */
export function monthYear(iso: string | null | undefined): string {
  const p = dateParts(iso);
  return p ? `${MONTHS[p.m]} ${p.y}` : '';
}

/* ------------------------------------------------------------------ crowns */
const CROWN_NAMES: Array<[string, string]> = [
  ['best_score_diff', 'Best round'],
  ['most_birdies', 'Most birdies'],
  ['best_stableford', 'Best Stableford'],
  ['most_eagles', 'Most eagles'],
  ['most_aces', 'Most aces'],
  ['most_albatrosses', 'Most albatrosses'],
];
/** Women's variants carry the same names. */
export function crownName(category: string): string {
  const key = String(category ?? '').toLowerCase();
  return CROWN_NAMES.find(([stem]) => key.includes(stem))?.[1] ?? '';
}
const isBestRound = (category: string): boolean => String(category ?? '').toLowerCase().includes('best_score_diff');
/** Best round is a differential against handicap: one decimal, a negative shown like a plus handicap. */
export function crownValue(crown: HonourCrown): string {
  if (crown.value == null) return '';
  const n = Number(crown.value);
  if (!isBestRound(crown.category)) return String(n);
  return n < 0 ? `+${Math.abs(n).toFixed(1)}` : n.toFixed(1);
}
export function crownsLine(crowns: HonourCrown[] | null | undefined): string {
  return (crowns ?? []).map((c) => [crownName(c.category), crownValue(c)].filter(Boolean).join(' · ')).filter(Boolean).join(' · ');
}

/* ------------------------------------------------------------------- items */
export function itemSub(kind: string, item: HonourItem): string {
  switch (kind) {
    case 'top100': return [item.rank != null ? `No. ${item.rank}` : '', item.how ?? ''].filter(Boolean).join(' · ');
    case 'hole_photos': return item.hole_no != null ? `Hole ${item.hole_no}${item.how === 'pending' ? ' · awaiting check' : ''}` : item.how === 'pending' ? 'Awaiting check' : '';
    case 'eagles': { const n = Number(item.count) || 1; return `${n} ${n === 1 ? 'eagle' : 'eagles'} in the round`; }
    case 'holes_in_one': return 'Hole in one';
    case 'albatrosses': return 'Albatross';
    case 'course_records': return [item.value != null ? String(item.value) : '', fullDate(item.date)].filter(Boolean).join(' · ');
    case 'crowns': return crownsLine(item.crowns);
    case 'course_regular': { const n = Number(item.rounds) || 0; return `${n} ${n === 1 ? 'round' : 'rounds'} in 90 days`; }
    default: return item.region ?? '';
  }
}
export function itemRight(kind: string, item: HonourItem, now: Date = new Date()): string {
  switch (kind) {
    case 'course_records': { const n = item.members_at_course; return n == null ? '' : `${n} ${Number(n) === 1 ? 'member' : 'members'}`; }
    case 'crowns': return String(item.count ?? item.crowns?.length ?? '');
    case 'course_regular': return item.next_best == null ? '' : `next: ${item.next_best}`;
    default: return shortDate(item.date, now);
  }
}

export function seeAllLabel(kind: string, total: number): string {
  if (kind === 'top100') return 'See the list';
  if (kind === 'crowns') return `See all ${total} ${total === 1 ? 'course' : 'courses'}`;
  return `See all ${counted(kind, total)}`;
}

/* ------------------------------------------------------------ earned moment */
export const earnedTitle = (e: { tier: HonourTier; label: string }): string => `${tierName(e.tier)} · ${e.label}`;
export function earnedBody(e: Pick<UnseenHonour, 'kind' | 'tier' | 'value' | 'next_tier' | 'next_at'>): string {
  if (e.kind === 'albatrosses') return 'Your first albatross.';
  const lead = `${counted(e.kind, Number(e.value) || 0)}.`;
  if (e.tier === 'gold' || !e.next_tier || e.next_at == null) return `${lead} That's the top tier.`;
  return `${lead} ${tierName(e.next_tier)} is at ${e.next_at}.`;
}
export const shareText = (e: { tier: HonourTier; label: string }): string => `${earnedTitle(e)} on clbhouz`;
/** Best tier first; the server's order holds within a tier. */
export function bestFirst<T extends { tier: HonourTier }>(events: T[]): T[] {
  return events.map((event, at) => ({ event, at }))
    .sort((a, b) => tierRank(b.event.tier) - tierRank(a.event.tier) || a.at - b.at)
    .map((x) => x.event);
}

/* --------------------------------------------------------------- deep link */
export interface HonourTarget { kind: string; scope: string }
/** `?honour={kind}` or `?honour=top100:{scope}`. */
export function parseHonourParam(raw: string | null | undefined): HonourTarget | null {
  if (!raw) return null;
  const [kind, scope = ''] = raw.split(':');
  if (!/^[a-z0-9_]+$/.test(kind) || !/^[a-z0-9-]*$/.test(scope)) return null;
  return { kind, scope };
}
export const honourParam = (kind: string, scope?: string | null): string => (scope ? `${kind}:${scope}` : kind);
export const honourProfileLink = (kind: string, scope?: string | null): string =>
  `/profile?tab=overview&honour=${honourParam(kind, scope)}`;
export const HONOURS_SECTION_LINK = '/profile?tab=overview&honours=1';
