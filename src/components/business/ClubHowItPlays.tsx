/**
 * Brief 115 — one analytical course at a time on the club profile.
 * Existing per-course reads and query keys are retained. Keyed collectors settle
 * every course for the shared title/lead and onFiguresResolved analytics, while
 * only the selected course paints a card. Hardest/easiest use the existing hole
 * selectors, with hardest_hole_no as the no-analysis fallback for the cell.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCourseStatsDetail, type CourseStatsDetail } from '@/hooks/feed/useCourseStatsDetail';
import { useCourseHoleAnalysis, type CourseHole, type CourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import { toParParts } from '@/features/courses/components/holes/analytical/tokens';
import { ordinal } from '@/components/courses/course-detail/you/youBits';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { formatNumber } from '@/i18n/format';
import { Head86, Shell87 } from '@/components/courses/course-detail/about/lower86Bits';
import { byPar, clubOverPar, playsLead, playsTitle, scoringMix, type ClubCourseFigures } from '@/lib/business/clubFormat';

export interface BusinessClubCourse {
  id: string;
  name: string;
  region: string | null;
  country: string | null;
  thumbnail_image?: string | null;
}

const INK = '#F8FAFC';
const RED = '#F0544A';
const GREEN = '#3DDC97';
const NEUTRAL_BAR = 'rgba(248,250,252,.22)';
const TAB = { fontVariantNumeric: 'tabular-nums' } as const;

export const roundsLabel = (n: number) => (n === 1 ? '1 round' : `${formatNumber(n)} rounds`);

/** Largest avg_to_par; ties → lower stroke index (null last), then lower hole number. */
export function pickHardestHole(holes: CourseHole[]): number | null {
  if (!holes.length) return null;
  const si = (h: CourseHole) => h.stroke_index ?? Infinity;
  return [...holes].sort((a, b) => b.avg_to_par - a.avg_to_par || si(a) - si(b) || a.hole_no - b.hole_no)[0].hole_no;
}

/** Lowest avg_to_par; ties → higher stroke index (easier by rating, nulls last), then lower hole number. */
export function pickEasiestHole(holes: CourseHole[]): number | null {
  if (!holes.length) return null;
  const si = (h: CourseHole) => h.stroke_index ?? -Infinity;
  return [...holes].sort((a, b) => a.avg_to_par - b.avg_to_par || si(b) - si(a) || a.hole_no - b.hole_no)[0].hole_no;
}

/** Bar height %: max(8, avg_to_par ÷ course max × 100); at/under par sits at the floor. */
export function holeBarHeights(holes: CourseHole[]): number[] {
  const max = Math.max(0, ...holes.map(h => h.avg_to_par));
  return holes.map(h => max > 0 ? Math.max(8, Math.max(0, h.avg_to_par) / max * 100) : 8);
}

type ResolvedCourse = {
  stats: CourseStatsDetail | null;
  analysis: CourseHoleAnalysis | undefined;
  hasFigures: boolean;
  rounds: number;
};

function CourseCollector({ course, onResolved, onFigures }: {
  course: BusinessClubCourse;
  onResolved: (id: string, result: ResolvedCourse) => void;
  onFigures: (id: string, hasFigures: boolean, rounds: number, stats: CourseStatsDetail | null) => void;
}) {
  const statsQuery = useCourseStatsDetail(course.id, true);
  const analysisQuery = useCourseHoleAnalysis(course.id);
  const reported = useRef(false);
  const settled = !statsQuery.isLoading;
  const stats = statsQuery.isError ? null : statsQuery.data ?? null;
  const rounds = stats?.rounds_tracked ?? 0;
  const analysis = analysisQuery.data;
  const holes = analysis?.available && analysis.holes.length >= 9 ? analysis.holes : null;
  const hardest = holes ? pickHardestHole(holes) : stats?.hardest_hole_no ?? null;
  const hasFigures = rounds > 0 && (stats?.avg_over_par != null || hardest != null || stats?.harder_than_pct != null);
  useEffect(() => {
    if (settled) onResolved(course.id, { stats, analysis, hasFigures, rounds });
  }, [analysis, course.id, hasFigures, onResolved, rounds, settled, stats]);
  useEffect(() => {
    if (reported.current || !settled) return;
    reported.current = true;
    onFigures(course.id, hasFigures, rounds, stats);
  }, [course.id, hasFigures, onFigures, rounds, settled, stats]);
  return null;
}

