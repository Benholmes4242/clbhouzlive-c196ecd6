/** PF1 presentation only. StageComposer owns manual choice and all persistence. */
import {Flag,Search,X} from 'lucide-react';
import { HoleMarks } from '@/features/tourhub/leaderboard/BoardRound';
import '@/features/tourhub/leaderboard/leaderboard.css';
import { useCourseSearchPlaceholder } from '../../hooks/useCourseCatalogueCount';
import { roundMarkCells, roundNineFacts } from '../../lib/wizardPresentation';
import {Button} from '@/components/ui/button';
import {useCoursePhoto} from '../../hooks/useCoursePhoto';
import type {StageCourse} from '../../hooks/useStageComposer';
import type {TeeHole} from '@/features/courses/hooks/useCourseTeeSets';
import type {HoleShape} from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import {POST_SHOT_TAGS,ordinal,roundDay,roundToPar,signedScore,toggleHole,toggleShot,daysBefore,type PostShotTag,type CourseSuggestion,type ComposerRound} from '../../lib/composerGolfRules';
import {shortCourseName} from '../../lib/golfPostRules';
import BottomSheet from '../BottomSheet';
import './composerGolf.css';
function CoursePhoto({course}:{course:StageCourse}) {const photo=useCoursePhoto(course);return <span className="composer-golf-photo">{photo?<img src={photo} alt=""/>:<Flag size={18}/>}</span>;}
export function ComposerCourseBlock({course,reason,suggestions,hole,tags,holes,onChange,onPick,onHole,onTags}:{course:StageCourse|null;reason:string|null;suggestions:CourseSuggestion[];hole:number|null;tags:PostShotTag[];holes:readonly TeeHole[];onChange:()=>void;onPick:(c:StageCourse)=>void;onHole:(h:number|null)=>void;onTags:(t:PostShotTag[])=>void}) {
 const placeholder=useCourseSearchPlaceholder();
 return <section className="pw-section" data-testid="composer-course"><div className="pw-head"><div className="pw-head-main"><span className="pw-kicker">On the course</span><h2 className="pw-title">{course?.name ?? 'Where was this?'}</h2></div>{course&&<button type="button" className="pw-meta" onClick={onChange}>Change</button>}</div>
 {course ? <>{[course.sub_country,course.country].some(Boolean)&&<p className="pw-lead">{[course.sub_country,course.country].filter(Boolean).join(' · ')}</p>}{reason&&<div className="pw-course-source"><i/>{reason}</div>}</> : <><button type="button" className="pw-field" onClick={onChange}><Search size={17}/>{placeholder}</button>{suggestions.length>0&&<div className="pw-course-suggestions">{suggestions.slice(0,3).map(c=><button type="button" key={c.id} className="pw-course-suggestion" onClick={()=>onPick(c)}><CoursePhoto course={c}/><span className="pw-course-suggestion-main"><b>{c.name}</b><small>{c.reason}</small></span><span className="pw-tag-pill">+ Tag</span></button>)}</div>}</>}</section>;
}

/* PF_SWITCH: a plain role="switch" button (not the shared Button, whose base
 * classes centre the knob). Track 46x28 / 3px padding, knob starts left and
 * translates 18px so it sits 3px inside the right edge when on. */
function Switch({label,on,onChange,disabled}:{label:string;on:boolean;onChange:()=>void;disabled?:boolean}) {return <button type="button" role="switch" aria-label={label} aria-checked={on} className="composer-golf-switch" disabled={disabled} onClick={disabled?undefined:onChange}><i/></button>;}
export function ComposerAttachRound({round,on,onToggle,onDifferent,shape,hole}:{round:ComposerRound;on:boolean;onToggle:()=>void;onDifferent:()=>void;shape:HoleShape|null;hole:number|null}) {
 const tp=roundToPar(round); const nines=roundNineFacts(shape,round.holes_played); const marks=roundMarkCells(shape,round.holes_played);
 return <section className="pw-card pw-round composer-golf" data-on={on} data-testid="composer-round">
  <div className="pw-round-top"><span>YOUR ROUND · {roundDay(round.play_date).toUpperCase()}</span><Switch label="Attach your round" on={on} onChange={onToggle}/></div>
  {!on ? <p className="pw-round-off"><b>{round.gross_score}</b>{tp!=null?` (${signedScore(tp)})`:''} at {shortCourseName(round.course_name??'')}</p> : <>
   <div className="pw-round-score"><div className="pw-round-gross"><b>{round.gross_score}</b>{tp!=null&&<span data-under={tp<0}>{tp===0?'E':signedScore(tp)}</span>}</div>{nines&&<div className="pw-round-nines">{nines.map((nine,i)=>nine&&<div key={i}><b>{nine.gross}</b><small>{i===0?'OUT':'IN'} {nine.toPar===0?'E':signedScore(nine.toPar)}</small></div>)}</div>}</div>
   {marks.length>0&&<div className="pw-round-marks"><HoleMarks holes={marks} surface="var(--pw-card-solid)"/></div>}
  </>}
  <div className="pw-round-foot"><button type="button" onClick={onDifferent}>Different round ›</button>{on&&<span>Goes on the post</span>}</div>
 </section>;
}
/* PF2_GUIDE: with any audience other than Everyone the switch shows off at 40%
 * and cannot be turned on; tapping anywhere on the row opens Who can see this.
 * The member's own choice is kept by the caller and restored on Everyone. */
