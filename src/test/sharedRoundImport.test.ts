import { describe, expect, it } from 'vitest';
import {
  buildHoleRows,
  buildScoreRow,
  importSharedRound,
  matchCourse,
  strokesAllowed,
  type HoleRow,
  type ImportDeps,
  type ScoreRow,
} from '../../supabase/functions/import-shared-round/flow';
import { computeDifferential, readScoreDetails } from '../../supabase/functions/_shared/sharedRound';

// Ben's reference round (1 Jan 2027): scoreid 77957366, 73 at Sundridge Park-West Course.
const SCORES = [4, 4, 3, 4, 4, 3, 4, 3, 4, 5, 2, 5, 4, 5, 4, 5, 5, 5];
const SI = [7, 3, 15, 1, 11, 17, 5, 13, 9, 8, 18, 2, 12, 4, 14, 6, 16, 10];
const CANONICAL = 'https://www.englandgolf.org/score?mode=view&scoreid=77957366&scorecode=123456789';
const SHORT = 'https://www.englandgolf.org/p/app-score/QUJD';

function payload(over: Record<string, unknown> = {}) {
  const p: Record<string, unknown> = {
    TotalHoles: 18, PlayDate: '30/12/2026', CourseName: 'Sundridge Park-West Course', Marker: 'White',
    Slope: 127, Pcc: 0.0, HCDiff: '9.9', HandicapIndex: '2.0', CourseRating: '68.3',
    CountedInHandicap: false, ConsideredInHandicap: false, ShowDetails: false,
    CourseHandicap: 3, AdjustedGross: 73, StablefordPoints: 34, RoundStatsResponse: null,
  };
  SCORES.forEach((s, i) => {
    p[`Hole${i + 1}Score`] = String(s);
    p[`Hole${i + 1}Par`] = '4';
    p[`Hole${i + 1}Distance`] = '362';
    p[`Hole${i + 1}Alias`] = String(i + 1);
  });
  return { ...p, ...over };
}

function world(over: Partial<ImportDeps> = {}, body: unknown = payload()) {
  const scores: (ScoreRow & { id: string })[] = [];
  const holes: HoleRow[] = [];
  const calls = { head: 0, details: 0 };
  const deps: ImportDeps = {
    headShortLink: async () => { calls.head += 1; return { status: 301, location: CANONICAL }; },
    fetchDetails: async () => { calls.details += 1; return body; },
    findExisting: async (userId, id) => scores.find((s) => s.user_id === userId && s.upstream_score_id === id)?.id ?? null,
    findCourses: async () => [
      { id: 'west', name: 'Sundridge Park-West Course' },
      { id: 'east', name: 'Sundridge Park-East Course' },
    ],
    findStrokeIndexes: async () => SI,
    insertScore: async (row) => {
      if (scores.some((s) => s.user_id === row.user_id && s.upstream_score_id === row.upstream_score_id)) return { duplicate: true };
      const id = `score-${scores.length + 1}`;
      scores.push({ ...row, id });
      return { id };
    },
    insertHoles: async (rows) => { holes.push(...rows); },
    now: () => '2027-01-01T03:00:00.000Z',
    ...over,
  };
  return { deps, scores, holes, calls };
}

describe('share-import: course matching', () => {
  const courses = [
    { id: 'west', name: 'Sundridge Park-West Course' },
    { id: 'east', name: 'Sundridge Park-East Course' },
  ];
  it('matches the full course name, never the club', () => {
    expect(matchCourse('Sundridge Park-West Course', courses)).toEqual({ matched: true, courseId: 'west' });
    expect(matchCourse('  sundridge park - west course ', courses)).toEqual({ matched: true, courseId: 'west' });
    expect(matchCourse('Sundridge Park', courses)).toEqual({ matched: false, reason: 'none' });
  });
  it('holds rather than guesses when two courses share the name', () => {
    const twice = [...courses, { id: 'west-2', name: 'Sundridge Park-West Course' }];
    expect(matchCourse('Sundridge Park-West Course', twice)).toEqual({ matched: false, reason: 'ambiguous' });
  });
});

