/** Brief 69B: His shots and You against him are two hybrid sections. The
 * callout's bold is the shots title and its rest the lede (no callout card);
 * the you section keeps data-you-against and the member/five-round gate.
 * holeValue/holeGains/holeCallout/youAgainst arithmetic is unchanged. */
import { useTranslation } from 'react-i18next';
import type { PlayerHoles } from '../data/usePlayerData';
import type { MyScoring,TourAverages } from '../../players-v2/you/youAndTourRules';
import { HOLE_NUMBERS,holeValue,holeCallout,youAgainst,signed } from '../playerRules';
import { pronouns } from '../../components/overview-v3/HybridHeroBands/pickInsightRules';
import { HybridHead } from '../../components/overview-v3/OverviewHybridSections';
import { PlayerSection } from './PlayerSection';
function Axis({delta,scale}:{delta:number;scale:number}) {const width=Math.min(46,Math.abs(delta)/scale*46);return <div className="pv-gap"><span className="pv-axis"/><i data-worse={delta>0} style={{width:`${width}%`,...(delta<0?{right:'50%'}:{left:'50%'})}}/></div>;}
/** Splits copy on <b>…</b> so bold runs render without Trans. */
export const boldRuns=(s:string)=>s.split(/<b>(.*?)<\/b>/).map((part,i)=>i%2?<b key={i}>{part}</b>:part);
export const youFootValues=(you:ReturnType<typeof youAgainst>,him:PlayerHoles,mine:MyScoring,code:string)=>{const p=pronouns(code),n=you.widest.n;return {his:p.possessive.toLowerCase(),a:you.rows[0].holes,b:you.rows[1].holes,c:you.rows[2].holes,n,he:p.subject.toLowerCase(),hisValue:signed(holeValue(him,n)),yours:signed(holeValue(mine,n))};};
export const calloutLede=(rest:string)=>{const s=rest.replace(/^, /,'');return s.charAt(0).toUpperCase()+s.slice(1);};
export function PlayerShots({him,tour,mine,code}:{him:PlayerHoles;tour:TourAverages;mine:MyScoring|null;code:string}) {
 const {t}=useTranslation('tourhub');const p=pronouns(code),copy=(k:string,o:Record<string,unknown>={})=>t(`player.v3.${k}`,o);const you=mine&&mine.rounds>=5?youAgainst(mine,him):null;
 const callout=holeCallout(him,tour,code);
 return <><PlayerSection id="shots" title={copy('shots',{possessive:p.possessive.toUpperCase()})} finding={callout.bold} lede={calloutLede(callout.rest)} note={copy('hybrid.roundsNote',{count:him.rounds})}>
 <div className="ov48-card pv9-shots-card"><div className="pv-hole pv-hole-head"><span/><div>{copy('betterWorse')}</div><span>{p.object.toUpperCase()}</span><span>{copy('tour')}</span></div>
 {HOLE_NUMBERS.map(n=><div className="pv-hole num" key={n}><b>{copy('par',{n})}</b><Axis delta={holeValue(him,n)-holeValue(tour,n)} scale={.06}/><strong className={holeValue(him,n)<0?'pv-under':''}>{signed(holeValue(him,n))}</strong><span>{signed(holeValue(tour,n))}</span></div>)}
 <div className="pv-hole num"><b>{copy('bogeys')}</b><Axis delta={(him.bogey_rate-tour.bogey_rate)*100} scale={6}/><strong>{(him.bogey_rate*100).toFixed(1)}%</strong><span>{(tour.bogey_rate*100).toFixed(1)}%</span></div><div className="pl-foot">{copy('holeCaption')}</div></div></PlayerSection>
 {you&&mine&&you.widest&&<section className="pv9-sec pv9-you" data-player-section="you" data-you-against><HybridHead tone="you" eyebrow={copy('youAgainst',{object:p.object.toUpperCase()})} title={copy(you.total>=0?'heBeatsYou':'youBeatHim',{subject:p.subject,object:p.object,n:Math.round(Math.abs(you.total))})} note={copy('hybrid.youNote',{count:mine.rounds})}/>
 <div className="ov48-card pv9-you-card"><div className="pv9-you-tiles num">{you.rows.map(r=><div key={r.n} data-you-tile={r.n}><small>{copy('par',{n:r.n})}</small><b>{r.gap.toFixed(1)}</b></div>)}</div><p className="pl-foot" data-you-foot>{boldRuns(copy('hybrid.youFoot',youFootValues(you,him,mine,code)))}</p></div></section>}
 </>;
}
