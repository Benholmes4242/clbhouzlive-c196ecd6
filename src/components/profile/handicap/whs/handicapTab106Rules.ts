/** Brief 106: presentation rules consume existing WHS snapshots only. Real
 * counting membership is always is_counter; shared WHS maths owns projections.
 * Ben's 5 Dec rulings: Since captions for ongoing runs; lock prefix only a/b;
 * reconnect content opacity .4 (owned by profileHandicap106.css).
 */
import { format } from 'date-fns';
import { counterWindow, countsTowardIndex } from '@/lib/whs/counting';
import { indexFromDifferentials, indexWithCandidate, differentialFromGross } from '@/lib/whs/coursePlay';
import { deriveAgeingOut, settleAfterRounds } from '@/lib/whs/ageingOut';
import { pickCourse } from '@/lib/whs/pickCourse';
import { isReasonableDiff } from '@/lib/whs/handicapMath';
import type { HandicapPoint, WhsScore, WhsScoreWithIndex } from '@/lib/whs/types';
import type { StrokesGo, ParTypeRow } from '@/lib/whs/strokesGo';
import { lockFacts } from './sections/LockedCard';

export const r1 = (n: number) => Math.round(n * 10) / 10;
export const formatIndex = (n: number) => n < 0 ? `+${Math.abs(n).toFixed(1)}` : n.toFixed(1);
export const words = (n: number) => ['zero','one','two','three','four','five','six','seven','eight'][n] ?? String(n);
export const day = (date: string | number) => format(new Date(date), 'd MMM');
export const COPY106 = {
  next: "What's next", filling: 'Your record is still filling up',
  counts: 'Rounds that count', fullTitle: 'Your index is the average of these eight',
  fullLead: 'Your last twenty, oldest to newest. Green counts. The line is the worst round that still counts.',
  strokes: 'Where the strokes go', records: 'Records', recordsTitle: 'Your handicap at its best',
  connectTitle: 'Connect your handicap', connectBody: 'Link your England Golf record and this tab becomes your handicap, explained.',
  connectRows: [
    ['Your index and where it is heading', 'How it has moved, and what your next five rounds can do to it.'],
    ['The eight rounds that make it', 'Which count, when each one drops out, and what replaces it.'],
    ['Where your shots go', 'Par 3s, 4s and 5s, from every hole you have scored.'],
  ],
  reconnectTitle: 'England Golf needs you to sign in again',
};
export interface RangePoint { ts: number; v: number }
export function rangeTiles(points: readonly RangePoint[]) {
  if (!points.length) return null;
  const low = Math.min(...points.map(p => p.v)), high = Math.max(...points.map(p => p.v));
  if (low.toFixed(1) === high.toFixed(1)) return null;
  const caption = (value: number) => {
    let i = points.length - 1;
    while (i >= 0 && points[i].v !== value) i--;
    const ongoing = i === points.length - 1;
    while (i > 0 && points[i - 1].v === value) i--;
    return `${ongoing ? 'Since ' : ''}${day(points[i].ts)}`;
  };
  return [
    { label: 'Started', value: points[0].v, caption: day(points[0].ts) },
    { label: 'Low', value: low, caption: caption(low) },
    { label: 'High', value: high, caption: caption(high) },
  ];
}
export function capsLine(scores: readonly WhsScore[], history: readonly HandicapPoint[], current: number | null) {
  if (scores.length < 20 || current == null) return null;
  const end = Math.max(...scores.map(s => new Date(s.play_date).getTime()).filter(Number.isFinite));
  const values = history.filter(p => { const t = new Date(p.observed_at).getTime(); return t >= end - 365 * 86400000 && t <= end && Number.isFinite(p.handicap_index); }).map(p => p.handicap_index);
  if (!values.length) return null;
  const low = Math.min(...values), soft = low + 3, hard = low + 5;
  return { low, soft, hard, past: current > soft };
}
export function fillingCopy(n: number) { return `Nothing drops out until you have twenty rounds. You have ${n}, so every round you post adds to them: ${20 - n} to go.`; }
export function whatsNext(scores: readonly WhsScore[], current: number | null) {
  const recent = counterWindow(scores);
  if (recent.length < 20) return recent.length >= 2 ? { kind: 'filling' as const, count: recent.length } : null;
  const window = [...recent].sort((a,b) => Date.parse(a.play_date) - Date.parse(b.play_date));
  if (current == null || window.some(r => typeof r.handicap_differential !== 'number' || !Number.isFinite(r.handicap_differential))) return null;
  const diffs = window.map(r => r.handicap_differential as number), mean = indexFromDifferentials(diffs);
  if (mean == null || r1(mean) !== r1(current)) return null;
  const minimum = Math.min(...diffs), best = window.slice(0,5).findIndex(r => r.handicap_differential === minimum);
  const counter = window.slice(0,5).findIndex(countsTowardIndex);
  const kind = best >= 0 ? 'a' : counter >= 0 ? 'b' : 'c';
  const k = (kind === 'a' ? best : counter) + 1;
  const title = kind === 'c' ? "It can't go up in your next five rounds" : `${kind === 'a' ? 'Your best round' : 'A counting round'} drops out ${k === 1 ? 'next round' : `in ${words(k)} rounds`}`;
  const lead = kind === 'c' ? 'None of the five rounds that leave next count, so whatever you shoot it holds or comes down.' : 'If none of your next five rounds count, this is where your index goes.';
  const locked = lockFacts(recent) != null;
  const rows = window.slice(0,5).map((leaving,i) => {
    const raw = settleAfterRounds(diffs,i+1);
    const figure = r1(raw ?? current);
    const previous = i === 0 ? r1(current) : r1(settleAfterRounds(diffs,i) ?? current);
    const replacement = diffs.slice(i+1).sort((a,b) => a-b)[7];
    return { leaving, figure, rise: r1(figure - previous), best: leaving.handicap_differential === minimum, replacement };
  });
  const course = pickCourse(recent);
  let target: { gross: number; index: number } | null = null;
  if (course) for (let g = Math.ceil(course.cr + 60); g >= Math.floor(course.cr - 40); g--) {
    const x = indexWithCandidate(diffs, differentialFromGross(g,course.cr,course.slope));
    if (x != null && r1(x) < r1(current)) { target = {gross:g,index:r1(x)}; break; }
  }
  const ageing = deriveAgeingOut(scores as readonly WhsScoreWithIndex[], current, course);
  return { kind, title, lead, rows, locked, course, target, ageing, prefix: locked && kind !== 'c' };
}
export function countingCopy(n: number,c: number) {
  return n === 20 ? {title:COPY106.fullTitle, lead:COPY106.fullLead} : {
    title: `${c} of your ${n} rounds count`,
    lead: n >= 7 ? `With ${n} rounds, your index is the average of your best ${words(c)}. At twenty it becomes your best eight.` : `With ${n} rounds, your index comes from your best ${words(c)}, with an adjustment while your record is short. At twenty it becomes your best eight.`,
  };
}
export const counterMean = (scores: readonly WhsScore[]) => { const c = scores.filter(countsTowardIndex).filter(s => s.handicap_differential != null && Number.isFinite(s.handicap_differential)); return c.length ? c.reduce((sum,s) => sum + (s.handicap_differential as number),0) / c.length : null; };
export const trimMean = (n: number) => String(Number(n.toFixed(3)));
export function shotShare(s: StrokesGo, row: ParTypeRow) { const sum = s.rows.reduce((a,r) => a + (r.shotsPerRound ?? 0),0); return sum > 0 ? Math.round((row.shotsPerRound ?? 0) / sum * 100) : 0; }
export function strokesTitle(s: StrokesGo) { const d=s.dominant; return d ? `Par ${d.parN}s are ${Math.round(d.holesPlayed/s.totalHoles*100)}% of your holes and ${shotShare(s,d)}% of your lost shots` : COPY106.strokes; }
export function withheldHoles(n: number) { return `This appears once you've played 180 holes with hole-by-hole scores.${n ? ` You have ${n.toLocaleString('en-GB')}.` : ''}`; }
export function handicapRecords(scores: readonly WhsScore[], history: readonly HandicapPoint[], current: number | null) {
  const points = history.filter(p => Number.isFinite(p.handicap_index) && Number.isFinite(Date.parse(p.observed_at))).sort((a,b) => Date.parse(a.observed_at)-Date.parse(b.observed_at));
  const low = points.length ? Math.min(...points.map(p => p.handicap_index)) : null;
  let lowDate = '';
  if (low != null) { let i=points.length-1; while (i >= 0 && points[i].handicap_index !== low) i--; while (i>0 && points[i-1].handicap_index===low) i--; lowDate=points[i].observed_at; }
  const best = scores.filter(isReasonableDiff).filter(s => s.adjusted_gross != null).sort((a,b) => (a.handicap_differential as number)-(b.handicap_differential as number) || Date.parse(a.play_date)-Date.parse(b.play_date))[0] ?? null;
  return {low, lowDate, lowCaption: low == null ? '' : `${format(new Date(lowDate),'d MMM yyyy')}${current == null ? '' : r1(current-low) === 0 ? ' · your index today' : ` · ${(current-low).toFixed(1)} below today`}`, best,
    bestCaption: best ? `${best.adjusted_gross} at ${best.course?.name ?? ''} · ${format(new Date(best.play_date),'MMM yyyy')}${best.handicap_index_at_time != null ? `, off ${formatIndex(best.handicap_index_at_time)} that day` : ''}` : '' };
}
export function footerCopy(provider: string | null | undefined, synced: string | null | undefined, now = Date.now()) {
  const label = provider === 'england_golf' ? 'England Golf' : 'Your handicap body';
  if (!synced || !Number.isFinite(Date.parse(synced))) return label;
  const age = Math.max(0, now-Date.parse(synced)), m=Math.floor(age/60000), h=Math.floor(age/3600000);
  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate()-1);
  const when = m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : h < 24 ? `${h} ${h===1 ? 'hour' : 'hours'} ago` : new Date(synced).toDateString() === yesterday.toDateString() ? 'yesterday' : `on ${day(synced)}`;
  return `${label} · updated ${when}`;
}
export function reauthCopy(synced: string | null) { return `Until you do, nothing new comes through. ${synced && Number.isFinite(Date.parse(synced)) ? `Everything below is as it stood on ${day(synced)}.` : 'Everything below is from the last update.'}`; }
