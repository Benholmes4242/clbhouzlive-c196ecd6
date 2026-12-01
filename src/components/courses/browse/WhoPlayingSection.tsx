import { useEffect, useMemo, useRef, useState } from 'react';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useSectionReady } from './PageLoadGate';
import { settled } from './PageLoadGate';
import { WhoPlayingShell } from './sectionShells';
import { buildRails, featuredCourses, NO_SIGNALS, orderRings, readSeen, ringKeys, writeSeen, type FeaturedSignals, type RailPlan, type RingGroup, type SeenMap } from './playedRings';
import { useFeaturedSignals } from './useFeaturedSignals';
import { FEATURED_CAP } from './playedRings';

type MemberFacesMap = Map<string, { displayName: string | null; username: string | null; photoUrl: string | null }>;
const NO_FACES: MemberFacesMap = new Map();
import { postCourseIds, usePlayedRounds, type PlayedCourse, type PlayedPostRow, type PlayedReviewRow, type PlayedRoundRow } from './usePlayedRounds';
import { PLAYED_SUBLINE_LINE, PlayedHead, type Face } from './playedParts';
import { RegionRails } from './RegionRails';
import { PlayedTileSheet } from './PlayedTileSheet';

/**
 * SECTION 01 — WHAT'S BEEN PLAYED (Brief 78, signed-off rails mock). The head,
 * one line, then a stack of rails that all use PlayedCard: Picked for you, the
 * home county, the home nation, the rest of the grouping, Abroad. A card opens
 * that course's tile in PlayedTileSheet; opening it is the ONLY seen write.
 * Rail order reads the seen snapshot taken on load, so nothing moves while the
 * member is on the page.
 * Reads: usePlayedRounds, useFeaturedSignals. Both gate 'whoPlaying'.
 * Guests see nothing (get_recent_rounds is 401 signed out).
 */
/** Brief 78 sub-line under the head. */
export const PLAYED_SUBLINE = 'The last 30 days, nearest first.';

export interface CourseGroup extends RingGroup {
  rows: PlayedRoundRow[];
  /** Reviews in the window, newest first. */
  reviews: PlayedReviewRow[];
  posts: number;
  faces: Face[];
  best: number | null;
}
type MemberFaces = ReadonlyMap<string, { displayName: string | null; username: string | null; photoUrl: string | null }>;
type Item = { courseId: string; userId: string | null; at: string; key: string; round?: PlayedRoundRow; review?: PlayedReviewRow; post?: true };

/**
 * §2 activity per course: rounds + posts + reviews. Members are the distinct
 * people behind any of it, newest first; names and faces come from the round
 * row, then readMemberFaces. Business-actor posts count as activity but not
 * as a member.
 */
export function groupActivity(rows: PlayedRoundRow[], posts: PlayedPostRow[] = [], reviews: PlayedReviewRow[] = [], faces: MemberFaces = new Map()): CourseGroup[] {
  const items: Item[] = [];
  for (const r of rows) if (r.course_id) items.push({ courseId: r.course_id, userId: r.user_id, at: r.play_date, key: `round:${r.whs_score_id}`, round: r });
  for (const p of posts) for (const id of postCourseIds(p)) items.push({ courseId: id, userId: p.actor_type === 'business' ? null : p.user_id, at: p.created_at, key: `post:${p.id}`, post: true });
  for (const r of reviews) if (r.course_id) items.push({ courseId: r.course_id, userId: r.user_id, at: r.created_at, key: `review:${r.id}`, review: r });
  items.sort((a, b) => b.at.localeCompare(a.at) || b.key.localeCompare(a.key));
  const map = new Map<string, CourseGroup>();
  for (const it of items) {
    let g = map.get(it.courseId);
    if (!g) { g = { courseId: it.courseId, activity: 0, latestDate: it.at, latestKey: it.key, keys: [], rows: [], reviews: [], posts: 0, faces: [], best: null }; map.set(it.courseId, g); }
    g.activity += 1;
    g.keys!.push(it.key);
    const face = it.userId ? faces.get(it.userId) : undefined;
    const name = it.round?.display_name || face?.displayName || face?.username || null;
    if (it.round) {
      const r = it.round;
      g.rows.push(r.display_name ? r : { ...r, display_name: name, profile_photo_url: r.profile_photo_url ?? face?.photoUrl ?? null });
      if (r.gross_score != null && (g.best == null || r.gross_score < g.best)) g.best = r.gross_score;
    } else if (it.review) g.reviews.push(it.review);
    else g.posts += 1;
    if (it.userId && !g.faces.some((f) => f.userId === it.userId)) g.faces.push({ userId: it.userId, photo: it.round?.profile_photo_url ?? face?.photoUrl ?? null, name });
  }
  return orderRings([...map.values()]);
}
/** Rounds only (kept for callers and tests that group rounds alone). */
export const groupRounds = (rows: PlayedRoundRow[]) => groupActivity(rows);

