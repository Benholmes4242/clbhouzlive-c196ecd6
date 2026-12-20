/** AC2 owns fold grouping, the Best line and open ordering. Row presentation
 * stays with LedgerRow/ActivityRoundContent; no reads happen here. Feed order
 * is newest-first, so index 0 is "the newest". */
import { activityRoundId, type ActivityRoundSummary } from './hooks/useActivityRoundSummaries';
import type { ActivityFeedRowV2 } from './hooks/useActivityFeedV2';
import { shortCourseName } from '@/lib/courses/shortCourseName';

export type FoldSegment =
  | { kind: 'row'; row: ActivityFeedRowV2 }
  | { kind: 'fold'; rows: ActivityFeedRowV2[] };

/** Read round rows only — unread rounds never fold (AC2 §1). */
export function foldableRounds(rows: ActivityFeedRowV2[], foldEnabled: boolean): ActivityFeedRowV2[] {
  if (!foldEnabled) return [];
  return rows.filter((r) => r.is_read && activityRoundId(r) !== null);
}

/** 3+ foldable rounds collapse into one segment at the newest's position;
 * every other row keeps its place. */
export function segmentRows(rows: ActivityFeedRowV2[], foldEnabled: boolean): FoldSegment[] {
  const fold = foldableRounds(rows, foldEnabled);
  if (fold.length < 3) return rows.map((row) => ({ kind: 'row', row }));
  const ids = new Set(fold.map((r) => r.notif_id));
  const newestId = fold[0].notif_id;
  const out: FoldSegment[] = [];
  for (const row of rows) {
    if (!ids.has(row.notif_id)) {
      out.push({ kind: 'row', row });
      continue;
    }
    if (row.notif_id === newestId) out.push({ kind: 'fold', rows: fold });
  }
  return out;
}

/** Stable identity for one fold: the section label plus its newest round, so
 * open state survives a refetch that returns the same section. */
export function foldKey(sectionLabel: string, rows: ActivityFeedRowV2[]): string {
  return `${sectionLabel}:${rows[0]?.notif_id ?? ''}`;
}

export interface BestRound {
  name: string;
  gross: number;
  course: string;
}

/** Lowest to_par among 18-hole rounds that have a summary; ties keep the
 * newer round. Null when no folded round has an 18-hole summary. */
export function bestRoundLine(
  rows: ActivityFeedRowV2[],
  summaries: Map<string, ActivityRoundSummary>,
): BestRound | null {
  let best: { row: ActivityFeedRowV2; summary: ActivityRoundSummary } | null = null;
  for (const row of rows) {
    const id = activityRoundId(row);
    const summary = id ? summaries.get(id) : undefined;
    if (!summary || summary.holes_played !== 18) continue;
    if (!best || summary.to_par < best.summary.to_par) best = { row, summary };
  }
  if (!best) return null;
  return {
    name: best.row.actor_display_name ?? best.row.actor_username ?? 'Someone',
    gross: best.summary.gross,
    course: shortCourseName(best.summary.course_name),
  };
}

/** Open order: rounds with a summary by to_par ascending (ties newest-first),
 * then rounds without a summary, newest first among those. */
export function openOrder(
  rows: ActivityFeedRowV2[],
  summaries: Map<string, ActivityRoundSummary>,
): ActivityFeedRowV2[] {
  const ready: { row: ActivityFeedRowV2; toPar: number; index: number }[] = [];
  const notReady: ActivityFeedRowV2[] = [];
  rows.forEach((row, index) => {
    const id = activityRoundId(row);
    const summary = id ? summaries.get(id) : undefined;
    if (summary) ready.push({ row, toPar: summary.to_par, index });
    else notReady.push(row);
  });
  ready.sort((a, b) => a.toPar - b.toPar || a.index - b.index);
  return [...ready.map((r) => r.row), ...notReady];
}

