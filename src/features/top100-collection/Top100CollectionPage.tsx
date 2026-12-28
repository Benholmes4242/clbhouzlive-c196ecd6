/** Brief 259 — GB&I Top 100 collection passport.
 *
 * This is deliberately a sibling of features/honours, not a child: the
 * standing honours folder guards must remain untouched. GB&I and Worldwide honour
 * entrypoints route here; other honour kinds keep HonourSheet.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Pressable from '@/components/ui/Pressable';
import { afterSheetHistorySettled, pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { shortenCourseName } from '@/components/courses/top100/theArgument';
import { claimOverlayChrome, releaseOverlayChrome } from '@/lib/routeChrome';
import { TOP100_COLLECTION_Z } from '@/lib/zLayers';
import { CollectionLogo } from './CollectionLogo';
import {
  COLLECTION_PAPER,
  GB_I_SLUG,
  EUROPE_SLUG,
  USA_SLUG,
  COLLECTION_LIST_CONFIG,
  listDisplayName,
  projectWorldPoint,
  projectEuropePoint,
  projectUsaPoint,
  collectionHowLabel,
  formatCollectionDate,
  formatCollectionMonth,
  groupCollectionByYear,
  isGbITop100Honour,
  nationLabel,
  projectCollectionPoint,
  sortCollectionCourses,
  type CollectionCourse,
  type CollectionPayload,
  type CollectionSort,
} from './collectionRules';
import { markTop100Seen, useTop100Collection } from './useTop100Collection';
import { StampSheetExtras } from './StampSheetExtras';
import { top100CardKeys } from './useTop100Card';
import './stampSheet.css';
import './top100Collection.css';

interface Props {
  userId: string;
  own: boolean;
  onClose: () => void;
  slug?: string;
}

interface Flight {
  left: number;
  top: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
  scale: number;
  started: boolean;
}

const EMPTY_IDS: string[] = [];

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 3).toUpperCase();
}

function CollectionSkeleton({ world, europe, usa }: { world: boolean; europe: boolean; usa: boolean }) {
  return (
    <div className="tp100-skeleton" data-collection-skeleton data-collection-skeleton-layout={world ? 'world' : 'gbi'} aria-hidden="true">
      <div className="tp100-header">
        <span className="tp100-sk tp100-skeleton-title" />
        <span className="tp100-sk tp100-skeleton-holder" />
        {world ? <>
          <div className="tp100-wrow">
            {[{ width: 44, height: 30 }, { width: 110, height: 16 }].map((size) => <div className="tp100-field" key={size.width}>
              <span className="tp100-sk" style={{ width: 50, height: 8 }} />
              <span className="tp100-sk tp100-skeleton-field-value" style={size} />
            </div>)}
          </div>
          <span className="tp100-sk" data-collection-skeleton-map style={{ aspectRatio: usa ? '350 / 190.5' : '350 / 120', borderRadius: 14, marginTop: 18 }} />
        </> : <>
        <div className="tp100-mid">
          <div className="tp100-left">
            {[44, 70, 110].map((width, index) => (
              <div className="tp100-field" key={width}>
                <span className="tp100-sk" style={{ width: 50, height: 8 }} />
                <span className="tp100-sk tp100-skeleton-field-value" style={{ width, height: index === 0 ? 30 : 16 }} />
              </div>
            ))}
          </div>
          <span className="tp100-sk tp100-skeleton-map" data-collection-skeleton-map style={europe ? { width: 150, height: 148 } : undefined} />
        </div>
        </>}
        <div className="tp100-nrail"><div className="tp100-nations">
          {[0, 1, 2, 3, 4].map((index) => <div className="tp100-nation" key={index}>
            <span className="tp100-sk" style={{ width: 44, height: 8 }} />
            <span className="tp100-sk" style={{ width: 30, height: 14, marginTop: 6 }} />
          </div>)}
        </div></div>
      </div>
      <div className="tp100-sort-wrap"><span className="tp100-sk tp100-skeleton-sort" /></div>
      <div className="tp100-section-head"><span className="tp100-sk tp100-skeleton-kicker" /></div>
      <div className="tp100-grid">
        {Array.from({ length: 9 }, (_, index) => <div className="tp100-cell" key={index}>
          <span className="tp100-sk tp100-skeleton-cell-box" />
          <span className="tp100-sk tp100-skeleton-cell-line" />
          <span className="tp100-sk tp100-skeleton-cell-sub" />
        </div>)}
      </div>
    </div>
  );
}

function CollectionMap({ data, own, newIds, visibleNewIds, landedIds, world, europe, usa, mapUrl, displayName }: {
  world: boolean;
  europe: boolean;
  usa: boolean;
  mapUrl: string;
  displayName: string;
  data: CollectionPayload;
  own: boolean;
  newIds: Set<string>;
  visibleNewIds: Set<string>;
  landedIds: string[];
}) {
  return (
    <div className={world ? `tp100-wmap${usa ? ' tp100-wmap-usa' : ''}` : `tp100-map${europe ? ' tp100-map-europe' : ''}`} data-collection-map>
      <svg viewBox={usa ? "0 0 350 190.5" : world ? "0 0 350 120" : europe ? "0 0 76 75.1" : "-1 -1 76.3 91"} role="img" aria-label={`${displayName} course collection map`}>
        <image className="tp100-map-outline" href={mapUrl} x={world || europe ? 0 : -1} y={world || europe ? 0 : -1} width={world ? 350 : europe ? 76 : 76.3} height={usa ? 190.5 : world ? 120 : europe ? 75.1 : 91} preserveAspectRatio="none" aria-hidden="true" />
        {data.courses.map((course) => {
          const point = (usa ? projectUsaPoint : world ? projectWorldPoint : europe ? projectEuropePoint : projectCollectionPoint)(course.lat, course.lng);
          if (!point) return null;
          const isNew = newIds.has(course.course_id);
          const visible = !isNew || visibleNewIds.has(course.course_id);
          if (course.collected) return <circle key={course.course_id} className={`tp100-dot-on ${landedIds.includes(course.course_id) ? 'tp100-dot-pop' : ''}`} cx={point.x} cy={point.y} r={usa ? 3 : world ? 1.9 : 1.25} style={{ opacity: visible ? 1 : 0 }} />;
          if (!own) return null;
          return <circle key={course.course_id} className="tp100-dot-off" cx={point.x} cy={point.y} r={usa ? 2.1 : world ? 1.25 : 0.75} />;
        })}
      </svg>
    </div>
  );
}

function CollectionSheet({ course, onClose, onOpenCourse, onOpenProfile, displayName, userId, slug, own, holderName }: {
  displayName: string;
  course: CollectionCourse;
  onClose: () => void;
  onOpenCourse: (courseId: string) => void;
  onOpenProfile: (userId: string) => void;
  userId: string;
  slug: string;
  own: boolean;
  holderName: string;
}) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const entry = pushSheetEntry(() => closeRef.current());
    return () => releaseSheetEntry(entry);
  }, []);
  const collected = course.collected;
  return (
    <>
      <Pressable as="button" variant="media" className="tp100-dim" aria-label="Close course details" onPress={onClose} />
      <section className="tp100-sheet" data-collection-sheet role="dialog" aria-modal="true" aria-labelledby="tp100-sheet-title">
        <span className="tp100-grab" aria-hidden="true" />
        <div className="tp100-sheet-logo"><CollectionLogo src={course.logo_url} shortName={course.short_name} size={200} ghost={!collected} ghostOpacity={0.22} /></div>
        <h2 id="tp100-sheet-title" className="tp100-sheet-title">{shortenCourseName(course.name)}</h2>
        <p className="tp100-sheet-sub">No. {course.rank} · {displayName}</p>
        {collected ? <div className="tp100-sheet-tile">
          <div className="tp100-sheet-row"><span>Collected</span><b>{formatCollectionDate(course.date)}</b></div>
          <div className="tp100-sheet-row"><span>How</span><b>{collectionHowLabel(course.how)}</b></div>
        </div> : <p className="tp100-sheet-copy">Play it, review it or tick it as played to collect this stamp.</p>}
        <StampSheetExtras userId={userId} courseId={course.course_id} slug={slug} courseName={shortenCourseName(course.name)} collected={collected} own={own} holderName={holderName} onOpenProfile={onOpenProfile} />
        <Pressable as="button" variant="media" className="tp100-open-course" onPress={() => onOpenCourse(course.course_id)}>Open course</Pressable>
      </section>
    </>
  );
}

function TitlePage({ courses, collected, leaving, onStart, introLines }: {
  introLines: readonly string[];
  courses: CollectionCourse[];
  collected: number;
  leaving: boolean;
  onStart: () => void;
}) {
  const logos = courses.filter((course) => course.logo_url).sort((a, b) => a.rank - b.rank);
  const rows = [0, 22, 44].map((start) => logos.slice(start, start + 22));
  return (
    <div className={`tp100-intro ${leaving ? 'leaving' : ''}`} data-collection-intro data-state={leaving ? 'leaving' : 'showing'}>
      <div className="tp100-intro-top">
        <h1 className="tp100-intro-title">{introLines[0]}<br />{introLines[1]}</h1>
        <p className="tp100-intro-subtitle">Collect them all.</p>
      </div>
      <div className="tp100-intro-middle">
        {rows.map((row, index) => <div className={`tp100-marquee-row ${index === 1 ? 'reverse' : ''} ${index === 2 ? 'third' : ''}`} key={index}>
          {[...row, ...row].map((course, copy) => <CollectionLogo key={`${course.course_id}-${copy}`} src={course.logo_url} shortName={course.short_name} size={112} />)}
        </div>)}
      </div>
      <div className="tp100-intro-footer">
        <p className="tp100-intro-copy">Play a course on the list, review it or tick it as played, and its logo is yours.{collected > 0 ? ` You already have ${collected}.` : ''}</p>
        <Pressable as="button" variant="media" className="tp100-intro-button" onPress={onStart}>Start collecting</Pressable>
      </div>
    </div>
  );
}

function Spotlight({ course, total, count, ticked, leaving, onTap, displayName }: {
  displayName: string;
  course: CollectionCourse;
  total: number;
  count: number;
  ticked: boolean;
  leaving: boolean;
  onTap: () => void;
}) {
  return (
    <Pressable as="button" variant="media" className={`tp100-spot ${leaving ? 'out' : ''}`} data-collection-spotlight aria-label="Continue" onPress={onTap}>
      <span className="tp100-spot-kicker">New for your collection</span>
      <CollectionLogo src={course.logo_url} shortName={course.short_name} size={230} className="tp100-spot-logo" spotlight style={{ visibility: leaving ? 'hidden' : 'visible' }} />
      <span className="tp100-spot-title">{course.short_name}</span>
      <span className="tp100-spot-sub">No. {course.rank} · {displayName} · {formatCollectionDate(course.date)}</span>
      <span className="tp100-spot-count"><b className={ticked ? 'tp100-count-tick' : ''}>{count}</b><em>/{total}</em></span>
      <span className="tp100-spot-skip">Tap to continue</span>
    </Pressable>
  );
}

export function Top100CollectionPage({ userId, own, onClose, slug = 'gb-i' }: Props) {
  const config = COLLECTION_LIST_CONFIG[slug as keyof typeof COLLECTION_LIST_CONFIG] ?? COLLECTION_LIST_CONFIG[GB_I_SLUG];
  const displayName = listDisplayName(slug);
  const world = config.layout === 'world';
  const europe = slug === EUROPE_SLUG;
  const usa = slug === USA_SLUG;
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const query = useTop100Collection(userId, slug);
  const data = query.data;
  const ownView = own && data?.own !== false;
  const [sort, setSort] = useState<CollectionSort>('az');
  const [viewTab, setViewTab] = useState<'collected' | 'all'>('collected');
  const [selected, setSelected] = useState<CollectionCourse | null>(null);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [spotIndex, setSpotIndex] = useState<number | null>(null);
  const [spotPhase, setSpotPhase] = useState<'showing' | 'leaving'>('showing');
  const [spotTicked, setSpotTicked] = useState(false);
  const [landedIds, setLandedIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [headerTick, setHeaderTick] = useState(0);
  const [flight, setFlight] = useState<Flight | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const requestCloseRef = useRef<() => void>(() => closeRef.current());
  const timers = useRef<number[]>([]);
  const introMarked = useRef(false);
  const spotlightMarked = useRef(false);
  const newIds = useMemo(() => data?.new_course_ids ?? EMPTY_IDS, [data]);
  const newSet = useMemo(() => new Set(newIds), [newIds]);
  const introEligible = ownView && data?.intro_seen === false;
  const introActive = !introDone && (introEligible || introLeaving);
  const spotlightActive = ownView && !introActive && data?.intro_seen === true && newIds.length > 0 && !finished;
  const currentNewId = spotlightActive && spotIndex !== null ? newIds[spotIndex] : undefined;
  const currentCourse = currentNewId ? data?.courses.find((course) => course.course_id === currentNewId) ?? null : null;
  const visibleNewIds = useMemo(() => new Set(finished ? newIds : landedIds), [finished, newIds, landedIds]);

  const later = useCallback((fn: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((timer) => timer !== id);
      fn();
    }, delay);
    timers.current.push(id);
  }, []);
  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  // Brief 260: one fullscreen chrome owner, matching the feed bleed pattern.
  useLayoutEffect(() => {
    const shield = document.getElementById('safe-area-shield');
    const meta = document.querySelector('meta[name="theme-color"]');
    const previous = {
      fullscreen: document.body.classList.contains('route-fullscreen-overlay'),
      shield: shield?.style.backgroundColor ?? '',
      html: document.documentElement.style.backgroundColor,
      body: document.body.style.backgroundColor,
      theme: meta?.getAttribute('content') ?? null,
    };
    document.body.classList.add('route-fullscreen-overlay');
    if (shield) shield.style.backgroundColor = 'transparent';
    document.documentElement.style.backgroundColor = COLLECTION_PAPER;
    document.body.style.backgroundColor = COLLECTION_PAPER;
    claimOverlayChrome({ id: 'top100-collection', statusBarStyle: 'dark', statusBarColor: 'FFECE6D8', shieldColor: 'transparent' });
    return () => {
      if (!previous.fullscreen) document.body.classList.remove('route-fullscreen-overlay');
      try { releaseOverlayChrome('top100-collection'); } catch { /* route chrome restore is best-effort on close */ }
      if (shield) shield.style.backgroundColor = previous.shield;
      document.documentElement.style.backgroundColor = previous.html;
      document.body.style.backgroundColor = previous.body;
      if (meta && previous.theme !== null) meta.setAttribute('content', previous.theme);
      else if (meta) meta.removeAttribute('content');
    };
  }, []);

  const markIntro = useCallback(() => {
    if (introMarked.current || !ownView) return;
    introMarked.current = true;
    /* Brief 267: once a collection has been opened, the profile row's "New" label goes. */
    void markTop100Seen(queryClient, userId, slug, [], true).catch(() => undefined)
      .finally(() => { void queryClient.invalidateQueries({ queryKey: top100CardKeys.opened(userId) }); });
  }, [ownView, queryClient, slug, userId]);

  const dismissIntro = useCallback(() => {
    if (!introActive || introLeaving) return;
    setIntroLeaving(true);
    markIntro();
  }, [introActive, introLeaving, markIntro]);

  const markSpotlight = useCallback(() => {
    if (spotlightMarked.current || !ownView || newIds.length === 0) return;
    spotlightMarked.current = true;
    void markTop100Seen(queryClient, userId, slug, newIds, false).catch(() => undefined);
  }, [newIds, ownView, queryClient, slug, userId]);

  const requestClose = useCallback(() => {
    if (introActive) dismissIntro();
    if (spotlightActive) markSpotlight();
    closeRef.current();
  }, [dismissIntro, introActive, markSpotlight, spotlightActive]);
  requestCloseRef.current = requestClose;

  useEffect(() => {
    const entry = pushSheetEntry(() => requestCloseRef.current());
    return () => releaseSheetEntry(entry);
  }, []);
  useEffect(() => {
    if (data && !data.visible) requestClose();
  }, [data, requestClose]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (selected) setSelected(null);
      else requestClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [requestClose, selected]);
  useEffect(() => {
    if (!introLeaving) return;
    const timer = window.setTimeout(() => { setIntroDone(true); setIntroLeaving(false); }, 500);
    return () => window.clearTimeout(timer);
  }, [introLeaving]);

  useEffect(() => {
    if (spotlightActive && spotIndex === null) {
      setSort('recent');
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      setSpotIndex(0);
      setSpotPhase('showing');
      setSpotTicked(false);
    }
  }, [spotlightActive, spotIndex]);

  const completeLandRef = useRef<() => void>(() => undefined);
  const beginLandRef = useRef<() => void>(() => undefined);
  const completeLand = useCallback(() => {
    if (!currentCourse || spotIndex === null) return;
    const id = currentCourse.course_id;
    setLandedIds((previous) => previous.includes(id) ? previous : [...previous, id]);
    setHeaderTick((previous) => previous + 1);
    setFlight(null);
    if (spotIndex + 1 >= Math.min(newIds.length, 5)) {
      setFinished(true);
      markSpotlight();
    } else {
      setSpotIndex(spotIndex + 1);
      setSpotPhase('showing');
      setSpotTicked(false);
    }
  }, [currentCourse, markSpotlight, newIds.length, spotIndex]);
  completeLandRef.current = completeLand;

  const beginLand = useCallback(() => {
    if (!currentCourse || spotPhase === 'leaving') return;
    const root = rootRef.current;
    const source = root?.querySelector('[data-spotlight-logo="true"]');
    const target = [...(root?.querySelectorAll('[data-collection-course]') ?? [])].find((element) => element.getAttribute('data-collection-course') === currentCourse.course_id)?.querySelector('.tp100-logo');
    if (!root || !source || !target) {
      completeLandRef.current();
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!(from.width > 0) || !(to.width > 0)) {
      completeLandRef.current();
      return;
    }
    setSpotPhase('leaving');
    setFlight({ left: from.left - rootRect.left, top: from.top - rootRect.top, width: from.width, height: from.height, dx: to.left - from.left, dy: to.top - from.top, scale: to.width / from.width, started: false });
    later(() => setFlight((previous) => previous ? { ...previous, started: true } : null), 0);
    later(() => completeLandRef.current(), 650);
  }, [currentCourse, later, spotPhase]);
  beginLandRef.current = beginLand;

  useEffect(() => {
    if (!currentCourse || spotPhase !== 'showing') return;
    setSpotTicked(false);
    later(() => setSpotTicked(true), 1500);
    later(() => beginLandRef.current(), 3000);
  }, [currentCourse?.course_id, later, spotPhase]);

  const openCourse = (courseId: string) => {
    setSelected(null);
    requestClose();
    afterSheetHistorySettled(() => navigate(`/courses/${courseId}`));
  };
  const openProfile = (profileId: string) => {
    setSelected(null);
    requestClose();
    afterSheetHistorySettled(() => navigate(`/profile/${profileId}`));
  };

  const content = () => {
    if (query.isPending) return <CollectionSkeleton world={world} europe={europe} usa={usa} />;
    if (!data || !data.visible) return null;
    const collectedCourses = data.courses.filter((course) => course.collected);
    const uncollectedCourses = ownView ? data.courses.filter((course) => !course.collected) : [];
    const baseCount = Math.max(0, data.collected - newIds.length);
    const headerCount = finished ? data.collected : Math.min(data.collected, baseCount + landedIds.length);
    const collectedSorted = sortCollectionCourses(collectedCourses, sort);
    const allView = ownView && data.collected > 0 && viewTab === 'all';
    const groups = sort === 'recent' ? groupCollectionByYear(collectedCourses) : allView
      ? [{ year: `All ${data.total}`, courses: sortCollectionCourses(data.courses, sort) }]
      : [{ year: 'Collected', courses: collectedSorted }];
    const uncollectedSorted = sortCollectionCourses(uncollectedCourses, data.collected === 0 || sort !== 'az' ? 'rank' : 'az');
    const renderCell = (course: CollectionCourse) => {
      const isNew = newSet.has(course.course_id);
      const visible = !isNew || visibleNewIds.has(course.course_id);
      const ghost = !course.collected;
      const sub = ghost ? `No. ${course.rank}` : isNew ? `New · ${formatCollectionMonth(course.date)}` : `No. ${course.rank} · ${formatCollectionMonth(course.date)}`;
      return (
        <Pressable as="button" variant="media" className="tp100-cell" key={course.course_id} data-collection-course={course.course_id} data-rank={course.rank} data-ghost={ghost ? 'true' : 'false'} data-new={isNew ? 'true' : undefined} aria-label={course.short_name} onPress={() => setSelected(course)}>
          <CollectionLogo src={course.logo_url} shortName={course.short_name} size={96} ghost={ghost} style={{ opacity: visible ? 1 : 0 }} />
          <span className="tp100-label"><span className="tp100-name">{course.short_name}</span><span className="tp100-sub">{isNew && !ghost ? <><span className="tp100-new">New</span>{` · ${formatCollectionMonth(course.date)}`}</> : sub}</span></span>
        </Pressable>
      );
    };
    return (
      <div data-collection-content>
        <header className="tp100-header">
          <h1 className="tp100-title">{displayName}</h1>
          <div className="tp100-holder">
            <span className="tp100-avatar">{data.holder.avatar_url ? <img src={data.holder.avatar_url} alt="" /> : initials(data.holder.name)}</span>
            <span className="tp100-holder-name">{data.holder.name}{data.since && data.collected > 0 ? ` · since ${formatCollectionMonth(data.since)}` : ''}</span>
          </div>
          <div className={world ? 'tp100-wrow' : 'tp100-mid'} data-collection-wrow={world ? '' : undefined}>
            <div className={world ? 'tp100-field' : 'tp100-left'}>
              {world ? <><span className="tp100-field-label">Collected</span><b className="tp100-field-value big"><span key={headerTick} className={headerTick > 0 ? 'tp100-count-tick' : ''}>{headerCount}</span><em>/{data.total}</em></b></> : <>
                <div className="tp100-field"><span className="tp100-field-label">Collected</span><b className="tp100-field-value big"><span key={headerTick} className={headerTick > 0 ? 'tp100-count-tick' : ''}>{headerCount}</span><em>/{data.total}</em></b></div>
                <div className="tp100-field"><span className="tp100-field-label">Latest</span><b className="tp100-field-value small">{data.latest?.short_name || '—'}</b></div>
              </>}
            </div>
            {world ? <div className="tp100-field"><span className="tp100-field-label">Latest</span><b className="tp100-field-value small">{data.latest?.short_name || '—'}</b></div> : <CollectionMap data={data} own={ownView} newIds={newSet} visibleNewIds={visibleNewIds} landedIds={landedIds} world={world} europe={europe} usa={usa} mapUrl={config.mapUrl} displayName={displayName} />}
          </div>
          {world && <CollectionMap data={data} own={ownView} newIds={newSet} visibleNewIds={visibleNewIds} landedIds={landedIds} world={world} europe={europe} usa={usa} mapUrl={config.mapUrl} displayName={displayName} />}
          <div className="tp100-nrail"><div className="tp100-nations" data-collection-nations>
            {data.nations.map((nation) => <div className="tp100-nation" key={nation.nation}>
              <label>{nationLabel(nation.nation)}</label>
              <b className="tp100-nation-value">{nation.collected}<em>/{nation.total}</em></b>
            </div>)}
          </div></div>
        </header>
        {ownView && data.collected > 0 && <div className="tp100-view-tabs" role="tablist" aria-label="Collection view">
          <Pressable as="button" variant="media" className={`tp100-view-tab ${viewTab === 'collected' ? 'on' : ''}`} role="tab" aria-selected={viewTab === 'collected'} onPress={() => setViewTab('collected')}>Collected <span>{data.collected}</span></Pressable>
          <Pressable as="button" variant="media" className={`tp100-view-tab ${viewTab === 'all' ? 'on' : ''}`} role="tab" aria-selected={viewTab === 'all'} onPress={() => setViewTab('all')}>All {data.total}</Pressable>
        </div>}
        {collectedCourses.length > 0 && <div className="tp100-sort-wrap"><div className="tp100-sort" role="tablist" aria-label="Sort collected courses">
          {([['az', 'A–Z'], ['rank', 'Top ranked'], ['recent', 'Recent']] as const).map(([value, label]) => <Pressable as="button" variant="media" className={`tp100-sort-button ${sort === value ? 'on' : ''}`} key={value} role="tab" aria-selected={sort === value} onPress={() => setSort(value)}>{label}</Pressable>)}
        </div></div>}
        {collectedCourses.length === 0 && <p className="tp100-empty" data-collection-empty>Play a course on the list, review it or tick it as played, and its stamp lands here.</p>}
        {collectedCourses.length > 0 && groups.map((group) => <section key={group.year} data-collection-section={group.year}>
          <div className="tp100-section-head"><span className="tp100-kicker">{group.year}</span><span className="tp100-count">{allView && sort !== 'recent' ? `${data.collected} collected` : group.courses.length}</span></div>
          <div className="tp100-grid">{group.courses.map(renderCell)}</div>
        </section>)}
        {ownView && uncollectedCourses.length > 0 && (data.collected === 0 || (allView && sort === 'recent')) && <section data-collection-section={data.collected === 0 ? 'Still to collect' : 'Not yet collected'}>
          <div className="tp100-section-head"><span className="tp100-kicker">{data.collected === 0 ? 'Still to collect' : 'Not yet collected'}</span><span className="tp100-count">{uncollectedCourses.length}</span></div>
          <div className="tp100-grid">{uncollectedSorted.map(renderCell)}</div>
        </section>}
      </div>
    );
  };

  const flyStyle = flight ? {
    left: flight.left, top: flight.top, width: flight.width, height: flight.height,
    '--fly-x': `${flight.dx}px`, '--fly-y': `${flight.dy}px`, '--fly-scale': flight.scale,
  } as CSSProperties : undefined;

  return createPortal(
    <div ref={rootRef} className="tp100-page" style={{ zIndex: TOP100_COLLECTION_Z }} data-top100-collection data-own={ownView ? 'true' : 'false'} data-sheet={selected ? 'true' : 'false'} role="dialog" aria-modal="true" aria-label={displayName}>
      <Pressable as="button" variant="media" className="tp100-close" aria-label="Back" onPress={requestClose}><ChevronLeft size={20} strokeWidth={2.2} color="#1D2533" /></Pressable>
      <div className="tp100-fade" aria-hidden="true" />
      <div ref={scrollRef} className="tp100-scroll"><div className="tp100-content">{content()}</div></div>
      {selected && data && <CollectionSheet displayName={displayName} course={selected} onClose={() => setSelected(null)} onOpenCourse={openCourse} onOpenProfile={openProfile} userId={userId} slug={slug} own={ownView} holderName={data.holder?.name ?? ''} />}
      {introActive && data && <TitlePage introLines={config.introLines} courses={data.courses} collected={data.collected} leaving={introLeaving} onStart={dismissIntro} />}
      {spotlightActive && currentCourse && <Spotlight displayName={displayName} course={currentCourse} total={data?.total ?? 0} count={spotTicked ? Math.min(data?.collected ?? 0, Math.max(0, (data?.collected ?? 0) - newIds.length) + landedIds.length + 1) : Math.max(0, (data?.collected ?? 0) - newIds.length) + landedIds.length} ticked={spotTicked} leaving={spotPhase === 'leaving'} onTap={beginLand} />}
      {flight && currentCourse && <div className={`tp100-fly ${flight.started ? 'started' : ''}`} style={flyStyle} aria-hidden="true"><CollectionLogo src={currentCourse.logo_url} shortName={currentCourse.short_name} size={230} style={{ width: '100%', height: '100%' }} /></div>}
    </div>, document.body,
  );
}

export { isGbITop100Honour };
export default Top100CollectionPage;
