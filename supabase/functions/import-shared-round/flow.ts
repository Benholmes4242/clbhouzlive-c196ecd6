/**
 * Share-import: what is stored for a shared round, and in what order.
 *
 * Ownership: this file owns the whole decision for one shared link, from the
 * raw URL to the stored round. It reaches the network and the database only
 * through the `ImportDeps` it is handed, so every rule below is tested without
 * either. index.ts owns the session check, the switch and the real deps.
 *
 * Rulings (Ben, 1 Jan 2027):
 * - The round lands in whs_scores, the sync's own table, owned by the signed-in
 *   member (`user_id`), with `source` 'share_import' and NO connection.
 * - The link's scoreid is stored as `upstream_score_id`; dedup is on
 *   (owner, upstream_score_id). Whichever path writes first wins; the second
 *   is a no-op that answers "duplicate". Confirmed for England Golf only.
 * - `is_counter` and `is_considered` are stored NULL, never false.
 * - The differential is ours; the index is the one BEFORE the round.
 * - Course: the FULL course name must match exactly one whs_courses row, as
 *   written or normalised. No match, or more than one, holds the round at
 *   header level with no course, no hole rows and no release. Never guessed.
 * - Hole rows are written only for a matched course, and only when the stroke
 *   index is known. strokes_allowed is never defaulted.
 * - An incomplete card is stored with no actual gross and is not released.
 * - A complete, matched round is released at once, whatever the hour.
 */
import { normaliseCourseName } from "../_shared/normaliseCourseName.ts";
import {
  readRedirectTarget,
  readScoreDetails,
  readShareLink,
  scoreDetailsRequest,
  type ScoreRef,
  type SharedRound,
} from "../_shared/sharedRound.ts";

export const SHARE_SOURCE = "share_import";

export interface CourseCandidate { id: string; name: string }

export type CourseMatch = { matched: true; courseId: string } | { matched: false; reason: "none" | "ambiguous" };

/** Exactly one course, by the full name as written or normalised. */
export function matchCourse(courseName: string, candidates: readonly CourseCandidate[]): CourseMatch {
  const written = courseName.trim().toLowerCase();
  const exact = candidates.filter((c) => c.name.trim().toLowerCase() === written);
  if (exact.length === 1) return { matched: true, courseId: exact[0].id };
  if (exact.length > 1) return { matched: false, reason: "ambiguous" };
  const norm = normaliseCourseName(courseName);
  if (!norm) return { matched: false, reason: "none" };
  const close = candidates.filter((c) => normaliseCourseName(c.name) === norm);
  if (close.length === 1) return { matched: true, courseId: close[0].id };
  return { matched: false, reason: close.length > 1 ? "ambiguous" : "none" };
}

/**
 * Strokes received on each hole of an 18-hole card. The same allocation as
 * feedStrokesReceived (src/components/feed/roundTilePlot.tsx): floor(H/18) on
 * every hole and one more on SI 1..H mod 18; a plus handicap gives strokes
 * back from SI 18 down. Null when it cannot be worked out. Nine-hole cards
 * have no ruled convention (FN1 Ruling 4), so they return null.
 */
export function strokesAllowed(strokeIndexes: readonly (number | null)[], courseHandicap: number | null): number[] | null {
  if (courseHandicap == null || !Number.isFinite(courseHandicap)) return null;
  if (strokeIndexes.length !== 18) return null;
  const seen = new Set<number>();
  for (const si of strokeIndexes) {
    if (si == null || !Number.isInteger(si) || si < 1 || si > 18 || seen.has(si)) return null;
    seen.add(si);
  }
  const H = Math.round(courseHandicap);
  const magnitude = Math.abs(H);
  const base = Math.floor(magnitude / 18);
  const extra = magnitude % 18;
  return (strokeIndexes as number[]).map((si) => {
    const gets = base + (H >= 0 ? (si <= extra ? 1 : 0) : (si > 18 - extra ? 1 : 0));
    return H >= 0 ? gets : gets === 0 ? 0 : -gets;
  });
}

export interface ScoreRow {
  user_id: string;
  source: typeof SHARE_SOURCE;
  connection_id: null;
  whs_score_uid: null;
  upstream_score_id: number;
  course_id: string | null;
  play_date: string;
  total_holes: number;
  is_nine_hole: boolean;
  actual_gross: number | null;
  adjusted_gross: number | null;
  stableford_points: number | null;
  course_rating: number | null;
  slope_rating: number | null;
  pcc: number | null;
  marker_name: string | null;
  course_handicap: number | null;
  handicap_differential: number | null;
  handicap_index_at_time: number | null;
  is_counter: null;
  is_considered: null;
  all_holes_attempted: boolean;
  hole_by_hole_fetched: boolean;
  released_at: string | null;
  raw_payload: { share: { host: string; course_name: string; marker: string | null } };
}

export interface HoleRow {
  score_id: string;
  hole_no: number;
  hole_alias: string | null;
  par: number;
  distance_yards: number | null;
  stroke_index: number;
  strokes_allowed: number;
  actual_gross: number | null;
  played: boolean;
}

export function isComplete(round: SharedRound): boolean {
  return round.actualGross != null;
}

