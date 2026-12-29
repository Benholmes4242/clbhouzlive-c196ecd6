import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { ordinal } from '@/lib/text/numbers';
import { shortenCourseName, whyLine, type ArgumentRow } from './theArgument';
import './top100Compare.css';
import { CHART_CAP, MOVERS_MIN_RATINGS, comparisonLead, type CompareView } from './top100Tab119Rules';
import { emphasiseDigitRuns } from '../browse/coursesTab118Rules';
import '../browse/coursesTab118.css';

/** Brief 126: rows in the chosen view's order (listRank or memberRank). Brief 276: movers order by the size of the gap,
 *  then more ratings, then official order, and count only courses with 3 or more ratings and a gap. */
export function moverRows(rows: ArgumentRow[]): ArgumentRow[] {
  return rows.filter(r => r.divergence !== 0 && r.ratingCount >= MOVERS_MIN_RATINGS)
    .sort((a,b) => Math.abs(b.divergence)-Math.abs(a.divergence) || b.ratingCount-a.ratingCount || a.listRank-b.listRank);
}
export function sortedRows(rows: ArgumentRow[], view: CompareView): ArgumentRow[] {
  if (view === 'movers') return moverRows(rows);
  return [...rows].sort((a,b) => view === 'official' ? a.listRank-b.listRank : a.memberRank-b.memberRank);
}
export function chartRows(rows: ArgumentRow[], view: CompareView = 'official'): ArgumentRow[] {
  return sortedRows(rows, view).slice(0, CHART_CAP);
}
/** Brief 276: the page opens on Biggest movers whenever there is one to show. */
export const defaultCompareView = (rows: ArgumentRow[]): CompareView => moverRows(rows).length > 0 ? 'movers' : 'official';
function ViewToggle({ view, onChange, labels, className }: { view: CompareView; onChange: (v: CompareView) => void; labels: Partial<Record<CompareView, [string, string]>>; className?: string }) {
  return <span className={className ? `t100b-segments ${className}` : 't100b-segments'} aria-label="Comparison order" data-compare-toggle>{(Object.keys(labels) as CompareView[]).map(v => <button type="button" className="t100b-segment" key={v} data-compare-view={v} aria-pressed={view===v} onClick={() => onChange(v)}><span className="t100b-long">{labels[v]![0]}</span><span className="t100b-short">{labels[v]![1]}</span></button>)}</span>;
}
/* Brief 276: Biggest movers first; the sheet keeps the two full orders. */
const PAGE_LABELS: Partial<Record<CompareView, [string, string]>> = { movers: ['Biggest movers', 'Movers'], official: ['Official', 'Official'], golfers: ['Golfers’', 'Golfers’'] };
const SHEET_LABELS: Partial<Record<CompareView, [string, string]>> = { official: ['Official order', 'Official order'], golfers: ['Golfers’ order', 'Golfers’ order'] };
/** Opens inside the tapped row, under its track; a tap anywhere on the row except View course toggles it. */
function Detail({ row, n, onOpen, baseline }: { row: ArgumentRow; n:number; onOpen:(id:string)=>void; baseline?: Map<string, number> }) {
  /* Brief 73: positive = golfers moved it up over the last four weeks; zero or unknown renders nothing. */
  const move = baseline?.has(row.id) ? (baseline.get(row.id) as number) - row.memberRank : 0;
  return <div className="t100b-detail" data-compare-detail>
    <span className="t100b-thumb"><CourseImageFallback courseId={row.id} courseName={row.name} imageUrl={row.imageUrl} cssWidth={44} style={{ height: '100%' }} /></span>
    <span className="t100b-detail-copy"><span className="t100b-detail-line">Officially ranked <span className="t100b-number">{ordinal(row.publishedRank)}</span>, {row.divergence === 0 ? 'and' : 'but'} golfers rank it <span className="t100b-number">{ordinal(row.memberRank)}</span></span><span className="t100b-why">{whyLine(row,n)}</span>{move > 0 ? <span className="t100b-move" data-tone="up">▴{move} this month</span> : move < 0 ? <span className="t100b-move" data-tone="down">▾{Math.abs(move)} this month</span> : null}<button type="button" className="t100b-view" onClick={e => { e.stopPropagation(); onOpen(row.id); }}>View course ›</button></span>
  </div>;
}
/** A position's centre on the track, inset by the 6px half-width of the widest mark. */
function position(p: number, n: number) {
  return `calc((100% - 12px) * ${(p - 1) / Math.max(1, n - 1)} + 6px)`;
}
/** Option C: the full name and the gap above, the two positions and their numbers on the track. */
function CompareRow({ row, n, selected, onSelect, onOpen, baseline }: { row: ArgumentRow; n: number; selected: string | null; onSelect: (id: string) => void; onOpen: (id: string) => void; baseline?: Map<string, number> }) {
  const agree = row.divergence === 0;
  const up = row.divergence > 0;
  const fill = agree ? '' : up ? 't100b-green' : 't100b-red';
  const tone = agree ? '' : up ? 't100b-up' : 't100b-down';
  const gap = agree ? '=' : `${up ? '▴' : '▾'}${Math.abs(row.divergence)}`;
  const isSelected = selected===row.id;
  /* The wrapper owns the tap so the open panel stays tappable; the inner button carries the click by bubbling. */
  return <div className="t100b-rowwrap" data-compare-row={row.id} data-dim={selected!==null && !isSelected} data-selected={isSelected} onClick={() => onSelect(row.id)}><button type="button" className="t100b-crow" aria-label={row.name} aria-pressed={isSelected}>
    <span className="t100b-name-line"><span className="t100b-name">{shortenCourseName(row.name)}<small className="t119-rating-count" data-t119-rating-count>{row.ratingCount} ratings</small></span><b className={tone ? `t100b-badge ${tone}` : 't100b-badge'}>{gap}</b></span>
    <span className="t100b-track">
      {agree ? <i className="t100b-agree" style={{ left: position(row.listRank, n) }} /> : <>
        <i className={fill ? `t100b-connector ${fill}` : 't100b-connector'} style={{ left: position(Math.min(row.listRank, row.memberRank), n), width: `calc((100% - 12px) * ${Math.abs(row.divergence) / Math.max(1, n - 1)})` }} />
        <i className="t100b-dot t100b-official" style={{ left: position(row.listRank, n) }} />
        <i className={fill ? `t100b-dot t100b-member ${fill}` : 't100b-dot t100b-member'} style={{ left: position(row.memberRank, n) }} />
      </>}
      <em className="t100b-num" style={{ left: position(row.listRank, n) }}>{row.listRank}</em>
      {agree ? null : <em className={tone ? `t100b-num ${tone}` : 't100b-num'} style={{ left: position(row.memberRank, n) }}>{row.memberRank}</em>}
    </span>
  </button>{isSelected ? <Detail row={row} n={n} onOpen={onOpen} baseline={baseline} /> : null}</div>;
}
function Chart({ rows,n,selected,onSelect,onOpen,baseline }: { rows:ArgumentRow[];n:number;selected:string|null;onSelect:(id:string)=>void;onOpen:(id:string)=>void;baseline?:Map<string, number> }) {
  /* "Golfers agree" joins the key only when a row actually on screen agrees,
     so the page's capped ten and the see-all sheet are checked separately. */
  const agrees = rows.some(r => r.divergence === 0);
  return <><div className="t100b-keyrow"><div className="t100b-key"><span className="t100b-key-item"><i className="t100b-dot t100b-official t100b-key-dot" />Official</span><span className="t100b-key-item"><i className="t100b-dot t100b-member t100b-key-dot" />Golfers</span>{agrees ? <span className="t100b-key-item"><i className="t100b-agree t100b-key-dot" />Golfers agree</span> : null}</div></div><div className="t100b-axis"><span>1ST</span><span>{ordinal(n).toUpperCase()}</span></div>{rows.map(row => <CompareRow key={row.id} row={row} n={n} selected={selected} onSelect={onSelect} onOpen={onOpen} baseline={baseline} />)}</>;
}
/** Selection and view are local to each list-keyed chart (so both reset with the list);
 * the sheet opens in the page view with its own toggle; sheet course taps close before navigation. */
