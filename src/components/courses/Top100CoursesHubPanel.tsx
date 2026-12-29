import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import BrowseCourseCard from './BrowseCourseCard';
import { useCourseListView } from './useCourseListView';
import { CourseListViewToggle } from './CourseListViewToggle';
import { CourseListRow, CourseListColumns, CourseListRowsShell } from './CourseListRow';
import { useCourseRecordHolders } from './useCourseRecordHolders';
import type { StatBrowseRow } from './useStatBrowse';
import { communityOrder } from './top100/communityOrder';
import { PageLoadGate, usePageRevealed, useSectionReady } from './browse/PageLoadGate';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useGolfCoursesInfinite, type SearchedCourseWithRating } from '@/hooks/useGolfCoursesInfinite';
import { useTop100Enrichment, type Top100Enrichment } from '@/hooks/top100/useTop100Enrichment';
import type { CourseListMembership } from '@/hooks/useGolfCoursesSearch';
import { getPageScrollTop, scrollPageTo } from '@/lib/getScrollParent';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { CoursesSearchField } from '@/features/explore-magazine/CoursesSearchField';
import { Head86 } from './course-detail/about/lower86Bits';
import { emphasiseDigitRuns } from './browse/coursesTab118Rules';
import './browse/coursesTab118.css';
import './course-detail/coursePageTop82.css';
import { hasTop100Rating, top100ControlCount, top100ViewerRow } from './top100/top100Tab119Rules';
import { useCareerBoard, TOP100_METRIC, type CareerRow } from '@/hooks/top100/useTop100Race';
import { isGuestUser } from '@/features/guest/useIsGuest';
import type { RankListSlug } from '@/features/explore-magazine/useTop100RankIndex';
import './top100/t100Race.css';
import { TheArgumentSection } from './top100/TheArgumentSection';
import { ArgumentShell, Top100CardListShell, Top100PageShell } from './top100/top100Shells';

/** Gap between cards in the Top 100 list; its shell reads this (BRIEF_COURSES_SKELETONS_3A). */
/** Card view only: tiles sit 10px apart; list rows keep 0. */
export const TOP100_CARD_GAP = 10;
import { compareRows, MIN_QUALIFYING } from './top100/theArgument';
import { TOP100_PROGRESS_STALE_TIME, useTop100ProgressForUser } from '@/hooks/useTop100ProgressForUser';
import { useTop100GolferBaseline } from '@/hooks/top100/useTop100GolferBaseline';
import './top100/top100Compare.css';
import { WaitingForRating, type WaitingCourse } from '@/features/played/WaitingForRating';
import { useTop100Collection } from '@/features/top100-collection/useTop100Collection';
import { useTop100Extras, useTop100NewCounts } from '@/features/top100-collection/useTop100Card';
import { Top100PassportStrip, Top100PassportStripShell } from './top100/Top100PassportStrip';
import { PASSPORT_COPY, cardStamps, collectFilterEmpty, passesCollectFilter, showCollectFilter, type CollectFilter } from './top100/top100PassportRules';

const LISTS = [
  { id: 'global', label: 'Global' },
  { id: 'gb-i', label: 'GB&I' },
  { id: 'europe', label: 'Europe' },
  { id: 'usa', label: 'USA' },
] as const;

const LIST_NAMES: Record<string, string> = {
  global: 'Global Top 100',
  'gb-i': 'GB&I Top 100',
  europe: 'Europe Top 100',
  usa: 'USA Top 100',
};

type Top100Ranking = 'official' | 'community';
const RANKING_OPTIONS: Array<{ value: Top100Ranking; label: string }> = [
  { value: 'official', label: 'Official' },
  { value: 'community', label: "Golfers'" },
];

function savedRanking(): Top100Ranking {
  try {
    return JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}')?.ranking === 'community' ? 'community' : 'official';
  } catch {
    return 'official';
  }
}

/** The remembered section shape per list, so a list without a section never
 * draws its shell. Missing or unreadable storage means the full fallback. */
