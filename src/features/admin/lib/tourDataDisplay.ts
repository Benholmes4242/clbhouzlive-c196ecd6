/**
 * BRIEF_CONTENT_DESK Stage 4 — display helpers for the Tour data section.
 * Pure, so the rules the brief states are unit-tested.
 */
import { isRetiredTour } from '@/features/tourhub/constants/tourMap';

/**
 * Shared name key for Rankings and the player directory: strips diacritics,
 * curly to straight apostrophes, hyphens as spaces, collapsed, lowercased.
 */
export function matchKey(name: string | null | undefined): string {
  return (name ?? '')
    .normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/\u2019/g, "'").replace(/-/g, ' ')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}

export function nameTokens(name: string | null | undefined): string[] {
  return matchKey(name).split(' ').filter(Boolean);
}

/** Hand-marked duplicate rows, e.g. "Eugenio-DUP Chacarra-DUP". */
export function isDupName(name: string | null | undefined): boolean {
  return /-dup\b/i.test(name ?? '');
}

/** Both have 2+ tokens and every token of the shorter list is in the other. */
export function wordsMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  const ta = nameTokens(a);
  const tb = nameTokens(b);
  if (ta.length < 2 || tb.length < 2) return false;
  const [short, long] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  return short.every((tk) => long.includes(tk));
}

/** Any all-caps word of 2+ letters becomes title case; mixed case stays. */
export function normaliseRankingName(name: string | null | undefined): string {
  if (!name) return '';
  return name.replace(/\p{L}[\p{L}'’-]*/gu, (word) => {
    const letters = word.replace(/[^\p{L}]/gu, '');
    if (letters.length < 2 || letters !== letters.toUpperCase() || letters === letters.toLowerCase()) return word;
    const cased = word
      .toLowerCase()
      .replace(/(^|['’-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
    // CONTENT_V3_3: "MCILROY" -> "McIlroy" (4+ letters); no Mac rule.
    return letters.length >= 4 && cased.startsWith('Mc') ? `Mc${cased.charAt(2).toUpperCase()}${cased.slice(3)}` : cased;
  });
}

const RANKING_TOUR: Record<string, string> = { euro: 'DP World', lpga: 'LPGA', pgad: 'Americas', champ: 'Champions' };
export function rankingTourLabel(code: string): string {
  return RANKING_TOUR[code] ?? code.toUpperCase();
}

/** One decimal, thousands separators: 3713.9 → "3,713.9". */
export function formatPoints(p: number | null | undefined): string {
  if (p == null || !Number.isFinite(Number(p))) return '-';
  return Number(p).toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** by_tour may arrive as {code: n} or [{tour_code|code, n|count|rows}]. */
export function byTourEntries(raw: unknown): { code: string; n: number }[] {
  if (Array.isArray(raw)) {
    return raw
      .map((r: any) => ({ code: String(r?.tour_code ?? r?.code ?? r?.tour ?? ''), n: Number(r?.n ?? r?.count ?? r?.rows ?? 0) }))
      .filter((r) => r.code && !isRetiredTour(r.code));
  }
  if (raw && typeof raw === 'object') {
    return Object.entries(raw as Record<string, unknown>).filter(([code]) => !isRetiredTour(code)).map(([code, n]) => ({ code, n: Number(n) || 0 }));
  }
  return [];
}

export const minutesSince = (iso: string | null | undefined, now = Date.now()) =>
  iso ? (now - new Date(iso).getTime()) / 60_000 : Infinity;

/**
 * Feeds header copy. A single feed reads "1 needs a run"; two or more read
 * "3 need a run". Failures outrun the count, and nothing pending reads
 * "All running".
 */
export function feedsHeadline(failures: number, needs: number): { text: string; tone: 'danger' | 'warn' | 'ok' } {
  if (failures > 0) return { text: `${failures} failed in 24 h`, tone: 'danger' };
  if (needs > 0) return { text: `${needs} ${needs === 1 ? 'needs' : 'need'} a run`, tone: 'warn' };
  return { text: 'All running', tone: 'ok' };
}

/* ── Brief 211: per-tour freshness, judged by the server ──
 * get_admin_feeds_health()->'rankings' carries `freshness` (one entry per
 * tour: tour, season, last_fetch, hours_since, limit_hours, stale) and
 * `stale_tours`. The limits and which tours count are the server's; nothing
 * here re-derives staleness from a timestamp. The Command centre's Tours
 * cell and the Tour data "Season rankings" row both read this one result. */
export interface RankingFreshnessEntry { tour: string; hoursSince: number | null }
export interface RankingsFreshness { total: number; fresh: number; staleCount: number; stale: RankingFreshnessEntry[] }

/** null when the server sent no freshness list (nothing to judge). */
export function rankingsFreshness(rankings: unknown): RankingsFreshness | null {
  const rk = rankings as { freshness?: unknown; stale_tours?: unknown } | null | undefined;
  if (!rk || !Array.isArray(rk.freshness)) return null;
  const list = rk.freshness as { tour?: unknown; hours_since?: unknown; stale?: unknown }[];
  const stale = list
    .filter((f) => f?.stale === true)
    .map((f) => ({ tour: String(f.tour ?? ''), hoursSince: f.hours_since == null || !Number.isFinite(Number(f.hours_since)) ? null : Number(f.hours_since) }));
  const counted = Number(rk.stale_tours);
  const staleCount = Number.isFinite(counted) && rk.stale_tours != null ? counted : stale.length;
  return { total: list.length, fresh: Math.max(0, list.length - staleCount), staleCount, stale };
}

/** "DP World not fetched for 31 hours" / "… for 3 days" / "DP World, LPGA not fetched on schedule". */
export function staleToursLine(stale: RankingFreshnessEntry[]): string {
  if (stale.length === 0) return '';
  const names = stale.map((s) => rankingTourLabel(s.tour)).join(', ');
  const h = stale[0].hoursSince;
  if (stale.length > 1 || h == null) return `${names} not fetched on schedule`;
  return h < 48 ? `${names} not fetched for ${Math.floor(h)} hours` : `${names} not fetched for ${Math.floor(h / 24)} days`;
}