/** Brief 276: the page passes initialView (Biggest movers when there is one); on its own the chart opens in official order. */
export function Top100CompareChart({ rows,onOpenCourse,baseline,listLabel = 'Global',initialView = 'official' }: { rows:ArgumentRow[];onOpenCourse:(id:string)=>void;baseline?:Map<string, number>;listLabel?:string;initialView?:CompareView }) {
  const [selected,setSelected]=useState<string|null>(null), [all,setAll]=useState(false);
  const [view,setView]=useState<CompareView>(initialView), [sheetView,setSheetView]=useState<CompareView>('official');
  const select=(id:string) => setSelected(current => current===id ? null : id);
  const changeView=(v:CompareView) => { setView(v); setSelected(null); };
  const changeSheetView=(v:CompareView) => setSheetView(v);
  const openAll=() => { setSheetView(view === 'movers' ? 'official' : view); setAll(true); };
  const n=rows.length, capped=n>CHART_CAP, movers=moverRows(rows).length;
  return <div className="t100b-chart"><div className="ct118-lead" data-ct118-lead>{emphasiseDigitRuns(comparisonLead(n,listLabel,view,movers)).map((part,i) => part.emphasis ? <b key={i}>{part.text}</b> : <span key={i}>{part.text}</span>)}</div>
    <div className="t100b-togglerow" data-compare-togglerow><ViewToggle view={view} onChange={changeView} labels={PAGE_LABELS} />{capped ? <button type="button" className="t100b-see-all" onClick={openAll}><span className="t100b-long">SEE </span>ALL {n}<ChevronRight size={12} aria-hidden /></button> : null}</div>
    <Chart rows={chartRows(rows, view)} baseline={baseline} n={n} selected={selected} onSelect={select} onOpen={onOpenCourse} />
    {all ? <BottomSheet open onClose={() => setAll(false)} scrollBody ariaLabelledBy="t100b-all-title"><div className="t100b"><div className="t100b-sheet" data-compare-sheet><div className="t100b-kicker">GOLFERS VERSUS THE OFFICIAL LIST</div><div id="t100b-all-title" className="t100b-title">All {n} compared</div><div className="t100b-sub">{sheetView === 'official' ? 'In official order. Tap a course to see why.' : 'In golfers’ order. Tap a course to see why.'}</div><div className="t100b-sheet-toggle"><ViewToggle view={sheetView} onChange={changeSheetView} labels={SHEET_LABELS} /></div><div className="t100b-chart"><Chart rows={sortedRows(rows, sheetView)} baseline={baseline} n={n} selected={selected} onSelect={select} onOpen={id => { setAll(false); onOpenCourse(id); }} /></div></div></div></BottomSheet> : null}
  </div>;
}
