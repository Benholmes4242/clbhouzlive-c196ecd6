import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useSectionReady } from './PageLoadGate';
import { settled } from './PageLoadGate';
import { WhoPlayingShell } from './sectionShells';
import { buildAreaTabs, buildRails, featuredCourses, holdRailOrder, NO_SIGNALS, orderRings, readSeen, ringKeys, unseenFirst, writeSeen, type FeaturedSignals, type RailPlan, type RingGroup, type SeenMap } from './playedRings';
import { RailChips } from '@/components/ui/RailChips';
import { useFeaturedSignals } from './useFeaturedSignals';
import { FEATURED_TAB_ID, nationOf } from './playedRings';

type MemberFacesMap = Map<string, { displayName: string | null; username: string | null; photoUrl: string | null }>;
const NO_FACES: MemberFacesMap = new Map();
import { postCourseIds, usePlayedRounds, type PlayedCourse, type PlayedPostRow, type PlayedReviewRow, type PlayedRoundRow } from './usePlayedRounds';
import { type Face } from './playedParts';
import './coursesTab118.css';
import { CardPicturePins, RegionRails } from './RegionRails';
import { useQueries } from '@tanstack/react-query';
import { useActiveActor } from '@/context/ActiveActorContext';
import { cardMediaQueryOptions, usePrefetchCardMedia } from './useNewestCourseMedia';
import { useChartCardSize } from './useChartCardSize';
import { PlayedTileSheet } from './PlayedTileSheet';

/**
 * SECTION 01 — RECENTLY PLAYED (79A rulings): all pills use featured-score
 * order and only filter the top rail. Lower rails exclude the INITIAL For you
 * top-15 set, captured once after reads settle from the load seen snapshot;
 * pill changes take a fresh top-rail snapshot but never alter lower rails.
 * Background activity refreshes additionally exclude the current unfiltered
 * For you set, without replacing either original lower snapshot.
 * All rails use PlayedCard. A card opens
 * that course's tile in PlayedTileSheet; opening it is the ONLY seen write.
 * Rail order reads the seen snapshot taken on load, so nothing moves while the
 * member is on the page.
 * Reads: usePlayedRounds, useFeaturedSignals. Both gate 'whoPlaying'.
 * Guests see nothing (get_recent_rounds is 401 signed out).
 *
 * Brief 206: the section is two blocks with the page's `between` slot (the
 * clbhouz Ten and Latest holes) held between them: Picked for you (chips, then
 * its rail or one quiet line) → between → Further afield (the Abroad rail under
 * its own head). `between` keeps ONE position in the tree through the shell,
 * the settled state and the nothing-to-show states, so its sections never
 * remount. The head is gone (the For you chip says it); a chip with nothing
 * picked shows a line and never borrows the Abroad rail. Lower-rail snapshot,
 * held order and exclusion rules are untouched; only where that rail renders
 * moved. Both rails take the Ten's card size, measured on the Picked section.
 *
 * Brief 207: as soon as the rails are known the section asks for every card's
 * media rows (Picked for you, then Further afield; a chip change asks for the
 * newly shown courses). 'whoPlaying' readiness also waits for the first two
 * Picked cards' rows, capped at FIRST_PICTURES_CAP_MS from when the rails are
 * known; the section's own shell is not held by it. CardPicturePins holds each
 * card's painted picture for the visit.
 */
/** Brief 207 §4.1: the longest the page reveal waits for the first two cards' rows. */
export const FIRST_PICTURES_CAP_MS = 1200;
/** Brief 206 §4.1: the line that takes the rail's place; the chip label is written as stored. */
export function emptyChipLine(label: string | null): string {
  return label ? `Nothing played in ${label} in the last 30 days.` : 'Nothing picked for you in the last 30 days.';
}
/** Brief 78 sub-line under the head. */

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