export function WhoPlayingSection() {
  const { user, loading: sessionLoading } = useSupabaseSession();
  const userId = user?.id;
  const played = usePlayedRounds(userId);
  const courseMap = played.courses.data as Map<string, PlayedCourse> | undefined;
  const postRows = played.posts?.data as PlayedPostRow[] | undefined;
  const reviewRows = played.reviews?.data as PlayedReviewRow[] | undefined;
  const faceMap = played.faces?.data as MemberFacesMap | undefined;
  const groups = useMemo(
    () => groupActivity((played.rounds.data ?? []) as PlayedRoundRow[], postRows ?? [], reviewRows ?? [], faceMap ?? NO_FACES).filter((g) => !courseMap || courseMap.has(g.courseId)),
    [played.rounds.data, postRows, reviewRows, faceMap, courseMap],
  );
  const courses = useMemo(() => groups.map((g) => courseMap?.get(g.courseId)).filter((c): c is PlayedCourse => !!c), [groups, courseMap]);
  const [seen, setSeen] = useState<SeenMap | null>(() => readSeen(userId));
  // Brief 78: the seen state the rails are LAID OUT with — taken on load (mount
  // or member change) only, never while the member is on the page.
  const [layoutSeen, setLayoutSeen] = useState<SeenMap | null>(() => readSeen(userId));
  useEffect(() => { const s = readSeen(userId); setSeen(s); setLayoutSeen(s); }, [userId]);
  const postIds = useMemo(() => (postRows ?? []).map((p) => p.id), [postRows]);
  const groupIds = useMemo(() => groups.map((g) => g.courseId), [groups]);
  const sig = useFeaturedSignals(userId, groupIds, postIds);
  const signals = useMemo<FeaturedSignals>(() => {
    if (!userId) return NO_SIGNALS;
    const homeClubId = (played as { homeClubId?: string | null }).homeClubId ?? null;
    const likedCourses = new Set<string>();
    for (const p of postRows ?? []) if (sig.likedPosts?.has(p.id)) for (const id of postCourseIds(p)) likedCourses.add(id);
    const playedIds = new Set(sig.played ?? []);
    for (const r of (played.rounds.data ?? []) as PlayedRoundRow[]) if (r.user_id === userId && r.course_id) playedIds.add(r.course_id);
    const connectedIds = new Set<string>();
    if (sig.connected?.size) for (const g of groups) if (g.faces.some((f) => sig.connected!.has(f.userId))) connectedIds.add(g.courseId);
    const homeCourseIds = new Set(homeClubId ? courses.filter((c) => c.clubId === homeClubId).map((c) => c.id) : []);
    return { homeCourseIds, playedIds, top100Ids: sig.top100 ?? new Set(), reviewedIds: sig.reviewed ?? new Set(), connectedIds, likedIds: likedCourses };
  }, [userId, played, postRows, sig.likedPosts, sig.played, sig.connected, sig.top100, sig.reviewed, groups, courses]);

  // Rail a: Picked for you, in featured score order (capped at FEATURED_CAP).
  // Rails b–e: every active course once, unseen first from the load snapshot.
  const rails = useMemo<RailPlan[]>(() => {
    const area = buildRails(courses, groups, new Set(), played.home, { county: true, seen: layoutSeen });
    if (groups.length === 0) return area;
    const featured = featuredCourses(groups, signals, layoutSeen).slice(0, FEATURED_CAP);
    if (featured.length === 0) return area;
    return [{ key: 'featured', kind: 'featured', nations: [], kicker: 'FOR YOU', title: 'Picked for you', courseIds: featured.map((g) => g.courseId), playedTotal: featured.length, activity: featured.reduce((n, g) => n + g.activity, 0) }, ...area];
  }, [courses, groups, played.home, layoutSeen, signals]);

  // Brief 21 E / Brief 78 §2: one owner for every seen write — the sheet. Courses
  // opened this session are remembered; nothing is written until every activity
  // read has settled, and each later change rewrites every opened course's full
  // current key set, so a key that lands late can never read as new.
  const [sheetId, setSheetId] = useState<string | null>(null);
  const sheetGroup = sheetId ? groups.find((g) => g.courseId === sheetId) ?? null : null;
  const shownIds = useRef<{ userId: string | undefined; ids: Set<string> }>({ userId, ids: new Set() });
  if (shownIds.current.userId !== userId) shownIds.current = { userId, ids: new Set() };
  if (sheetGroup) shownIds.current.ids.add(sheetGroup.courseId);
  const optional = (q: Parameters<typeof settled>[0] | undefined) => !q || settled(q);
  const activityReady = settled(played.rounds) && optional(played.posts) && optional(played.reviews);
  useEffect(() => {
    if (!userId || !activityReady) return;
    const stored = readSeen(userId) ?? {};
    let next: SeenMap | null = null;
    for (const id of shownIds.current.ids) {
      const g = groups.find((x) => x.courseId === id);
      if (!g) continue;
      const keys = ringKeys(g);
      const have = (next ?? stored)[id] ?? [];
      if (have.length === keys.length && keys.every((k, i) => have[i] === k)) continue;
      next = { ...(next ?? stored), [id]: keys };
    }
    if (!next) return;
    setSeen(next);
    writeSeen(userId, next);
  }, [groups, activityReady, sheetGroup?.courseId, userId]);

  const roundsReady = settled(played.rounds) && optional(played.posts) && optional(played.reviews)
    && (played.ids.length === 0 || settled(played.courses))
    && (!played.memberIds?.length || optional(played.faces));
  const firstReady = !sessionLoading && (!user || (roundsReady && played.homeReady && sig.ready));
  // Latched: after the first ready the section never returns to the shell.
  const everReady = useRef(false);
  if (firstReady) everReady.current = true;
  const ready = everReady.current;
  useSectionReady('whoPlaying', ready);

  if (!ready) return <WhoPlayingShell />;
  if (!user || groups.length === 0 || rails.length === 0) return null;

  return (
    <section data-whats-been-played="" style={{ padding: '20px 0 14px', overflow: 'hidden' }}>
      <PlayedHead kicker="RECENTLY" title="What's been played" />
      <p data-played-subline="" style={{ margin: '6px 16px 0', fontSize: 12.5, lineHeight: `${PLAYED_SUBLINE_LINE}px`, color: 'rgba(248,250,252,.55)' }}>{PLAYED_SUBLINE}</p>
      <RegionRails rails={rails} groups={groups} courseMap={courseMap} seen={seen} onOpen={setSheetId} />
      {sheetGroup && courseMap?.get(sheetGroup.courseId) ? (
        <PlayedTileSheet group={sheetGroup} course={courseMap.get(sheetGroup.courseId) as PlayedCourse} userId={userId} faces={faceMap ?? NO_FACES} onClose={() => setSheetId(null)} />
      ) : null}
    </section>
  );
}