function readTop100Shape(list: string): { cmp: boolean } {
  try {
    const parsed = JSON.parse(localStorage.getItem(`top100-shape:${list}`) ?? 'null');
    /* Brief 126: a stored near (One rating away, removed) is ignored. */
    if (typeof parsed?.cmp === 'boolean') return { cmp: parsed.cmp };
  } catch {
    /* storage failing leaves the defaults */
  }
  return { cmp: true };
}

function savedList(): string {
  try {
    const value = JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}')?.list;
    return LISTS.some((list) => list.id === value) ? value : 'global';
  } catch {
    return 'global';
  }
}

/** The list holding the member's most played courses — a single clear
 *  leader with more than zero, otherwise 'global'. Unknown slugs are ignored. */
export function mostPlayedList(lists: ReadonlyArray<{ listSlug: string; played: number }> | undefined): string {
  let best = 0;
  let leaders: string[] = [];
  for (const row of lists ?? []) {
    if (!LISTS.some((list) => list.id === row.listSlug)) continue;
    const played = Number(row.played ?? 0);
    if (played > best) { best = played; leaders = [row.listSlug]; }
    else if (played === best && played > 0) leaders.push(row.listSlug);
  }
  return leaders.length === 1 && best > 0 ? leaders[0] : 'global';
}

function rankFor(course: SearchedCourseWithRating, list: string): number | null {
  const match = (course.list_memberships ?? []).find((membership: CourseListMembership) => membership.list_slug === list);
  return match?.rank ?? null;
}

function toBrowseRow(
  course: SearchedCourseWithRating,
  data: Top100Enrichment | undefined,
  list: string,
): StatBrowseRow {
  const hasRounds = (data?.roundsTracked ?? 0) > 0;
  const hasRating = hasTop100Rating(data?.ratingCount);
  return {
    course_id: course.id,
    name: course.name,
    region: course.region ?? null,
    sub_country: course.sub_country ?? null,
    country: course.country,
    image_url: course.thumbnail_image ?? null,
    community_rating: data?.rating ?? null,
    review_count: data?.ratingCount ?? 0,
    global_rank: course.global_rank ?? null,
    regional_rank: course.regional_rank ?? null,
    rounds: data?.roundsTracked ?? 0,
    members: data?.playerCount ?? 0,
    all_rounds: data?.allRounds ?? 0,
    played_members: data?.playedMembers ?? 0,
    avg_to_par: hasRounds ? data?.avgOverPar ?? null : null,
    total_yards: null,
    tee_label: null,
    course_record: data?.recordGross ?? null,
    open_crowns: 0,
    total_count: 0,
    design_score: hasRating ? data?.subScores?.design ?? null : null,
    condition_score: hasRating ? data?.subScores?.condition ?? null : null,
    clubhouse_score: hasRating ? data?.subScores?.clubhouse ?? null : null,
    facilities_score: hasRating ? data?.subScores?.facilities ?? null : null,
    difficulty_percentile: hasRounds ? data?.harderThanPct ?? null : null,
    memberships: rankFor(course, list) == null ? [] : [{ list_slug: list, rank: rankFor(course, list) as number }],
  };
}

/* The in-flow shell tab row is rendered once by CoursesContent above both
   branches, so this panel no longer takes it as a prop. */
