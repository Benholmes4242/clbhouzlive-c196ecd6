/**
 * schedule-v2/ScheduleTab — the rebuilt Tour Schedule
 * (BRIEF_TOUR_SCHEDULE_REBUILT, schedule-signed-off.html).
 *
 * Brief 66–66B (hybrid): a HybridHead ("{Three} events this week") and three
 * HybridTiles (played ring, left, next major or next season) replace the old
 * header figures and next-major card. Last, this and next week stay weeks;
 * every other event groups by start month (schedule66Rules). All tours adds
 * one year divider before next year; a single tour shows one season-break
 * card per boundary. THIS WEEK's card is lifted and is the anchor the page
 * opens on; the "This week" pill appears only when that section is off screen.
 *
 * The tour chip row is this page's ONLY tour control by design —
 * TourSelectionContext is scoped to the overview hero. ?tour= is honoured once
 * on mount so Coming Up's "full schedule" link keeps the member's tour.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useTourLensFromPicker } from '../hooks/useTourLensFromPicker';
import { readStoredTour } from '../hooks/useTourSelection';
import { TOUR_CONFIG, type TourId } from '../hooks/useOverviewData';
import { isActiveTour } from '../constants/tourMap';

import { tournamentRoute } from '../routes';
import { TourHubEmptyState } from '../components/TourHubEmptyState';
import { useSeasonTimeline, type SeasonEvent } from './useSeasonTimeline';
import { useMergedSchedule } from './useMergedSchedule';
import { SeasonRow, type SeasonRowYou } from './SeasonRow';
import { useScheduleFieldPlayers } from './useScheduleFieldPlayers';
import { useTourPlayerFollows } from '../leaderboard/useTourPlayerFollows';
import { useComingUpOwnRounds } from '../overview/data/useComingUpOwnRounds';
import { getScrollAncestor, scrollElementIntoView } from '@/lib/getScrollParent';
import { CHROME_CLEARANCE, chromeClearancePx } from '@/lib/chromeClearance';
import { useDockedStuck } from '@/lib/useDockedStuck';
import { DockBlur } from '../_shared/DockBlur';
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import { currentWeekKey, weekRelation } from './timelineUtils';
import {
  followedFieldNames,
  seasonBreakBoundaries,
  weekRangeLabel,
  type SeasonBreak as SeasonBreakModel,
} from './scheduleRules';
import { scheduleHeadTitle, scheduleSections, scheduleTiles, type ScheduleSection } from './schedule66Rules';
import { HybridHead, HybridTiles } from '../components/overview-v3/OverviewHybridSections';
import { numberWord } from '../_shared/numberLanguage';
import './schedule66.css';
import { formatDayMonthShortGB } from '@/i18n/format';
import { FONT, INK, TOUR_CANVAS } from '../_shared/tokens';

/** Each week owns its sticky observation; the page owns ONE frost sibling.
 * The first row still publishes --tour-week-h through the existing ref. */
