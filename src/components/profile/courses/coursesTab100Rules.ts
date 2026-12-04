/** Golfer Courses rules consume only the tab's existing snapshots. A single
 * rowDate owns printed dates, Recent order and year groups; scoring is owner-only. */
import type { Top100ListProgress } from '@/hooks/useTop100ProgressForUser';
import type { UserAnalyticsCourse } from '@/hooks/gam/useUserAnalyticsCourses';
import type { CountryTally } from '@/hooks/useUserCourseSummary';
import type { SignatureModel } from './yourSignature';
import { signatureSentence } from './yourSignature';
export const LIST_ORDER = ['global', 'gb-i', 'europe', 'usa'] as const;
export const LIST_NAMES: Record<string,string> = { global:'World', 'gb-i':'GB&I', europe:'Europe', usa:'USA' };
export type ArchiveSort = 'recently-played' | 'rating-high-low' | 'rating-low-high';
export type ArchiveRegion = 'global' | 'gb-i' | 'europe' | 'usa' | 'row';
export const REGION_NAMES: Record<ArchiveRegion,string> = { global:'All regions', 'gb-i':'GB&I', europe:'Europe', usa:'USA', row:'Rest of world' };
export const SORT_NAMES: Record<ArchiveSort,string> = { 'recently-played':'Recent', 'rating-high-low':'Highest rated', 'rating-low-high':'Lowest rated' };
export function rowDate(analytics: string | null | undefined, played: string | null | undefined, review: string | null | undefined, own=true): string | null {
 const dates=[own ? analytics : null, played, review].filter((v):v is string=>!!v && Number.isFinite(Date.parse(v)));
 return dates.sort((a,b)=>Date.parse(b)-Date.parse(a))[0] ?? null;
}
export function dateLabel(iso: string | null, currentYear=new Date().getFullYear()): string {
 if(!iso || !Number.isFinite(Date.parse(iso))) return '';
 const d=new Date(iso);
 return `${d.getUTCDate()} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]}${d.getUTCFullYear()===currentYear?'':` ${d.getUTCFullYear()}`}`;
}
export function yearGroups<T extends {last_played_at:string|null; sub_country?:string|null}>(rows:T[]) {
 const groups=new Map<number|null,T[]>();
 for(const r of rows){const y=r.last_played_at && Number.isFinite(Date.parse(r.last_played_at))?new Date(r.last_played_at).getUTCFullYear():null; groups.set(y,[...(groups.get(y)??[]),r]);}
 return [...groups].map(([year,courses])=>({year,courses,countries:new Set(courses.map(c=>c.sub_country?.trim()).filter(Boolean)).size}));
}
export function groupMeta(n:number,c:number){return `${n} ${n===1?'course':'courses'} · ${c} ${c===1?'country':'countries'}`;}
export function archiveTitle(sort:ArchiveSort,top100:boolean,region:ArchiveRegion,n:number){
 const tail=sort==='recently-played'?'latest first':sort==='rating-high-low'?'highest rated first':'lowest rated first';
 if(!top100 && region==='global') return `Every course, ${tail}`;
 return `${n} ${region==='global'?'':`${REGION_NAMES[region]} `}${top100?'Top 100 ':''}${n===1?'course':'courses'}, ${tail}`;
}
export function headTitle(n:number|null,c:number|null,tallies:CountryTally[]){
 if(n==null||c==null) return 'Your course record';
 return `${n} ${n===1?'course':'courses'} in ${c===1 && tallies[0]?tallies[0].country:`${c} ${c===1?'country':'countries'}`}`;
}
export function whereTitle(tallies:CountryTally[]){return tallies.length>1?`${tallies[0].country}, then ${tallies[1].country}`:tallies[0]?`All in ${tallies[0].country}`:'';}
export function orderedLists(lists:Top100ListProgress[]){return LIST_ORDER.map(s=>lists.find(l=>l.listSlug===s)).filter((l):l is Top100ListProgress=>!!l);}
export function strongestList(lists:Top100ListProgress[]){return orderedLists(lists).filter(l=>l.total>0).reduce<Top100ListProgress|null>((best,l)=>!best||l.played/l.total>best.played/best.total?l:best,null);}
export function listsLede(lists:Top100ListProgress[],own:boolean,name:string|null,viewer:Top100ListProgress[]=[]){
 const best=strongestList(lists); if(!best) return '';
 if(!own){const v=viewer.find(l=>l.listSlug===best.listSlug)?.played??0; return `${name?.trim()?`${name.trim()}'s`:'Their'} strongest list.${v>0?` You have played ${v} of the same ${best.total}.`:''}`;}
 const others=orderedLists(lists).filter(l=>l!==best).map(l=>l.played>0?`${l.played} of ${l.listSlug==='global'?"the World's":l.listSlug==='gb-i'?"GB&I's":l.listSlug==='europe'?"Europe's":"the USA's"}`:`none yet in ${l.listSlug==='global'?'the World':l.listSlug==='usa'?'the USA':LIST_NAMES[l.listSlug]}`);
 if(others.length) others[0]=others[0].charAt(0).toUpperCase()+others[0].slice(1);
 return `Your strongest list.${others.length?` ${others.join(', ')}.`:''}`;
}
export function signatureTitle(model:SignatureModel,own:boolean,name:string|null){const sentence=signatureSentence(model);const subject=own?'You':name?.trim()||'They';const plural=own||!name?.trim();return sentence.kind==='even'?`${subject} ${plural?'rate':'rates'} all four evenly`:`${subject} ${plural?'reward':'rewards'} ${sentence.high}`;}
export function highestLowest<T extends {course_id:string;rating:number|null;review_date:string|null}>(rows:T[]){
 const rated=rows.filter((r):r is T & {rating:number}=>r.rating!=null && Number.isFinite(r.rating));
 if(new Set(rated.map(r=>r.course_id)).size<3) return null;
 const recent=(a:T,b:T)=>(Date.parse(b.review_date??'')||0)-(Date.parse(a.review_date??'')||0);
 const high=[...rated].sort((a,b)=>b.rating-a.rating||recent(a,b))[0]; const low=[...rated].sort((a,b)=>a.rating-b.rating||recent(a,b))[0];
 return high.rating===low.rating?null:{high,low};
}
export function scoringRows(rows:UserAnalyticsCourse[]){return rows.filter(r=>r.rounds_count>=3 && r.avg_to_par!=null && Number.isFinite(r.avg_to_par)).sort((a,b)=>(a.avg_to_par??0)-(b.avg_to_par??0)).slice(0,5);}
export function inCommonCount(owner:{course_id:string}[],viewer:{course_id:string}[]){const ids=new Set(viewer.map(r=>r.course_id));return new Set(owner.filter(r=>ids.has(r.course_id)).map(r=>r.course_id)).size;}
export function ordinal(n:number){const mod=n%100;return `${n}${mod>=11&&mod<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th'}`;}
export function signed(v:number){const magnitude=Math.round((Math.abs(v)+Number.EPSILON)*10)/10;return magnitude===0?'E':`${v>0?'+':'−'}${magnitude.toFixed(1)}`;}
export const thinRules={where:(countries:number)=>countries>=2,top100:(lists:Top100ListProgress[])=>lists.some(l=>l.played>0),signature:(model:SignatureModel|null)=>model!=null,highestLowest:(rated:number,differ:boolean)=>rated>=3&&differ,scoring:(rows:UserAnalyticsCourse[])=>scoringRows(rows).length>0,stillToRate:(n:number)=>n>0,regions:(n:number)=>n>=2,top100Chip:(n:number)=>n>0};
export function regionOf(country:string|null):ArchiveRegion {return country==='Britain & Ireland'?'gb-i':country==='Continental Europe'?'europe':country==='USA'?'usa':'row';}
