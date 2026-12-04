/** Presentation only: the page owns reads; these sections consume settled snapshots. */
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CourseImageFallback } from '@/components/whs/CourseImageFallback';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { ChevronRight } from 'lucide-react';
import type { PlayedUnratedCourse } from '@/hooks/usePlayedUnratedCourses';
import type { UserAnalyticsCourse } from '@/hooks/gam/useUserAnalyticsCourses';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { dateLabel, signed } from './coursesTab100Rules';
import BreakdownsPickerSheet from './BreakdownsPickerSheet';
import type { RatedCourseData } from './my-ratings/myRatingsTiers';
export const Courses100Head=({kicker,title,meta}:{kicker:string;title:string;meta?:React.ReactNode})=><div className="pc100-head"><Head86 kicker={kicker} title={title} meta={meta}/></div>;
export const Courses100Image=({src,name,className=''}:{src:string|null;name:string;className?:string})=>{const [failed,setFailed]=useState(false);return <span className={`pc100-image ${className}`}>{src&&!failed?<img src={src} alt={name} onError={()=>setFailed(true)}/>:<CourseImageFallback/>}</span>;};
export const Courses100Scoring=({rows,onCourse}:{rows:UserAnalyticsCourse[];onCourse:(id:string)=>void})=> rows.length?<section className="pc100-section" data-testid="pc100-scoring"><Courses100Head kicker="Your scoring" title={`You score best at ${shortCourseName(rows[0].course_name)}`}/><p className="pc100-lead">Average to par at every course you have played three times or more, best first.</p><div className="pc100-scoring">{rows.map((r,i)=><Button key={r.course_id} variant="ghost" className="pc100-score-row" onClick={()=>onCourse(r.course_id)}><span className="pc100-score-rank">{i+1}</span><span className="pc100-score-name">{shortCourseName(r.course_name)}</span><span className="pc100-score-rounds">{r.rounds_count} rounds</span><b className="pc100-score-average">{signed(r.avg_to_par??0)}</b></Button>)}</div></section>:null;
export const Courses100StillToRate=({courses,onRate,sectionRef}:{courses:PlayedUnratedCourse[];onRate:(id:string)=>void;sectionRef:React.RefObject<HTMLElement>})=>{
 const [picker,setPicker]=useState(false);
 const mapped:RatedCourseData[]=courses.map(c=>({id:c.course_id,name:c.name,country:null,sub_country:c.region,thumbnail_image:c.thumbnail_image,is_top100:false,global_rank:null,last_played_at:c.last_played,rating_value:0,rating_id:null,design_score:null,condition_score:null,clubhouse_score:null,facilities_score:null,review:null,review_date:null}));
 if(!courses.length)return null;
 return <section className="pc100-section" ref={sectionRef} data-testid="pc100-still-to-rate"><Courses100Head kicker="Still to rate" title={`${courses.length} ${courses.length===1?'course is':'courses are'} waiting`} meta={<Button variant="ghost" className="pc100-meta" onClick={()=>courses.length===1?onRate(courses[0].course_id):setPicker(true)}>Rate them ›</Button>}/><div className="pc100-rail">{courses.map(c=><Button variant="ghost" className="pc100-rate-card" key={c.course_id} onClick={()=>onRate(c.course_id)}><Courses100Image className="pc100-rate-image" src={c.thumbnail_image} name={c.name}/><b className="pc100-rate-name">{c.name}</b>{c.last_played&&<span className="pc100-rate-date">Played {dateLabel(c.last_played)}</span>}</Button>)}</div><BreakdownsPickerSheet isOpen={picker} onClose={()=>setPicker(false)} mode="review" missingCourses={mapped} onPickCourse={id=>{setPicker(false);onRate(id);}}/></section>;
};
export const Courses100Extreme=({label,name,score,src,onClick}:{label:string;name:string;score:number;src:string|null;onClick:()=>void})=><Button variant="ghost" className="pc100-extreme" onClick={onClick}><Courses100Image className="pc100-image-small" src={src} name={name}/><span className="pc100-extreme-text">{label} · <b>{name}</b></span><b className="pc100-extreme-score">{score.toFixed(1)}</b><ChevronRight size={12}/></Button>;
