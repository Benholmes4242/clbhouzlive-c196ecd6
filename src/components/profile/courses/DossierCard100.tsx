/** pf100 is opt-in. Parent-controlled accordion owns the one-open rule; default
 * DossierCard keeps its original state and presentation for pro consumers. */
import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { ReviewScoreRow } from '@/components/shared/ReviewScoreRow';
import { formatListRank } from '@/lib/courses/listRank';
import { finishLabel } from '@/features/pro-profile/proProfileRules';
import type { DossierCardProps } from './DossierCard';
import { Courses100Image } from './Courses100Bits';
import { dateLabel, ordinal, signed } from './coursesTab100Rules';
import './profileCourses100.css';
export const DossierCard100:React.FC<DossierCardProps>=({course,unrated=false,onRate,onCourseClick,onFullReview,scoring,onExpand,listRank,tourEvent,onEditReview,isFirst,playedOnly,onRemovePlayed,expanded=false,onExpandedChange,isOwnProfile=false})=>{
 const rounds=isOwnProfile&&scoring&&scoring.rounds_count>0?scoring:null;
 const review=(course.review??'').trim();
 const toggle=()=>{const next=!expanded;onExpandedChange?.(next);if(next)onExpand?.(course,!!rounds);};
 const meta=[course.last_played_at?`Last played ${dateLabel(course.last_played_at)}`:null,course.sub_country,formatListRank(listRank)].filter(Boolean).join(' · ');
 const actions:[string,()=>void,boolean][]=[['View course',()=>onCourseClick(course.id),false]];
 if(unrated&&isOwnProfile&&onRate)actions.push(['Rate it',()=>onRate(course.id),true]);
 if(!unrated&&review)actions.push(['Full review',()=>onFullReview(course.id,course.rating_id),false]);
 if(!unrated&&isOwnProfile&&onEditReview)actions.push(['Edit review',()=>onEditReview(course.id),false]);
 const tiles:{value:string;label:string;caption:string}[]=rounds?[{value:String(rounds.rounds_count),label:'ROUNDS',caption:'At this course'},...(rounds.avg_to_par==null?[]:[{value:signed(rounds.avg_to_par),label:'AVERAGE',caption:'To par'}]),...(rounds.hardest_hole_no==null?[]:[{value:ordinal(rounds.hardest_hole_no),label:'HARDEST',caption:rounds.hardest_hole_avg==null?'':`${signed(rounds.hardest_hole_avg)} on average`}])]:[];
 const pcts=rounds?[rounds.eagles_plus_pct,rounds.birdies_pct,rounds.pars_pct,rounds.bogeys_plus_pct]:[];
 return <article className="pc100-row" data-open={expanded||undefined} data-first={isFirst||undefined}>
  <div className="pc100-row-header" role="button" tabIndex={0} aria-expanded={expanded} onClick={toggle} onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}}}>
   <Courses100Image className="pc100-image-row" src={course.thumbnail_image} name={course.name}/><div className="pc100-row-text"><b className="pc100-row-name">{course.name}</b>{meta&&<span className="pc100-row-meta" data-testid="meta-line-1">{meta}</span>}{tourEvent?<span className="pc100-row-rounds" data-testid="meta-line-2">{['On tour',tourEvent.eventName,tourEvent.finish?finishLabel(tourEvent.finish):null].filter(Boolean).join(' · ')}</span>:rounds?<span className="pc100-row-rounds" data-testid="meta-line-2">{rounds.rounds_count} {rounds.rounds_count===1?'round':'rounds'}{rounds.avg_to_par!=null?` · averages ${signed(rounds.avg_to_par)}`:''}</span>:null}</div>
   {!unrated?<b className="pc100-row-rating">{course.rating_value.toFixed(1)}</b>:isOwnProfile&&onRate?<Button variant="ghost" className="pc100-rate-pill" onClick={e=>{e.stopPropagation();onRate(course.id);}}>Rate</Button>:<span/>}<ChevronRight size={12} className="pc100-chevron"/>
  </div>
  {expanded&&<div className="pc100-panel">
   {!unrated&&<ReviewScoreRow variant="band" overall={null} breakdown={{design:course.design_score,condition:course.condition_score,clubhouse:course.clubhouse_score,facilities:course.facilities_score}}/>}
   {!unrated&&review&&<p className="pc100-review">“{review}”</p>}
   {unrated&&isOwnProfile&&<p className="pc100-unrated">{!rounds?"You marked this course played and haven't rated it yet.":"You haven't rated this course yet."}</p>}
   {tiles.length>0&&<div className="pc100-stats" data-testid="pc100-own-scoring" style={{gridTemplateColumns:`repeat(${tiles.length}, minmax(0, 1fr))`}}>{tiles.map(t=><div className="pc100-stat" key={t.label}><b>{t.value}</b><small>{t.label}</small><span>{t.caption}</span></div>)}</div>}
   {pcts.length===4&&pcts.every(p=>p!=null)&&<div className="pc100-holes"><div className="pc100-holes-title">YOUR HOLES HERE</div><div className="pc100-distribution">{pcts.map((p,i)=><i key={i} style={{flex:`${p??0} 1 0%`}}/>)}</div><div className="pc100-hole-legend">{['Eagles','Birdies','Pars','Bogeys+'].map((label,i)=><span key={label}>{label}<b>{pcts[i]}%</b></span>)}</div></div>}
   <div className="pc100-panel-actions" data-testid="row-actions" style={{gridTemplateColumns:`repeat(${actions.length}, minmax(0, 1fr))`}}>{actions.map(([label,fn,white])=><Button key={label} variant="ghost" className={`pc100-action ${white?'pc100-white':''}`} onClick={fn}>{label}</Button>)}</div>
   {unrated&&isOwnProfile&&!rounds&&playedOnly&&onRemovePlayed&&<Button variant="ghost" className="pc100-remove" onClick={()=>onRemovePlayed(course.id,course.name)}>Remove from played</Button>}
  </div>}
 </article>;
};