function DockedWeekHeader({ weekKey, publishedRef, onDock, style, className, dataThis, children }: {
  weekKey: string;
  publishedRef?: React.MutableRefObject<HTMLDivElement | null>;
  onDock: (key: string, stuck: boolean) => void;
  style: React.CSSProperties;
  className?: string;
  dataThis?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const stuck = useDockedStuck(ref);
  useEffect(() => {
    onDock(weekKey, stuck);
    return () => onDock(weekKey, false);
  }, [weekKey, stuck, onDock]);
  return <div ref={el => { ref.current = el; if (publishedRef) publishedRef.current = el; }}
    data-week-header={weekKey} data-docked={stuck} className={className} data-this={dataThis || undefined}
    style={{ ...style, background: stuck ? 'transparent' : style.background }}>{children}</div>;
}

/* Brief 66B: one season-break card (single tour). seasonBreakBoundaries
   still decides where it goes; counts come from the same season summaries,
   "played" and "First up" from the events already loaded. No amber. */
const SeasonBreakCard: React.FC<{ section: Extract<ScheduleSection, { kind: 'break' }> }> = ({ section }) => {
  const { t } = useTranslation('tourhub');
  const { brk, played, firstUp } = section;
  const startDate = brk.starting.firstStart
    ? formatDayMonthShortGB(new Date(`${brk.starting.firstStart.slice(0, 10)}T12:00:00Z`))
    : null;
  return (
    <div className="ov48-card sc66-break" data-season-break={`${brk.ending.year}-${brk.starting.year}`}>
      <span className="sc66-bk">{t('schedule.seasonBreak.end', { year: brk.ending.year, defaultValue: `END OF THE ${brk.ending.year} SEASON` })}</span>
      <span className="sc66-bt" data-break-ending>{t('schedule.hybrid.breakEnding', { count: brk.ending.eventCount, played, defaultValue_one: '{{count}} event · {{played}} played', defaultValue_other: '{{count}} events · {{played}} played' })}</span>
      <div className="sc66-bh" aria-hidden />
      <span className="sc66-bk">{t('schedule.seasonBreak.season', { year: brk.starting.year, defaultValue: `${brk.starting.year} SEASON` })}</span>
      <span className="sc66-bn" data-break-starting>
        {startDate
          ? t('schedule.seasonBreak.from', { count: brk.starting.eventCount, date: startDate, defaultValue_one: '{{count}} event, from {{date}}', defaultValue_other: '{{count}} events, from {{date}}' })
          : t('schedule.seasonBreak.eventCount', { count: brk.starting.eventCount, defaultValue_one: '{{count}} event', defaultValue_other: '{{count}} events' })}
      </span>
      <span className="sc66-bf" data-break-first-up>{firstUp.venueName
        ? t('schedule.hybrid.firstUp', { name: firstUp.name, venue: firstUp.venueName, defaultValue: 'First up: {{name}}, {{venue}}' })
        : t('schedule.hybrid.firstUpName', { name: firstUp.name, defaultValue: 'First up: {{name}}' })}</span>
    </div>
  );
};

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export function ScheduleTab() {
  const { t } = useTranslation('tourhub');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const weekHeaderRef = useRef<HTMLDivElement | null>(null);
  const [dockedWeeks, setDockedWeeks] = useState<Set<string>>(() => new Set());
  const onWeekDock = useCallback((key: string, stuck: boolean) => {
    setDockedWeeks(previous => {
      if (previous.has(key) === stuck) return previous;
      const next = new Set(previous);
      if (stuck) next.add(key); else next.delete(key);
      return next;
    });
  }, []);
  const [anchorFar, setAnchorFar] = useState(false);
  const viewTrackedRef = useRef(false);

  // The sticky chips row is GONE (BRIEF_TOUR_HEADER_ONE_ROW): the tour control
  // now lives in the island's left capsule. --tour-chips-h is still read by the
  // anchor scroll maths, which carry a 47px fallback — so it must be written
  // as 0, never left unset. SHARED ISLANDS (10 Nov 2026): the page renders
  // under the islands like Leaderboards — root paddingTop CHROME_CLEARANCE,
  // sticky week headers dock at calc(CHROME_CLEARANCE - 1px), and every old
  // header-height read is chromeClearancePx().
  useEffect(() => {
    document.documentElement.style.setProperty('--tour-chips-h', '0px');
  }, []);

  // Per-section tour lens (local state, All Tours allowed). Seeded ONCE from
  // ?tour= when it names a known tour; All Tours (null) stays the default.
  const [tourLens, setTourLens] = useState<TourId | null>(() => {
    const param = searchParams.get('tour');
    /* `?tour=all` is an EXPLICIT All Tours request from a caller that knows
       the member's lens (Coming Up's FULL SCHEDULE row). It must beat the
       stored single tour, otherwise a see-all silently narrows the scope. */
    if (param === 'all') return null;
    if (param && isActiveTour(param)) {
      return param as TourId;
    }
    const stored = readStoredTour();
    if (stored && isActiveTour(stored)) {
      return stored as TourId;
    }
    return null;
  });
  const singleTour: TourId = tourLens ?? 'pga';

  const singleQuery = useSeasonTimeline(singleTour, { enabled: tourLens !== null });
  const mergedQuery = useMergedSchedule({ enabled: tourLens === null });
  const { data: timeline, isLoading, error, refetch } =
    tourLens === null ? mergedQuery : singleQuery;

  const activeTour: TourId | 'all' = tourLens ?? 'all';

  // Publish the week header's real outer height so the anchor scroll offset
  // clears BOTH sticky layers (chips row + week header).
  useEffect(() => {
    const el = weekHeaderRef.current;
    if (!el) return;
    const publish = () => {
      document.documentElement.style.setProperty(
        '--tour-week-h',
        `${Math.round(el.offsetHeight)}px`,
      );
    };
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    return () => ro.disconnect();
  }, [timeline?.weeks.length]);

  const allEvents = useMemo<SeasonEvent[]>(
    () => (timeline ? timeline.weeks.flatMap((w) => w.events) : []),
    [timeline],
  );
  const anchorEvent = useMemo(
    () => allEvents.find((e) => e.id === timeline?.anchorEventId) ?? null,
    [allEvents, timeline?.anchorEventId],
  );
  const anchorState: 'live' | 'upcoming' | 'none' =
    anchorEvent?.state === 'live'
      ? 'live'
      : anchorEvent
        ? 'upcoming'
        : 'none';

  // ── Member signals (§5/§7): follows, fields, own courses — all batched ──
  const { ids: followedIds } = useTourPlayerFollows();
  const upcomingForField = useMemo(
    () =>
      allEvents
        .filter((e) => e.state === 'upcoming')
        .map((e) => ({ id: e.id, startDate: e.startDate })),
    [allEvents],
  );
  const liveIds = useMemo(
    () => allEvents.filter((e) => e.state === 'live').map((e) => e.id),
    [allEvents],
  );
  const fieldMap = useScheduleFieldPlayers(upcomingForField, liveIds);
  const courseIds = useMemo(
    () =>
      allEvents
        .map((e) => e.golfCourseId)
        .filter((id): id is string => Boolean(id)),
    [allEvents],
  );
  const ownRounds = useComingUpOwnRounds(courseIds);

  const youByEvent = useMemo(() => {
    const map = new Map<string, SeasonRowYou>();
    for (const e of allEvents) {
      const protagonistId =
        e.state === 'completed'
          ? (e.champion?.playerId ?? null)
          : e.state === 'live'
            ? (e.leader?.playerId ?? null)
            : null;
      map.set(e.id, {
        followedPlayerId:
          protagonistId && followedIds.has(protagonistId) ? protagonistId : null,
        fieldNames:
          e.state === 'upcoming' || e.state === 'live'
            ? followedFieldNames(fieldMap.get(e.id), followedIds)
            : [],
        playedHere: e.golfCourseId ? (ownRounds?.has(e.golfCourseId) ?? false) : false,
      });
    }
    return map;
  }, [allEvents, followedIds, fieldMap, ownRounds]);

  // ── Auto-land on this-week/next row on mount + tour flip ───────────────
  /* EMPTY-WEEK FIX: the first landing fired before the winner/leader
     enrichment settled; the rows above the anchor then grew and the page
     landed short, leaving a pinned week header covering its own row (the
     "12 – 18 OCT" / SAS Championship report). Re-land whenever the timeline
     identity changes (enrichment settle points) until the user scrolls. */
  const userScrolledRef = useRef(false);
  useEffect(() => {
    userScrolledRef.current = false;
    const mark = () => { userScrolledRef.current = true; };
    window.addEventListener('wheel', mark, { passive: true });
    window.addEventListener('touchmove', mark, { passive: true });
    window.addEventListener('keydown', mark);
    return () => {
      window.removeEventListener('wheel', mark);
      window.removeEventListener('touchmove', mark);
      window.removeEventListener('keydown', mark);
    };
  }, [activeTour]);

  const anchorId = timeline?.anchorEventId ?? null;
  const computeOffset = () => {
    const rootStyles = getComputedStyle(document.documentElement);
    /* `|| 47` would swallow a legitimate 0: the chips row is gone, so the var
       IS "0px" and the fallback must only cover an unset/NaN read. */
    const chipsRaw = parseInt(rootStyles.getPropertyValue('--tour-chips-h'), 10);
    const chipsH = Number.isNaN(chipsRaw) ? 47 : chipsRaw;
    const weekH =
      parseInt(rootStyles.getPropertyValue('--tour-week-h'), 10) || 41;
    return chromeClearancePx() + chipsH + weekH;
  };
  useEffect(() => {
    if (!anchorId) return;
    let cancelled = false;
    let rafId = 0;
    const start = performance.now();
    const DEADLINE = 1500;
    const tryScroll = () => {
      if (cancelled || userScrolledRef.current) return;
      const el = document.getElementById(`sv2-row-${anchorId}`);
      if (!el) {
        if (performance.now() - start < DEADLINE) {
          rafId = requestAnimationFrame(tryScroll);
        }
        return;
      }
      const doScroll = () => {
        if (userScrolledRef.current) return;
        scrollElementIntoView(el, { offset: computeOffset(), behavior: 'auto' });
      };
      doScroll();
      rafId = requestAnimationFrame(() => {
        if (cancelled) return;
        doScroll();
      });
    };
    rafId = requestAnimationFrame(() => requestAnimationFrame(tryScroll));
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [anchorId, activeTour, timeline]);

  const thisWeekKey = useMemo(() => currentWeekKey(), [timeline?.totalEvents]);
  const hasThisWeek = !!timeline?.weeks.some((w) => w.key === thisWeekKey);

  const scrollToAnchor = useCallback(() => {
    if (!anchorId) return;
    analyticsEvents.track('tour_schedule_jump_tapped', {
      anchor_state: anchorState,
    });
    const section = document.getElementById('sv2-week-this');
    const el = section ?? document.getElementById(`sv2-row-${anchorId}`);
    if (!el) return;
    scrollElementIntoView(el, { offset: computeOffset(), behavior: 'smooth' });
  }, [anchorId, anchorState]);

  // ── "This week" visibility — the THIS WEEK section fully off screen ────
  useEffect(() => {
    const section = document.getElementById('sv2-week-this');
    const row = anchorId ? document.getElementById(`sv2-row-${anchorId}`) : null;
    const el = section ?? row;
    if (!el) {
      setAnchorFar(false);
      return;
    }
    const scroller = getScrollAncestor(el);
    const target: HTMLElement | Window = scroller ?? window;
    let ticking = false;
    const compute = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (section) {
        // Fully off screen: entirely above the docked week header or below the fold.
        setAnchorFar(rect.bottom <= chromeClearancePx() || rect.top >= vh);
      } else {
        // No THIS WEEK section (off-season): the former anchor-distance rule.
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - vh / 2);
        setAnchorFar(dist > vh * 1.5);
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        compute();
        ticking = false;
      });
    };
    compute();
    target.addEventListener('scroll', onScroll, { passive: true } as AddEventListenerOptions);
    return () => target.removeEventListener('scroll', onScroll as EventListener);
  }, [anchorId, timeline?.totalEvents, hasThisWeek]);

  // ── Row navigation ─────────────────────────────────────────────────────
  const onSelectEvent = useCallback(
    (evt: SeasonEvent) => {
      analyticsEvents.track('tour_schedule_row_tapped', {
        tournament_id: evt.id,
        state: evt.state,
        is_major: evt.isMajor,
        days_away: evt.daysAway,
        mode: tourLens === null ? 'all' : 'single',
      });
      const target = tournamentRoute(evt.id, { kind: 'schedule' });
      navigate(target.to, { state: target.state });
    },
    [navigate, tourLens],
  );

  const onTourChange = useCallback(
    (next: TourId | null) => {
      analyticsEvents.track('tour_schedule_tour_changed', {
        from: tourLens,
        to: next,
      });
      setTourLens(next);
    },
    [tourLens],
  );

  /* The island's TourPickerSheet replaces the deleted pills row. Mapping:
     the sheet's All-tours row emits 'all', which is this page's `null` lens
     (the merged schedule) — the same value the lens's All Tours chip passed.
     'major' is not a schedule tour, so it is ignored rather than substituted. */
  useTourLensFromPicker<TourId | null>(
    (slug) => {
      if (slug === 'all') return null;
      if (isActiveTour(slug)) return slug as TourId;
      return undefined;
    },
    onTourChange,
    tourLens ?? 'all',
  );

  // ── Header figures + next major ────────────────────────────────────────
  /* The list runs across seasons, but the header figures keep describing
     the CURRENT season only (inCurrentSeason is undefined — treated as
     current — on the merged all-tours view, which is unchanged). */
  const currentSeasonEvents = useMemo(
    () => allEvents.filter((e) => e.inCurrentSeason !== false),
    [allEvents],
  );
  const currentYear = timeline?.seasonYear ?? new Date().getFullYear();

  // Season breaks (single tour only): event id → the boundary before it.
  const seasonBreaks = useMemo(
    () =>
      tourLens !== null && timeline?.seasons && timeline.seasons.length > 1
        ? seasonBreakBoundaries(allEvents, timeline.seasons)
        : new Map<string, SeasonBreakModel>(),
    [allEvents, timeline?.seasons, tourLens],
  );

  // Brief 66 §3 sections; 66A year divider (All tours only); 66B break cards.
  const sections = useMemo(
    () => (timeline ? scheduleSections(timeline.weeks, { currentYear, breaks: seasonBreaks, yearDivider: tourLens === null }) : []),
    [timeline, currentYear, seasonBreaks, tourLens],
  );

  // Brief 66 §1 head: this week's count is the THIS WEEK section's own events
  // (the shared isThisWeekStart definition the island counts with).
  const thisWeekEvents = sections.find((section) => section.kind === 'week' && section.relation === 'this');
  const head = scheduleHeadTitle(thisWeekEvents && thisWeekEvents.kind === 'week' ? thisWeekEvents.events.length : 0, allEvents);
  const headTitleText = head.kind === 'count'
    ? t('schedule.hybrid.title', { count: head.count, word: capitalise(numberWord(head.count)), defaultValue_one: 'One event this week', defaultValue_other: '{{word}} events this week' })
    : head.kind === 'next'
      ? t('schedule.hybrid.nextEvent', { date: formatDayMonthShortGB(new Date(`${head.date}T12:00:00Z`)), defaultValue: 'Next event {{date}}' })
      : t('schedule.hybrid.none', { defaultValue: 'No events this week' });

  // Brief 66 §2 tiles: current season only (current calendar year on All tours).
  const tileCells = scheduleTiles({ currentSeasonEvents, total: timeline?.totalEvents ?? 0, allEvents }).map((tile) => {
    if (tile.key === 'played') return { key: 'played', value: String(tile.played), finished: tile.played, playing: tile.total, label: t('schedule.hybrid.played', { year: currentYear, defaultValue: 'Played in {{year}}' }) };
    if (tile.key === 'left') return { key: 'left', value: String(tile.remaining), label: t('schedule.hybrid.left', { year: currentYear, defaultValue: 'Left in {{year}}' }) };
    if (tile.key === 'major') return { key: 'major', value: `${tile.days} ${t('schedule.stats.daysSuffix')}`, label: t('schedule.hybrid.nextMajor', { defaultValue: 'Next major' }) };
    return { key: 'nextSeason', value: formatDayMonthShortGB(new Date(`${tile.date}T12:00:00Z`)), label: t('schedule.hybrid.seasonStarts', { year: tile.year, defaultValue: '{{year}} starts' }) };
  });

  const hasTimeline = !!timeline && timeline.totalEvents > 0;

  // Fire once per mount, after the timeline resolves.
  useEffect(() => {
    if (viewTrackedRef.current || !hasTimeline) return;
    viewTrackedRef.current = true;
    analyticsEvents.track('tour_schedule_viewed', {
      mode: tourLens === null ? 'all' : 'single',
      tour: tourLens,
      total_events: timeline!.totalEvents,
      anchor_state: anchorState,
    });
  }, [hasTimeline, timeline, tourLens, anchorState]);

  let weekHeaderAttached = false;

  return (
    <div
      className="sc66"
      style={{
        background: TOUR_CANVAS,
        minHeight: '100vh',
        fontFamily: FONT,
        position: 'relative',
        paddingTop: CHROME_CLEARANCE,
      }}
    >
      <DockBlur visible={dockedWeeks.size > 0} rowHeight="var(--tour-week-h, 41px)" />
      {/* No tour-pills row: the island's left capsule owns the tour control
          (BRIEF_TOUR_HEADER_ONE_ROW). --tour-chips-h is written as 0 above. */}

      {/* HEAD + TILES (Brief 66 §1–2) */}
      {hasTimeline ? (
        <>
          <HybridHead eyebrow={t('schedule.hybrid.eyebrow', { defaultValue: 'Schedule' })} title={headTitleText} />
          <div data-schedule-tiles><HybridTiles cells={tileCells} /></div>
        </>
      ) : null}

      {/* BODY — page owns the scroll (no inner scroller). */}
      <div style={{ position: 'relative' }}>
        {isLoading ? (
          <div style={{ padding: '0 24px' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="w-full mb-2" style={{ height: 68, borderRadius: 8 }} />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 px-6 text-center">
            <AlertCircle className="w-10 h-10 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold text-foreground">
              {t('schedule.error.title')}
            </h3>
            <p className="text-sm text-muted-foreground max-w-[280px]">
              {t('schedule.error.body')}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              style={{
                marginTop: 4,
                background: INK,
                color: TOUR_CANVAS,
                border: 'none',
                borderRadius: 999,
                padding: '10px 20px',
                fontFamily: FONT,
                // CAPS BUTTON: two points down from the 13 button base, 0.10em.
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: '0.10em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {t('schedule.error.retry', { defaultValue: 'Retry' })}
            </button>
          </div>
        ) : !hasTimeline ? (
          <TourHubEmptyState variant="schedule" />
        ) : (
          <>
            {sections.map((section) => {
              if (section.kind === 'break') return <SeasonBreakCard key={section.key} section={section} />;
              if (section.kind === 'year') {
                return (
                  <div key={section.key} className="sc66-year" data-year-divider={section.year}>
                    <b>{section.year}</b>
                    <span>{t('schedule.hybrid.toursStart', { count: section.tours, word: capitalise(numberWord(section.tours)), month: MONTH_NAMES[section.month - 1], defaultValue_one: '{{word}} tour starts in {{month}}', defaultValue_other: '{{word}} tours start in {{month}}' })}</span>
                  </div>
                );
              }
              const attachRef = !weekHeaderAttached;
              if (attachRef) weekHeaderAttached = true;
              const isThis = section.kind === 'week' && section.relation === 'this';
              const count = t('schedule.week.events', { count: section.events.length });
              const leftLabel = section.kind === 'week'
                ? t(`schedule.week.${section.relation}`)
                : MONTH_NAMES[section.month - 1].toUpperCase();
              const rightLabel = section.kind === 'week'
                ? `${weekRangeLabel(section.weekKey)} · ${count}`
                : section.year !== currentYear ? `${section.year} · ${count}` : count;
              return (
                <section
                  key={section.key}
                  id={isThis ? 'sv2-week-this' : undefined}
                  data-schedule-section={section.kind}
                  data-section-relation={section.kind === 'week' ? section.relation : undefined}
                >
                  <DockedWeekHeader
                    weekKey={section.key}
                    publishedRef={attachRef ? weekHeaderRef : undefined}
                    onDock={onWeekDock}
                    className="sc66-wh"
                    dataThis={isThis}
                    style={{
                      position: 'sticky',
                      top: `calc(${CHROME_CLEARANCE} - 1px)`,
                      zIndex: 2,
                      background: TOUR_CANVAS,
                    }}
                  >
                    <b>{leftLabel}</b>
                    <span className="num">{rightLabel}</span>
                  </DockedWeekHeader>
                  <div className="ov48-card sc66-card" data-this={isThis || undefined} data-schedule-card>
                    {section.events.map((evt) => (
                      <div key={evt.id} id={`sv2-row-${evt.id}`} data-sc66-row>
                        <SeasonRow
                          event={evt}
                          you={youByEvent.get(evt.id)}
                          isAnchor={evt.id === timeline!.anchorEventId}
                          onSelect={onSelectEvent}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
            <div
              aria-hidden="true"
              style={{ height: 'calc(var(--bottom-nav-height, 96px) + 16px)' }}
            />
          </>
        )}
      </div>

      {/* This week — centred glass pill, 16px above the bottom nav (§6). */}
      {anchorId && anchorFar && createPortal(
        <button
          type="button"
          onClick={scrollToAnchor}
          aria-label={t('schedule.floating.thisWeek')}
          style={{
            position: 'fixed',
            bottom: 'calc(var(--bottom-nav-height, 96px) + 16px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 39,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            height: 40,
            padding: '0 16px',
            borderRadius: 999,
            background: 'rgba(20,20,24,0.92)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.18)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            color: INK,
            fontFamily: FONT,
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
          {t('schedule.floating.thisWeek')}
        </button>,
        document.body,
      )}
      {/* The scroll-to-top control TourPageShell used to supply. */}
      <ScrollToTopGlass />
    </div>
  );
}

export default ScheduleTab;