function ExtremeRow({ kind, hole }: { kind: 'hardest' | 'easiest'; hole: CourseHole }) {
  const value = toParParts(hole.avg_to_par, 1)?.text ?? 'E';
  return <div className="club115-extreme" data-club115-extreme={kind}>
    <span>{kind.toUpperCase()}</span>
    <div><b>{ordinal(hole.hole_no)}</b>{` · par ${hole.par}`}{hole.yards != null ? ` · ${formatNumber(hole.yards)} yds` : ''}</div>
    <em style={{ color: kind === 'hardest' ? RED : GREEN }}>{value}</em>
  </div>;
}

function CourseCard({ course, position, resolved, settled, onOpen }: {
  course: BusinessClubCourse;
  position: number;
  resolved?: ResolvedCourse;
  settled: boolean;
  onOpen: (id: string, position: number) => void;
}) {
  const stats = resolved?.stats ?? null;
  const rounds = stats?.rounds_tracked ?? 0;
  const analysis = resolved?.analysis;
  const holes = analysis?.available && analysis.holes.length >= 9 ? [...analysis.holes].sort((a, b) => a.hole_no - b.hole_no) : null;
  const hardest = holes ? pickHardestHole(holes) : stats?.hardest_hole_no ?? null;
  const easiest = holes ? pickEasiestHole(holes) : null;
  const hardestHole = holes?.find(hole => hole.hole_no === hardest) ?? null;
  const easiestHole = holes?.find(hole => hole.hole_no === easiest) ?? null;
  const cells: Array<{ value: string; label: string }> = [];
  if (rounds > 0) {
    const toPar = toParParts(stats?.avg_over_par, 1);
    if (toPar) cells.push({ value: toPar.text, label: 'AVG OVER PAR' });
    if (hardest != null) cells.push({ value: ordinal(hardest), label: 'HARDEST HOLE' });
    if (stats?.harder_than_pct != null) cells.push({ value: `${Math.round(stats.harder_than_pct)}%`, label: 'PLAY EASIER' });
  }
  const heights = holes ? holeBarHeights(holes) : [];
  const mix = holes ? scoringMix(holes) : null;
  const pars = holes ? byPar(holes) : [];
  const mixRows = mix ? [
    { key: 'birdie', label: 'birdie or better', value: mix.birdie, color: INK },
    { key: 'par', label: 'par', value: mix.par, color: 'rgba(248,250,252,.55)' },
    { key: 'bogey', label: 'bogey', value: mix.bogey, color: 'rgba(248,250,252,.28)' },
    { key: 'double', label: 'double or worse', value: mix.double, color: 'rgba(255,255,255,.1)' },
  ] : [];

  return <article className="biz110-card club115-course-card" data-club-plays-course={course.id}>
    <button type="button" className="club115-course-head" onClick={() => onOpen(course.id, position)}>
      <span className="club115-course-title"><b data-club-plays-name>{courseNameWithinClub(course.name)}</b>{stats?.top100_rank != null && <span className="club115-top100">TOP 100</span>}</span>
      {settled && <span className="club115-course-count" data-club-plays-count>
        {rounds >= 1 && rounds <= 9 && <span className="club115-early" data-club-plays-early>EARLY DATA</span>}
        {rounds === 0 ? 'No rounds yet ›' : `${roundsLabel(rounds)} ›`}
      </span>}
    </button>
    {settled && rounds === 0 && <p className="club115-course-empty" data-club115-course-empty>No rounds logged on the {courseNameWithinClub(course.name)} yet.</p>}
    {settled && rounds > 0 && <>
      {cells.length > 0 && <div className="club115-cells" data-club-plays-cells style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
        {cells.map(cell => <div key={cell.label} data-club-plays-cell><b>{cell.value}</b><span>{cell.label}</span></div>)}
      </div>}
      {holes && <>
        <div className="club115-hole-bars" data-club-plays-strip>{holes.map((hole, index) => <i key={hole.hole_no} data-hole={hole.hole_no} data-hardest={hole.hole_no === hardest ? 'true' : undefined} style={{ height: `${heights[index]}%`, background: hole.hole_no === hardest ? RED : hole.hole_no === easiest ? GREEN : NEUTRAL_BAR }} />)}</div>
        <div className="club115-hole-axis"><span>1</span><span>Over par, hole by hole</span><span>{holes[holes.length - 1].hole_no}</span></div>
        {hardestHole && <ExtremeRow kind="hardest" hole={hardestHole} />}
        {easiestHole && <ExtremeRow kind="easiest" hole={easiestHole} />}
        {mix && <div className="club115-mix" data-club115-mix>
          <div className="club115-subhead">EVERY HOLE PLAYED</div>
          <div className="club115-split">{mixRows.map(row => <i key={row.key} data-mix-segment={row.key} style={{ width: `${row.value}%`, background: row.color }} />)}</div>
          <div className="club115-legend">{mixRows.map(row => <span key={row.key}><i style={{ background: row.color }} /><b>{row.value}%</b> {row.label}</span>)}</div>
        </div>}
        {pars.length > 0 && <div className="club115-bypar" data-club115-bypar>
          <div className="club115-subhead"><span>BY PAR</span><span>AVERAGE OVER PAR</span></div>
          <div className="club115-par-cells" style={{ gridTemplateColumns: `repeat(${pars.length},minmax(0,1fr))` }}>{pars.map(row => <div key={row.par}><b>{row.value}</b><span>PAR {row.par}S</span></div>)}</div>
        </div>}
      </>}
      <p className="club115-course-foot">From 18-hole rounds members have logged here. Hardest and easiest are by average score against par.</p>
    </>}
  </article>;
}

