/** Composer reads for the golf post page. Pure decisions live in
 * golfPostRules.ts; this file only fetches.
 *
 * THE SUGGESTION QUERY (Played with, Brief 144):
 *   1. user_friends rows involving me: accepted -> friends (tier 0, dated
 *      updated_at ?? created_at); blocked either way -> excluded.
 *   2. follows out and back (personal -> personal, 1000 each): mutual -> tier 1
 *      (later created_at), one-way either direction -> tier 2.
 *   3. with a round course/day: ONE gam_round_stats read by course and day,
 *      intersected client-side -> sameRound.
 *   4. rankPlayedWith (tier, sameRound, recency, cap 30), then user_profiles
 *      for the final ids only. Never the poster.
 */
import { supabase } from '@/integrations/supabase/client';
import { fillMissingFaces } from '@/lib/members/readMemberFaces';
import { searchMentionMembers } from '@/components/mentions/MentionsComposerInput';
import { withProfilePrivate } from '@/lib/profiles/profileReads';
import { readHolePhotoExif } from '@/lib/courseMedia/holePhotoExif';
import type { StageCourse } from '../hooks/useStageComposer';
import { MAX_RECENT_COURSES, rankPlayedWith, roundCourseForDay, type WithCandidate } from './golfPostRules';

/** DateTimeOriginal day of the first item, or null (videos carry none here). */
export async function firstCaptureDay(item: { type: 'image' | 'video'; file?: File } | undefined): Promise<string | null> {
  if (!item?.file || item.type !== 'image') return null;
  try { return (await readHolePhotoExif(item.file)).captureDay; } catch { return null; }
}

async function coursesById(ids: readonly string[]): Promise<StageCourse[]> {
  if (!ids.length) return [];
  const { data } = await supabase.from('golf_courses').select('id, name, country').in('id', ids as string[]);
  const byId = new Map((data ?? []).map((c) => [c.id, { id: c.id, name: c.name, country: c.country ?? null } as StageCourse]));
  return ids.map((id) => byId.get(id)).filter((c): c is StageCourse => !!c);
}

/** The ONE course of the member's synced rounds that day, else null. */
export async function findRoundCourse(userId: string, day: string): Promise<StageCourse | null> {
  const { data, error } = await supabase.from('gam_round_stats').select('course_id').eq('user_id', userId).eq('play_date', day);
  if (error) return null;
  const id = roundCourseForDay(data ?? []);
  return id ? (await coursesById([id]))[0] ?? null : null;
}

/** Up to four distinct courses from the member's most recent rounds. */
export async function fetchRecentCourses(userId: string): Promise<StageCourse[]> {
  const { data } = await supabase.from('gam_round_stats').select('course_id, play_date').eq('user_id', userId).order('play_date', { ascending: false }).limit(60);
  const ids = [...new Set((data ?? []).map((r) => r.course_id).filter((id): id is string => !!id))].slice(0, MAX_RECENT_COURSES);
  return coursesById(ids);
}

