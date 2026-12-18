/** Outcome rows consume submit-time facts only; upload completion separately
 * supplies confirmed hole tags. The server owns recipient eligibility and sends
 * tags only after publication; restricted outcomes never claim delivery.
 * Brief 220 (posting_screen_mock.html): the rows are the card of what is going
 * up, shown while uploading and when scheduled as well as when live; the
 * posting headline, the stage line and the failure line are counted from the
 * same submitted shots. Nothing here is new data. */
import type { SubmitResult } from '../hooks/usePostSubmit';
import { ordinal } from './composerGolfRules';
import { visibilityLabel } from './golfPostRules';
import { formatScheduleTime } from './formatSchedule';
import { countdown, datedSchedule, scheduleDayKey } from './postFlowRules';
import { shortCourseName } from '@/features/courses/_shared/courseLabel';
export type OutcomeFace = { id: string; name: string; avatarUrl: string | null };
export interface OutcomeFact { label: string; value: string; sub?: string; faces?: OutcomeFace[] }
/** Ben's confirmed 8 Dec ruling; one shared line governs posted and scheduled rows. */
export const NOTIFIED_OUTCOME_VISIBILITIES: readonly NonNullable<SubmitResult['visibility']>[] = ['anyone'];
const firstNames = (values?: readonly string[]) => (values ?? []).map(n => n.trim().split(/\s+/)[0]).filter(Boolean);
/** First names: "A", "A and B", "A, B and C". */
export function joinFirstNames(values?: readonly string[]): string {
  const list = firstNames(values);
  return list.length < 2 ? list[0] ?? '' : `${list.slice(0,-1).join(', ')} and ${list[list.length-1]}`;
}
const names = joinFirstNames;
const canClaimNotified = (result: SubmitResult) => result.visibility != null && NOTIFIED_OUTCOME_VISIBILITIES.includes(result.visibility);
/** The card shows at most this many faces. */
export const OUTCOME_FACES = 3;
/** The Tagged and Notified rows name at most this many people, then count the rest. */
export const OUTCOME_NAMES = 3;
/** "Simon, Matt, Julian" or "Simon, Matt, Julian and 5 more". */
export function cardNames(values?: readonly string[]): string {
  const list = firstNames(values);
  const more = list.length - OUTCOME_NAMES;
  return more > 0 ? `${list.slice(0, OUTCOME_NAMES).join(', ')} and ${more} more` : list.join(', ');
}
/** `pending` = the post is not live yet (uploading or scheduled). */
export function outcomeFacts(result: SubmitResult, scheduled = false, uploading = false): OutcomeFact[] {
  const rows: OutcomeFact[] = [];
  const pending = scheduled || uploading;
  const tagged = names(result.taggedNames), mentioned = names(result.mentionNames);
  const taggedList = cardNames(result.taggedNames);
  const faces = result.taggedPeople?.length ? result.taggedPeople.slice(0, OUTCOME_FACES) : undefined;
  if (!result.isEdit && result.courseName) rows.push({ label: 'Course', value: shortCourseName(result.courseName) });
  if (result.isEdit && tagged) rows.push({ label: 'Tagged', value: taggedList, faces });
  if (!pending && result.holeTags?.length) rows.push({ label: 'Hole pages', value: `${result.holeTags.length} ${result.holeTags.length === 1 ? 'shot' : 'shots'} on the ${[...new Set(result.holeTags.map(t => t.hole))].map(ordinal).join(', ')}` });
  if (!result.isEdit) {
    const claim = canClaimNotified(result);
    if (tagged && claim) rows.push(pending
      ? { label: 'Tagged', value: taggedList, sub: 'Told when it’s live', faces }
      : { label: 'Notified', value: taggedList, sub: mentioned ? `Tagged · ${mentioned}, mentioned` : 'Tagged', faces });
    else if (tagged) rows.push({ label: 'Tagged', value: taggedList, faces });
    else if (claim && mentioned) rows.push({ label: 'Notified', value: `${mentioned}, mentioned` });
  }
  if (!pending && !result.isEdit && result.round?.gross != null) rows.push({ label: 'Round', value: `${result.round.gross}${result.round.toPar != null ? ` (${result.round.toPar === 0 ? 'E' : result.round.toPar > 0 ? `+${result.round.toPar}` : result.round.toPar})` : ''} on the post` });
  if (result.visibility) rows.push({ label: 'Who can see it', value: visibilityLabel(result.visibility) });
  return rows;
}
/** Live: "{names} have been told." when anyone was notified, else null.
 *  One, two or three people are joined with "and"; more than three use the
 *  card rows' helper: "A, B, C and N more have been told." */
export function toldLine(result: SubmitResult): string | null {
  if (result.isEdit || !canClaimNotified(result)) return null;
  const people = [...new Set([...firstNames(result.taggedNames), ...firstNames(result.mentionNames)])];
  return people.length ? `${people.length > OUTCOME_NAMES ? cardNames(people) : names(people)} ${people.length === 1 ? 'has' : 'have'} been told.` : null;
}
type Shot = { type: 'image' | 'video' };
const noun = (shots: readonly Shot[]) => {
  const videos = shots.filter(s => s.type === 'video').length;
  return videos === shots.length ? 'video' : videos === 0 ? 'photo' : 'shot';
};
/** "Posting your 3 videos", "your 2 photos", "your 4 shots" for a mix, or
 *  "Posting your video" / "Posting your photo" for one. */
export function postingHeadline(shots: readonly Shot[]): string {
  if (!shots.length) return 'Posting';
  return shots.length === 1 ? `Posting your ${noun(shots)}` : `Posting your ${shots.length} ${noun(shots)}s`;
}
/** Before the first byte moves. */
export function preparingLine(shots: readonly Shot[]): string {
  if (!shots.length) return 'Getting your post ready';
  return `Getting your ${noun(shots)}${shots.length === 1 ? '' : 's'} ready`;
}
/** "Video 2 of 3": the shot's place among everything submitted. Two or more shots only. */
export function shotPlace(type: string | undefined, index: number, count: number): string {
  return `${type === 'video' ? 'Video' : 'Photo'} ${index + 1} of ${count}`;
}
/** The words of the stage line while a shot is going up: one shot is
 *  "Uploading your video" / "Uploading your photo"; several are "Video 2 of 3". */
export function uploadingLine(type: string | undefined, index: number, count: number): string {
  return count > 1 ? shotPlace(type, index, count) : `Uploading your ${type === 'video' ? 'video' : 'photo'}`;
}
export function uploadFailureCopy(type?: string, index?: number, count?: number) {
  const tail = 'so nothing was published and nobody was told.';
  if ((type === 'video' || type === 'image') && index != null && index >= 0 && count != null && count > 1) return `${shotPlace(type, index, count)} stopped uploading, ${tail}`;
  return type === 'video' ? `The video stopped uploading, ${tail}` : type === 'image' ? `The photo stopped uploading, ${tail}` : `The upload stopped, ${tail}`;
}
/** Scheduled (P5): "Goes live at 07:30 today", "… tomorrow", or "… on Mon 21 Dec". */
export function scheduledHeadline(target: Date, now: Date): string {
  const key = scheduleDayKey(target, now);
  return `Goes live at ${formatScheduleTime(target)} ${key ?? `on ${datedSchedule(target)}`}`;
}
/** "In 11 hours 40 minutes." No hours part at 0 hours; "1 hour", "1 minute". */
export function scheduledLine(target: Date, now: Date): string {
  const { hours, minutes } = countdown(target, now);
  const h = hours > 0 ? `${hours} ${hours === 1 ? 'hour' : 'hours'} ` : '';
  return `In ${h}${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
}