/* ── Brief 157 §2: bursts ────────────────────────────────────────────────
 * Applied inside a section AFTER segmentRows, on All / New / Friends only.
 * Unlike the round fold, unread rows DO fold. A burst sits at its newest
 * row's position; every other segment keeps its place. */
export type BurstKind = 'review' | 'follow' | 'crowns';
export type BurstSegment = FoldSegment | { kind: 'burst'; burst: BurstKind; rows: ActivityFeedRowV2[] };

export const REVIEW_BURST_TYPES = new Set(['friend_course_review', 'course_review']);


/* ── Brief 224 §7.4: crown changes from one round ────────────────────────
 * 2+ crown-family rows at the same course on the same calendar day
 * (Europe/London) fold into one row. Took = legend_earned + crown_taken,
 * lost = legend_lost + crown_lost. A single crown row never folds. */
export const CROWN_TOOK_TYPES = new Set(['legend_earned', 'crown_taken']);
export const CROWN_LOST_TYPES = new Set(['legend_lost', 'crown_lost']);
/** Reviews and follows fold at 3; crown changes fold at 2. */
export const BURST_MIN: Record<BurstKind, number> = { review: 3, follow: 3, crowns: 2 };

const LONDON_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });
/** The row's calendar day in Europe/London, or null for an unreadable date. */
export function londonDay(iso: string): string | null {
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : LONDON_DAY.format(t);
}

/** The course a crown row names: data.course_id, else the row's entity_id. */
export function crownCourseId(row: ActivityFeedRowV2): string | null {
  const d = (row.data ?? {}) as Record<string, unknown>;
  if (typeof d.course_id === 'string' && d.course_id) return d.course_id;
  return row.entity_id || null;
}

function burstKindOfKey(key: string): BurstKind {
  return key === 'follow' ? 'follow' : key.startsWith('crowns:') ? 'crowns' : 'review';
}

function burstGroupKey(row: ActivityFeedRowV2): string | null {
  if (row.notif_type === 'follow') return 'follow';
  if (REVIEW_BURST_TYPES.has(row.notif_type) && row.actor_user_id) return `review:${row.actor_user_id}`;
  if (CROWN_TOOK_TYPES.has(row.notif_type) || CROWN_LOST_TYPES.has(row.notif_type)) {
    const course = crownCourseId(row);
    const day = londonDay(row.created_at);
    return course && day ? `crowns:${course}:${day}` : null;
  }
  return null;
}

/** Accepts raw rows or the round fold's segments; only plain rows can burst. */
export function burstSegments(input: ReadonlyArray<ActivityFeedRowV2 | FoldSegment>, enabled = true): BurstSegment[] {
  const segs: FoldSegment[] = input.map((s) => ('notif_id' in s ? { kind: 'row', row: s } : s));
  if (!enabled) return segs;
  const groups = new Map<string, ActivityFeedRowV2[]>();
  for (const s of segs) {
    if (s.kind !== 'row') continue;
    const k = burstGroupKey(s.row);
    if (!k) continue;
    const list = groups.get(k) ?? [];
    list.push(s.row);
    groups.set(k, list);
  }
  const folding = new Map<string, ActivityFeedRowV2[]>();
  for (const [k, list] of groups) if (list.length >= BURST_MIN[burstKindOfKey(k)]) folding.set(k, list);
  if (folding.size === 0) return segs;
  const out: BurstSegment[] = [];
  for (const s of segs) {
    if (s.kind !== 'row') { out.push(s); continue; }
    const k = burstGroupKey(s.row);
    const list = k ? folding.get(k) : undefined;
    if (!list) { out.push(s); continue; }
    if (list[0].notif_id === s.row.notif_id) out.push({ kind: 'burst', burst: burstKindOfKey(k as string), rows: list });
  }
  return out;
}

export function burstKey(sectionLabel: string, burst: BurstKind, rows: ActivityFeedRowV2[]): string {
  return `${sectionLabel}:${burst}:${rows[0]?.notif_id ?? ''}`;
}