export function WhoPlayingSection({ between = null }: { between?: ReactNode } = {}) {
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
  const [selectedTab, setSelectedTab] = useState(FEATURED_TAB_ID);
  // Top-rail layout snapshot: load and pill change only; sheet taps never alter it.
  const [layoutSeen, setLayoutSeen] = useState<SeenMap | null>(() => readSeen(userId));
  useEffect(() => { const s = readSeen(userId); setSeen(s); setLayoutSeen(s); setSelectedTab(FEATURED_TAB_ID); }, [userId]);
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
    const followingIds = new Set<string>();
    for (const g of groups) {
      if (g.faces.some((f) => sig.connected?.has(f.userId))) connectedIds.add(g.courseId);
      if (g.faces.some((f) => sig.following?.has(f.userId))) followingIds.add(g.courseId);
    }
    const homeCourseIds = new Set(homeClubId ? courses.filter((c) => c.clubId === homeClubId).map((c) => c.id) : []);
    return { homeCourseIds, playedIds, top100Ids: sig.top100 ?? new Set(), reviewedIds: sig.reviewed ?? new Set(), connectedIds, followingIds, likedIds: likedCourses, top100AffinityCount: sig.top100AffinityCount ?? 0, home: played.home, coursePlaces: courseMap };
  }, [userId, played, postRows, sig.likedPosts, sig.played, sig.connected, sig.following, sig.top100, sig.reviewed, sig.top100AffinityCount, groups, courses, courseMap]);

  const optional = (q: Parameters<typeof settled>[0] | undefined) => !q || settled(q);
  const activityReady = settled(played.rounds) && optional(played.posts) && optional(played.reviews);
  const roundsReady = activityReady && (played.ids.length === 0 || settled(played.courses))
    && (!played.memberIds?.length || optional(played.faces));
  const firstReady = !sessionLoading && (!user || (roundsReady && played.homeReady && sig.ready));
  const lowerSnapshot = useRef<{ userId: string | undefined; excluded: Set<string>; seen: SeenMap | null } | null>(null);
  if (lowerSnapshot.current?.userId !== userId) lowerSnapshot.current = null;
  if (firstReady && userId && !lowerSnapshot.current) {
    const snapshot = readSeen(userId);
    lowerSnapshot.current = { userId, seen: snapshot, excluded: new Set(featuredCourses(groups, signals, snapshot).map((g) => g.courseId)) };
  }
  const fixedLower = lowerSnapshot.current;
  const heldLowerOrder = useRef<{ snap: typeof fixedLower; order: Map<string, string[]> }>({ snap: null, order: new Map() });
  if (heldLowerOrder.current.snap !== fixedLower) heldLowerOrder.current = { snap: fixedLower, order: new Map() };
  const areaTabs = useMemo(() => buildAreaTabs(courses, played.home), [courses, played.home]);
  const options = useMemo(() => [{ id: FEATURED_TAB_ID, label: 'For you' }, ...areaTabs], [areaTabs]);
  // Stage 5: exclude both initial and current For you, never the selected area.
  // Use the lower load snapshot, not the pill-owned layoutSeen, so taps cannot
  // change lower membership/order and fresh activity cannot duplicate the top.
  const lowerRails = useMemo(() => {
    if (!fixedLower) return [];
    const excluded = new Set(fixedLower.excluded);
    for (const g of featuredCourses(groups, signals, fixedLower.seen)) excluded.add(g.courseId);
    return holdRailOrder(buildRails(courses, groups, excluded, played.home, { county: false, seen: fixedLower.seen }).filter((plan) => plan.kind === 'abroad'), heldLowerOrder.current.order);
  }, [courses, groups, signals, played.home, fixedLower]);
  const selectedArea = selectedTab === FEATURED_TAB_ID ? null : areaTabs.find((tab) => tab.id === selectedTab) ?? null;
  const featuredRails = useMemo<RailPlan[]>(() => {
    const eligible = selectedArea ? groups.filter((g) => selectedArea.courseIds.includes(g.courseId)) : groups;
    const featured = unseenFirst(featuredCourses(eligible, signals, layoutSeen), layoutSeen);
    if (featured.length === 0) return [];
    return [{ key: 'featured', kind: 'featured', nations: [], kicker: 'FOR YOU', title: 'Picked for you', courseIds: featured.map((g) => g.courseId), playedTotal: featured.length, activity: featured.reduce((n, g) => n + g.activity, 0) }];
  }, [groups, selectedArea, layoutSeen, signals]);
  const [measureRef, cardSize] = useChartCardSize<HTMLElement>();

  // Brief 21 E / Brief 78 §2: one owner for every seen write — the sheet. Courses
  // opened this session are remembered; nothing is written until every activity
  // read has settled, and each later change rewrites every opened course's full
  // current key set, so a key that lands late can never read as new.
  const [sheetId, setSheetId] = useState<string | null>(null);
  const sheetGroup = sheetId ? groups.find((g) => g.courseId === sheetId) ?? null : null;
  const shownIds = useRef<{ userId: string | undefined; ids: Set<string> }>({ userId, ids: new Set() });
  if (shownIds.current.userId !== userId) shownIds.current = { userId, ids: new Set() };
  if (sheetGroup) shownIds.current.ids.add(sheetGroup.courseId);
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

  // Latched: after the first ready the section never returns to the shell.
  const everReady = useRef(false);
  if (firstReady) everReady.current = true;
  const ready = everReady.current;

  // ONE tree shape in every state: [lead, between, further afield, sheet].
  const settledRails = ready && !!user && groups.length > 0;
  // Brief 207 §1.2: every course on the rails, in rail order, asked for at once.
  const { activeActor } = useActiveActor();
  const railIds = useMemo(() => (settledRails ? [...featuredRails, ...lowerRails].flatMap((rail) => rail.courseIds) : []), [settledRails, featuredRails, lowerRails]);
  usePrefetchCardMedia(railIds, userId ?? null);
  // §4.1: the reveal waits for the first two Picked cards' rows, or the cap.
  const firstTwo = settledRails ? featuredRails[0]?.courseIds.slice(0, 2) ?? [] : [];
  const firstRows = useQueries({ queries: firstTwo.map((id) => cardMediaQueryOptions(id, userId ?? null, activeActor?.type, activeActor?.id)) });
  const [capped, setCapped] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => setCapped(true), FIRST_PICTURES_CAP_MS);
    return () => clearTimeout(timer);
  }, [ready]);
  const everPainted = useRef(false);
  if (ready && (capped || firstRows.every((rows) => !rows.isPending))) everPainted.current = true;
  useSectionReady('whoPlaying', everPainted.current);

  const homeCountry = nationOf(played.home);
  const lead = !ready ? <WhoPlayingShell /> : settledRails ? (
    <section ref={measureRef} data-whats-been-played="" className="ct118-section played206-lead" style={{ overflow: 'hidden' }}>
      <RailChips options={options} value={selectedTab} onChange={(next) => { if (next === selectedTab) return; setLayoutSeen(readSeen(userId)); setSelectedTab(next); }} ariaLabel="Recently played areas" size="tile" className="played79-pills" style={{ padding: '0 16px' }} />
      {featuredRails.length > 0
        ? <RegionRails rails={featuredRails} groups={groups} courseMap={courseMap} homeCountry={homeCountry} hideFeaturedHeading seen={seen} onOpen={setSheetId} size={cardSize} priorityFirst />
        : <p data-played-empty="" className="played206-none">{emptyChipLine(selectedArea?.label ?? null)}</p>}
    </section>
  ) : null;
  const furtherAfield = settledRails && lowerRails.length > 0 ? (
    <section data-further-afield="" className="ct118-section" style={{ overflow: 'hidden' }}>
      <RegionRails rails={lowerRails} groups={groups} courseMap={courseMap} homeCountry={homeCountry} seen={seen} onOpen={setSheetId} size={cardSize} flush />
    </section>
  ) : null;
  const sheet = settledRails && sheetGroup && courseMap?.get(sheetGroup.courseId) ? (
    <PlayedTileSheet group={sheetGroup} course={courseMap.get(sheetGroup.courseId) as PlayedCourse} userId={userId} faces={faceMap ?? NO_FACES} onClose={() => setSheetId(null)} />
  ) : null;

  return (
    <CardPicturePins>
      {lead}
      {between}
      {furtherAfield}
      {sheet}
    </CardPicturePins>
  );
}