describe('share-import: strokes allowed', () => {
  it('gives one stroke on SI 1 to H for an 18-hole card', () => {
    const got = strokesAllowed(SI, 3)!;
    expect(got.reduce((a, b) => a + b, 0)).toBe(3);
    expect(SI.map((si, i) => (got[i] === 1 ? si : null)).filter(Boolean)).toEqual([3, 1, 2]);
  });
  it('wraps above 18 and gives strokes back from SI 18 for a plus handicap', () => {
    expect(strokesAllowed(SI, 20)!.reduce((a, b) => a + b, 0)).toBe(20);
    const plus = strokesAllowed(SI, -2)!;
    expect(plus.reduce((a, b) => a + b, 0)).toBe(-2);
    expect(plus[SI.indexOf(18)]).toBe(-1);
    expect(plus[SI.indexOf(17)]).toBe(-1);
  });
  it('is never defaulted: no handicap, a repeated index or a nine-hole card gives nothing', () => {
    expect(strokesAllowed(SI, null)).toBeNull();
    expect(strokesAllowed([1, ...SI.slice(1)], 3)).toBeNull();
    expect(strokesAllowed(SI.slice(0, 9), 3)).toBeNull();
  });
});

describe('share-import: the stored round', () => {
  it('writes the reference round owned by the member, with no connection', async () => {
    const w = world();
    const res = await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(res).toEqual({ state: 'imported', score_id: 'score-1', posted: true, course_matched: true, complete: true, holes_written: true });
    const row = w.scores[0];
    expect(row.user_id).toBe('member-1');
    expect(row.source).toBe('share_import');
    expect(row.connection_id).toBeNull();
    expect(row.whs_score_uid).toBeNull();
    expect(row.upstream_score_id).toBe(77957366);
    expect(row.course_id).toBe('west');
    expect(row.play_date).toBe('2026-12-30');
    expect(row.actual_gross).toBe(73);
    expect(row.adjusted_gross).toBe(73);
    expect(row.handicap_index_at_time).toBe(2);
    expect(row.marker_name).toBe('White');
  });
  it('stores our differential, never the payload one', async () => {
    const w = world();
    await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(w.scores[0].handicap_differential).toBe(4.2);
  });
  it('stores counted and considered as unknown, never false', async () => {
    const w = world({}, payload({ CountedInHandicap: true, ConsideredInHandicap: true }));
    await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(w.scores[0].is_counter).toBeNull();
    expect(w.scores[0].is_considered).toBeNull();
    expect(JSON.stringify(w.scores[0])).not.toMatch(/HCDiff|CountedInHandicap|ConsideredInHandicap|ShowDetails/);
  });
  it('releases a complete matched round at once, whatever the hour', async () => {
    const w = world();
    await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(w.scores[0].released_at).toBe('2027-01-01T03:00:00.000Z');
  });
  it('writes eighteen hole rows with the allocation from the stroke index', async () => {
    const w = world();
    await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(w.holes).toHaveLength(18);
    expect(w.holes.map((h) => h.actual_gross)).toEqual(SCORES);
    expect(w.holes.reduce((a, h) => a + h.strokes_allowed, 0)).toBe(3);
    expect(w.holes.every((h) => h.score_id === 'score-1' && h.par === 4 && h.played)).toBe(true);
  });
});

describe('share-import: dedup on (owner, upstream_score_id)', () => {
  it('answers duplicate on a second share and fetches nothing', async () => {
    const w = world();
    await importSharedRound(w.deps, 'member-1', CANONICAL);
    const again = await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(again).toEqual({ state: 'duplicate', score_id: 'score-1' });
    expect(w.scores).toHaveLength(1);
    expect(w.calls.details).toBe(1);
  });
  it('answers duplicate when the synced twin is already stored', async () => {
    const w = world({ findExisting: async () => 'synced-row' });
    expect(await importSharedRound(w.deps, 'member-1', CANONICAL)).toEqual({ state: 'duplicate', score_id: 'synced-row' });
    expect(w.scores).toHaveLength(0);
  });
  it('answers duplicate when the other path wins the race at the insert', async () => {
    let reads = 0;
    const w = world({
      findExisting: async () => (reads++ === 0 ? null : 'synced-row'),
      insertScore: async () => ({ duplicate: true }),
    });
    expect(await importSharedRound(w.deps, 'member-1', CANONICAL)).toEqual({ state: 'duplicate', score_id: 'synced-row' });
    expect(w.holes).toHaveLength(0);
  });
  it('keeps two members apart', async () => {
    const w = world();
    await importSharedRound(w.deps, 'member-1', CANONICAL);
    const other = await importSharedRound(w.deps, 'member-2', CANONICAL);
    expect(other.state).toBe('imported');
    expect(w.scores.map((s) => s.user_id)).toEqual(['member-1', 'member-2']);
  });
  it('refuses score id 0, the feed placeholder that cannot be a key', async () => {
    const w = world();
    const res = await importSharedRound(w.deps, 'member-1', 'https://www.englandgolf.org/score?mode=view&scoreid=0&scorecode=12345678');
    expect(res).toEqual({ state: 'not_a_round' });
    expect(w.calls.details).toBe(0);
  });
});