export async function fetchPlayedWithSuggestions(userId: string, round: { courseId: string; day: string } | null): Promise<WithCandidate[]> {
  // Brief 144: friends first, then mutual follows, then one-way follows.
  const { data: friendRows } = await supabase.from('user_friends').select('user_id, friend_id, status, created_at, updated_at')
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
  const blocked = new Set<string>();
  const friends = new Map<string, string>();
  for (const r of (friendRows ?? []) as Array<{ user_id: string; friend_id: string; status: string; created_at: string | null; updated_at: string | null }>) {
    const other = r.user_id === userId ? r.friend_id : r.user_id;
    if (r.status === 'blocked') blocked.add(other);
    else if (r.status === 'accepted') friends.set(other, r.updated_at ?? r.created_at ?? '');
  }
  const { data: out } = await supabase.from('follows').select('following_actor_id, created_at')
    .eq('follower_actor_type', 'personal').eq('follower_actor_id', userId).eq('following_actor_type', 'personal').limit(1000);
  const { data: back } = await supabase.from('follows').select('follower_actor_id, created_at')
    .eq('following_actor_type', 'personal').eq('following_actor_id', userId).eq('follower_actor_type', 'personal').limit(1000);
  const outAt = new Map((out ?? []).map((r) => [r.following_actor_id, r.created_at ?? '']));
  const backAt = new Map((back ?? []).map((r) => [r.follower_actor_id, r.created_at ?? '']));
  const tierOf = new Map<string, { tier: 0 | 1 | 2; at: string }>();
  for (const [id, at] of friends) tierOf.set(id, { tier: 0, at });
  for (const id of new Set([...outAt.keys(), ...backAt.keys()])) {
    if (tierOf.has(id)) continue;
    const a = outAt.get(id); const b = backAt.get(id);
    if (a !== undefined && b !== undefined) tierOf.set(id, { tier: 1, at: a > b ? a : b });
    else tierOf.set(id, { tier: 2, at: (a ?? b) ?? '' });
  }
  tierOf.delete(userId);
  for (const id of blocked) tierOf.delete(id);
  if (!tierOf.size) return [];
  let same = new Set<string>();
  if (round) {
    // One read for the course and day, intersected here: no huge IN list.
    const { data: rounds } = await supabase.from('gam_round_stats').select('user_id')
      .eq('course_id', round.courseId).eq('play_date', round.day);
    same = new Set((rounds ?? []).map((r) => r.user_id).filter((id) => tierOf.has(id)));
  }
  const ranked = rankPlayedWith([...tierOf].map(([id, v]) => ({
    id, name: '', avatarUrl: null, sameRound: same.has(id), lastInteraction: v.at, tier: v.tier,
  })), userId);
  const ids = ranked.map((r) => r.id);
  if (!ids.length) return [];
  // Brief 173: home clubs are privacy-ruled by get_profile_private and merged by id.
  const { data: safe } = await supabase.from('user_profiles').select('id, display_name, first_name, username, profile_photo_url').in('id', ids);
  const visible = await withProfilePrivate(safe, ['home_club'], { lenient: true });
  // Unconnected public members come from public_profiles (see readMemberFaces).
  const profiles = await fillMissingFaces(visible as Array<{ id: string; display_name: string | null; first_name?: string | null; username: string | null; profile_photo_url: string | null; home_club?: string | null }> | null, ids, ['first_name', 'home_club']);
  const byId = new Map(profiles.map((p) => [p.id, p]));
  return ranked.flatMap((r) => {
    const p = byId.get(r.id);
    return p ? [{ ...r, name: p.display_name || p.first_name || p.username || 'Golfer', avatarUrl: p.profile_photo_url ?? null, username: p.username, homeClub: p.home_club ?? null }] : [];
  });
}

/** "Find someone": the @mention member search, members only. */
export async function searchMembers(q: string, selfId: string | null): Promise<WithCandidate[]> {
  const query = q.trim();
  if (!query) return [];
  const like = `%${query.replace(/[%_]/g, (ch) => '\\' + ch)}%`;
  const { data } = await searchMentionMembers(like, 20, true);
  const needle = query.toLowerCase();
  const rank = (u: { display_name: string | null; username: string | null }) => {
    const name = (u.display_name ?? '').toLowerCase();
    const username = (u.username ?? '').toLowerCase();
    if (name === needle || username === needle) return 0;
    if (name.startsWith(needle)) return 1;
    const words = name.split(/\s+/);
    if (words.includes(needle)) return 2;
    if (words.some(word => word.startsWith(needle))) return 3;
    if (username.startsWith(needle)) return 4;
    return 5;
  };
  return (data ?? []).filter((u) => u.id !== selfId).sort((a, b) => rank(a) - rank(b)).slice(0, 8).map((u) => ({
    id: u.id, name: u.display_name || u.username || 'Golfer', avatarUrl: u.profile_photo_url ?? null, sameRound: false, lastInteraction: '', username: u.username, homeClub: 'home_club' in u ? u.home_club as string | null : null,
  }));
}

/** Caption-mention ids → Played with candidates, through the same batched
 * profile read (and public-face fill) the suggestions use. No new RPC. */
export async function readWithCandidates(ids: readonly string[]): Promise<WithCandidate[]> {
  if (!ids.length) return [];
  const { data: safe } = await supabase.from('user_profiles').select('id, display_name, first_name, username, profile_photo_url').in('id', ids as string[]);
  const visible = await withProfilePrivate(safe, ['home_club'], { lenient: true });
  const profiles = await fillMissingFaces(visible as Array<{ id: string; display_name: string | null; first_name?: string | null; username: string | null; profile_photo_url: string | null; home_club?: string | null }> | null, [...ids], ['first_name', 'home_club']);
  const byId = new Map(profiles.map((p) => [p.id, p]));
  return ids.flatMap((id) => { const p = byId.get(id); return p ? [{ id, name: p.display_name || p.first_name || p.username || 'Golfer', avatarUrl: p.profile_photo_url ?? null, sameRound: false, lastInteraction: '', username: p.username, homeClub: p.home_club ?? null }] : []; });
}