export function buildScoreRow(args: {
  userId: string;
  ref: ScoreRef;
  round: SharedRound;
  courseId: string | null;
  holesKnown: boolean;
  now: string;
}): ScoreRow {
  const { round } = args;
  const complete = isComplete(round);
  return {
    user_id: args.userId,
    source: SHARE_SOURCE,
    connection_id: null,
    whs_score_uid: null,
    upstream_score_id: Number(args.ref.scoreId),
    course_id: args.courseId,
    play_date: round.playDate,
    total_holes: round.totalHoles,
    is_nine_hole: round.totalHoles === 9,
    actual_gross: round.actualGross,
    adjusted_gross: round.adjustedGross,
    stableford_points: round.stablefordPoints,
    course_rating: round.courseRating,
    slope_rating: round.slope,
    pcc: round.pcc,
    marker_name: round.marker,
    course_handicap: round.courseHandicap,
    handicap_differential: round.differential,
    handicap_index_at_time: round.indexBeforeRound,
    is_counter: null,
    is_considered: null,
    all_holes_attempted: complete,
    hole_by_hole_fetched: args.holesKnown,
    released_at: complete && args.courseId ? args.now : null,
    raw_payload: { share: { host: args.ref.host, course_name: round.courseName, marker: round.marker } },
  };
}

/** Hole rows, or null when any hole lacks a par or the allocation is unknown. */
export function buildHoleRows(scoreId: string, round: SharedRound, strokeIndexes: readonly number[] | null): HoleRow[] | null {
  if (!strokeIndexes) return null;
  const allowed = strokesAllowed(strokeIndexes, round.courseHandicap);
  if (!allowed || round.holes.length !== 18) return null;
  const rows: HoleRow[] = [];
  for (let i = 0; i < round.holes.length; i++) {
    const h = round.holes[i];
    if (h.par == null) return null;
    rows.push({
      score_id: scoreId,
      hole_no: h.holeNo,
      hole_alias: h.alias,
      par: h.par,
      distance_yards: h.distance,
      stroke_index: strokeIndexes[i],
      strokes_allowed: allowed[i],
      actual_gross: h.strokes,
      played: h.strokes != null,
    });
  }
  return rows;
}

export interface ImportDeps {
  /** Follows nothing: returns the status and Location of a short link. */
  headShortLink(url: string): Promise<{ status: number; location: string | null }>;
  /** The parsed JSON answer of GetMyScoreDetails; null for an empty answer. */
  fetchDetails(req: ReturnType<typeof scoreDetailsRequest>): Promise<unknown>;
  findExisting(userId: string, upstreamScoreId: number): Promise<string | null>;
  findCourses(courseName: string): Promise<CourseCandidate[]>;
  /** Stroke indexes for holes 1..18 from a stored card at this course whose pars match; null when none. */
  findStrokeIndexes(courseId: string, marker: string | null, pars: number[]): Promise<number[] | null>;
  /** Inserts the round. `duplicate` when (owner, upstream_score_id) already exists. */
  insertScore(row: ScoreRow): Promise<{ id: string } | { duplicate: true }>;
  insertHoles(rows: HoleRow[]): Promise<void>;
  now(): string;
}

export type ImportResult =
  | { state: "imported"; score_id: string; posted: boolean; course_matched: boolean; complete: boolean; holes_written: boolean }
  | { state: "duplicate"; score_id: string | null }
  | { state: "not_a_round" }
  | { state: "invalid_link" }
  | { state: "unreadable" };

export async function importSharedRound(deps: ImportDeps, userId: string, rawUrl: unknown): Promise<ImportResult> {
  const link = readShareLink(rawUrl);
  if (!link) return { state: "not_a_round" };

  let ref: ScoreRef | null;
  if (link.kind === "canonical") {
    ref = link.ref;
  } else {
    const head = await deps.headShortLink(link.url);
    if (head.status === 404 || head.status === 410) return { state: "invalid_link" };
    ref = head.status >= 300 && head.status < 400 ? readRedirectTarget(link, head.location) : null;
    if (!ref) return { state: "not_a_round" };
  }

  const upstreamScoreId = Number(ref.scoreId);
  // 0 is the feed's "no id" placeholder on 63 synced rounds: it can never be a dedup key.
  if (!Number.isSafeInteger(upstreamScoreId) || upstreamScoreId <= 0) return { state: "not_a_round" };

  const already = await deps.findExisting(userId, upstreamScoreId);
  if (already) return { state: "duplicate", score_id: already };

  const details = readScoreDetails(await deps.fetchDetails(scoreDetailsRequest(ref)));
  if ("reason" in details) return { state: details.reason };
  const round = details.round;

  const match = matchCourse(round.courseName, await deps.findCourses(round.courseName));
  const courseId = match.matched ? match.courseId : null;

  let strokeIndexes: number[] | null = null;
  if (courseId && round.totalHoles === 18 && round.holes.every((h) => h.par != null)) {
    strokeIndexes = await deps.findStrokeIndexes(courseId, round.marker, round.holes.map((h) => h.par as number));
  }
  const holesKnown = buildHoleRows("", round, strokeIndexes) != null;

  const row = buildScoreRow({ userId, ref, round, courseId, holesKnown, now: deps.now() });
  const inserted = await deps.insertScore(row);
  if ("duplicate" in inserted) {
    return { state: "duplicate", score_id: await deps.findExisting(userId, upstreamScoreId) };
  }

  if (holesKnown) {
    await deps.insertHoles(buildHoleRows(inserted.id, round, strokeIndexes) as HoleRow[]);
  }

  return {
    state: "imported",
    score_id: inserted.id,
    posted: row.released_at != null,
    course_matched: courseId != null,
    complete: isComplete(round),
    holes_written: holesKnown,
  };
}