describe('share-import: held rounds', () => {
  it('holds an unmatched course at header level: no course, no holes, not released', async () => {
    const w = world({ findCourses: async () => [{ id: 'east', name: 'Sundridge Park-East Course' }] });
    const res = await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(res).toMatchObject({ state: 'imported', posted: false, course_matched: false, holes_written: false });
    expect(w.scores[0].course_id).toBeNull();
    expect(w.scores[0].released_at).toBeNull();
    expect(w.scores[0].raw_payload).toEqual({ share: { host: 'englandgolf.org', course_name: 'Sundridge Park-West Course', marker: 'White' } });
    expect(w.holes).toHaveLength(0);
  });
  it('stores an incomplete card with no actual gross and does not release it', async () => {
    const w = world({}, payload({ Hole18Score: '', IncompleteCount: 1 }));
    const res = await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(res).toMatchObject({ state: 'imported', posted: false, complete: false });
    expect(w.scores[0].actual_gross).toBeNull();
    expect(w.scores[0].adjusted_gross).toBe(73);
    expect(w.scores[0].all_holes_attempted).toBe(false);
    expect(w.scores[0].released_at).toBeNull();
  });
  it('writes no hole rows when no stored card gives the stroke index', async () => {
    const w = world({ findStrokeIndexes: async () => null });
    const res = await importSharedRound(w.deps, 'member-1', CANONICAL);
    expect(res).toMatchObject({ state: 'imported', posted: true, holes_written: false });
    expect(w.scores[0].hole_by_hole_fetched).toBe(false);
    expect(w.holes).toHaveLength(0);
  });
  it('builds no hole rows without a par on every hole', () => {
    const r = readScoreDetails(payload({ Hole5Par: '' }));
    if (!r.ok) throw new Error('unreadable');
    expect(buildHoleRows('s', r.round, SI)).toBeNull();
  });
});

describe('share-import: links', () => {
  it('follows a short link to its canonical form on the same site only', async () => {
    const w = world();
    expect((await importSharedRound(w.deps, 'member-1', SHORT)).state).toBe('imported');
    expect(w.calls.head).toBe(1);
    const away = world({ headShortLink: async () => ({ status: 301, location: 'https://example.com/score?scoreid=1&scorecode=2' }) });
    expect(await importSharedRound(away.deps, 'member-1', SHORT)).toEqual({ state: 'not_a_round' });
    expect(away.calls.details).toBe(0);
  });
  it('refuses any other URL without a request or a write', async () => {
    const w = world();
    expect(await importSharedRound(w.deps, 'member-1', 'https://www.bbc.co.uk/sport/golf')).toEqual({ state: 'not_a_round' });
    expect(w.calls).toEqual({ head: 0, details: 0 });
    expect(w.scores).toHaveLength(0);
  });
  it('treats an empty answer as an invalid or expired link', async () => {
    const w = world({}, null);
    expect(await importSharedRound(w.deps, 'member-1', CANONICAL)).toEqual({ state: 'invalid_link' });
    expect(w.scores).toHaveLength(0);
  });
});

describe('share-import: rounding', () => {
  it('rounds an exact half away from zero on both sides', () => {
    expect(computeDifferential(70.25, 70, 113, 0)).toBe(0.3);
    expect(computeDifferential(69.75, 70, 113, 0)).toBe(-0.3);
    expect(computeDifferential(70, 70, 113, 0)).toBe(0);
  });
  it('carries the owner and key into the row builder', () => {
    const r = readScoreDetails(payload());
    if (!r.ok) throw new Error('unreadable');
    const row = buildScoreRow({ userId: 'm', ref: { host: 'englandgolf.org', scoreId: '77957366', scoreCode: '1' }, round: r.round, courseId: null, holesKnown: false, now: 'n' });
    expect([row.user_id, row.upstream_score_id, row.released_at]).toEqual(['m', 77957366, null]);
  });
});