/** §3: a review row's score — the joined review rating, else data.rating. */
export function reviewScore(row: ActivityFeedRowV2): number | null {
  if (typeof row.target_review_rating === 'number' && Number.isFinite(row.target_review_rating)) return row.target_review_rating;
  const raw = (row.data as Record<string, unknown> | null)?.rating;
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** §3/§4: the course a row names — data.course_id, else entity_id on a course row. */
export function rowCourseId(row: ActivityFeedRowV2): string | null {
  const d = (row.data ?? {}) as Record<string, unknown>;
  if (typeof d.course_id === 'string' && d.course_id) return d.course_id;
  if (row.entity_type === 'course' && row.entity_id) return row.entity_id;
  return null;
}

/** Opened order: reviews by score desc (ties newest first, unscored last);
 * follows and crown changes newest first (feed order). */
export function burstOpenOrder(burst: BurstKind, rows: ActivityFeedRowV2[]): ActivityFeedRowV2[] {
  if (burst === 'follow' || burst === 'crowns') return [...rows];
  return rows
    .map((row, index) => ({ row, index, score: reviewScore(row) }))
    .sort((a, b) => {
      if (a.score == null && b.score == null) return a.index - b.index;
      if (a.score == null) return 1;
      if (b.score == null) return -1;
      return b.score - a.score || a.index - b.index;
    })
    .map((x) => x.row);
}

/** Top rated: highest score, ties newer; null when none scored. */
export function burstTopRated(rows: ActivityFeedRowV2[]): ActivityFeedRowV2 | null {
  const first = burstOpenOrder('review', rows)[0];
  return first && reviewScore(first) != null ? first : null;
}

/** Follow sentence names: newest three, "A, B and C" / "A, B and {n−2} others". */
export function followBurstNames(rows: ActivityFeedRowV2[]): { names: string[]; others: number } {
  const names = rows.slice(0, rows.length === 3 ? 3 : 2).map((r) => r.actor_display_name ?? r.actor_username ?? 'Someone');
  return { names, others: rows.length > 3 ? rows.length - 2 : 0 };
}

/** Brief 224b §4: a crown row stands for the records it carries. A missing,
 * zero or unreadable record_count counts as 1. The fold THRESHOLD still counts
 * rows (BURST_MIN.crowns); only the printed figures count records. */
export function crownRowWeight(row: ActivityFeedRowV2): number {
  const raw = Number((row.data as Record<string, unknown> | null)?.record_count ?? 1);
  return Number.isFinite(raw) ? Math.max(1, raw) : 1;
}

/** Brief 224 §7.4: how many crowns a fold took and lost, summed by record. */
export function crownBurstCounts(rows: ActivityFeedRowV2[]): { took: number; lost: number } {
  let took = 0;
  let lost = 0;
  for (const r of rows) {
    if (CROWN_TOOK_TYPES.has(r.notif_type)) took += crownRowWeight(r);
    else if (CROWN_LOST_TYPES.has(r.notif_type)) lost += crownRowWeight(r);
  }
  return { took, lost };
}

/** The heading figure: every crown change in the fold, summed by record. */
export function crownBurstTotal(rows: ActivityFeedRowV2[]): number {
  const { took, lost } = crownBurstCounts(rows);
  return took + lost;
}

/** "You took 2 and lost 1"; a zero side is left out ("You took 3"). */
export function crownBurstLine(rows: ActivityFeedRowV2[]): string {
  const { took, lost } = crownBurstCounts(rows);
  if (took > 0 && lost > 0) return `You took ${took} and lost ${lost}`;
  if (took > 0) return `You took ${took}`;
  return `You lost ${lost}`;
}

/** The course name a crown fold prints: the newest row that carries one. */
export function crownBurstCourseName(rows: ActivityFeedRowV2[]): string {
  for (const r of rows) {
    const n = (r.data as Record<string, unknown> | null)?.course_name;
    if (typeof n === 'string' && n.trim()) return n.trim();
    if (r.target_course_name?.trim()) return r.target_course_name.trim();
  }
  return 'this course';
}
