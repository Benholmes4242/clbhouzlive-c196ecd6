/**
 * LeaderboardTab — Tour Book design (v1).
 *
 * Ports selection model / ?event= param / search behavior from the
 * legacy LiveLeaderboardTab, but rebuilds the visual shell against
 * the approved Tour Book mockup. Not yet registered — L3 does the
 * cutover.
 *
/**
 * Score colours resolved via the canonical getScoreColor (red under par,
 * ink over par, muted-gray even). See BoardTable for the movement column.
 */


import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { formatTournamentDateRange } from '@/i18n/format';
import { betweenRounds } from '../components/overview-v3/liveStateRules';
import { roundsFromSchedule } from '../components/overview-v3/HybridHero.utils';
import { teeTimeLabels, wonByUnitKey } from './leaderboardRules';
import { Search, X } from 'lucide-react';
import { useLiveTournaments } from '../hooks/useLiveTournaments';
import { useTourLeaderboard, useTourTeeTimesEnriched } from '../hooks/useTourHubData';
import { useTournamentMeta } from './useTournamentMeta';
import { BoardTable, todayFromEntry, type BoardEntry, type CutState } from './BoardTable';
import { ScorecardSheet, type ScorecardSheetTarget } from './ScorecardSheet';
import { EditorialEmpty } from '../components/EditorialEmpty';
import { tourPriorityIndex } from '../_shared/tourOrder';
import { resolveCutDisplay, tournamentIsFinished } from '../_shared/cutDisplay';
import { Skeleton } from '@/components/ui/skeleton';
import { A, LABEL, FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { INK as TOUR_INK, INK_SOFT as TOUR_INK_SOFT, INK_FAINT as TOUR_INK_FAINT, TOUR_CANVAS } from '../_shared/tokens';
import { SearchFieldBox } from '@/features/search-v2/components/SearchField';
import { resolveVenuePlace } from './venuePlace';
import { Button } from '@/components/ui/button';
import { LiveBoard } from './LiveBoard';
import { fieldAverageToday, leaderSummary, eventLeaderLabel, lowRoundScore } from './leaderboardRules';
import { surnameOf } from '../_shared/playerName';
import { getScoreColor } from '../_shared/scoreColor';
import { fmtScore } from '../utils/fmtScore';
import { computeBoardColumns, boardHasMovementMark } from './BoardTable';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { DockBlur } from '../_shared/DockBlur';
import { MASTHEAD_KICKER } from '@/components/courses/CourseMasthead';
import { heroStateLine } from '../components/overview-v3/HybridHeroBands/heroStateLine';
import { fullTourLabel } from '../_shared/tourOrder';
import { heroStartDay } from '../tournament-v2/data/tournamentRules';
import { TOUR_LIVE_GREEN } from '../_shared/tokens';
import './leaderboard.css';
import { isRetiredTour } from '../constants/tourMap';
import { isDemotedStatus } from '../_shared/resultStatus';
import { stripEventSponsorClause } from '../_shared/eventName';
import { useTeeTimesAll } from '../tournament-v2/data/useTeeTimesAll';
import { useTournamentLastYearTop4 } from '../hooks/useTournamentLastYearTop4';
import { earliestTeeTime } from '../overview/boardStarted';
import { HybridTeeSection } from '../tournament-v2/sections/TournamentLiveHybrid';
import { AllTeeTimesSheet } from '../tournament-v2/sections/AllTeeTimesSheet';
import { hybridUpcomingTiles } from '../components/overview-v3/hybridOverviewRules';
import { venueTee } from '../components/overview-v3/upcomingOverviewRules';
import { teeTimesTitle } from '../components/overview-v3/heroHeadRules';
import { localTime } from '../tournament-v2/data/tournamentRules';
import { OverviewHybridPhoto } from '../components/overview-v3/OverviewHybridPhoto';
import { HybridHead, HybridTiles } from '../components/overview-v3/OverviewHybridSections';
import { hybridCutFooter, type HybridTile } from '../components/overview-v3/hybridOverviewRules';
import { useOverviewRoundState } from '../components/overview-v3/useOverviewRoundState';
import { effectiveCurrentRound, missedCut } from '../components/overview-v3/liveStateRules';
import { formatOverviewDateRange } from '../components/overview-v3/HybridHero';
import type { HeroState } from '../components/overview-v3/HybridHero.utils';
import { mapTourSlug, type HeroTournament } from '../hooks/useHeroCarouselData';
import { useBatchCourseImages } from '../hooks/useBatchCourseImages';
import { usePickField } from '../hooks/useTournamentPick';
import { useTournamentCourseHoles } from '../tournament-v2/data/useTournamentCourseHoles';
import { glanceFacts } from '../tournament-v2/data/tournamentRules';
import { liveFactsLine } from '../tournament-v2/data/liveHybridRules';
import { boardTitle } from '../tournament-v2/data/tournamentHeadRules';
import { useTourPlayerFollows } from './useTourPlayerFollows';
import { useAIPredictions } from '../hooks/useAIPredictions';
import { picksEnabledForTour } from '../_shared/picksEnabledForTour';
import { LiveTabRows } from './LiveTabBoard';
import { liveTabBetweenRing, liveTabBetweenSub, liveTabSuspendedSub, liveTabSearchFoot, liveTabCutInput, liveTabCutEntries, liveTabCutIndex, liveTabFirstTee, liveTabFootnoteKeys, liveTabYourPlayersTitle } from './liveTabRules';
import './liveTab63.css';



const F = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
// Dark ramp, imported so the board follows the tour token file (was four pinned light literals).
const INK = TOUR_INK;
const SECONDARY = TOUR_INK_SOFT;
const MUTED = TOUR_INK_FAINT;
const HAIRLINE = 'rgba(255,255,255,0.12)';
const SURFACE = TOUR_CANVAS;
const STATUS_LIVE_GREEN = '#22C55E';

function fmtDateRange(start: string | null, end: string | null): string | null {
  return formatTournamentDateRange(start, end);
}

/**
 * Pill label for the event switcher. The h1 is the statement; the pills are a
 * control, and the active pill must not restate the headline word for word or
 * clip off the right edge. Deterministic stripping only — a trailing
 * " Championship" and any " presented by ..." clause. There is NO short-name
 * field on sr_tournaments and this deliberately invents no abbreviations.
 */
function shortEventName(name: string): string {
  const original = (name || '').trim();
  // The "presented/driven/sponsored by" clause never produces a stub, so it is
  // stripped unconditionally.
  const base = stripEventSponsorClause(original);
  const stripped = base.replace(/\s+Championship$/i, '').trim();
  if (!stripped) return base || original;
  // S3.1 — THE FLOOR. Dropping " Championship" from "FM Championship" leaves
  // "FM", which reads as a rendering fault rather than an event. Reject the
  // strip and keep the fuller name when the result is a single token or under
  // six characters.
  const tokens = stripped.split(/\s+/);
  if (tokens.length < 2 || stripped.length < 6) return base || original;
  return stripped;
}



/**
 * Live state marker. A 7px green dot + halo is a broadcast convention and
 * cannot be read as a score; the old filled green capsule could, because
 * green means under par two columns to the right on this very board.
 */
function LiveMarker({
  status,
  currentRound,
}: {
  status: string | null | undefined;
  currentRound: number | null | undefined;
}) {
  const { t } = useTranslation('tourhub');
  const s = (status || '').toLowerCase();
  const live = s === 'inprogress';
  const final = s === 'closed' || s === 'completed' || s === 'complete';
  const text = live
    ? t('tour.roundShort', { n: currentRound ?? 1 })
    : final
    ? t('tour.final')
    : t('tour.roundUpcoming', { n: currentRound ?? 1 });

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {live && (
        <span
          aria-hidden
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: STATUS_LIVE_GREEN,
            boxShadow: `0 0 0 3px rgba(34,197,94,0.18)`,
            flexShrink: 0,
          }}
        />
      )}
      {/* 12/800 tabular - the kicker row's right slot while suspended. */}
      <span
        style={{
          fontFamily: F,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.01em',
          whiteSpace: 'nowrap',
          color: live ? A.INK : A.DIM,
          ...FIGS,
        }}
      >
        {text}
      </span>
    </span>
  );
}

