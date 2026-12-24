/** PF1 reads are actor scoped and bounded; unavailable optional reads stay absent.
 * No server inference: claims use approved business_claimed_courses; rounds use play_date.
 */
import { supabase } from '@/integrations/supabase/client';
import { readHolePhotoExif } from '@/lib/courseMedia/holePhotoExif';
import type { StageCourse, StageMediaItem } from '../hooks/useStageComposer';
import { calendarDay,daysBefore,nearestCourse,type ComposerRound } from './composerGolfRules';
const courseSelect='id, name, country, sub_country, thumbnail_image';
export async function readGolfCourse(id:string):Promise<StageCourse|null> { const {data,error}=await supabase.from('golf_courses').select(courseSelect).eq('id',id).maybeSingle(); return error||!data ? null : {...data,thumbnail:data.thumbnail_image}; }
const roundSelect='whs_score_id, course_id, course_name, play_date, gross_score, course_par, holes_played';
/** Brief 252 §7b: the member's last 20 rounds at any course, newest first. */
export const COMPOSER_ROUNDS_LIMIT=20;
export async function readComposerRounds(userId:string):Promise<ComposerRound[]> { try { const {data,error}=await supabase.from('gam_round_stats').select(roundSelect).eq('user_id',userId).lte('play_date',calendarDay()).order('play_date',{ascending:false}).limit(COMPOSER_ROUNDS_LIMIT); return error ? [] : data??[]; } catch { return []; } }
/** A draft's or an edited post's attached round, when it is older than the last 20. */
export async function readComposerRound(userId:string,scoreId:string):Promise<ComposerRound|null> { try { const {data,error}=await supabase.from('gam_round_stats').select(roundSelect).eq('user_id',userId).eq('whs_score_id',scoreId).maybeSingle(); return error||!data ? null : data; } catch { return null; } }
export async function readClaimedCourse(businessId:string):Promise<StageCourse|null> { try { const {data,error}=await supabase.from('business_claimed_courses').select('course_id').eq('business_id',businessId).order('created_at',{ascending:false}).limit(1).maybeSingle(); return error||!data ? null : readGolfCourse(data.course_id); } catch { return null; } }
export async function readNearbyCourse(item:StageMediaItem|undefined):Promise<StageCourse|null> { if(!item?.file || item.type!=='image') return null; try { const gps=await readHolePhotoExif(item.file); if(gps.latitude==null||gps.longitude==null) return null; const {data,error}=await supabase.from('golf_courses').select(`${courseSelect}, latitude, longitude`).gte('latitude',gps.latitude-.02).lte('latitude',gps.latitude+.02).gte('longitude',gps.longitude-.035).lte('longitude',gps.longitude+.035).limit(100); if(error) return null; const course=nearestCourse(data??[],{latitude:gps.latitude,longitude:gps.longitude}); return course ? {...course,thumbnail:course.thumbnail_image} : null; } catch { return null; } }
export const roundIsRecent = (r:ComposerRound) => r.play_date>=daysBefore(7) && r.play_date<=calendarDay();