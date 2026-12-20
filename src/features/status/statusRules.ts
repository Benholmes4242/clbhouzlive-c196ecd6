/** Brief 227 — pure rules for the status marks. Copy is the signed-off mock's. */
import { monthYear } from '@/features/honours/honourRules';
import type { MemberStatus, StatusTier } from '@/features/honours/statusTypes';

export type StatusKind = 'gold' | 'silver' | 'bronze';
export const STATUS_TIERS: StatusTier[] = ['top1', 'top5', 'top10'];
const KIND: Record<StatusTier, StatusKind> = { top1: 'gold', top5: 'silver', top10: 'bronze' };
const PCT: Record<StatusTier, string> = { top1: '1%', top5: '5%', top10: '10%' };
const RANK: Record<StatusTier, number> = { top1: 3, top5: 2, top10: 1 };
/** The rim's mid stop, at the mock's .45, for the at-risk edge. */
const EDGE: Record<StatusTier, string> = { top1: 'rgba(184,137,47,.45)', top5: 'rgba(142,153,168,.45)', top10: 'rgba(169,104,58,.45)' };
/** The foil's mid stop, at the mock's .22, for the earned glow. */
const GLOW: Record<StatusTier, string> = { top1: 'rgba(214,168,75,.22)', top5: 'rgba(174,183,195,.22)', top10: 'rgba(192,125,76,.22)' };

export const isStatusTier = (value: unknown): value is StatusTier => value === 'top1' || value === 'top5' || value === 'top10';
export const statusKind = (tier: StatusTier): StatusKind => KIND[tier];
export const statusPct = (tier: StatusTier, sent?: string | null): string => sent || PCT[tier];
export const statusEdge = (tier: StatusTier): string => EDGE[tier];
export const statusGlow = (tier: StatusTier): string => GLOW[tier];
export const statusBestFirst = <T extends { tier: StatusTier }>(events: T[]): T[] =>
  events.map((event, i) => ({ event, i })).sort((a, b) => RANK[b.event.tier] - RANK[a.event.tier] || a.i - b.i).map((x) => x.event);

/** The hero line and the sheet exist only for a ranked, visible member who holds a tier. */
export const holdsTier = (s: MemberStatus | null | undefined): s is MemberStatus & { tier: StatusTier } =>
  !!s && s.visible !== false && s.ranked !== false && isStatusTier(s.tier);

export const poolLabel = (s: { pool_label?: string | null }): string => s.pool_label || 'members';
export const pronoun = (label: string | null | undefined): 'him' | 'her' | 'them' => (label === 'men' ? 'him' : label === 'women' ? 'her' : 'them');
export const heroLineText = (s: { tier: StatusTier; pct?: string | null; pool_label?: string | null }): string =>
  `Top ${statusPct(s.tier, s.pct)} of ${poolLabel(s)} on clbhouz`;
export const sheetTitle = (s: { tier: StatusTier; pct?: string | null }, own: boolean): string =>
  `${own ? "You're Top" : 'Top'} ${statusPct(s.tier, s.pct)}`;
export const lineText = (s: MemberStatus, tier: StatusTier): string => s.lines?.[`${tier}_text` as const] ?? '';
export const shareLine = heroLineText;

export function ordinal(n: number): string {
  const v = Math.abs(Math.trunc(n)) % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][v % 10] ?? 'th'}`;
}

/** A gap or margin is a distance: one decimal, never signed. */
export const distance = (n: number | null | undefined): string => (n == null || !Number.isFinite(Number(n)) ? '' : Math.abs(Number(n)).toFixed(1));

export type NextLineState = 'a' | 'b' | 'c' | 'd' | 'e';
/** The card's one state, in the brief's order. null = not rendered (f). */
export function nextLineState(s: MemberStatus | null | undefined): NextLineState | null {
  if (!s || s.visible === false || s.ranked === false || s.own === false) return null;
  if (s.pool_live === false) return 'a';
  if (s.at_risk === true && isStatusTier(s.tier)) return 'b';
  if (s.tier === 'top1') return 'c';
  if (s.tier === 'top5' || s.tier === 'top10') return 'd';
  return 'e';
}

export const SCALE_LEFT = 8;
export const SCALE_RIGHT = 92;
/** Not in yet: nothing is held, so there is no left line to measure from. */
export const SCALE_UNHELD = 30;
/** The "you" dot, by index between the held line and the next, kept inside the two ticks. */
export function scalePosition(index: number | null | undefined, held: number | null | undefined, next: number | null | undefined): number {
  const i = Number(index), h = Number(held), n = Number(next);
  if (index == null || held == null || next == null || !Number.isFinite(i) || !Number.isFinite(h) || !Number.isFinite(n) || n === h) return SCALE_LEFT;
  const t = Math.max(0, Math.min(1, (i - h) / (n - h)));
  return SCALE_LEFT + t * (SCALE_RIGHT - SCALE_LEFT);
}
export const poolBar = (count: number | null | undefined, min: number | null | undefined): string => {
  const c = Number(count) || 0, m = Number(min) || 0;
  return `${m > 0 ? Math.round(Math.max(0, Math.min(1, c / m)) * 100) : 0}%`;
};

export const RISK_BODY = 'You keep it while your index is inside the line. A high counting round, or someone passing you, and it goes. It comes back the moment you are inside again.';
export const SOURCE_LINE = "Lines move as members join and handicaps change, and are checked four times a day. Men and women are ranked separately. Pros aren't ranked.";
export const rankLine = (s: MemberStatus): string => `${s.rank_text ?? ''} of ${s.pool_size ?? ''} ${poolLabel(s)}`;
export const sinceText = (iso: string | null | undefined): string => monthYear(iso);

export const STATUS_NEXT_LINK = '/profile?tab=handicap&status=next';