function fmtAvgToPar(v: number): string {
  const r = Math.round(v * 10) / 10;
  if (r > 0) return `+${r.toFixed(1)}`;
  if (r < 0) return `\u2212${Math.abs(r).toFixed(1)}`;
  return 'E';
}

/**
 * Renders nothing. Only mounted when a field average exists, so the mount is
 * the evidence for the analytics ping. Replaces the deleted FieldTodayStat /
 * StatCell pair, which died with the bordered stat tile.
 */
function FieldAverageTracker({
  count,
  tournamentId,
  round,
}: {
  count: number;
  tournamentId: string;
  round: number | null;
}) {
  useEffect(() => {
    analyticsEvents.track('tour_field_average_shown', {
      tournament_id: tournamentId,
      round,
      completed_count: count,
    });
  }, [tournamentId, round, count]);
  return null;
}




export function LeaderboardTab() {
  const { t } = useTranslation('tourhub');
  const [searchParams, setSearchParams] = useSearchParams();
  const eventParam = searchParams.get('event');

  const { data: rawLive = [], isLoading: liveLoading, isError: liveError, refetch: refetchLive } = useLiveTournaments();
  const [selectedId, setSelectedId] = useState<string | null>(eventParam);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [sheetTarget, setSheetTarget] = useState<ScorecardSheetTarget | null>(null);
  const [dock, setDock] = useState({ stuck: false, height: 26 });
  const onDockChange = useCallback((stuck: boolean, height: number) => {
    setDock(previous => previous.stuck === stuck && previous.height === height ? previous : { stuck, height });
  }, []);

  const liveTournaments = useMemo(() => {
    return rawLive.filter(row => !isRetiredTour(row.tourSlug)).sort((a, b) => {
      const ai = tourPriorityIndex(a.tourSlug);
      const bi = tourPriorityIndex(b.tourSlug);
      if (ai !== bi) return ai - bi;
      return (b.purse ?? 0) - (a.purse ?? 0);
    });
  }, [rawLive]);

  useEffect(() => {
    if (liveTournaments.length === 0) return;
    if (eventParam && liveTournaments.find((t) => t.id === eventParam)) {
      setSelectedId(eventParam);
      return;
    }
    if (!selectedId || !liveTournaments.find((t) => t.id === selectedId)) {
      setSelectedId(liveTournaments[0].id);
    }
  }, [liveTournaments, eventParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = useMemo(
    () => liveTournaments.find((t) => t.id === selectedId) ?? liveTournaments[0] ?? null,
    [liveTournaments, selectedId],
  );

  const { data: meta } = useTournamentMeta(selected?.id ?? null);
  const { data: boardRaw, isLoading: boardLoading, isError: boardError, refetch: refetchBoard } = useTourLeaderboard(selected?.id ?? '');

  // The board carries no tee time, so tee times come from the existing
  // enriched tee-times hook (rules below).
  const preTournament =
    (boardRaw ?? []).length > 0 &&
    (boardRaw ?? []).every(
      (e: BoardEntry) =>
        e.score == null &&
        e.position == null &&
        e.round_1 == null &&
        e.round_2 == null &&
        e.round_3 == null &&
        e.round_4 == null,
    );
  // BETWEEN ROUNDS / NOT YET STARTED: the same afterRound rule as the Tour
  // overview hero (HybridHero.tsx), so both pages agree. Tee times are read for
  // R1 before the tournament and for the current round while anyone active has
  // not started it; once everyone has teed off the query stays disabled.
  const hookEntries: BoardEntry[] = boardRaw ?? [];
  const hookRound = meta?.current_round ?? selected?.currentRound ?? null;
  const hookLive = (meta?.status ?? selected?.status ?? '').toLowerCase() === 'inprogress';
  const totalRounds = roundsFromSchedule(meta?.start_date ?? selected?.start_date, meta?.end_date ?? selected?.end_date);
  const done = betweenRounds(hookEntries, hookRound, meta?.current_round_status);
  const afterRound = hookLive && done != null && done < totalRounds ? done : null;
  const someoneUnstarted = hookLive && hookRound != null && hookEntries.some(e => !isDemotedStatus(e.status) && todayFromEntry(e, hookRound) == null);
  const teeRound = preTournament ? 1 : afterRound != null ? afterRound + 1 : someoneUnstarted ? hookRound ?? null : null;
  const { data: teeTimeRows } = useTourTeeTimesEnriched(teeRound != null ? selected?.id ?? '' : '', teeRound ?? 1);
  const teeZone = meta?.course_timezone ?? meta?.timezone ?? null;
  const teeTimes = useMemo(() => teeTimeLabels(teeTimeRows as any[] | undefined, teeZone), [teeTimeRows, teeZone]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  /* Brief 63: live-state reads, mounted unconditionally (hook order) and
     enabled only while the selected event is in progress. They are the
     tournament page's own reads, so the hero matches the Tour overview. */
  /* Brief 63B: in the live list but nobody has a score (preTournament) — the
     tournament page's round-1 tee groups and last-year read, tab-only. */
  const startsToday = preTournament && !!selected;
  const liveOn = hookLive || startsToday;
  const { data: r1Groups = [] } = useTeeTimesAll(startsToday ? selected?.id : null, 1, { enabled: startsToday });
  const lastYearQuery = useTournamentLastYearTop4(startsToday ? selected?.id : null);
  const [allTeesOpen, setAllTeesOpen] = useState(false);
  const imageAdapter = useMemo(() => selected && liveOn ? [{ id: selected.id, venue_name: meta?.venue_name ?? selected.venue_name ?? meta?.name ?? null, venue_course_name: meta?.venue_course_name ?? null, venue_city: meta?.venue_city ?? selected.venue_city ?? null, venue_country: meta?.venue_country ?? selected.venue_country ?? null, venue_state: meta?.venue_state ?? null }] : [], [selected, liveOn, meta]);
  const { data: imageMap } = useBatchCourseImages(imageAdapter);
  const fieldQuery = usePickField(liveOn ? selected?.id ?? '' : '');
  const courseHolesQuery = useTournamentCourseHoles(liveOn ? selected?.id : undefined);
  const liveRound = effectiveCurrentRound(hookRound ?? 1, hookEntries);
  const liveHeroState: Extract<HeroState, { kind: 'live' | 'suspended' }> = meta?.current_round_status === 'suspended' ? { kind: 'suspended', round: liveRound, totalRounds, reason: '' } : { kind: 'live', round: liveRound, totalRounds };
  const liveRoundShared = useOverviewRoundState(liveOn && selected ? { id: selected.id, status: meta?.status ?? selected.status, currentRoundStatus: meta?.current_round_status } : null, liveOn ? liveHeroState : null, hookEntries);
  const follows = useTourPlayerFollows(liveOn);
  const tourSlugForPicks = selected?.tourSlug ?? null;
  const { data: predictions } = useAIPredictions(liveOn && picksEnabledForTour(tourSlugForPicks) ? selected?.id ?? null : null);

  if (liveLoading && liveTournaments.length === 0) {
    return <LeaderboardSkeleton variant="page" />;
  }

  if (!selected) {
    if (liveError) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, paddingTop: 32 }}>
          <EditorialEmpty
            tint="slate"
            eyebrow={t('empty.leaderboard.error.eyebrow')}
            title={t('empty.leaderboard.error.title')}
            body={t('empty.leaderboard.error.body')}
          />
          <button
            type="button"
            onClick={() => refetchLive()}
            style={{ background: INK, color: TOUR_CANVAS, border: 'none', borderRadius: 999, padding: '10px 20px', fontFamily: F, fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}
          >
            {t('board.retry')}
          </button>
        </div>
      );
    }
    return (
      <EditorialEmpty
        tint="slate"
        eyebrow={t('empty.leaderboard.noLive.eyebrow')}
        title={t('empty.leaderboard.noLive.title')}
        body={t('empty.leaderboard.noLive.body')}
      />
    );
  }

  const boardEntries: BoardEntry[] = boardRaw ?? [];
  const filteredEntries = searchQuery.trim()
    ? boardEntries.filter((e) =>
        (e.player?.full_name ?? '')
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase()),
      )
    : boardEntries;

  const metaStatus = (meta?.status ?? selected.status ?? '').toLowerCase();
  const currentRound = meta?.current_round ?? selected.currentRound ?? null;
  const cutRound = meta?.cut_round ?? null;
  const cutline = meta?.cutline ?? null;
  const projectedCutline = meta?.projected_cutline ?? null;
  const isLive = metaStatus === 'inprogress';

  const cutHasHappened =
    (cutRound != null && currentRound != null && currentRound > cutRound) ||
    metaStatus === 'closed' ||
    metaStatus === 'completed' ||
    metaStatus === 'complete';

  const extraCount = (() => {
    // Count of demoted rows (CUT/MC/WD/DQ) — used for "+N" in the sentence.
    const s = (x?: string | null) => (x || '').toUpperCase();
    return boardEntries.filter((e) => {
      const u = s(e.status);
      return u === 'CUT' || u === 'MC' || u === 'MDF';
    }).length;
  })();

  // Shared guard: projected_cutline is never shown once current_round > cut_round.
  const cutDisplay = resolveCutDisplay({
    status: metaStatus,
    currentRound,
    cutRound,
    cutline,
    projectedCutline,
  });
  const cutState: CutState =
    cutDisplay.kind === 'actual'
      ? { kind: 'actual', cutline: cutDisplay.cutline as number, extraCount }
      : cutDisplay.kind === 'projected'
        ? { kind: 'projected', cutline: cutDisplay.cutline as number, extraCount: 0 }
        : { kind: 'none', cutline: null, extraCount: 0 };

  const par = meta?.venue_par ?? selected.venue_par;
  const yardage = meta?.venue_yardage ?? selected.venue_yardage;
  const dates = fmtDateRange(
    meta?.start_date ?? selected.start_date,
    meta?.end_date ?? selected.end_date,
  );
  // Field average today — computed from the entries already loaded, gated at
  // FIELD_GATE completed rounds. Absent below the gate (no provisional figure).
  const fieldRound = isLive ? currentRound : cutHasHappened ? currentRound : null;
  const field = fieldAverageToday(boardEntries, fieldRound);

  // META LINE SEGMENTS. Absent value renders nothing, separator included.
  // Order is fixed: par and yards before the field average (see the comment
  // on the meta line for why the volatile segment must come last).
  const venue = meta?.venue_name ?? selected.venue_name;
  const cityNation = meta?.course_place ?? resolveVenuePlace({
    city: meta?.venue_city ?? selected.venue_city,
    countryCode: meta?.venue_country ?? selected.venue_country,
    stateCode: meta?.venue_state,
    courseSubCountry: meta?.course_sub_country,
  });
  const inProgress = computeBoardColumns(boardEntries,currentRound,tournamentIsFinished(metaStatus)).showThru;
  const onCourse = inProgress ? boardEntries.filter(e => e.thru != null && e.thru > 0 && e.thru < 18 && todayFromEntry(e,currentRound) != null).length : 0;
  const lead = leaderSummary(boardEntries);
  const finished = tournamentIsFinished(metaStatus);
  const suspended = isLive && meta?.current_round_status === 'suspended';
  // LOW TODAY / LOW ROUND: one score, not an average — never gated.
  const low = lowRoundScore(boardEntries, fieldRound);
  const summarySegments = [venue, par != null ? t('tour.parValue',{par}) : null, yardage != null ? t('tour.yardsValue',{yards:yardage.toLocaleString()}) : null].filter(Boolean);

  /* KICKER — full tour label + the shared hero state line, exactly as the
     overview PhotoBand and tournament hero compose it. */
  const startDay = !isLive && !finished && meta ? heroStartDay(meta) || null : null;
  const stateLine = finished
    ? heroStateLine(t, { kind: 'results' })
    : isLive
      ? heroStateLine(t, suspended ? { kind: 'suspended', round: currentRound ?? 1 } : { kind: 'live', round: currentRound ?? 1, afterRound })
      : startDay
        ? heroStateLine(t, { kind: 'upcoming', startDay })
        : null;
  const kicker = [fullTourLabel(selected.tourSlug, (meta?.tour_full_name ?? selected.tour_name)?.toUpperCase()), stateLine].filter(Boolean).join(' · ');

  /* FIGURE ROW — the tournament page's .tv-figures grammar. A cell with no
     value is omitted; if none qualify, the row doesn't render. */
  const leaderName = surnameOf(lead?.leader?.player?.full_name ?? lead?.leader?.team?.display_name ?? '').toUpperCase();
  const lowSmall = low ? (low.lowPlayers.length > 1 ? t('rebuilt.players', { count: low.lowPlayers.length }) : surnameOf(low.lowPlayers[0]?.player?.full_name ?? low.lowPlayers[0]?.team?.display_name ?? '')) : undefined;
  const figures: Array<{ key: string; value: string; small?: string; label: string; color?: string }> = [];
  if (isLive) {
    if (inProgress) figures.push({ key: 'oncourse', value: String(onCourse), small: t('rebuilt.ofField', { field: boardEntries.length, defaultValue: `of ${boardEntries.length}` }), label: t('rebuilt.onCourseLabel', { defaultValue: 'ON COURSE' }) });
    if (low) figures.push({ key: 'low', value: fmtScore(low.low), small: lowSmall, label: t('rebuilt.lowToday'), color: getScoreColor(low.low, 'dark') });
    if (field) figures.push({ key: 'average', value: fmtAvgToPar(field.avg), label: t('rebuilt.fieldAverage'), color: getScoreColor(field.avg, 'dark') });
  } else if (finished) {
    if (lead) figures.push(lead.count > 1
      ? { key: 'wonby', value: t('rebuilt.playoff', { defaultValue: 'PLAYOFF' }), label: t('rebuilt.wonBy', { name: leaderName, defaultValue: `${leaderName} WON BY` }) }
      : { key: 'wonby', value: String(lead.lead ?? '—'), small: t(wonByUnitKey(lead.lead)), label: t('rebuilt.wonBy', { name: leaderName, defaultValue: `${leaderName} WON BY` }) });
    if (field) figures.push({ key: 'fieldround', value: fmtAvgToPar(field.avg), label: t('rebuilt.fieldRound', { round: currentRound, defaultValue: `FIELD, ROUND ${currentRound}` }), color: getScoreColor(field.avg, 'dark') });
    if (low) figures.push({ key: 'lowround', value: fmtScore(low.low), small: lowSmall, label: t('rebuilt.lowRound', { defaultValue: 'LOW ROUND' }), color: getScoreColor(low.low, 'dark') });
  }

  /* BOARD HEADER LEAD (Option B) — LEADERBOARD and the 26px search button
     sit in the sticky column-header row; the search field opens above it. */
  const headerLead = (
    <>
      <h2 className="tour-board-section-title">{t('rebuilt.leaderboard')}</h2>
      <button
        type="button"
        className="tour-board-search-btn"
        aria-label={searchOpen ? t('board.search.closeAria') : t('board.search.openAria')}
        onClick={() => { if (searchOpen) setSearchQuery(''); setSearchOpen(!searchOpen); }}
      >
        {searchOpen ? <X size={13} /> : <Search size={13} />}
      </button>
    </>
  );
  const searchField = searchOpen ? (
    <div className="tour-board-search-field" style={{ display: 'flex' }}>
      <SearchFieldBox
        ref={searchInputRef}
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder={t('board.search.placeholder')}
      />
    </div>
  ) : null;

  // Column header is owned by BoardTable now (ONE grid definition).


  // Footnote: our thru column stores 0-18 integers only; no back-nine marker
  // is encoded. Render only the 'F Finished' clause.
  const footnote = t('board.footnote');


  const showTabs = liveTournaments.length > 1;

  const onSelectEvent = (id: string) => {
    setSelectedId(id);
    const params = new URLSearchParams(searchParams);
    params.set('event', id);
    setSearchParams(params, { replace: true });
  };

  const openScorecard = (row: BoardEntry) => {
    if (!row.player?.id) return;
    setSheetTarget({
      playerId: row.player.id,
      playerName: row.player.full_name || t('board.unknownPlayer'),
      countryCode: row.player.country_code ?? row.player.country ?? null,
      position: row.position,
      positionTied: row.position_tied ?? false,
      total: row.score,
      today: todayFromEntry(row, currentRound),
      thru: row.thru,
      status: row.status ?? null,
      playerPhotoUrl: row.player?.photo_url ?? null,
    });
  };

  if (isLive || startsToday) {
    /* BRIEF 63 — live state (mock63). Hero = the tournament page's live
       OverviewHybridPhoto, unchanged; chips, tiles, Your players and the
       board card are tab-only. */
    const heroTournament = {
      id: selected.id, name: meta?.name ?? selected.name ?? '', status: meta?.status ?? selected.status ?? '', currentRoundStatus: meta?.current_round_status ?? null,
      startDate: meta?.start_date ?? selected.start_date ?? '', endDate: meta?.end_date ?? selected.end_date ?? '',
      tourSlug: mapTourSlug(meta?.tour_code ?? selected.tourSlug ?? ''), tourName: meta?.tour_full_name ?? selected.tour_name ?? meta?.tour_code?.toUpperCase() ?? '',
      venueName: meta?.venue_name ?? selected.venue_name ?? null, venueCity: meta?.venue_city ?? selected.venue_city ?? null, venueCountry: meta?.venue_country ?? selected.venue_country ?? null,
      venuePar: par ?? null, eventType: meta?.event_type ?? null, winnerId: meta?.winner_id ?? null,
    } as unknown as HeroTournament;
    const glance = glanceFacts(courseHolesQuery.isError ? [] : courseHolesQuery.data ?? []);
    const startDate = meta?.start_date ?? selected.start_date;
    const heroDates = startDate ? formatOverviewDateRange(startDate, meta?.end_date ?? selected.end_date) : null;
    const facts = liveFactsLine({ field: fieldQuery.isError ? null : fieldQuery.data?.length ?? null, purse: meta?.purse ?? selected.purse ?? null, par: glance?.par ?? par ?? null, yards: glance?.yards ?? yardage ?? null });

    const cutInput = liveTabCutInput({ status: metaStatus, currentRound, cutRound, cutline, projectedCutline }, afterRound);
    const cutEntries = liveTabCutEntries(boardEntries, cutInput, afterRound);
    const cutIndex = liveTabCutIndex(cutEntries, cutInput);
    const belowIds = new Set(cutIndex == null ? [] : boardEntries.slice(cutIndex).map(e => e.id));
    const below = (e: BoardEntry) => belowIds.has(e.id);
    const footer = hybridCutFooter(cutInput, cutEntries);
    const filteredCutIndex = cutIndex == null || searchQuery.trim() ? null : cutIndex;
    const cutRow = footer && filteredCutIndex != null ? <div className="lb63-cut" data-lb63-cut={footer.kind}>
      <span>{t(footer.kind === 'actual' ? 'liveTab.cut.actual' : 'liveTab.cut.projected')}</span>
      <b>{t(footer.kind === 'actual' ? 'liveTab.cut.madeIt' : 'liveTab.cut.inside', { line: footer.line, count: footer.count })}</b>
    </div> : null;

    const pickIds = new Set((picksEnabledForTour(selected.tourSlug) ? predictions?.topContenders ?? [] : []).map(p => p.playerId));
    const mine = boardEntries.filter(e => e.player?.id && follows.ids.has(e.player.id)).sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity));
    const yourTitle = liveTabYourPlayersTitle(t as never, mine, below);

    const playing = boardEntries.filter(e => !missedCut(e));
    const finishedToday = playing.filter(e => todayFromEntry(e, liveRound) != null && (e.thru ?? 0) >= 18).length;
    const lowLive = lowRoundScore(boardEntries, liveRound);
    const fieldLive = fieldAverageToday(boardEntries, liveRound);
    /* BRIEF 63A — between rounds (the shared afterRound rule above). */
    const between = afterRound != null;
    const boardRound = between ? afterRound : currentRound;
    const cutMade = resolveCutDisplay(cutInput).kind === 'actual' || boardEntries.some(missedCut);
    const ring = between ? liveTabBetweenRing(cutEntries, cutMade) : null;
    const lowDone = between ? lowRoundScore(boardEntries, afterRound) : null;
    const fieldDone = between ? fieldAverageToday(boardEntries, afterRound) : null;
    const tiles: HybridTile[] = between ? [
      ...(ring && ring.field ? [{ key: ring.key, label: t(`liveTab.between.tiles.${ring.key}`), value: String(ring.count), finished: ring.count, playing: ring.field }] : []),
      ...(lowDone ? [{ key: 'low', label: t('liveTab.between.tiles.low'), value: fmtScore(lowDone.low), under: lowDone.low < 0 }] : []),
      ...(fieldDone ? [{ key: 'field', label: t('liveTab.between.tiles.field', { n: afterRound }), value: fmtAvgToPar(fieldDone.avg), under: Math.round(fieldDone.avg * 10) < 0 }] : []),
    ] : [
      ...(playing.length ? [{ key: 'finished', label: t('liveTab.tiles.finished'), value: String(finishedToday), finished: finishedToday, playing: playing.length }] : []),
      ...(lowLive ? [{ key: 'low', label: t('liveTab.tiles.low'), value: fmtScore(lowLive.low), under: lowLive.low < 0 }] : []),
      ...(fieldLive ? [{ key: 'field', label: t('liveTab.tiles.field'), value: fmtAvgToPar(fieldLive.avg), under: Math.round(fieldLive.avg * 10) < 0 }] : []),
    ];

    const footKeys = liveTabFootnoteKeys({
      finished: boardEntries.some(e => !isDemotedStatus(e.status) && todayFromEntry(e, currentRound) != null && (e.thru ?? 0) >= 18),
      movement: (currentRound ?? 1) > 1 && boardHasMovementMark(boardEntries, currentRound),
      following: boardEntries.some(e => e.player?.id && follows.ids.has(e.player.id)),
      pick: boardEntries.some(e => e.player?.id && pickIds.has(e.player.id)),
    });
    const city = meta?.venue_city ?? selected.venue_city ?? null;
    const footText: string[] = between
      ? [city ? t('liveTab.between.teeCity', { city }) : t('liveTab.between.teeCourse'), ...footKeys.filter(k => k === 'following' || k === 'pick').map(k => t(`liveTab.foot.${k}`))]
      : [];
    if (between && (afterRound ?? 1) > 1 && boardHasMovementMark(boardEntries, afterRound)) footText.splice(1, 0, t('liveTab.foot.arrows', { round: (afterRound ?? 1) - 1 }));
    const footLine = between ? footText.join(' \u00B7 ') : footKeys.map(k => t(`liveTab.foot.${k}`, { round: (currentRound ?? 1) - 1 })).join(' \u00B7 ');
    const firstTee = between ? liveTabFirstTee(teeTimes) : null;
    const headTitle = between ? firstTee ? t('liveTab.between.title', { n: (afterRound ?? 0) + 1, time: firstTee }) : '' : boardTitle(t as never, boardEntries, 'live', meta?.winner_id ?? null);
    const rowsProps = { movementEntries: boardEntries, currentRound: boardRound, followedIds: follows.ids, pickIds, teeTimes, onRow: openScorecard, between };

    /* BRIEF 63B — starts today (mock63b). */
    const firstIso = startsToday ? earliestTeeTime(r1Groups) : null;
    const firstCourse = venueTee(firstIso, teeZone);
    const threes = r1Groups.some(g => g.players.length >= 3);
    const startsTodayCard = startsToday ? {
      name: firstCourse ? city ? t('liveTab.startsToday.name', { time: firstCourse.time, city }) : t('liveTab.startsToday.nameNoCity', { time: firstCourse.time }) : '',
      sub: firstIso ? t(threes ? 'liveTab.startsToday.subThree' : 'liveTab.startsToday.subTwo', { time: localTime(firstIso), n: r1Groups.length }) : '',
      today: t('liveTab.startsToday.today'),
    } : null;
    const startsField = r1Groups.length ? new Set(r1Groups.flatMap(g => g.players.map(p => p.id).filter(Boolean))).size : fieldQuery.data?.length ?? 0;
    const startsTiles: HybridTile[] = startsToday ? hybridUpcomingTiles({ field: startsField, purse: meta?.purse ?? selected.purse ?? null, wonAt: lastYearQuery.isError ? null : lastYearQuery.winningScore ?? null, par: null, yards: null, par5s: null }) : [];
    const searchButton63 = <button type="button" className="lb63-search" data-lb63-search aria-label={searchOpen ? t('board.search.closeAria') : t('board.search.openAria')}
      onClick={() => { if (searchOpen) setSearchQuery(''); setSearchOpen(!searchOpen); }}>
      {searchOpen ? <X size={16} /> : <Search size={16} />}
    </button>;

    return (
      <div className="tour-board-shell lb63" data-lb63 style={{ minHeight: '60vh' }}>
        <DockBlur visible={dock.stuck} rowHeight={dock.height} />
        <div data-lb63-hero data-hero-wrap="">
          <OverviewHybridPhoto tournament={heroTournament} state={startsToday ? { kind: 'upcoming', variant: 'far', countdown: '', meta: '' } as HeroState : liveHeroState} rows={boardEntries} image={imageMap?.get(selected.id) ?? null} dates={heroDates} startDay={startsToday ? t('liveTab.startsToday.day') : null}
            startsTodayTab={startsTodayCard}
            roundState={liveRoundShared.result ?? null} first={null} zone={liveRoundShared.meta?.course_timezone ?? meta?.course_timezone ?? meta?.timezone ?? null}
            fieldSize={boardEntries.length} countdown={[]} facts={facts}
            betweenTab={between ? { sub: liveTabBetweenSub(t as never, boardEntries, afterRound as number) } : suspended ? { sub: liveTabSuspendedSub(t as never, boardEntries) } : null} />
        </div>
        {suspended ? <div className="lb63c-note" data-lb63c-note role="status"><b>{t('liveTab.suspended.title')}</b><p>{t('liveTab.suspended.body')}</p></div> : null}
        {showTabs && <div className="lb63-chips" data-lb63-chips aria-label={t('leaderboard.a11y.events')}>
          {liveTournaments.map(tt => {
            const on = selected.id === tt.id;
            const who = tt.leaderToPar == null ? '' : tt.leaderCount > 1 ? `${tt.leaderCount} tied` : surnameOf(tt.leaderName ?? '');
            return <button key={tt.id} type="button" className="lb63-chip" aria-pressed={on} onClick={() => onSelectEvent(tt.id)}>
              <b>{shortEventName(tt.name)}</b>
              {on && startsToday ? <small data-lb63b-chip-starts>{t('liveTab.startsToday.chip')}</small> : tt.leaderToPar != null ? <small>{who} <em className={tt.leaderToPar < 0 ? 'lb63-under' : undefined} style={{ color: getScoreColor(tt.leaderToPar, 'dark') }}>{fmtScore(tt.leaderToPar)}</em></small> : null}
            </button>;
          })}
        </div>}
        <HybridTiles cells={startsToday ? startsTiles : tiles} />
        {startsToday ? <>
          <HybridTeeSection groups={r1Groups} round={1} rounds={[1]} onAll={() => setAllTeesOpen(true)} meta={meta as never} picks={pickIds} follows={follows.ids} field={fieldQuery.data ?? []} defender={null} rows={[]}
            tab={{ head: <div className="lb63-head-row" data-lb63b-tee-head><HybridHead eyebrow={t('liveTab.startsToday.eyebrow')} title={teeTimesTitle(t as never, r1Groups)} />{searchButton63}</div>, zone: teeZone, more: (n, threes) => t(threes ? 'liveTab.startsToday.moreThree' : 'liveTab.startsToday.moreTwo', { n }), zoneLabel: city ? t('liveTab.startsToday.cityTime', { city }) : t('liveTab.startsToday.courseTime') }} />
          <AllTeeTimesSheet open={allTeesOpen} onClose={() => setAllTeesOpen(false)} tournamentId={selected.id} tournamentName={meta?.name ?? selected.name ?? ''} defaultRound={1} maxAvailableRound={1} drawnRounds={[1]} entries={boardEntries} />
        </> : null}
        {!startsToday && !between && fieldLive && <FieldAverageTracker count={fieldLive.count} tournamentId={selected.id} round={liveRound} />}

        {!startsToday && !searchQuery.trim() && mine.length > 0 ? <section data-lb63-your-players>
          <HybridHead eyebrow={t('liveTab.yourPlayers.eyebrow')} title={yourTitle} />
          <div className="ov48-card lb63-card"><LiveTabRows {...rowsProps} rows={mine} below={below} /></div>
        </section> : null}

        {startsToday ? null : <section data-lb63-board>
          <div className="lb63-head-row">
            <HybridHead eyebrow={t('liveTab.board.eyebrow')} title={headTitle} live={!between && !suspended} />
            <button type="button" className="lb63-search" data-lb63-search aria-label={searchOpen ? t('board.search.closeAria') : t('board.search.openAria')}
              onClick={() => { if (searchOpen) setSearchQuery(''); setSearchOpen(!searchOpen); }}>
              {searchOpen ? <X size={16} /> : <Search size={16} />}
            </button>
          </div>
          {searchOpen ? <div className="lb63-search-field"><SearchFieldBox ref={searchInputRef} value={searchQuery} onChange={setSearchQuery} placeholder={t('board.search.placeholder')} variant="board" /></div> : null}
          {boardLoading && filteredEntries.length === 0 ? <LeaderboardSkeleton /> : boardError ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '32px 16px' }}>
              <EditorialEmpty tint="slate" eyebrow={t('empty.leaderboard.error.eyebrow')} title={t('empty.leaderboard.error.title')} body={t('empty.leaderboard.error.body')} />
              <button type="button" onClick={() => refetchBoard()} style={{ background: INK, color: TOUR_CANVAS, border: 'none', borderRadius: 999, padding: '10px 20px', fontFamily: F, fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>{t('board.retry')}</button>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className={searchQuery.trim() ? 'ov48-card lb63-card lb63d-empty' : undefined} data-lb63d-empty={searchQuery.trim() ? '' : undefined}>
            <EditorialEmpty tint="slate" eyebrow={t('empty.leaderboard.noPlayersMatch.eyebrow')}
              title={searchQuery.trim() ? t('empty.leaderboard.noPlayersMatch.title') : t('empty.leaderboard.notPosted.title')}
              body={searchQuery.trim() ? t('empty.leaderboard.noPlayersMatch.body') : t('empty.leaderboard.notPosted.body')} />
            </div>
          ) : <>
            <div className="ov48-card lb63-card">
              <LiveTabRows {...rowsProps} rows={filteredEntries} header cutIndex={filteredCutIndex} cutRow={cutRow} below={below} onDockChange={onDockChange} />
            </div>
            <div className="lb63-foot" data-lb63-foot>{searchQuery.trim() ? liveTabSearchFoot(t as never, filteredEntries.length, searchQuery.trim()) : footLine}</div>
          </>}
        </section>}
        <ScorecardSheet open={sheetTarget != null} onClose={() => setSheetTarget(null)} tournamentId={selected?.id ?? null} target={sheetTarget} />
      </div>
    );
  }

  return (
    <div className="tour-board-shell" style={{minHeight:'60vh', paddingTop: CHROME_CLEARANCE}}>
      <DockBlur visible={dock.stuck} rowHeight={dock.height} />
      {showTabs && <div className="tour-board-events" aria-label={t('leaderboard.a11y.events')}>
        {liveTournaments.map(tt => <Button key={tt.id} variant="outline" className="tour-event-pill" aria-pressed={selected.id===tt.id} onClick={()=>onSelectEvent(tt.id)}>
          {shortEventName(tt.name)}<span className="tour-event-leader">{eventLeaderLabel(tt.leaderName,tt.leaderCount,tt.leaderToPar)}</span>
        </Button>)}
      </div>}
      {/* TOP BLOCK — kicker / wrapping title / place line (leaderboards-page.html). */}
      <div className="tour-board-top">
        <div className="tour-board-kicker-row">
          <span style={{ ...MASTHEAD_KICKER, color: TOUR_INK, minWidth: 0 }}>{kicker}</span>
          {isLive && !suspended && afterRound == null ? (
            <span className="tour-board-live"><i aria-hidden />{t('rebuilt.live', { defaultValue: 'LIVE' })}</span>
          ) : suspended ? (
            <LiveMarker status={metaStatus} currentRound={currentRound} />
          ) : null}
        </div>
        <h1 className="tour-board-title">{meta?.name ?? selected.name}</h1>
        {summarySegments.length > 0 && <div className="tour-board-place">{summarySegments.join(' · ')}</div>}
      </div>
      {figures.length > 0 && <div className="tour-board-figures">
        {figures.map(f => <div key={f.key} data-stat={f.key}><b style={f.color ? { color: f.color } : undefined}>{f.value}{f.small ? <small>{f.small}</small> : null}</b><span>{f.label}</span></div>)}
        {field && <FieldAverageTracker count={field.count} tournamentId={selected.id} round={fieldRound} />}
      </div>}

      {/* COLUMN HEADER — rendered by BoardTable itself, sticky under the
          floating islands (CHROME_CLEARANCE), so header and rows share ONE
          grid definition. */}



      {/* BOARD */}
      {boardLoading && filteredEntries.length === 0 ? (
        <LeaderboardSkeleton />
      ) : boardError ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '32px 16px' }}>
          <EditorialEmpty
            tint="slate"
            eyebrow={t('empty.leaderboard.error.eyebrow')}
            title={t('empty.leaderboard.error.title')}
            body={t('empty.leaderboard.error.body')}
          />
          <button
            type="button"
            onClick={() => refetchBoard()}
            style={{ background: INK, color: TOUR_CANVAS, border: 'none', borderRadius: 999, padding: '10px 20px', fontFamily: F, fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}
          >
            {t('board.retry')}
          </button>
        </div>
      ) : filteredEntries.length === 0 ? (
        <EditorialEmpty
          tint="slate"
          eyebrow={t('empty.leaderboard.noPlayersMatch.eyebrow')}
          title={searchQuery.trim() ? t('empty.leaderboard.noPlayersMatch.title') : t('empty.leaderboard.notPosted.title')}
          body={
            searchQuery.trim()
              ? t('empty.leaderboard.noPlayersMatch.body')
              : t('empty.leaderboard.notPosted.body')
          }
        />

      ) : (
        <LiveBoard
          tournamentId={selected.id}
          fullEntries={boardEntries}
          tourSlug={selected.tourSlug}
          entries={filteredEntries}
          cutState={cutState}
          currentRound={currentRound}
          complete={tournamentIsFinished(metaStatus)}
          headerTop={CHROME_CLEARANCE}
          dockBlur
          onDockChange={onDockChange}
          headerLead={headerLead}
          aboveHeader={searchField}
          teeTimes={teeTimes}
          onFull={(row) => {
            if (!row.player?.id) return;
            setSheetTarget({
              playerId: row.player.id,
              playerName: row.player.full_name || t('board.unknownPlayer'),
              countryCode: row.player.country_code ?? row.player.country ?? null,
              position: row.position,
              positionTied: row.position_tied ?? false,
              total: row.score,
              today: todayFromEntry(row, currentRound),
              thru: row.thru,
              status: row.status ?? null,
              playerPhotoUrl: row.player?.photo_url ?? null,
            });
          }}
        />
      )}

      {/* FOOTNOTE */}
      <div
        style={{
          padding: '10px 16px 16px',
          fontFamily: F,
          // READ 11: the footnote is a sentence, not a coordinate.
          fontSize: 11,
          color: MUTED,
          textAlign: 'center',
          ...FIGS,
        }}
      >
        {footnote}
      </div>


      <ScorecardSheet
        open={sheetTarget != null}
        onClose={() => setSheetTarget(null)}
        tournamentId={selected?.id ?? null}
        target={sheetTarget}
      />
    </div>
  );
}

