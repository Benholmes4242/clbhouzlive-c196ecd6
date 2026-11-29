/** Shared split/heat geometry only. Callers own eligibility: the overview
 * retains holeAverages' floor; HolesSheet draws every finite RPC average. */
import type { CSSProperties } from 'react';
import '@/styles/tour-overview-hybrid.css';
import '@/styles/tour-holes-hybrid.css';
export interface HybridCourseShares { birdie: number; par: number; bogey: number; double: number }
export const HYBRID_SPLIT = [
  ['birdie', 'Birdie+', 'Birdie or better'], ['par', 'Par', 'Par'],
  ['bogey', 'Bogey', 'Bogey'], ['double', 'Double+', 'Double or worse'],
] as const;
export const splitColor = (key: string) => `var(--tour-split-${key})`;
export function HybridScoringSplit({ shares }: { shares: HybridCourseShares }) {
  return <div className="ov57-split-block" data-hybrid-course-split><div className="ov57-split">{HYBRID_SPLIT.filter(([k]) => shares[k] > 0).map(([k]) => <i key={k} data-split={k} style={{ flexGrow: shares[k], background: splitColor(k) }} />)}</div><div className="ov57-split-key">{HYBRID_SPLIT.map(([k, label]) => <div key={k} data-split-key={k}><b>{Math.round(shares[k] * 100)}%</b><span><i style={{ background: splitColor(k) }} />{label}</span></div>)}</div></div>;
}
export function HybridHeatGrid({ holes }: { holes: Array<{ hole: number; value: number | null }> }) {
  const max = Math.max(0, ...holes.map(h => Math.abs(h.value ?? 0)));
  return <div className="ov48-heat-grid">{holes.map(h => {
    const under = h.value != null && h.value < 0;
    const alpha = h.value == null || h.value === 0 || max === 0 ? 8 : 100 * (under ? .15 + .6 * Math.abs(h.value) / max : .08 + .8 * h.value / max);
    return <div key={h.hole} className="ov48-heat-hole" data-hole={h.hole} data-under={under ? '' : undefined} style={{ '--ov48-heat-alpha': `${alpha}%` } as CSSProperties}><i /><span>{h.hole}</span></div>;
  })}</div>;
}