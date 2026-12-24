/** PF1 owns post-level golf choices; legacy per-media tags/feed rules stay separate.
 * Attached scores never identify a post as a round post. Calendar dates are local.
 */
import type { StageCourse } from '../hooks/useStageComposer';
import { formatDayMonthShortGB, formatMonthLongGB, formatWeekdayShortGB } from '@/i18n/format';
export const POST_SHOT_TAGS = [
  ['view', 'The view'], ['tee_shot', 'Tee shot'], ['approach', 'Approach'],
  ['around_green', 'Around the green'], ['putt', 'Putt'], ['swing', 'Swing'],
  ['trick_shot', 'Trick shot'], ['gear', 'Gear'], ['hole_in_one', 'Hole-in-one'],
] as const;
export type PostShotTag = typeof POST_SHOT_TAGS[number][0];
export interface ComposerRound { whs_score_id: string; course_id: string | null; course_name: string | null; play_date: string; gross_score: number | null; course_par: number | null; holes_played?: number | null }
export type CourseSuggestion = StageCourse & { reason?: string };
export const calendarDay = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export function daysBefore(n: number, now = new Date()) { const date = new Date(now); date.setDate(date.getDate()-n); return calendarDay(date); }
export function ordinal(n: number) { return `${n}${n%100>=11 && n%100<=13 ? 'th' : ({1:'st',2:'nd',3:'rd'}[n%10] ?? 'th')}`; }
export function roundDay(day: string, now = new Date()) { if (day===calendarDay(now)) return 'today'; if(day===daysBefore(1,now)) return 'yesterday'; return new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', day>=daysBefore(7,now) ? {weekday:'long'} : {day:'numeric',month:'short'}); }
export function roundSuggestionDay(day:string,now=new Date()) {const a=new Date(`${calendarDay(now)}T12:00:00`),b=new Date(`${day}T12:00:00`);const days=Math.round((a.getTime()-b.getTime())/86400000);return days>=2 ? `${days} days ago` : roundDay(day,now);}
export function recentRound(rows: readonly ComposerRound[], now = new Date()) { return [...rows].filter(r=>r.course_id && r.play_date>=daysBefore(1,now) && r.play_date<=calendarDay(now)).sort((a,b)=>b.play_date.localeCompare(a.play_date))[0] ?? null; }
/** Brief 252 §7a: anyone posting as themselves with at least one round on file. */
export const canAttachRound = (personal: boolean, rows: readonly ComposerRound[], _now?: Date) => personal && rows.length > 0;
/** Brief 252: the short day the mock prints ("Sat"); older than a week reads "20 Dec". */
export function roundShortDay(day: string, now = new Date()) { if (day===calendarDay(now)) return 'today'; if(day===daysBefore(1,now)) return 'yesterday'; const date=new Date(`${day}T12:00:00`); return day>=daysBefore(7,now) ? formatWeekdayShortGB(date) : formatDayMonthShortGB(date); }
/** Brief 252 follow-up: the attached round card's top line only ("SUN 20 DEC"); today and yesterday stay words. */
export function roundCardDay(day: string, now = new Date()) { if (day===calendarDay(now)) return 'TODAY'; if(day===daysBefore(1,now)) return 'YESTERDAY'; const date=new Date(`${day}T12:00:00`); return `${formatWeekdayShortGB(date)} ${formatDayMonthShortGB(date)}`.toUpperCase(); }
/** Brief 252 §7c–e: the composer round card's words, kept with its other copy. */
export const ADD_ROUND_TITLE = 'Add your round';
export const ADD_ROUND_GO = 'Choose ›';
export const addRoundTail = (course: string, day: string, now = new Date()) => ` at ${course} · ${roundShortDay(day, now)}`;
export const roundCourseLine = (course: string, holes: number | null | undefined) => `${course} · ${holes ?? 18} holes`;
export const COURSE_NOTE_LEAD = 'Course changed to ';
export const COURSE_NOTE_TAIL = ' to match your round.';
export const roundCourseReason = (day: string, now = new Date()) => `From your round · ${roundShortDay(day, now)}`;
/** Brief 252 §7d: THIS WEEK (the last 7 days), EARLIER IN {MONTH} for the rest of
 *  the current month, then by month name; a month of another year carries its year. */
export function roundSheetGroups<T extends { play_date: string }>(rows: readonly T[], now = new Date()): Array<{ key: string; label: string; rows: T[] }> {
  const cut = daysBefore(7, now); const thisMonth = calendarDay(now).slice(0, 7); const year = calendarDay(now).slice(0, 4);
  const out: Array<{ key: string; label: string; rows: T[] }> = [];
  for (const r of rows) {
    const ym = r.play_date.slice(0, 7);
    const month = formatMonthLongGB(new Date(`${ym}-15T12:00:00`)).toUpperCase();
    const [key, label] = r.play_date >= cut ? ['week', 'THIS WEEK'] : ym === thisMonth ? ['earlier', `EARLIER IN ${month}`] : [ym, ym.slice(0, 4) === year ? month : `${month} ${ym.slice(0, 4)}`];
    const group = out.find((g) => g.key === key);
    if (group) group.rows.push(r); else out.push({ key, label, rows: [r] });
  }
  return out;
}
export function chooseCourseSource(input: {manual:boolean; claimed?:StageCourse|null; round?:{course:StageCourse;day:string}|null; nearby?:StageCourse|null}, now = new Date()) {
  if(input.manual) return null;
  if(input.claimed) return {course:input.claimed, reason:"Your club's course"};
  if(input.round && input.round.day>=daysBefore(1,now) && input.round.day<=calendarDay(now)) return {course:input.round.course,reason:`From your round ${roundDay(input.round.day,now)}`};
  return input.nearby ? {course:input.nearby,reason:'Near where this was taken'} : null;
}
export function distanceKm(a:{latitude:number;longitude:number}, b:{latitude:number;longitude:number}) { const rad=(n:number)=>n*Math.PI/180; const lat=rad(b.latitude-a.latitude),lng=rad(b.longitude-a.longitude); const h=Math.sin(lat/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(lng/2)**2; return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h)); }
export function nearestCourse<T extends StageCourse & {latitude:number|null;longitude:number|null}>(rows:readonly T[],gps:{latitude:number;longitude:number}) { return rows.flatMap(c=>c.latitude==null||c.longitude==null?[]:[{course:c,distance:distanceKm(gps,{latitude:c.latitude,longitude:c.longitude})}]).filter(c=>c.distance<=2).sort((a,b)=>a.distance-b.distance)[0]?.course ?? null; }
export const toggleHole = (current:number|null,hole:number) => current===hole ? null : hole>=1 && hole<=18 ? hole : current;
export const toggleShot = (current:readonly PostShotTag[],tag:PostShotTag) => current.includes(tag) ? current.filter(t=>t!==tag) : [...current,tag];
/* PF2_GUIDE: the guide is only ever fed by live Everyone posts from a personal
 * actor with media. The member's own switch (addToGuide) is kept untouched when
 * the audience changes; this effective value is what is written and announced. */