export function ClubHowItPlays({ isClub, courses, onOpen, onFiguresResolved, clubName }: {
  isClub: boolean;
  courses: BusinessClubCourse[];
  onOpen: (id: string, position: number) => void;
  onFiguresResolved?: (id: string, hasFigures: boolean, rounds: number, stats?: CourseStatsDetail | null) => void;
  clubName?: string;
}) {
  const [selectedId, setSelectedId] = useState(courses[0]?.id);
  const [reads, setReads] = useState<Record<string, ResolvedCourse>>({});
  const handleResolved = useCallback((id: string, result: ResolvedCourse) => {
    setReads(previous => ({ ...previous, [id]: result }));
  }, []);
  const handleFigures = useCallback((id: string, hasFigures: boolean, rounds: number, stats: CourseStatsDetail | null) => {
    onFiguresResolved?.(id, hasFigures, rounds, stats);
  }, [onFiguresResolved]);
  if (!isClub || courses.length === 0) return null;
  const selected = courses.find(course => course.id === selectedId) ?? courses[0];
  const firstSettled = !!reads[courses[0].id];
  const figures: ClubCourseFigures[] = courses.map(course => ({ name: course.name, ...reads[course.id]?.stats, rounds_tracked: reads[course.id]?.rounds ?? 0 }));
  const lead = playsLead(figures, clubName);
  return <>
    {courses.map(course => <CourseCollector key={course.id} course={course} onResolved={handleResolved} onFigures={handleFigures} />)}
    {!firstSettled ? <Shell87 testId="club-how-it-plays" card={200} /> : <section className="biz110-section club115-how" data-club-how-it-plays>
      <Head86 kicker="How it plays" title={playsTitle(figures)} />
      <p className="biz110-lead">{lead.map((part, index) => part.bold ? <b key={index}>{part.text}</b> : part.text)}</p>
      {courses.length >= 2 && <div className={`club115-switch${courses.length >= 4 ? ' club115-switch-scroll' : ''}`} data-club115-switch style={courses.length <= 3 ? { gridTemplateColumns: `repeat(${courses.length},minmax(0,1fr))` } : undefined}>
        {courses.map(course => <button type="button" key={course.id} className={course.id === selected.id ? 'on' : undefined} aria-pressed={course.id === selected.id} onClick={() => setSelectedId(course.id)}>{courseNameWithinClub(course.name)}</button>)}
      </div>}
      <CourseCard course={selected} position={courses.indexOf(selected)} resolved={reads[selected.id]} settled={!!reads[selected.id]} onOpen={onOpen} />
      {/* Keep the aggregate available to the hero without adding another read. */}
      <span hidden data-club115-over-par={clubOverPar(figures) ?? undefined} />
    </section>}
  </>;
}
