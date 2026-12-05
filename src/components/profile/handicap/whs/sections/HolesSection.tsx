/** Brief 106: owner-only existing scoring-breakdown payload. deriveStrokesGo
 * retains sample gates and outcome maths; shotShare owns title and row shares.
 */
import React, { useEffect, useRef } from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useScoringBreakdownAllCourses } from '@/lib/whs/hooks';
import { deriveStrokesGo } from '@/lib/whs/strokesGo';
import { COPY106, shotShare, strokesTitle, withheldHoles } from '../handicapTab106Rules';
import '../profileHandicap106.css';
interface Props { userId: string | undefined; connectionId: string | undefined; readOnly?: boolean }
export const HolesSection: React.FC<Props> = ({readOnly=false}) => {
  const {data:breakdown,isLoading} = useScoringBreakdownAllCourses(!readOnly);
  const s = breakdown ? deriveStrokesGo({par3:breakdown.par3,par4:breakdown.par4,par5:breakdown.par5}) : null;
  const withheld = !s || s.totalHoles < 180;
  const fired = useRef(false);
  useEffect(() => { if(isLoading || fired.current) return; fired.current=true; analyticsEvents.track(withheld ? 'handicap_section_withheld' : 'handicap_section_shown',{section:'holes',holes:s?.totalHoles ?? 0,required:180}); },[isLoading,withheld,s]);
  if(readOnly || isLoading) return null;
  if(withheld || !s) return <section className="ph106-section"><div className="ph106-head"><Head86 kicker={COPY106.strokes} title={COPY106.strokes}/></div><div className="ph106-held">{withheldHoles(s?.totalHoles ?? 0)}</div></section>;
  const bands=s.bands ? [{key:'birdie',pct:s.bands.birdiePlus,label:'Birdie+'},{key:'par',pct:s.bands.par,label:'Par'},{key:'bogey',pct:s.bands.bogey,label:'Bogey'},{key:'double',pct:s.bands.doublePlus,label:'Double+'}] : null;
  return <section className="ph106-section"><div className="ph106-head"><Head86 kicker={COPY106.strokes} title={strokesTitle(s)}/><p className="ph106-lead">All time, across {s.totalHoles.toLocaleString('en-GB')} holes with hole-by-hole scores.</p></div>
    {s.rows.map(row => <div className={`ph106-par ${row.parN===s.dominant?.parN ? 'ph106-dominant' : ''}`} key={row.parN} data-ph106-par={row.parN}>
      <div className="ph106-par-top"><b>Par {row.parN}s</b>{row.shotsPerRound != null && <span>{row.perHole < 0 ? '−' : '+'}{Math.abs(row.perHole).toFixed(2)}<small>a hole</small></span>}</div>
      <div className="ph106-track">{row.shotsPerRound != null && <div className="ph106-fill" style={{width:`${Math.max(0,Math.min(100,shotShare(s,row)))}%`}}/>}</div>
      <div className="ph106-par-meta">{row.shotsPerRound != null ? <><b>{shotShare(s,row)}% of your lost shots</b> · {row.shotsPerRound.toFixed(1)} a round · </> : <>{row.holesPerRound.toFixed(1)} holes a round · </>}{row.holesPlayed.toLocaleString('en-GB')} holes</div>
    </div>)}
    {bands && <><div className="ph106-outcomes" aria-hidden>{bands.filter(b => b.pct>0).map(b => <div className={`ph106-band-${b.key}`} key={b.key} style={{width:`${b.pct}%`}}/>)}</div><div className="ph106-outcome-labels">{bands.map(b => <div key={b.key}><b className={`ph106-band-value-${b.key}`}>{b.pct}%</b><span>{b.label}</span></div>)}</div></>}
  </section>;
};
export default HolesSection;
