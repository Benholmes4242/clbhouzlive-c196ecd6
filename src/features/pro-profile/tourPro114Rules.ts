/** Brief 114: shared pure season/ranking/figure rules for hero, Overview and
 * Tour/Courses. Source country stays verbatim OWGR (Ben's 6 Dec ruling). */
import { eventYear, finishPosition, finishLabel, monthLabel, seasonSummary, sortedEvents, type ProEvent, type WorldRank } from './proProfileRules';
import type { ProTourCourseEvent } from '@/hooks/useProTourCourses';
export const seasonYear114 = (events: ProEvent[], now = new Date()) => events.some(e => e.finish != null && eventYear(e) === now.getUTCFullYear()) ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
export const seasonRows114 = (events: ProEvent[], year: number) => sortedEvents(events.filter(e => eventYear(e) === year && e.finish != null));
export function shortEventName114(name: string) {
  const stripped = name.replace(/\s+(?:supported|powered|presented)\s+by\b.*$/i, '').trim();
  const match = /\b(?:Golf|Challenge|PGA|Championship|Classic|Trophy|Invitational|Masters)\b/i.exec(stripped);
  return match && match.index > 0 ? stripped.slice(0, match.index).trim() : stripped;
}
export function worldGlass114(rank: WorldRank, events: ProEvent[], owner: boolean, currentYear = new Date().getUTCFullYear()) {
  const base = rank.season_start_rank;
  const delta = base == null ? null : base - rank.rank;
  const best = sortedEvents(events.filter(e => e.owgr_rank_after === rank.best_rank)).sort((a,b) => (b.end_date ?? b.start_date ?? '').localeCompare(a.end_date ?? a.start_date ?? ''))[0];
  const date = best?.end_date ?? best?.start_date;
  const year = date ? Number(date.slice(0,4)) : null;
  return { figure: `#${rank.rank.toLocaleString('en-GB')}`, line: delta == null ? null : delta === 0 ? 'No change this season' : `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta).toLocaleString('en-GB')}`, rest: delta ? 'this season' : '', tone: delta != null && delta > 0 ? 'up' : 'worse', sub: rank.best_rank === rank.rank ? owner ? 'At your career high' : 'At his career high' : rank.best_rank == null ? null : `Career high #${rank.best_rank.toLocaleString('en-GB')}${date ? ` · ${monthLabel(date)}${year !== currentYear ? ` ${year}` : ''}` : ''}` };
}
export function seasonTiles114(events: ProEvent[], year: number) {
  const summary = seasonSummary(events,year);
  const best = seasonRows114(events,year).filter(e => finishPosition(e.finish) != null).sort((a,b) => Number(finishPosition(a.finish))-Number(finishPosition(b.finish)))[0];
  return [{ id:'events',value:String(summary.events),label:'EVENTS',caption:String(year) },{ id:'cuts',value:String(summary.cuts),label:'CUTS MADE',caption:`${summary.events ? Math.round(summary.cuts / summary.events * 100) : 0}%` },{ id:'best',value:finishLabel(summary.best),label:'BEST',caption:best ? shortEventName114(best.event_name) : '' }];
}
export function formBuckets114(events: ProEvent[]) {
  const counts=[0,0,0,0];
  for(const e of events){const p=finishPosition(e.finish);counts[['MC','WD','DQ'].includes(e.finish?.toUpperCase() ?? '') ? 3 : p != null && p <= 10 ? 0 : p != null && p <=25 ? 1 : 2]++;}
  return counts;
}
export function seasonMetrics114(events:ProEvent[],year:number){
  const rows=seasonRows114(events,year),s=seasonSummary(events,year);
  const strokes=rows.flatMap(e=>e.source==='owgr'?e.rounds.filter(r=>r.source==='owgr'&&r.strokes!=null).map(r=>Number(r.strokes)):[]);
  const points=rows.reduce((sum,e)=>sum+(e.owgr_points ?? 0),0);
  return {starts:s.events,cuts:s.events?Math.round(s.cuts/s.events*100):null,top10s:s.top10s,best:finishPosition(s.best),bestLabel:finishLabel(s.best),scoring:strokes.length?strokes.reduce((a,b)=>a+b,0)/strokes.length:null,sixties:strokes.length?strokes.filter(n=>n<=69).length:null,points};
}
export function comparison114(events:ProEvent[],year:number,previousEvents=events){
  const now=seasonMetrics114(events,year),prev=seasonMetrics114(previousEvents,year-1);
  const specs=[['Starts','starts',false],['Cuts made','cuts',true],['Top 10s','top10s',true],['Best finish','best',false],['Scoring','scoring',false],['Rounds in the 60s','sixties',true],['Ranking points','points',true]] as const;
  const rows=specs.flatMap(([label,key,higher])=>{const a=now[key],b=prev[key];if(a==null||b==null||key==='points'&&a===0&&b===0)return [];const direction=key==='starts'||a===b?0:(higher?a>b:a<b)?1:-1;const format=(v:number,metrics:typeof now)=>key==='best'?metrics.bestLabel:key==='cuts'?`${v}%`:key==='scoring'?v.toFixed(1):key==='points'?v.toFixed(2):String(v);return [{label,key,current:format(a,now),previous:format(b,prev),direction}];});
  const balance=rows.reduce((n,r)=>n+r.direction,0);
  return {visible:now.starts>=1&&prev.starts>=3,rows,direction:balance>0?'better':balance<0?'worse':'level'};
}
export function biggestWeeks114(events:ProEvent[],year:number,linked:boolean){
 const eligible=seasonRows114(events,year).filter(e=>linked?finishPosition(e.finish)!=null:(e.owgr_points??0)>0).sort((a,b)=>linked?Number(finishPosition(a.finish))-Number(finishPosition(b.finish)):(b.owgr_points??0)-(a.owgr_points??0));
 const top=eligible.slice(0,3),total=eligible.reduce((n,e)=>n+(e.owgr_points??0),0);
 return {top,total,showPercent:!linked&&eligible.length>=4,percent:total?Math.round(top.reduce((n,e)=>n+(e.owgr_points??0),0)/total*100):0,width:(e:ProEvent)=>top[0]?.owgr_points ? (e.owgr_points??0)/top[0].owgr_points*100 : 0};
}
export function ranking114(events:ProEvent[],rank:WorldRank|null,year:number,currentYear=new Date().getUTCFullYear()){
 const counted=seasonRows114(events,year).filter(e=>e.owgr_rank_after!=null&&(e.end_date??e.start_date)).sort((a,b)=>(a.end_date??a.start_date??'').localeCompare(b.end_date??b.start_date??''));
 if(!rank||counted.length<2)return null;
 const january=year!==currentYear,start=january?counted[0].owgr_rank_before:rank.season_start_rank,end=january?rank.season_start_rank:rank.rank;
 if(start==null||end==null)return null;
 const points=[{rank:start,date:`${year}-01-01`,event:null as ProEvent|null},...counted.map(e=>({rank:Number(e.owgr_rank_after),date:e.end_date??e.start_date??'',event:e})),{rank:end,date:january?`${year}-12-31`:rank.ranking_date,event:null}];
 const best=points.reduce((a,b)=>b.rank<a.rank?b:a),min=Math.min(...points.map(p=>p.rank)),max=Math.max(...points.map(p=>p.rank)),padding=Math.max(1,(max-min)*.12),lo=min-padding,hi=max+padding;
 const first=Date.UTC(year,0,1),last=Date.UTC(year+1,0,1)-86400000;
 const plotted=points.map(p=>({...p,x:6+Math.max(0,Math.min(1,(Date.parse(p.date)-first)/(last-first)))*318,y:14+(p.rank-lo)/(hi-lo)*90}));
 return {points:plotted,best:plotted[points.indexOf(best)],start,end,january,careerHigh:best.rank===rank.best_rank,movement:start-end};
}
export function tourLead114(events:ProEvent[],year:number){const s=seasonSummary(events,year),pts=seasonRows114(events,year).reduce((n,e)=>n+(e.owgr_points??0),0);return `${s.events} ${s.events===1?'start':'starts'} · ${s.cuts} ${s.cuts===1?'cut':'cuts'} made${s.best?` · best ${finishLabel(s.best)}`:''}${pts>0?` · ${pts.toFixed(2)} ranking points`:''}`;}
export function courseTiles114(map:Map<string,ProTourCourseEvent>,metadata:{id:string;name:string}[]){const best=[...map].filter(([,e])=>finishPosition(e.finish)!=null).sort((a,b)=>Number(finishPosition(a[1].finish))-Number(finishPosition(b[1].finish)))[0];return [{label:'Best finish',value:finishLabel(best?.[1].finish??null),caption:best?metadata.find(c=>c.id===best[0])?.name??best[1].eventName:''},{label:'Cuts made',value:String([...map.values()].filter(e=>!['MC','WD','DQ'].includes(e.finish?.toUpperCase()??'')).length),suffix:` of ${map.size}`,caption:'On these courses'}];}
export const overviewVisible114=(owner:boolean,pending:boolean,content:boolean)=>owner||pending||content;