export function ComposerHoleGuide({course,hole,on,audienceOk,onToggle,onRowTap,personal=true}:{course:StageCourse;hole:number;on:boolean;audienceOk:boolean;onToggle:()=>void;onRowTap:()=>void;personal?:boolean}) {
 if(!personal) return null;
 if(!audienceOk) return <section className="composer-golf"><div className="composer-golf-box"><div className="composer-golf-att composer-golf-att-tap" role="button" tabIndex={0} onClick={onRowTap} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onRowTap();}}}><div><b>Add to the {ordinal(hole)}'s hole guide</b><p>Hole guides are public. Change <em>Who can see this</em> to Everyone.</p></div><Switch label="Add to hole guide" on={false} disabled onChange={()=>{}}/></div></div></section>;
 return <section className="composer-golf"><div className="composer-golf-box" data-on={on}><div className="composer-golf-att"><div><b>Add to the {ordinal(hole)}'s hole guide</b><p>Golfers planning a round see it on the {shortCourseName(course.name)} course page, credited to you.</p></div><Switch label="Add to hole guide" on={on} onChange={onToggle}/></div></div></section>;
}
/* Choose a round (signed-off post-flow-round-played-with mock, frame 4).
 * Groups THIS WEEK (play_date within the last 7 days) / EARLIER; empty groups
 * are omitted. The mock prints the course with its parenthetical variant, so
 * only "Golf Club" is trimmed here (shortCourseName would drop "(East)"). */
const sheetCourse=(n:string|null)=>(n??'').replace(/ Golf Club/i,'').trim();
const sheetTick=<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12l5 5 9-10"/></svg>;
export function ComposerRoundsSheet({open,onClose,rounds,onPick,selectedId=null,attachedId=null,now}:{open:boolean;onClose:()=>void;rounds:ComposerRound[];onPick:(r:ComposerRound)=>void;selectedId?:string|null;attachedId?:string|null;now?:Date}) {
 const list=rounds.slice(0,10); const cut=daysBefore(7,now??new Date());
 const groups=[{key:'week',label:'THIS WEEK',rows:list.filter(r=>r.play_date>=cut)},{key:'earlier',label:'EARLIER',rows:list.filter(r=>r.play_date<cut)}].filter(g=>g.rows.length);
 const ticked=attachedId??selectedId;
 return <BottomSheet open={open} onClose={onClose} surfaceClassName="pw128-sheet pw134-sheet"><div className="composer-rounds" data-testid="rounds-sheet">
  <div className="composer-rounds-head"><div><h3>Choose a round</h3><p>Your last 10 rounds. The one you pick goes on the post.</p></div><button type="button" className="composer-rounds-close" aria-label="Close" onClick={onClose}><X size={14}/></button></div>
  {groups.map(g=><div key={g.key} data-group={g.key}><div className="composer-rounds-grp">{g.label}</div>{g.rows.map(r=>{const d=new Date(`${r.play_date}T12:00:00`);const tp=roundToPar(r);const on=r.whs_score_id===ticked;return <button type="button" key={r.whs_score_id} className="composer-rounds-row" data-selected={on||undefined} onClick={()=>{onPick(r);onClose();}}>
   <span className="composer-rounds-dt"><small>{d.toLocaleDateString('en-GB',{weekday:'short'})}</small><b>{d.getDate()}</b><small>{d.toLocaleDateString('en-GB',{month:'short'})}</small></span>
   <span className="composer-rounds-course"><b>{sheetCourse(r.course_name)}</b><small>{r.holes_played??18} holes{r.whs_score_id===attachedId?' · Attached':''}</small></span>
   <span className="composer-rounds-score"><b>{r.gross_score??''}</b>{tp!=null&&<small data-under={tp<0||undefined}>{signedScore(tp)}</small>}</span>
   <span className="composer-rounds-tick" data-on={on||undefined}>{on&&sheetTick}</span>
  </button>;})}</div>)}
 </div></BottomSheet>;
}
