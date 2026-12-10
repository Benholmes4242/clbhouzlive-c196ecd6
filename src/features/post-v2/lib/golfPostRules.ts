import { extractMentions } from '@/lib/mentions/format';
/** THE POST PAGE, REBUILT AROUND GOLF — pure rules shared by the composer,
 * the feed card and their tests. No reads, no writes: every figure here comes
 * from the caller, so the page, the preview and the feed card cannot drift.
 *
 * - One tag per photo: a hole OR a place, never both.
 * - Course from date: a capture day with EXACTLY ONE distinct synced-round
 *   course pre-tags it; none or two-plus pre-tag nothing. The round only finds
 *   the course — it is never attached, and no whs_score_id is ever set.
 * - Played with: up to MAX_PLAYED_WITH people, never the poster.
 */
import type { CoursePlace } from '@/lib/courseMedia/places';
import { PLACE_LABELS } from '@/components/course-media-tab/ShotTagChoices';
import { ordinal } from './composerGolfRules';

export type ShotTag = { hole: number } | { place: CoursePlace };
export const MAX_PLAYED_WITH = 8;
export const MAX_RECENT_COURSES = 4;
/** Suggestions shown under Played with; tagging stays capped at MAX_PLAYED_WITH. */
export const MAX_PLAYED_WITH_SUGGESTIONS = 30;

/** post_visibility values create_post_v2 accepts, with their member labels. */
export const VISIBILITY_OPTIONS = [
  { value: 'anyone', label: 'Everyone' },
  { value: 'followers', label: 'Followers' },
  { value: 'private', label: 'Only you' },
] as const;
export type PostVisibility = typeof VISIBILITY_OPTIONS[number]['value'];
export const visibilityLabel = (v: PostVisibility) => VISIBILITY_OPTIONS.find((o) => o.value === v)?.label ?? 'Everyone';

export const isHoleTag = (t: ShotTag | null | undefined): t is { hole: number } => !!t && 'hole' in t;
export function shotTagLabel(t: ShotTag | null | undefined): string | null {
  if (!t) return null;
  return isHoleTag(t) ? ordinal(t.hole) : PLACE_LABELS[t.place];
}

/** "Sundridge Park Golf Club (West Course)" -> "Sundridge Park". */
export function shortCourseName(name: string): string {
  return name.replace(/ \(.*\)/, '').replace(/ Golf Club$/i, '').replace(' Golf Club', '').trim();
}

export function holeLine(courseName: string | null, holeShots: number, visibility: PostVisibility = 'anyone', personal = true): { count: string | null; text: string; visibilityAction?: boolean } | null {
  if (!courseName) return null;
  if (holeShots === 0) return { count: null, text: "Tap a photo to say what's in it. Hole shots also appear on that hole's page." };
  if (!personal) return { count: null, text: "Hole pages only show members' own posts." };
  if (visibility !== 'anyone') return { count: null, text: `Hole pages only show posts everyone can see. Change Who can see this to Everyone to add your ${holeShots} hole ${holeShots === 1 ? 'shot' : 'shots'}.`, visibilityAction: true };
  const one = holeShots === 1;
  return {
    count: `${holeShots} ${one ? 'shot' : 'shots'}`,
    text: ` will also appear on ${shortCourseName(courseName)}'s hole ${one ? 'page' : 'pages'}, credited to you.`,
  };
}

/** Brief 134 §8: more than three tagged reads "{A}, {B} and {n} more". */
export function notifiedNames(names: readonly string[]): string {
  return names.length > 3 ? `${names[0]}, ${names[1]} and ${names.length - 2} more` : names.join(', ');
}

export function shareSubLine(names: readonly string[], holeShots: number): string {
  const bits: string[] = [];
  if (names.length) bits.push(`${notifiedNames(names)} will be notified`);
  if (holeShots) bits.push(`${holeShots} hole ${holeShots === 1 ? 'shot' : 'shots'} added to the course`);
  return bits.join(' · ') || 'Shares to your Clubhouse feed';
}

/** One distinct course that day pre-tags; anything else pre-tags nothing. */
export function roundCourseForDay(rows: ReadonlyArray<{ course_id: string | null }>): string | null {
  const ids = [...new Set(rows.map((r) => r.course_id).filter((id): id is string => !!id))];
  return ids.length === 1 ? ids[0] : null;
}

/** "Your round on Sat 25 Oct, the day these were taken". Day is YYYY-MM-DD. */
export function roundReason(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
  const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
  return `Your round on ${wd} ${date.getDate()} ${mo}, the day these were taken`;
}

export interface WithCandidate { id: string; name: string; avatarUrl: string | null; sameRound: boolean; lastInteraction: string; username?: string | null; homeClub?: string | null; tier?: 0 | 1 | 2 }
/** Tier (friends, mutual, one-way), then same course + day, then most recent interaction; never self; cap thirty. */
export function rankPlayedWith(rows: readonly WithCandidate[], selfId: string | null): WithCandidate[] {
  return rows.filter((r) => r.id !== selfId)
    .sort((a, b) => (a.tier ?? 0) - (b.tier ?? 0) || Number(b.sameRound) - Number(a.sameRound) || b.lastInteraction.localeCompare(a.lastInteraction))
    .slice(0, MAX_PLAYED_WITH_SUGGESTIONS);
}

/** Toggle a member in the tagged list: never self, never past eight. */
export function toggleWith<T extends { id: string }>(list: readonly T[], person: T, selfId: string | null): T[] {
  if (person.id === selfId) return [...list];
  if (list.some((p) => p.id === person.id)) return list.filter((p) => p.id !== person.id);
  if (list.length >= MAX_PLAYED_WITH) return [...list];
  return [...list, person];
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;
/** Played-with first names: up to three named; four or more name two and count the rest. */
export function withNames(names: readonly string[]): { shown: string[]; others: number } {
  const f = names.map(firstName);
  return f.length <= 3 ? { shown: f, others: 0 } : { shown: f.slice(0, 2), others: f.length - 2 };
}
/** "with Thomas" / "with Thomas and Danny" / "with Thomas, Danny and Mike" /
 *  "with Thomas, Danny and 3 others". */
export function withLine(names: readonly string[]): string | null {
  const { shown, others } = withNames(names);
  if (shown.length === 0) return null;
  if (shown.length === 1) return `with ${shown[0]}`;
  if (others > 0) return `with ${shown[0]}, ${shown[1]} and ${others} others`;
  if (shown.length === 2) return `with ${shown[0]} and ${shown[1]}`;
  return `with ${shown[0]}, ${shown[1]} and ${shown[2]}`;
}

export interface SlideTag { hole?: number; par?: number | null; place?: CoursePlace }
/** "Hole 7 · Par 4" (par only when known) or the place label. */
export function slideChip(t: SlideTag | null | undefined): string | null {
  if (!t) return null;
  if (t.hole != null) return t.par ? `Hole ${t.hole} · Par ${t.par}` : `Hole ${t.hole}`;
  return t.place ? PLACE_LABELS[t.place] : null;
}

/** Personal-user ids @mentioned in a caption, in order, deduplicated; business
 * mentions and the poster are excluded (Played with caption offers). */
export function captionMentionIds(caption: string, selfId: string | null): string[] {
  return extractMentions(caption).filter((m) => m.entityType === 'user' && m.entityId !== selfId).map((m) => m.entityId);
}