function LeaderboardSkeleton({ variant = 'board' }: { variant?: 'page' | 'board' }) {
  const rows = (
    <div style={{ padding: '4px 16px 12px' }}>
      {[...Array(8)].map((_, i) => (
        <Skeleton
          key={i}
          style={{
            height: 42,
            width: '100%',
            borderRadius: 0,
            marginBottom: 1,
          }}
        />
      ))}
    </div>
  );

  if (variant === 'board') return rows;

  // 'page': initial load before any event is selected — header block + column
  // strip above the rows. NO safe-area clearance: TourPageShell selects the
  // single owner for exact versus pushed Tour routes, so paying it here would
  // double the band. The skeleton must not reproduce it.
  return (
    <div style={{ background: SURFACE, minHeight: '100dvh' }}>
      <div style={{ padding: '12px 16px 8px' }}>
        <Skeleton style={{ height: 10, width: 80, marginBottom: 10 }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Skeleton style={{ height: 20, width: '55%' }} />
          <Skeleton style={{ height: 20, width: 68, borderRadius: 999 }} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderTop: `1px solid ${HAIRLINE}`, borderBottom: `1px solid ${HAIRLINE}` }}>
        <Skeleton style={{ height: 10, width: 30 }} />
        <Skeleton style={{ height: 10, flex: 1 }} />
        <Skeleton style={{ height: 10, width: 34 }} />
        <Skeleton style={{ height: 10, width: 34 }} />
        <Skeleton style={{ height: 10, width: 34 }} />
      </div>
      {rows}
    </div>
  );
}

export default LeaderboardTab;

