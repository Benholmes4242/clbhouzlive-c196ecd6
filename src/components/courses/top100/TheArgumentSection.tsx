import { shortenCourseName, type ArgumentRow } from './theArgument';
import { Top100CompareChart } from './Top100CompareChart';
import './top100Compare.css';
import { ordinal } from '@/lib/text/numbers';

interface Props {
  rows?: ArgumentRow[];
  /** Fallback chart input when rows is absent (Brief 73: rows ?? [...higher, ...lower]). */
  higher?: ArgumentRow[];
  lower?: ArgumentRow[];
  renderedList?: string;
  listLabel?: string;
  onOpenCourse: (courseId: string) => void;
  /** BRIEF_TOP100_MONTHLY_MOVE: golfers' position four weeks ago, per course.
   *  Brief 73: read only by the chart's Detail panel; absent or missing a
   *  course, or no movement = no move line, no reserved height. */
  baseline?: Map<string, number>;
}

/** Exactly one active-list section; empty small qualifying sets are omitted by the panel.
 *  Brief 73: kicker, title, chart — the higher/lower lists are gone; their facts live in the chart's Detail panel. */
export function TheArgumentSection({ rows, renderedList, higher = [], lower = [], baseline, onOpenCourse }: Props) {
  const all = rows ?? [...higher, ...lower];
  const leader = all.find(r => r.memberRank === 1) ?? [...all].sort((a,b) => a.memberRank-b.memberRank)[0];
  if (!leader) return null;
  return (
    <section className="t100b-section" data-golfers-versus={renderedList}>
      <div className="t100b-kicker">GOLFERS VERSUS THE OFFICIAL LIST</div>
      <div className="t100b-title">Golfers put {shortenCourseName(leader.name)} 1st. The list has it {ordinal(leader.publishedRank)}.</div>
      <Top100CompareChart rows={all} baseline={baseline} onOpenCourse={onOpenCourse} />
    </section>
  );
}
