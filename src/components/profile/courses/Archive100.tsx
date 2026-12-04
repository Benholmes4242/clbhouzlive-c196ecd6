/** One hydrated snapshot supplies filters, counts, date groups and rows. Pagination
 * remains client-side 20-row reveal with the same sentinel and Show all escape. */
import React,{useState,useMemo,useRef,useEffect,useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChevronDown } from 'lucide-react';
import { useCourseListRanks } from '@/lib/courses/listRank';
import { useProTourCourses } from '@/hooks/useProTourCourses';
import { useSetCoursePlayed } from '@/hooks/played/useSetCoursePlayed';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { compareOwnRatings } from '@/lib/sortCoursesByRating';
import type { UserCourseActivity } from '@/hooks/useUserCourseActivity';
import type { UserAnalyticsCourse } from '@/hooks/gam/useUserAnalyticsCourses';
import type { ProfileRatingRow } from './AllCoursesList';
import type { RatedCourseData } from './my-ratings/myRatingsTiers';
import { getBucket } from './my-ratings/myRatingsTiers';
import DossierCard from './DossierCard';
import { Courses100Head } from './Courses100Bits';
import { archiveTitle,groupMeta,rowDate,yearGroups,regionOf,REGION_NAMES,SORT_NAMES,type ArchiveRegion,type ArchiveSort } from './coursesTab100Rules';
export interface Archive100Course {id:string;name:string;country:string|null;sub_country:string|null;thumbnail_image:string|null;global_rank:number|null}
export interface Archive100Props {userId:string;isOwnProfile:boolean;courseRows:Archive100Course[];activity:UserCourseActivity[];ratingRows:ProfileRatingRow[];scoringByCourseId?:Map<string,UserAnalyticsCourse>}
const RemovePlayed100=({id,name}:{id:string;name:string})=>{const {toggle}=useSetCoursePlayed();const fired=useRef(false);useEffect(()=>{if(fired.current)return;fired.current=true;toggle({course_id:id,via_rating:false,via_round:false,via_tick:true,rating:null,ticked_at:null,can_untick:true,rounds:0},id,name,'profile_courses');},[id,name,toggle]);return null;};
export const Archive100:React.FC<Archive100Props>=({userId,isOwnProfile,courseRows,activity,ratingRows,scoringByCourseId})=>{
 const navigate=useNavigate();const [top100,setTop100]=useState(false);const [region,setRegion]=useState<ArchiveRegion>('global');const [sort,setSort]=useState<ArchiveSort>('recently-played');const [limit,setLimit]=useState(20);const [loadingMore,setLoadingMore]=useState(false);const [openId,setOpenId]=useState<string|null>(null);const [remove,setRemove]=useState<{id:string;name:string;n:number}|null>(null);const sentinel=useRef<HTMLDivElement>(null);
 const {data:tourCourses}=useProTourCourses(userId);const tour=tourCourses instanceof Map?tourCourses:new Map();
 const courses=useMemo(()=>courseRows.map(c=>{const a=activity.find(a=>a.course_id===c.id);const ratings=ratingRows.filter(r=>r.course_id===c.id).sort((a,b)=>(Date.parse(b.review_date??b.created_at??'')||0)-(Date.parse(a.review_date??a.created_at??'')||0));const r=ratings[0];return {...c,is_top100:a?.is_top100??false,last_played_at:rowDate(scoringByCourseId?.get(c.id)?.last_played,a?.played_at??a?.last_played_at,r?.review_date,isOwnProfile),rating_value:r?.rating??a?.rating_value??0,rated:r?.rating!=null||!!a?.has_rating,rating_id:r?.id??null,design_score:r?.design_score??null,condition_score:r?.condition_score??null,clubhouse_score:r?.clubhouse_score??null,facilities_score:r?.facilities_score??null,review:r?.review??null,review_date:r?.review_date??null} as RatedCourseData & {rated:boolean};}),[courseRows,activity,ratingRows,scoringByCourseId,isOwnProfile]);
 const chipCourses=courses.filter(c=>!top100||c.is_top100);const regions=[...new Set(chipCourses.map(c=>regionOf(c.country)))];const activeRegion=regions.includes(region)||region==='global'?region:'global';
 const filtered=chipCourses.filter(c=>activeRegion==='global'||regionOf(c.country)===activeRegion).sort((a,b)=>{
  if(sort==='recently-played')return (Date.parse(b.last_played_at??'')||0)-(Date.parse(a.last_played_at??'')||0);
  if(a.rated!==b.rated)return a.rated?-1:1;
  if(!a.rated)return (Date.parse(b.last_played_at??'')||0)-(Date.parse(a.last_played_at??'')||0);
  const own=(r:typeof a)=>({course_id:r.id,course_name:r.name,rating:r.rating_value,design_score:r.design_score,condition_score:r.condition_score,clubhouse_score:r.clubhouse_score,facilities_score:r.facilities_score,review_date:r.review_date});
  return compareOwnRatings(own(a),own(b),sort==='rating-high-low'?'desc':'asc');
 });
 const drawn=filtered.slice(0,limit);const hasMore=limit<filtered.length;
 const {data:ranks}=useCourseListRanks(drawn.filter(c=>c.is_top100).map(c=>c.id));
 const loadMore=useCallback(()=>{if(!hasMore||loadingMore)return;setLoadingMore(true);setTimeout(()=>{setLimit(n=>Math.min(n+20,filtered.length));setLoadingMore(false);},300);},[hasMore,loadingMore,filtered.length]);
 useEffect(()=>{const el=sentinel.current;if(!el||!hasMore)return;const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))loadMore();},{rootMargin:'400px'});io.observe(el);return()=>io.disconnect();},[loadMore,hasMore]);
 const row=(c:typeof courses[number],first:boolean)=>{const scoring=isOwnProfile?scoringByCourseId?.get(c.id)??null:null;return <DossierCard key={c.id} variant="pf100" course={c} unrated={!c.rated} isOwnProfile={isOwnProfile} scoring={scoring} isFirst={first} listRank={ranks?.get(c.id)} tourEvent={tour.get(c.id)??null} expanded={openId===c.id} onExpandedChange={next=>setOpenId(next?c.id:null)} onCourseClick={id=>navigate(`/courses/${id}`)} onFullReview={(id,rating)=>navigate(`/courses/${id}?tab=reviews${rating?`&review=${rating}`:''}`)} onRate={isOwnProfile?id=>navigate(`/courses/${id}/rate`):undefined} onEditReview={isOwnProfile?id=>navigate(`/courses/${id}/rate`):undefined} playedOnly={!c.rated&&!scoring?(isOwnProfile?'own':'other'):null} onRemovePlayed={isOwnProfile?(id,name)=>setRemove(r=>({id,name,n:(r?.n??0)+1})):undefined} onExpand={(course,hasScoring)=>analyticsEvents.track('profile_course_row_expanded',{course_id:course.id,has_scoring:hasScoring,own_profile:isOwnProfile})}/>;};
 const groups=sort==='recently-played'?yearGroups(filtered).map(g=>({key:g.year??'undated',label:g.year==null?'Undated':String(g.year),meta:groupMeta(g.courses.length,g.countries),courses:g.courses})): [...new Set(filtered.map(c=>!c.rated?'unrated':getBucket(c.rating_value)))].map(bucket=>{const group=filtered.filter(c=>(!c.rated?'unrated':getBucket(c.rating_value))===bucket);return {key:bucket,label:bucket==='unrated'?'NOT YET RATED':bucket==='top'?'9.0 AND ABOVE':'BELOW 9.0',meta:`${group.length} ${group.length===1?'course':'courses'}`,courses:group};});
 return <section className="pc100-section courses-archive" data-testid="pc100-archive"><Courses100Head kicker="Archive" title={archiveTitle(sort,top100,activeRegion,filtered.length)} meta={<DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="pc100-meta">{SORT_NAMES[sort]}<ChevronDown size={12}/></Button></DropdownMenuTrigger><DropdownMenuContent>{(Object.keys(SORT_NAMES) as ArchiveSort[]).map(s=><DropdownMenuItem key={s} onSelect={()=>{setSort(s);setLimit(20);}}>{SORT_NAMES[s]}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>}/>
 <div className="pc100-chips"><Button variant="ghost" className="pc100-chip" aria-pressed={!top100} onClick={()=>{setTop100(false);setLimit(20);}}>All <em>{courses.length}</em></Button>{courses.some(c=>c.is_top100)&&<Button variant="ghost" className="pc100-chip" aria-pressed={top100} onClick={()=>{setTop100(true);setLimit(20);}}>Top 100 <em>{courses.filter(c=>c.is_top100).length}</em></Button>}</div>
 {regions.length>=2&&<div className="pc100-regions">{(['global','gb-i','europe','usa','row'] as ArchiveRegion[]).filter(r=>r==='global'||regions.includes(r)).map(r=><Button variant="ghost" className="pc100-region" key={r} aria-pressed={activeRegion===r} onClick={()=>{setRegion(r);setLimit(20);}}>{REGION_NAMES[r]}</Button>)}</div>}
 {groups.map(g=>{const visible=g.courses.filter(c=>drawn.includes(c));return visible.length?<React.Fragment key={g.key}><div className="pc100-group"><b>{g.label}</b><span>{g.meta}</span></div>{visible.map((c,i)=>row(c,i===0))}</React.Fragment>:null;})}
 <p className="pc100-footer">{filtered.length} {filtered.length===1?'course':'courses'}{isOwnProfile&&(scoringByCourseId?.size??0)>0?' · scoring from your imported rounds':''}</p>
 {hasMore&&<><div className="pc100-more"><Button variant="ghost" className="pc100-meta" data-testid="archive-show-all" onClick={()=>setLimit(filtered.length)}>Show all {filtered.length} ›</Button></div><div className="pc100-sentinel" ref={sentinel} aria-hidden>Loading more...</div></>}
 {remove&&isOwnProfile&&<RemovePlayed100 key={remove.n} id={remove.id} name={remove.name}/>}</section>;
};
