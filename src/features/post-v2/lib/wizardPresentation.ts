/** Brief 128 presentation facts only. Never reads or writes; the composer and
 * upload controller remain the owners of persistence and confirmed outcomes. */
import { chapterTime, videoDuration } from './videoDetails';
import { isHoleTag, shortCourseName, type PostVisibility, type ShotTag, type WithCandidate } from './golfPostRules';
import type { StageMediaItem } from '../hooks/useStageComposer';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';

export function wizardMediaTitle(media: readonly StageMediaItem[]) {
  if (!media.length) return 'Add photos or video';
  if (media.length === 1 && media[0].type === 'video') return `1 video · ${chapterTime(videoDuration(media[0]) ?? 0)}`;
  const photos = media.filter(m => m.type === 'image').length;
  const videos = media.length - photos;
  return [photos ? `${photos} ${photos === 1 ? 'photo' : 'photos'}` : '', videos ? videos === 1 ? 'a video' : `${videos} videos` : ''].filter(Boolean).join(' and ');
}
export function wizardPageName(edit: boolean, video: boolean, long: boolean) {
  return edit ? 'Edit post' : video ? long ? 'New video' : 'New short' : 'New post';
}
/** Brief 134 §4: tile taps show a shot; + Tag says which hole. */
export const WIZARD_STRIP_HINT = 'Tap a shot to see it. Tap + Tag to say which hole. Hold to reorder.';
export function wizardShotHint({ media, tags, courseName, visibility, personal, edit }: {
  media: readonly StageMediaItem[]; tags: Record<string, ShotTag>; courseName: string | null;
  visibility: PostVisibility; personal: boolean; edit: boolean;
}): { text: string; count?: string; action?: boolean } {
  if (edit) return { text: 'Add, remove or reorder shots. Ones already posted can’t be cropped again.' };
  if (!courseName) return { text: 'Tag the course and you can say which hole each shot is from.' };
  if (!personal) return { text: 'Hole pages only show golfers’ own posts, so this one stays off them.' };
  const holes = media.filter(m => isHoleTag(tags[m.id])).length;
  if (!holes) return { text: WIZARD_STRIP_HINT };
  if (visibility !== 'anyone') return { text: ` to add your ${holes} hole ${holes === 1 ? 'shot' : 'shots'}.`, action: true };
  return { count: `${holes} ${holes === 1 ? 'shot' : 'shots'}`, text: ` will also appear on ${shortCourseName(courseName)}’s hole pages, credited to you.` };
}
export function taggedOrder(tagged: readonly WithCandidate[], suggestions: readonly WithCandidate[], selfId: string | null) {
  return [...tagged, ...suggestions.filter(p => !tagged.some(t => t.id === p.id))].filter((p, i, all) => p.id !== selfId && all.findIndex(t => t.id === p.id) === i);
}
export function sameDayLead(suggestions: readonly WithCandidate[], taggedCount: number) {
  const names = suggestions.filter(p => p.sameRound).map(p => p.name.trim().split(/\s+/)[0]);
  if (!names.length) return null;
  const who = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names.length - 2} ${names.length - 2 === 1 ? 'other' : 'others'}`;
  return `${who} played the same day.${taggedCount ? ' Tap anyone to tag them.' : ''}`;
}
export const WIZARD_VISIBILITY_COPY: Record<PostVisibility, string> = {
  anyone: 'Anyone on clbhouz. Hole shots also go on the course’s hole pages.',
  followers: 'Only your followers. Hole shots stay off the hole pages.',
  private: 'Just you. Nothing goes on the hole pages.',
};
export function roundMarkCells(shape: HoleShape | null, holes: number | null) {
  if (!shape || (holes !== 9 && holes !== 18)) return [];
  return Array.from({ length: holes }, (_, i) => {
    const h = shape.holes.find(h => h.holeNo === i + 1);
    return h ? { strokes: h.strokes, par: h.par } : null;
  });
}
export function roundNineFacts(shape: HoleShape | null, holes: number | null) {
  if (!shape || holes !== 18) return null;
  const cells = roundMarkCells(shape, holes);
  return [cells.slice(0, 9), cells.slice(9)].map(nine => {
    if (nine.some(h => h?.strokes == null || h.par == null)) return null;
    const gross = nine.reduce((sum, h) => sum + (h?.strokes ?? 0), 0);
    const par = nine.reduce((sum, h) => sum + (h?.par ?? 0), 0);
    return { gross, toPar: gross - par };
  });
}