export const effectiveHoleGuide = (addToGuide:boolean|undefined, mediaCount:number, personal:boolean, visibility:string) => addToGuide!==false && mediaCount>0 && personal && visibility==='anyone';
/** PF4: only course and attached score belong on posts; each shot owns its hole. */
export function golfPostPatch(input:{course?:StageCourse|null;courses?:StageCourse[];holeNo?:number|null;postShotTags?:PostShotTag[];attachedScoreId?:string|null;addToGuide?:boolean}) { const out:Record<string,unknown>={}; const ids=input.courses?.length?input.courses.map(c=>c.id):input.course?[input.course.id]:[]; if(ids.length) out.tagged_course_ids=ids; if(input.attachedScoreId) out.attached_score_id=input.attachedScoreId; return out; }
export const guideVisible = (hole:number|null,mediaCount:number) => hole!=null && mediaCount>0;
export function composerDestinations(hole:number|null,guide:boolean,scheduledAt:Date|null) { const bits=[scheduledAt ? `Scheduled for ${scheduledAt.toLocaleString()}` : 'Shares to your Clubhouse feed']; if(hole && guide) bits.push(`the ${ordinal(hole)}'s hole guide`); return bits.join(' · '); }
export const roundToPar = (r:ComposerRound) => r.gross_score!=null && r.course_par!=null ? r.gross_score-r.course_par : null;
export const signedScore = (n:number|null) => n==null ? '' : n===0 ? 'E' : n>0 ? `+${n}` : String(n);
export const editorTitleKey = (media:readonly {type:string}[]) => media.length>0 && media.every(m=>m.type==='image') ? 'stage.mediaSheet.title' : 'stage.edit';