const Top100CoursesHubPanel: React.FC = () => {
  const { view, changeView } = useCourseListView('top100');
  const { user } = useSupabaseSession();
  const navigate = useNavigate();
  const memberId = user && !isGuestUser(user) ? user.id : undefined;
  const [selectedList, setSelectedList] = useState(savedList);
  const [ranking, setRanking] = useState<Top100Ranking>(savedRanking);
  const shape = useMemo(() => readTop100Shape(selectedList), [selectedList]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [nameQuery, setNameQuery] = useState('');
  const restored = useRef(false);
  const { data, isLoading, isError, refetch, isPlaceholderData } = useGolfCoursesInfinite({ listSlug: selectedList });
  /* The slug the RENDERED rows belong to. While a region switch is in flight
     the previous list stays on screen (keepPreviousData), so rows must be read
     against the list they came from, not the chip just tapped. */
  const settledList = useRef(selectedList);
  // Commit the settled slug after render, never mutate it in speculative renders.
  useEffect(() => { if (!isPlaceholderData) settledList.current = selectedList; }, [selectedList, isPlaceholderData]);
  const renderedList = isPlaceholderData ? settledList.current : selectedList;
  // Exactly the leaderboard's query key; no second server read for list counts.
  const board = useCareerBoard(memberId, TOP100_METRIC[renderedList as RankListSlug], 100);
  const settledBoard = useRef<CareerRow[]>([]);
  useEffect(() => {
    if (!board.isPlaceholderData && !board.isError && board.data) settledBoard.current = board.data;
  }, [board.data, board.isPlaceholderData, board.isError]);
  const boardRows = board.isError ? [] : board.isPlaceholderData ? settledBoard.current : board.data ?? [];
  const boardMe = top100ViewerRow(boardRows, memberId);

  const chosenThisMount = useRef(false);
  const defaultApplied = useRef(false);
  const chooseList = (next: string) => {
    restored.current = true;
    chosenThisMount.current = true;
    sessionStorage.setItem('top100-last-filters', JSON.stringify({ list: next, ranking }));
    setSelectedList(next);
  };
  const chooseRanking = (next: Top100Ranking) => {
    sessionStorage.setItem('top100-last-filters', JSON.stringify({ list: selectedList, ranking: next }));
    setRanking(next);
  };

  const courses = useMemo(() => {
    const rows = data?.pages.flat() ?? [];
    return [...rows].sort((a, b) => (rankFor(a, renderedList) ?? 999) - (rankFor(b, renderedList) ?? 999));
  }, [data, renderedList]);
  const ids = useMemo(() => courses.map((course) => course.id), [courses]);
  const { data: enrichment, isLoading: enrichmentLoading } = useTop100Enrichment(ids, user?.id, renderedList);
  const holders = useCourseRecordHolders(ids, { includePlayers: false });
  /* Brief 276: your passport for the list on screen - the strip, the stamps on collected cards, the collect filter.
     Both reads are the passport page's own; members only (a guest or signed-out visitor sees none of it). */
  const passport = useTop100Collection(memberId ?? null, renderedList);
  const passportExtras = useTop100Extras(memberId, renderedList);
  const passportWaiting = useTop100NewCounts(memberId, Boolean(memberId));
  const stamps = useMemo(() => cardStamps(passport.data, passportExtras.data?.rarity, passportExtras.data?.collectors ?? 0), [passport.data, passportExtras.data]);
  const [collect, setCollect] = useState<CollectFilter>('all');
  useEffect(() => { setCollect('all'); }, [renderedList]);
  const collectOn = showCollectFilter(passport.data);
  const collectFilter: CollectFilter = collectOn ? collect : 'all';
  const collectedHere = useMemo(() => courses.filter((course) => stamps.has(course.id)).length, [courses, stamps]);
  const visibleCourses = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    return courses.filter((course) => (!q || (course.name ?? '').toLowerCase().includes(q)) && passesCollectFilter(collectFilter, course.id, stamps));
  }, [courses, nameQuery, collectFilter, stamps]);
  /* Community order is computed on the FULL list, then search filters each
     group, so a search never renumbers positions. */
  const community = useMemo(
    () => communityOrder(
      courses,
      (c) => ({ rating: enrichment.get(c.id)?.rating ?? null, ratingCount: enrichment.get(c.id)?.ratingCount ?? 0 }),
      (c) => rankFor(c, renderedList),
      (c) => c.name ?? '',
    ),
    [courses, enrichment, renderedList],
  );
  const matchesQuery = (course: SearchedCourseWithRating) => {
    const q = nameQuery.trim().toLowerCase();
    return (!q || (course.name ?? '').toLowerCase().includes(q)) && passesCollectFilter(collectFilter, course.id, stamps);
  };
  const communityRated = community.rated.filter(({ course }) => matchesQuery(course));
  const communityUnrated = community.unrated.filter(matchesQuery);
  const communityPending = enrichmentLoading && !courses.some((course) => enrichment.has(course.id));
  const renderCard = (course: SearchedCourseWithRating, rank: number | null, gapBelow: boolean, withOfficial: boolean) => {
    const item = enrichment.get(course.id);
    const row = toBrowseRow(course, item, renderedList);
    // The id is an anchor with no current consumer, kept for deep links.
    return (
      <div key={course.id} id={`top100-card-${course.id}`} style={{ scrollMarginTop: 'max(env(safe-area-inset-top, 0px), 47px)', marginBottom: gapBelow && view !== 'list' ? TOP100_CARD_GAP : 0 }}>
        {view === 'list' ? <CourseListRow row={row} lens={ranking === 'community' ? 'rated' : 'played'} rank={rank} top100 recordMine={holders.map.get(course.id)?.holderId === user?.id} playedTick="top100_list" onClick={() => openCourse(course.id)} /> : <BrowseCourseCard
          playedTick="top100_list"
          stamp={stamps.get(course.id) ?? null}
          row={row}
          variant="top100"
          rank={rank}
          officialRank={withOfficial ? rankFor(course, renderedList) : undefined}
          golfersRank={!withOfficial ? comparisonRanks.get(course.id) : undefined}
          viewerRounds={item?.yourRounds ?? 0}
          viewerBest={item?.yourBest ?? null}
          recordHolder={item?.recordHolder ?? null}
          holder={holders.map.get(course.id) ?? null}
          viewerId={user?.id}
          players={item?.players ?? []}
          difficultyPercentile={row.rounds > 0 ? row.difficulty_percentile : null}
          onClick={() => openCourse(course.id)}
        />}
      </div>
    );
  };
  const heading = LIST_NAMES[renderedList] ?? 'Top 100';
  /* VIEWER counts. Played and the denominator come from the per-list row of
     user_top100_progress_view for the ACTIVE scope — never the global total and
     never a typed 100. Rated is the server's courses_rated_in_list for the active list. */
  const {
    data: progress,
    isLoading: progressLoading,
    isFetchedAfterMount: progressFetchedAfterMount,
    dataUpdatedAt: progressUpdatedAt,
  } = useTop100ProgressForUser(user?.id);
  // Fresh cached figures may reveal immediately; older cached figures retain
  // the refetch hold so last season's totals never paint as current.
  const progressReady = Boolean(progress && (progressFetchedAfterMount || Date.now() - progressUpdatedAt < TOP100_PROGRESS_STALE_TIME));

  /* The tab opens where the member's golf is. This runs ONCE, only when nothing has been chosen — a saved list or a tap in this mount both win over it, because a default that overrides a member's own choice is not a default, it is a bug. A tie for the most played, or none played at all, falls back to Global. It is safe to change the list here because PageLoadGate is already waiting on 'progress', so the page has not painted yet. */
  useEffect(() => {
    if (!user?.id || progressLoading || !progress) return;
    if (sessionStorage.getItem('top100-last-filters') != null) return;
    if (chosenThisMount.current || defaultApplied.current) return;
    defaultApplied.current = true;
    setSelectedList(mostPlayedList(progress.lists));
  }, [user?.id, progress, progressLoading]);
  const argumentInputs = courses.map((c) => {
    const e = enrichment.get(c.id);
    return { id: c.id, name: c.name ?? '', imageUrl: c.thumbnail_image ?? null, publishedRank: rankFor(c, renderedList), rating: e?.rating ?? null, ratingCount: e?.ratingCount ?? 0, subScores:e?.subScores, ratedByYou:e?.ratedByYou ?? false };
  });
  const comparisonRows = compareRows(argumentInputs);
  const comparisonRanks = new Map(comparisonRows.map(row => [row.id, row.memberRank]));
  const listLabel = LISTS.find(l => l.id === renderedList)?.label ?? renderedList;
  /* BRIEF_TOP100_MONTHLY_MOVE: the golfers' order four weeks ago, for the
     list the rows on screen belong to. Empty while loading or on error — the
     section never waits on it. */
  const argumentBaseline = useTop100GolferBaseline(renderedList);

  const revealed = usePageRevealed();
  /* Remember each list's section shape once, after the gate has revealed and
     the list's data is settled (not placeholder data; list, enrichment and
     progress all ready). USA has no comparison section today, so after its
     first visit its skeleton leaves that shell out and the reveal never shrinks. */
  const shapeWritten = useRef(new Set<string>());
  useEffect(() => {
    if (!revealed || isPlaceholderData || isLoading || enrichmentLoading) return;
    if (user?.id ? !progressReady : progressLoading) return;
    if (shapeWritten.current.has(renderedList)) return;
    shapeWritten.current.add(renderedList);
    try {
      localStorage.setItem(`top100-shape:${renderedList}`, JSON.stringify({
        cmp: comparisonRows.length >= MIN_QUALIFYING,
      }));
    } catch {
      /* storage failing leaves the defaults */
    }
  });
  useEffect(() => {
    if (!revealed || restored.current || courses.length === 0) return;
    const value = sessionStorage.getItem('top100-scroll');
    restored.current = true;
    if (!value) return;
    requestAnimationFrame(() => scrollPageTo(Number(value), 'instant'));
    sessionStorage.removeItem('top100-scroll');
  }, [courses.length, revealed]);

  /* Brief 50: rail lookup for the courses on the rendered list. */
  const waitingCourses = useMemo(() => {
    const map = new Map<string, WaitingCourse>();
    for (const c of courses) map.set(c.id, { id: c.id, name: c.name ?? '', imageUrl: c.thumbnail_image ?? null, rank: rankFor(c, renderedList) });
    return map;
  }, [courses, renderedList]);

  const openCourse = (courseId: string) => {
    sessionStorage.setItem('top100-scroll', String(getPageScrollTop()));
    navigate(`/courses/${courseId}`);
  };

  return (
    <div className="t100b t119">
      <div className="ov48-switcher cp82-switcher t119-picker" role="tablist" aria-label="Top 100 region">
        {LISTS.map(list => <button type="button" role="tab" key={list.id} aria-pressed={selectedList === list.id} aria-selected={selectedList === list.id} onClick={() => chooseList(list.id)}>{list.label}</button>)}
      </div>
      <PageLoadGate expect={TOP100_GATE_IDS} fallback={<Top100PageShell comparison={shape.cmp} listView={view === 'list'} passport={Boolean(memberId)} />}>
      <div className="t100b">
      <GateReport id="list" ready={!isLoading} />
      {/* isLoading false does not mean the server has answered — it means we have something to draw. For a member's own figures those are different things, and the gap between them is how a member gets shown last season's totals with no loading state. */}
      <GateReport id="progress" ready={user?.id ? progressReady : !progressLoading} />
      <GateReport id="enrichment" ready={!enrichmentLoading} />
      <GateReport id="passport" ready={!memberId || passport.isFetched || passport.isError} />
      {memberId ? (passport.data ? <Top100PassportStrip slug={renderedList} label={listLabel} data={passport.data} waiting={passportWaiting.data?.[renderedList] ?? 0} /> : passport.isPending ? <Top100PassportStripShell /> : null) : null}
      {comparisonRows.length >= MIN_QUALIFYING ? (
        <TheArgumentSection
          key={renderedList}
          rows={comparisonRows}
          renderedList={renderedList}
          listLabel={listLabel}
          baseline={argumentBaseline}
          onOpenCourse={openCourse}
        />
      ) : isLoading || enrichmentLoading ? (
        <ArgumentShell />
      ) : null}
      <WaitingForRating courses={waitingCourses} />
      <section className="t100b-section" data-t119-list>
        <Head86 kicker="The list" title={heading} meta={<span className="t100b-segments" aria-label="List order">{RANKING_OPTIONS.map(opt => <button type="button" className="t100b-segment" key={opt.value} aria-pressed={ranking===opt.value} onClick={() => chooseRanking(opt.value)}>{opt.label}</button>)}</span>} />
        {ranking === 'community' ? <div className="ct118-lead" data-ct118-lead>{emphasiseDigitRuns(`Ranked by golfers’ average rating across the ${community.rated.length} courses with 2 or more ratings. The rest follow in official order.`).map((part,i) => part.emphasis ? <b key={i}>{part.text}</b> : <span key={i}>{part.text}</span>)}</div> : null}
        <div className="t119-controls" data-t119-controls>
          {collectOn ? <div className="t276-filter" role="group" aria-label={PASSPORT_COPY.filterLabel} data-collect-filter>{([['all', courses.length], ['to', courses.length - collectedHere], ['got', collectedHere]] as const).map(([key, count]) => <button type="button" key={key} aria-pressed={collectFilter === key} data-collect-filter-option={key} onClick={() => setCollect(key)}>{PASSPORT_COPY.filter[key]}<b>{count}</b></button>)}</div>
            : <div className="t119-control-count">{emphasiseDigitRuns(top100ControlCount(courses.length,boardMe)).map((part,i) => part.emphasis ? <b key={i}>{part.text}</b> : <span key={i}>{part.text}</span>)}</div>}
          <button type="button" className="t119-search" aria-label="Search this list" aria-expanded={searchOpen} onClick={() => { if (searchOpen) setNameQuery(''); setSearchOpen(prev => !prev); }}>{searchOpen ? <X size={16} aria-hidden /> : <Search size={16} aria-hidden />}</button>
          <CourseListViewToggle view={view} onChange={changeView} />
        </div>
        {searchOpen ? <div className="t119-search-field"><CoursesSearchField value={nameQuery} onChange={setNameQuery} padding="0" autoFocus placeholder="Search these courses" /></div> : null}
      </section>

      <div className="t119-list-content">
        {view === 'list' ? <CourseListColumns lens={ranking === 'community' ? 'rated' : 'played'} /> : null}
        {isLoading || (ranking === 'community' && communityPending) ? (view === 'list' ? <CourseListRowsShell /> : <Top100CardListShell />) : isError ? (
          <div style={{ padding: '48px 0', textAlign: 'center', color: A.MUTE }}>
            <Award size={20} aria-hidden />
            <p>Could not load this list.</p>
            <button type="button" onClick={() => refetch()} style={{ color: A.INK, fontWeight: 700 }}>Retry</button>
          </div>
        ) : ranking === 'community' ? (
          <div>
            {collectFilter !== 'all' && nameQuery.trim().length === 0 && communityRated.length === 0 && communityUnrated.length === 0 ? <div className="t276-filter-empty" data-collect-filter-empty>{collectFilterEmpty(collectFilter)}</div> : null}
            {nameQuery.trim().length > 0 && communityRated.length === 0 && communityUnrated.length === 0 ? (
              <div style={{ padding: '0 16px', color: A.MUTE, fontSize: 13 }}>
                {`No course on this list matches ${nameQuery.trim()}.`}
              </div>
            ) : null}
            {communityRated.map(({ course, position }, index) =>
              renderCard(course, position, index < communityRated.length - 1, true))}
            {communityUnrated.length > 0 ? (
              <><div className="ct118-divider" data-ct118-divider>Fewer than 2 ratings</div><div className="ct118-lead t119-unrated-lead" data-ct118-lead>{emphasiseDigitRuns(`${communityUnrated.length} courses, in official order.`).map((part,i) => part.emphasis ? <b key={i}>{part.text}</b> : <span key={i}>{part.text}</span>)}</div></>
            ) : null}
            {communityUnrated.length > 0 ? (
              <div className="t119-unrated-cards">
                {communityUnrated.map((course, index) =>
                  renderCard(course, null, index < communityUnrated.length - 1, true))}
              </div>
            ) : null}
          </div>
        ) : (
          <div>
            {collectFilter !== 'all' && nameQuery.trim().length === 0 && visibleCourses.length === 0 ? <div className="t276-filter-empty" data-collect-filter-empty>{collectFilterEmpty(collectFilter)}</div> : null}
            {nameQuery.trim().length > 0 && visibleCourses.length === 0 ? (
              <div style={{ padding: '0 16px', color: A.MUTE, fontSize: 13 }}>
                {`No course on this list matches ${nameQuery.trim()}.`}
              </div>
            ) : null}
            {visibleCourses.map((course, index) =>
              renderCard(course, rankFor(course, renderedList), index < visibleCourses.length - 1, false))}
          </div>
        )}
      </div>
      </div>
      </PageLoadGate>
      <div aria-hidden style={{ height: 'calc(var(--bottom-nav-height, 96px) + 16px)' }} />
    </div>
  );
};

export default Top100CoursesHubPanel;

const TOP100_GATE_IDS = ['list', 'progress', 'enrichment', 'passport'] as const;

/** Reports panel-owned readiness from inside the gate's context. */
function GateReport({ id, ready }: { id: string; ready: boolean }) {
  useSectionReady(id, ready);
  return null;
}

