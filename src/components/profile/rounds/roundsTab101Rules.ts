/**
 * Brief 105 — pure rules for the golfer profile Rounds tab (mock101). Every
 * figure reads get_profile_rounds rows already loaded by useProfileRounds.
 * Units: isFullEighteen is the scoring unit; round counts include every row;
 * feats count every row; hcp_at_time is never replaced by the current index.
 */
import { isFullEighteen, type ProfileRound } from './useProfileRounds';
import { courseStats, parsePlayDate } from './roundsDerivations';
import { signed } from '@/components/profile/courses/coursesTab100Rules';

export type Period = number | 'all';
export type Voice = { own: boolean; name: string | null };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CLUB_SUFFIX = /\s+(?:Golf Club|Golf Course|GC)$/i;
const MINUS = '\u2212';

export const fmt1 = (n: number) => n.toFixed(1);
export const yearOf = (r: ProfileRound) => parsePlayDate(r.play_date).getFullYear();
export const dayMon = (v: string) => { const d = parsePlayDate(v); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const dayMonYear = (v: string) => `${dayMon(v)} ${parsePlayDate(v).getFullYear()}`;
const time = (r: ProfileRound) => parsePlayDate(r.play_date).getTime();
const scoring = (r: ProfileRound) => isFullEighteen(r) && r.gross_score != null;
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "Club (Course)" / "Club - Course" → "{club} ({course})", suffixes stripped; otherwise unchanged. */
export function roundsCourseLabel(name: string | null | undefined): string {
  const full = (name ?? '').trim();
  if (!full) return '';
  let club: string | null = null; let course: string | null = null;
  const paren = full.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
  if (paren && paren[1].trim() && paren[2].trim()) { club = paren[1].trim(); course = paren[2].trim(); }
  else {
    const dash = full.match(/^(.*?)\s+[-–]\s+(.*)$/) ?? full.match(/^(.*?)[-–](.*)$/);
    if (dash && dash[1].trim() && dash[2].trim()) { club = dash[1].trim(); course = dash[2].trim(); }
  }
  if (club == null || course == null) return full;
  const c = club.replace(CLUB_SUFFIX, '').trim() || club;
  const k = course.replace(/\s+Course$/i, '').trim() || course;
  return `${c} (${k})`;
}

/** Signed one-decimal with "Level" at 0.0 (profile signed() rule). */
export const signedLevel = (v: number) => { const s = signed(v); return s === 'E' ? 'Level' : s; };
const signedInt = (v: number) => (v === 0 ? 'Level' : v < 0 ? `${MINUS}${Math.abs(v)}` : `+${v}`);

export function yearsWithRounds(rounds: ProfileRound[]): number[] {
  return [...new Set(rounds.map(yearOf))].sort((a, b) => b - a);
}
export function chipYears(rounds: ProfileRound[], current: number): number[] | null {
  const ys = yearsWithRounds(rounds);
  const emptyCurrent = ys.length > 0 && !ys.includes(current);
  if (ys.length < 2 && !emptyCurrent) return null;
  return emptyCurrent ? [current, ...ys] : ys;
}
export function defaultPeriod(rounds: ProfileRound[], current: number): Period {
  const ys = yearsWithRounds(rounds);
  return ys.includes(current) ? current : ys[0] ?? current;
}
export const inPeriod = (rounds: ProfileRound[], p: Period) => (p === 'all' ? rounds : rounds.filter((r) => yearOf(r) === p));
export const avgOf = (rows: ProfileRound[]) => mean(rows.filter(scoring).map((r) => r.gross_score as number));

const possessive = (v: Voice) => (v.own ? 'your' : v.name ? `${v.name}'s` : 'their');

/** Addendum D revised: nine-hole rounds are counted on their own, never merged into the 18-hole count. */
export const isNineHole = (r: ProfileRound) => r.is_nine_hole === true || r.total_holes === 9;
export const nineCount = (rows: ProfileRound[]) => rows.filter(isNineHole).length;

/** V: the line under the head; null when n9 is 0 or when the head itself is the nine-hole head (V3). */
export function nineHoleLine(rounds: ProfileRound[], p: Period, v: Voice): { lead: string; n: number; tail: string } | null {
  const rows = p === 'all' ? rounds : inPeriod(rounds, p);
  const n9 = nineCount(rows);
  if (!n9 || !rows.filter(scoring).length) return null;
  const lead = v.own ? 'You also played' : v.name ? `${v.name} also played` : 'They also played';
  return { lead, n: n9, tail: n9 === 1 ? 'nine-hole round' : 'nine-hole rounds' };
}

export function headSentence(rounds: ProfileRound[], p: Period, current: number, v: Voice): string {
  if (p === 'all') {
    const first = Math.min(...rounds.map(yearOf)); const a = avgOf(rounds);
    if (!rounds.filter(scoring).length && nineCount(rounds)) return `${plural(nineCount(rounds), 'nine-hole round', 'nine-hole rounds')} since ${first}`;
    return `${plural(rounds.filter(scoring).length, '18-hole round', '18-hole rounds')} since ${first}${a != null ? `, averaging ${fmt1(a)}` : ''}`;
  }
  const rows = inPeriod(rounds, p);
  if (!rows.length) {
    const last = yearsWithRounds(rounds).find((y) => y < p);
    const la = last != null ? avgOf(inPeriod(rounds, last)) : null;
    const who = v.own ? 'you averaged' : v.name ? `${v.name} averaged` : 'they averaged';
    return `No rounds yet in ${p}.${la != null ? ` Last year ${who} ${fmt1(la)}` : ''}`;
  }
  const a = avgOf(rows);
  // V3: nine-hole-only period heads with its own count, no average and never "0 18-hole rounds".
  if (!rows.filter(scoring).length && nineCount(rows)) return `${plural(nineCount(rows), 'nine-hole round', 'nine-hole rounds')} in ${p}`;
  // Addendum C (R): the count is the average's population, full-18 scored rounds, and says so.
  const base = plural(rows.filter(scoring).length, '18-hole round', '18-hole rounds') + ` in ${p}`;
  if (a == null) return base;
  const prev = avgOf(inPeriod(rounds, p - 1));
  if (prev == null) return `${base}, averaging ${fmt1(a)}`;
  const d = Number(fmt1(prev)) - Number(fmt1(a));
  if (Math.abs(d) < 1e-9) return `${base}, averaging ${fmt1(a)}: level with ${p - 1}`;
  return `${base}, averaging ${fmt1(a)}: ${fmt1(Math.abs(d))} ${d > 0 ? 'better' : 'worse'} than ${p - 1}`;
}

export function emptyYearNote(year: number, lastYear: number, v: Voice): string {
  const whose = v.own ? 'your' : v.name ? `${v.name}'s` : 'their';
  return `${year} opens with ${whose} first round. Until then the tab shows ${lastYear}.`;
}

export interface Tile { value: string; caption: string | null }
export function periodTiles(rows: ProfileRound[], p: Period): { average: Tile; best: Tile; vs: Tile } {
  const full = rows.filter(scoring);
  const a = avgOf(rows);
  const average: Tile = a == null ? { value: '—', caption: null } : { value: fmt1(a), caption: `${plural(full.length, 'full round', 'full rounds')}` };
  let best: Tile = { value: '—', caption: null };
  if (full.length) {
    const lo = Math.min(...full.map((r) => r.gross_score as number));
    const r = full.filter((x) => x.gross_score === lo).sort((x, y) => time(y) - time(x))[0];
    best = { value: String(lo), caption: `${roundsCourseLabel(r.course_name)} · ${p === 'all' ? yearOf(r) : dayMon(r.play_date)}` };
  }
  const diffs = rows.filter((r) => isFullEighteen(r) && r.nett_score != null && r.course_par != null).map((r) => Number(r.nett_score) - (r.course_par as number));
  const m = mean(diffs);
  const vs: Tile = m == null ? { value: '—', caption: null } : { value: signedLevel(m), caption: 'Net, on average' };
  return { average, best, vs };
}

export function yearsChartTitle(rounds: ProfileRound[]): string | null {
  const ys = yearsWithRounds(rounds).sort((a, b) => a - b).map((y) => ({ y, a: avgOf(inPeriod(rounds, y)) })).filter((x) => x.a != null) as { y: number; a: number }[];
  if (ys.length < 2) return null;
  const first = ys[0]; const last = ys[ys.length - 1];
  const d = Number(fmt1(first.a)) - Number(fmt1(last.a));
  if (Math.abs(d) < 1e-9) return `Level since ${first.y}`;
  return `${d > 0 ? 'Down' : 'Up'} ${fmt1(Math.abs(d))} shots a round since ${first.y}`;
}

export interface RecordRow { key: string; value: string; label: string; caption: string; roundId: string | null; medals?: { gold: number; silver: number; bronze: number } }
export function records(rounds: ProfileRound[], current: number): RecordRow[] | null {
  const full = rounds.filter(scoring);
  if (full.length < 5) return null;
  const out: RecordRow[] = [];
  const lo = Math.min(...full.map((r) => r.gross_score as number));
  const low = full.filter((r) => r.gross_score === lo).sort((a, b) => time(a) - time(b))[0];
  out.push({ key: 'lowest', value: String(lo), label: 'Lowest round', caption: `${roundsCourseLabel(low.course_name)} · ${dayMonYear(low.play_date)}`, roundId: low.whs_score_id });
  const vs = rounds.filter((r) => isFullEighteen(r) && r.nett_score != null && r.course_par != null);
  if (vs.length) {
    const d = (r: ProfileRound) => Number(r.nett_score) - (r.course_par as number);
    const m = Math.min(...vs.map(d));
    const r = vs.filter((x) => d(x) === m).sort((a, b) => time(a) - time(b))[0];
    out.push({ key: 'handicap', value: signedInt(m), label: m < 0 ? 'Most under handicap' : 'Best against handicap', caption: `Net ${Number(r.nett_score)} at ${roundsCourseLabel(r.course_name)} · ${dayMonYear(r.play_date)}`, roundId: r.whs_score_id });
  }
  const feat = (key: string, field: 'eagles' | 'albatrosses', one: string, many: string) => {
    const rows = rounds.filter((r) => Number(r[field] ?? 0) > 0);
    const total = rows.reduce((s, r) => s + Number(r[field] ?? 0), 0);
    if (!total) return;
    const latest = [...rows].sort((a, b) => time(b) - time(a))[0];
    const k = rows.filter((r) => yearOf(r) === current).reduce((s, r) => s + Number(r[field] ?? 0), 0);
    out.push({ key, value: String(total), label: total === 1 ? one : many, caption: `${k ? `${k} this year · ` : ''}last at ${roundsCourseLabel(latest.course_name)}, ${dayMon(latest.play_date)}`, roundId: latest.whs_score_id });
  };
  feat('eagles', 'eagles', 'Eagle', 'Eagles');
  feat('albatross', 'albatrosses', 'Albatross', 'Albatrosses');
  const aces = rounds.filter((r) => Number(r.holes_in_one ?? 0) > 0);
  const aceN = aces.reduce((s, r) => s + Number(r.holes_in_one ?? 0), 0);
  if (aceN) {
    const latest = [...aces].sort((a, b) => time(b) - time(a))[0];
    out.push({ key: 'ace', value: String(aceN), label: aceN === 1 ? 'Hole in one' : 'Holes in one', caption: `${roundsCourseLabel(latest.course_name)} · ${dayMonYear(latest.play_date)}`, roundId: latest.whs_score_id });
  }
  const g = rounds.reduce((s, r) => s + (r.medals_gold ?? 0), 0); const s2 = rounds.reduce((s, r) => s + (r.medals_silver ?? 0), 0); const b = rounds.reduce((s, r) => s + (r.medals_bronze ?? 0), 0);
  if (g + s2 + b) out.push({ key: 'medals', value: String(g + s2 + b), label: 'Medals', caption: '', roundId: null, medals: { gold: g, silver: s2, bronze: b } });
  return out;
}
export const recordsTitle = (v: Voice) => (v.own ? 'Your best, all time' : v.name ? `${v.name}'s best, all time` : 'Their best, all time');

/** pct: this course's full-18 rounds ÷ ALL full-18 rounds (the title's denominator), rounded like the title, never redistributed (addendum B H/I/K). */
export interface PlaceRow { key: string; courseId: string | null; label: string; rounds: number; pct: number | null; avg: number | null; best: number | null }
export function wherePlay(rounds: ProfileRound[]): { rows: PlaceRow[]; pct: number | null; lead: string; total: number } | null {
  const all = courseStats(rounds);
  const total = all.reduce((s, c) => s + c.rounds, 0);
  const share = (n: number) => (total > 0 ? Math.round((n / total) * 100) : null);
  const rows = all.filter((c) => c.rounds >= 2).slice(0, 5).map((c) => {
    const gs = rounds.filter((r) => scoring(r) && (r.course_id || `name:${r.course_name ?? 'unknown'}`) === c.key).map((r) => r.gross_score as number);
    return { key: c.key, courseId: c.courseId, label: roundsCourseLabel(c.name), rounds: c.rounds, pct: share(c.rounds), avg: c.avg, best: gs.length ? Math.min(...gs) : null };
  });
  if (!rows.length) return null;
  return { rows, pct: rows[0].pct, lead: rows[0].label, total };
}
export const whereTitle = (lead: string, pct: number, v: Voice) => `${lead} is ${pct}% of ${v.own ? 'your' : v.name ? `${v.name}'s` : 'their'} 18-hole rounds`;
export const whereKicker = (v: Voice) => (v.own ? 'Where you play' : v.name ? `Where ${v.name} plays` : 'Where they play');

/** The one BEST per calendar year: lowest full-18 gross, most recent if tied. */
export function bestIdsByYear(rounds: ProfileRound[]): Set<string> {
  const by = new Map<number, ProfileRound>();
  for (const r of rounds.filter(scoring)) {
    const y = yearOf(r); const cur = by.get(y);
    if (!cur || (r.gross_score as number) < (cur.gross_score as number) || ((r.gross_score === cur.gross_score) && time(r) > time(cur))) by.set(y, r);
  }
  return new Set([...by.values()].map((r) => r.whs_score_id));
}
export const logTitle = (s: 'recent' | 'lowest' | 'course') => (s === 'recent' ? 'Every round, newest first' : s === 'lowest' ? 'Every round, lowest first' : 'Every round, by course, most played first');
export const yearNoteMissing = (own: boolean) => `The year fills in as you play. Busiest and best months show once ${own ? 'you have scores' : 'there are scores'} in three different months.`;
export const possessiveOf = possessive;
