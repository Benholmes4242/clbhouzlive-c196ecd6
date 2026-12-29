import { shortenCourseName, type ArgumentRow } from './theArgument';
import { Top100CompareChart, defaultCompareView } from './Top100CompareChart';
import './top100Compare.css';
import { ordinal } from '@/lib/text/numbers';
import { Head86 } from '../course-detail/about/lower86Bits';

interface Props {
  rows: ArgumentRow[];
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
export function TheArgumentSection({ rows, renderedList, listLabel = 'Global', baseline, onOpenCourse }: Props) {
  const all = rows;
  const leader = all.find(r => r.memberRank === 1) ?? [...all].sort((a,b) => a.memberRank-b.memberRank)[0];
  if (!leader) return null;
  return (
    <section className="t100b-section" data-golfers-versus={renderedList}>
      <Head86 kicker="Golfers versus the official list" title={`Golfers put ${shortenCourseName(leader.name)} 1st. The list has it ${ordinal(leader.publishedRank)}.`} />
      <Top100CompareChart rows={all} listLabel={listLabel} baseline={baseline} onOpenCourse={onOpenCourse} initialView={defaultCompareView(all)} />
    </section>
  );
}
