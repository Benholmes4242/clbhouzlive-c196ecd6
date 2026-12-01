import { useTranslation } from 'react-i18next';
import type { PlayerResult,PlayerPickHistory } from '../data/usePlayerData';
import { roundAnalysis,roundLead,scoreText,majorsLine,majorShortName,pickHistoryLine,newest } from '../playerRules';
import { pronouns } from '../../components/overview-v3/HybridHeroBands/pickInsightRules';
import { isAnyMajor } from '../../utils/majorScope';
import { PlayerSection,PlayerLine } from './PlayerSection';
/** Brief 69C: split helpers for the hybrid heads; roundLead/majorsLine wording unchanged. */
export const capFirst=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
export const roundsLede=(rest:string)=>capFirst(rest.replace(/^: /,''));
export function majorsHead(line:string):{title:string;lede:string|null}{const i=line.indexOf(', and ');if(i<0)return {title:line.replace(/\.$/,''),lede:null};const rest=line.slice(i+6);return {title:line.slice(0,i),lede:capFirst(rest.endsWith('.')?rest:`${rest}.`)};}
export function PlayerRoundByRound({results,tour}:{results:PlayerResult[];tour:string}) {
 const {t}=useTranslation('tourhub'),copy=(k:string,o:Record<string,unknown>={})=>t(`player.v3.${k}`,o);const r=roundAnalysis(results);if(results.length<3||!r.best.length)return null;
 const max=Math.max(...r.averages.map(v=>Math.abs(v??0)),.1);const lead=roundLead(r.averages,tour);
 const bars=<div className="pv-rounds num">{r.averages.map((v,i)=><div key={i} data-best={i===r.lowest}>{v!=null&&<><b className={v<0?'pv-under':''}>{`${v<0?'−':v>0?'+':''}${Math.abs(v).toFixed(1)}`}</b><i style={{height:`${Math.abs(v)/max*84}px`}}/></>}<span>R{i+1}</span></div>)}</div>;
 const best=r.best.map(b=><div className="pv-best-row num" key={`${b.result.tournament_id}-${b.n}`}><b className={b.score<0?'pv-under':''}>{scoreText(b.score)}</b><span>{b.result.name}</span><small>{copy('hybrid.roundMonth',{n:b.n,month:new Intl.DateTimeFormat('en-GB',{month:'short'}).format(new Date(b.result.end_date))})}</small></div>);
 if(!lead) return <PlayerSection id="rounds" title={copy('roundByRound')} right={copy('averageToPar')}>{bars}</PlayerSection>;
 return <PlayerSection id="rounds" title={copy('roundByRound')} finding={lead.bold} lede={roundsLede(lead.rest)} note={copy('hybrid.averageToPar')}><div className="ov48-card pv9-rounds-card">{bars}<div className="pv9-grp" data-best-rounds>{copy('bestRounds')}</div>{best}</div></PlayerSection>;
}
export function PlayerMajors({results,year}:{results:PlayerResult[];year:number}) {
 const {t}=useTranslation('tourhub');const copy=(k:string)=>t(`player.v3.${k}`),rows=results.filter(r=>isAnyMajor(r.name));if(!rows.length)return null;
 const head=majorsHead(majorsLine(results));
 return <PlayerSection id="majors" title={copy('majors')} finding={head.title} lede={head.lede??undefined} note={String(year)}><div className="pv-major-tiles pv9-major-tiles num">{['Masters','PGA','U.S. Open','The Open'].map(label=>{const r=rows.find(r=>majorShortName(r.name)===label);return <div key={label}><small>{label}</small>{r?<><b className={r.is_winner?'pv-win':['MC','WD'].includes(r.display_position)?'pv-out':''} data-won={r.is_winner||undefined}>{r.display_position}</b>{typeof r.score==='number'&&r.display_position!=='MC'&&<span className={r.score<0?'pv-under':''}>{scoreText(r.score)}</span>}</>:<b data-empty>{copy('didntPlay')}</b>}</div>;})}</div></PlayerSection>;
}
export function PlayerPicks({history,tour,onRecord}:{history:PlayerPickHistory|null;tour:string;onRecord:()=>void}) {
 const {t}=useTranslation('tourhub');const copy=(k:string,o:Record<string,unknown>={})=>t(`player.v3.${k}`,o);if(!history?.picks.length)return null;
 const p=pronouns(tour),line=pickHistoryLine(history,tour);
 const shown=newest(history.picks).slice(0,3);
 return <PlayerSection id="picks" title={copy('inOurPicks')} finding={copy('hybrid.pickedTitle',{object:p.object.toLowerCase(),times:line.bold})} lede={line.rest||undefined} action={{label:copy('hybrid.ourRecord'),onClick:onRecord}}><div className="pv9-pick-tiles num" style={{gridTemplateColumns:`repeat(${Math.min(shown.length,3)},minmax(0,1fr))`}}>{shown.map(r=><div key={r.tournament_id} data-pick-tile><small>{r.name}</small><b className={r.won?'pv-win':''} data-won={r.won||undefined}>{r.position}</b></div>)}</div></PlayerSection>;
}
