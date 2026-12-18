import { picksEnabledForTour } from '../_shared/picksEnabledForTour';
/**
 * TournamentPage (tournament-v2) — TD1 rebuild.
 *
 * One intelligent scroll. State-aware: upcoming / live / completed each
 * lead with their act. No tabs, no framer-motion, no shell rows.
 *
 * Reuse mandate satisfied:
 *   - useTournamentMeta          — leaderboard hook, extended select
 *   - useTourLeaderboard         — Tour Book board rows
 *   - ScorecardSheet             — the ONE drill-in sheet
 *   - useFeaturedGroups          — overview RPC
 *   - useTournamentPulse         — EventState machine
 *   - useBatchCourseImages       — hero image (the ONE Tour resolver, CB55)
 *   - useEventMoments            — moments source
 *   - useTournamentTeeTimes /
 *     useTeeTimesAll             — Round-1 tee times
 *   - useLeaderboardRealtime +
 *     useTournamentStatusRealtime — hero + board move during play
 *
 * Route entry stays as-is (TournamentDetailPage.tsx) — TD2 swaps the
 * component behind the same params.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useIslandBackName } from '@/features/chrome-v2/useIslandBackName';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { TourHubShell } from '../components/TourHubShell';
import { TourPageShell } from '../components/TourPageShell';


import { useTournamentMeta } from '../leaderboard/useTournamentMeta';
import { useTourLeaderboard } from '../hooks/useTourHubData';
import { useBatchCourseImages } from '../hooks/useBatchCourseImages';
import { useTournamentPulse } from '../components/overview-v3/useTournamentPulse';
import { useLeaderboardRealtime } from '../hooks/useLeaderboardRealtime';
import { useTournamentStatusRealtime } from '../hooks/useTournamentStatusRealtime';

import { MiniBoard } from './sections/MiniBoard';
import { AllTeeTimesSheet } from './sections/AllTeeTimesSheet';
import { useDrawnRounds } from './data/useDrawnRounds';
import { MomentsSection } from './sections/MomentsSection';
import { FullBoardSheet } from './sections/FullBoardSheet';
import { CompletedWeekBlock } from './sections/CompletedWeekBlock';
import { useTournamentWeekFacts } from './data/useTournamentWeekFacts';
import { championScoreLabel } from './data/weekFactsRules';
import { SituationBand } from '../components/overview-v3/HybridHeroBands/SituationBand';
import { deriveHeroState, roundsFromSchedule, type HeroState } from '../components/overview-v3/HybridHero.utils';
import { tournamentHeadlineSegments } from '../overview/magazineCopy';
import { shortenedApplies, shortenedTo, situationSegments, visibleSituationNote } from '../overview/situationCopy';
import type { HeroTournament } from '../hooks/useHeroCarouselData';

import { useTeeTimesAll } from './data/useTeeTimesAll';
import { useTournamentHoleAnalysis } from './data/useTournamentHoleAnalysis';
import { eventFormat, hasStrokeBoard } from '../_shared/eventFormat';
import { scrollElementIntoView } from '@/lib/getScrollParent';
import { TournamentPageSkeleton } from '@/components/skeletons/TournamentPageSkeleton';

import {
  INK, INK_MUTE, INK_FAINT, TOUR_CANVAS, HAIRLINE_INK_8, SURFACE,
} from '../_shared/tokens';

import {usePickField} from '../hooks/useTournamentPick';
import {useTournamentLastYearTop4} from '../hooks/useTournamentLastYearTop4';
import {useAIPredictions} from '../hooks/useAIPredictions';
import {useTourPlayerFollows} from '../leaderboard/useTourPlayerFollows';
import {useTournamentCourseHoles} from './data/useTournamentCourseHoles';
import {HeroBoardSection} from '../components/overview-v3/HybridHeroBands/HeroBoardBand';
import {ChampionStrip} from '../components/overview-v3/HybridHeroBands/ChampionStrip';
import {resolvePlayerAvatarCandidates} from '../_shared/resolvePlayerAvatar';
import {winnerRow,championNarrative,score,words,copy,playedRounds} from './data/tournamentRules';
import {TournamentHero,RaceSection,CourseV3Section,NumbersSection,TeeV3Section} from './sections/TournamentV3Sections';
import { MeasuredTournamentHead } from './sections/MeasuredTournamentHead';
import { boardTitle, roundInPlay, boardHeadForm, sharedLeadPair } from './data/tournamentHeadRules';
import { usePriorEditionHistory } from '../components/overview-v3/usePriorEditionHistory';
import {earliestTeeTime} from '../overview/boardStarted';
import './tournamentPage.css';
import { useRetiredTourRedirect } from '../hooks/useRetiredTourRedirect';
import { isSkinsGame } from '../skins/skinsRules';
import { useSkinsGame } from '../skins/useSkinsGame';
import { SkinsHybridSections } from './sections/TournamentSkinsHybrid';
import { formatOverviewDateRange } from '../components/overview-v3/HybridHero';
import { mapTourSlug } from '../hooks/useHeroCarouselData';
import { OverviewHybridPhoto } from '../components/overview-v3/OverviewHybridPhoto';
import { HybridCourse } from '../components/overview-v3/OverviewHybridSections';
import { useOverviewRoundState } from '../components/overview-v3/useOverviewRoundState';
import { effectiveCurrentRound } from '../components/overview-v3/liveStateRules';
import { HybridRaceSection, HybridTeeSection, HybridWonSection, HybridHoleTypes, HybridFieldSection } from './sections/TournamentLiveHybrid';
import { HybridLastYear, HybridUpcomingCourse } from '../components/overview-v3/OverviewHybridUpcoming';
import { HybridTiles } from '../components/overview-v3/OverviewHybridSections';
import { courseLeadTitle } from '../components/overview-v3/heroHeadRules';
import { getOverviewCountdown } from '../components/overview-v3/HybridHero';
import { heroStartDayForm, eventZone } from './data/tournamentRules';
import { upcomingGlanceTiles } from './data/upcomingHybridRules';
import { finalPageTiles } from './data/finalHybridRules';
import { HolesSheet } from './sections/CourseSection';
import { tourBucketShares } from './sections/TournamentHoleRow';
import { glanceFacts, playedCourse } from './data/tournamentRules';
import { hardestTitle, playedCourseLine } from './data/tournamentHeadRules';
import { Parts } from './sections/TournamentV3Sections';
import { liveFactsLine } from './data/liveHybridRules';

/** Skins reads only mount for a named skins event; the standard page never calls one. */
export function TournamentPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const pulse = useTournamentPulse(tournamentId);
  const { data: meta } = useTournamentMeta(tournamentId, { live: pulse.state === 'live' });
  if (meta && isSkinsGame(meta.name) && pulse.state !== 'upcoming') return <SkinsTournamentPage tournamentId={tournamentId} finished={pulse.state === 'completed'} championId={meta.winner_id} />;
  return <TournamentPageContent />;
}
function SkinsTournamentPage({ tournamentId, finished, championId }: { tournamentId?: string; finished: boolean; championId?: string | null }) {
  const { data: entries } = useTourLeaderboard(tournamentId ?? '');
  const skins = useSkinsGame(tournamentId, entries ?? [], true, 0, { finished, championId });
  return <TournamentPageContent skins={skins} />;
}
function TournamentPageContent({ skins = { result: null, isLoading: false, entryById: new Map() } }: { skins?: ReturnType<typeof useSkinsGame> }) {
  const { t } = useTranslation('tourhub');
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  useRetiredTourRedirect(searchParams, tournamentId);
  



  const pulse = useTournamentPulse(tournamentId);

  const { data: meta, isLoading, isError: isMetaError, refetch: refetchMeta } =
    useTournamentMeta(tournamentId, { live: pulse.state === 'live' });
  // G2B observes the current rebuilt hero's real h1, not the retired HeroSection.
  const nameRef = useRef<HTMLHeadingElement>(null);
  useIslandBackName(!isLoading && !isMetaError ? meta?.name ?? null : null, nameRef);
  const { data: leaderboard } = useTourLeaderboard(tournamentId ?? '');
  /* Brief 47: a skins game (by name) once play has begun gets the skins layout. */
  const skinsEvent = !!meta && isSkinsGame(meta.name) && pulse.state !== 'upcoming';
  const { data: holeAnalysis } = useTournamentHoleAnalysis(tournamentId, null);
  const fieldQuery=usePickField(tournamentId??'');
  const courseHolesQuery=useTournamentCourseHoles(tournamentId);
  const lastYearQuery=useTournamentLastYearTop4(pulse.state==='upcoming'?tournamentId:null);
  const lastYear=lastYearQuery.isError?null:lastYearQuery.data;
  const priorHistory=usePriorEditionHistory(lastYearQuery.priorTournamentId,pulse.state==='upcoming');
  const tourCode = (meta?.tour_code ?? 'pga').toLowerCase();
  const picksEnabled = !!meta && picksEnabledForTour(tourCode);
  const predictions=useAIPredictions(picksEnabled ? tournamentId ?? null : null);
  const playerFollows=useTourPlayerFollows();
  const ourPickIds=new Set((picksEnabled ? predictions.data?.topContenders??[] : []).map(p=>p.playerId));
  const champion=winnerRow(leaderboard??[],meta?.winner_id??null);
  const runner=(leaderboard??[]).filter(r=>r.id!==champion?.id&&r.score!=null).sort((a,b)=>(a.score??0)-(b.score??0))[0];

  // Realtime (equivalent to legacy TournamentDetailPage): board + status.
  useLeaderboardRealtime(pulse.state === 'live' ? tournamentId : null);
  useTournamentStatusRealtime();

  // CB55: the ONE Tour course-photo resolver, keyed by tournament id — the
  // same resolution the Overview hero gets for this tournament.
  const imageAdapter = useMemo(() => {
    if (!tournamentId) return [];
    return [{
      id: tournamentId,
      venue_name: meta?.venue_name ?? meta?.name ?? null,
      venue_course_name: meta?.venue_course_name ?? null,
      venue_city: meta?.venue_city ?? null,
      venue_country: meta?.venue_country ?? null,
      venue_state: meta?.venue_state ?? null,
    }];
  }, [tournamentId, meta]);
  const { data: imageMap } = useBatchCourseImages(imageAdapter);
  const courseImageUrl = tournamentId ? imageMap?.get(tournamentId) ?? null : null;

  // Round awareness: upcoming events show round 1; live/completed use
  // the tournament's current_round so the tab=tee-times deep link never
  // shows Thursday's times on Sunday (Brief F-TD-3 §3).
  const currentRound = pulse.state === 'upcoming' ? 1 : (meta?.current_round ?? 1);
  // Tee-time availability is data-driven: a draw publishes hours before the
  // round rolls over at venue-local midnight.
  const { data: drawnRoundsData } = useDrawnRounds(tournamentId);
  const drawnRounds = drawnRoundsData ?? [];
  const highestDrawnRound = drawnRounds.length ? Math.max(...drawnRounds) : null;
  // Lazy fetch: skip the sr_tee_times request on completed events unless
  // the tab=tee-times deep link is present (Brief F-TD-3 §4).
  const [teeRoundChoice,setTeeRoundChoice]=useState(1);
  const selectedTeeRound=pulse.state==='upcoming'?teeRoundChoice:Math.min(4,(meta?.current_round??1)+1);
  const teeGroupsEnabled=pulse.state!=='completed'&&drawnRounds.includes(selectedTeeRound);
  const {data:teeGroups=[]}=useTeeTimesAll(tournamentId,selectedTeeRound,{enabled:teeGroupsEnabled});
  /* HERO BLOCKS §1: the upcoming hero's FIRST TEE and field count always read
     round 1, independent of the tee section's selected day; same query key as
     the round-1 tee fetch, so no extra request when Thursday is selected. */
  const {data:heroTeeGroups=[]}=useTeeTimesAll(tournamentId,1,{enabled:pulse.state==='upcoming'&&drawnRounds.includes(1)});

  // Course guide entry waits for the real RPC-backed section, then consumes
  // its landing once. Root scrolling stays owned by getScrollParent.
  const courseLanding = useRef<string | null>(null);
  useEffect(() => {
    if (searchParams.get('section') !== 'course' || isLoading || courseHolesQuery.isLoading || courseLanding.current === tournamentId) return;
    const frame = requestAnimationFrame(() => {
      const section = document.querySelector('[data-tv-section="course"]');
      if (section) { scrollElementIntoView(section as HTMLElement, { behavior: 'smooth' }); courseLanding.current = tournamentId ?? null; }
    });
    return () => cancelAnimationFrame(frame);
  }, [searchParams, isLoading, courseHolesQuery.isLoading, courseHolesQuery.data, tournamentId]);

  /* Brief 57: the live stroke/team page takes the overview's hybrid layout.
     Its round state and current-round analysis are the overview's own reads
     (same hooks and keys), so the hero and course agree with the Tour overview. */
  const earlyHeroState = meta ? deriveHeroState({ id: meta.id, status: meta.status, startDate: meta.start_date ?? '', endDate: meta.end_date ?? '' } as HeroTournament) : null;
  const pendingPlayoff = earlyHeroState?.kind === 'results' && earlyHeroState.variant === 'awaiting-playoff';
  const liveHybridOn = (pulse.state === 'live' || pendingPlayoff) && !!meta && hasStrokeBoard(meta.event_type) && !isSkinsGame(meta.name);
  // Brief 57D: Cup/Match raw rows belong to the photo only; stroke boards stay gated.
  const contestFormat = eventFormat(meta?.event_type);
  const contestHybridOn = pulse.state !== 'upcoming' && (contestFormat === 'cup' || contestFormat === 'match');
  const liveRound = effectiveCurrentRound(meta?.current_round ?? 1, leaderboard ?? []);
  const liveTotalRounds = roundsFromSchedule(meta?.start_date ?? null, meta?.end_date ?? null);
  const liveHeroState: Extract<HeroState, { kind: 'live' | 'suspended' }> = meta?.current_round_status === 'suspended' ? { kind: 'suspended', round: liveRound, totalRounds: liveTotalRounds, reason: '' } : { kind: 'live', round: liveRound, totalRounds: liveTotalRounds };
  const liveRoundShared = useOverviewRoundState(liveHybridOn && meta ? { id: meta.id, status: meta.status, currentRoundStatus: meta.current_round_status } : null, liveHybridOn ? liveHeroState : null, leaderboard ?? []);
  const { data: liveRoundAnalysis } = useTournamentHoleAnalysis(liveHybridOn || skinsEvent || (contestHybridOn && pulse.state === 'live') ? tournamentId : null, liveRound);
  const [holesOpen, setHolesOpen] = useState(false);
  const [teeTimesOpen, setTeeTimesOpen] = useState(false);
  const [fullBoardOpen, setFullBoardOpen] = useState(false);
  const completedStrokeEarly = pulse.state==='completed' && hasStrokeBoard(meta?.event_type);
  const weekFactsQuery = useTournamentWeekFacts(tournamentId, completedStrokeEarly);





  // Inbound ?tab= mapping from legacy deep links:
  //   tab=leaderboard  -> scroll to #the-act
  //   tab=tee-times    -> upcoming: scroll to #the-act (tee-times), else open sheet
  //   any other        -> ignore
  useEffect(() => {
    if (isLoading || !meta) return;
    const tab = searchParams.get('tab');
    if (!tab) return;
    if (tab === 'leaderboard') {
      requestAnimationFrame(() => {
        const el = document.getElementById('the-act');
        if (el) scrollElementIntoView(el, { behavior: 'smooth' });
      });
    } else if (tab === 'tee-times') {
      if (pulse.state === 'upcoming') {
        requestAnimationFrame(() => {
          const el = document.getElementById('the-act');
          if (el) scrollElementIntoView(el, { behavior: 'smooth' });
        });
      } else if (teeGroups.length > 0) {
        setTeeTimesOpen(true);
      }
    }
  }, [isLoading, meta, searchParams, pulse.state, teeGroups.length]);

  if (isMetaError) {
    return (
      <TourHubShell immersive immersiveStatusBar>
        <div style={{
          background: TOUR_CANVAS, minHeight: '100dvh', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '32px 20px', textAlign: 'center',
        }}>
          <div style={{ maxWidth: 320 }}>
            {/* READ 11: error eyebrow is a sentence in caps, not a coordinate. */}
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: INK_FAINT, marginBottom: 10 }}>
              {t('tournament.error.title')}
            </div>
            <div style={{ fontSize: 13, fontWeight: 500, color: INK_MUTE, lineHeight: 1.55, marginBottom: 18 }}>
              {t('tournament.error.body')}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => refetchMeta()}
                style={{
                  background: INK, color: TOUR_CANVAS, border: 'none', borderRadius: 999,
                  padding: '10px 18px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                   letterSpacing: '0.02em',
                }}
              >
                {t('tournament.error.retry')}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                style={{
                  background: 'transparent', color: INK, border: `0.5px solid ${HAIRLINE_INK_8}`,
                  borderRadius: 999, padding: '10px 18px', fontSize: 12, fontWeight: 700,
                  cursor: 'pointer',  letterSpacing: '0.02em',
                }}
              >
                {t('tournament.error.back')}
              </button>
            </div>
          </div>
        </div>
      </TourHubShell>
    );
  }

  if (isLoading || !meta || skins.isLoading) {
    return (
      <TourHubShell immersive immersiveStatusBar>
        <TournamentPageSkeleton live={pulse.state === 'live'} />
      </TourHubShell>
    );
  }

  const strokeBoard = hasStrokeBoard(meta.event_type);
  const leaderboardRows = strokeBoard ? (leaderboard ?? []) : [];
  const hasBoard = leaderboardRows.some(r=>r.score!=null && r.position!=null);
  const openFullBoard = () => setFullBoardOpen(true);
  /* COMPLETED STATE: stroke-play only; null facts keep today's Final board. */
  const completedStroke = completedStrokeEarly;
  const weekFacts = weekFactsQuery.data ?? null;
  const weekBlock = completedStroke && weekFacts != null;

  /* BRIEF_TOUR_PLAYOFF_AND_SHORTENED_EVENTS §6: the overview's situation copy,
     from the same builder, above the board eyebrow when the event awaits a
     playoff, was shortened, or carries a visible situation_note. */
  const situationTournament = {
    id: meta.id, name: meta.name ?? '', status: meta.status ?? '',
    startDate: meta.start_date ?? '', endDate: meta.end_date ?? '',
    currentRound: meta.current_round ?? null, defendingChampion: meta.defending_champion ?? null,
  } as unknown as HeroTournament;
  const situationState = deriveHeroState(situationTournament);
  const awaitingPlayoff = situationState.kind === 'results' && situationState.variant === 'awaiting-playoff';
  const scheduledRounds = roundsFromSchedule(meta.start_date, meta.end_date);
  const isShortened = strokeBoard && shortenedApplies(situationState) && shortenedTo(leaderboardRows, scheduledRounds) != null;
  const situationNote = visibleSituationNote(meta.situation_note, situationState, meta.end_date);
  const situationCopy = awaitingPlayoff || isShortened || situationNote
    ? situationSegments({
        state: situationState,
        entries: strokeBoard ? leaderboardRows : [],
        scheduledRounds,
        headline: strokeBoard ? tournamentHeadlineSegments({ tournament: situationTournament, state: situationState, leaderboard: leaderboardRows, t }) : [],
        t,
      })
    : null;



  if (skinsEvent && skins.result) {
    const r = skins.result;
    const finished = r.finished || pulse.state === 'completed';
    const skinsTournament = { id: meta.id, name: meta.name ?? '', tourSlug: mapTourSlug(tourCode), tourName: meta.tour_full_name ?? '', startDate: meta.start_date ?? '', endDate: meta.end_date ?? '', venueName: meta.venue_name, venueCity: meta.venue_city, venueCountry: meta.venue_country, winnerId: meta.winner_id, eventType: meta.event_type } as HeroTournament;
    return (
      <TourHubShell immersive immersiveStatusBar>
        <TourPageShell headerB immersive background={TOUR_CANVAS} title={meta?.name ?? 'Tournament'} subtitle={meta?.venue_name ?? undefined} backFallback="/tourhub?tab=schedule">
        <div className="tournament-v3" data-skins-page style={{fontFamily:'inherit'}}>
          <div data-tv-section="hero" data-hero-wrap=""><OverviewHybridPhoto tournament={skinsTournament} state={finished ? { kind: 'results', variant: 'standard', finishDate: meta.end_date ?? '', meta: '' } : { kind: 'live', round: liveRound, totalRounds: 1 }} rows={leaderboardRows} image={courseImageUrl} dates={meta.start_date ? formatOverviewDateRange(meta.start_date, meta.end_date) : null} startDay={null} roundState={null} first={null} zone={null} fieldSize={r.players.length} countdown={[]} titleRef={nameRef} skins={r} /></div>
          <SkinsHybridSections result={r} finished={finished} entryById={skins.entryById} tournamentId={tournamentId ?? meta.id} analysis={liveRoundAnalysis ?? null} onHoles={() => setHolesOpen(true)} />
          <HolesSheet phase={pulse.state} currentRound={liveRound} open={holesOpen} onClose={() => setHolesOpen(false)} tournamentId={tournamentId ?? meta.id} roundsPresent={liveRoundAnalysis?.rounds_present ?? []} />
          <div data-tv-section="moments"><MomentsSection hybrid phase={finished ? 'completed' : 'live'} tournamentId={tournamentId??meta.id} tourCode={tourCode}/></div>
          <div style={{ height: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }} />
        </div>
        </TourPageShell>
      </TourHubShell>
    );
  }

  const liveHybrid = liveHybridOn;
  /* Brief 57A: the finished stroke/team page takes the overview's final hybrid layout. */
  const finalHybrid = pulse.state === 'completed' && strokeBoard && !awaitingPlayoff; // pending playoffs use the live hybrid and overview pending state
  /* Brief 57B: every upcoming page (all formats) takes the overview's upcoming hybrid layout. */
  const upcomingHybrid = pulse.state === 'upcoming';
  const hybridPage = liveHybrid || finalHybrid || upcomingHybrid || contestHybridOn;
  const finalHeroState: HeroState = situationState.kind === 'results' ? situationState : { kind: 'results', variant: 'standard', finishDate: meta.end_date ?? '', meta: '' } as HeroState;
  const weekPlayed = holeAnalysis?.available ? playedCourse(holeAnalysis.holes, 'completed') : null;
  const finalRounds = weekFacts?.rounds ?? playedRounds(leaderboardRows);
  const finalSection = finalHybrid ? (
    <section id="the-act">
      <HeroBoardSection
        overviewHybrid
        tournamentPage={{
          beforeBoard: situationCopy ? <div data-tournament-situation><SituationBand segments={situationCopy} note={situationNote} /></div> : null,
          boardHead: { eyebrow: 'Final leaderboard', title: boardTitle(t, leaderboardRows, 'completed', meta.winner_id) },
          finalTiles: base => finalPageTiles(weekFacts, base),
          won: weekFacts ? <HybridWonSection meta={meta} facts={weekFacts} rows={leaderboardRows} tourCode={tourCode} /> : null,
          afterWon: weekFacts ? <HybridHoleTypes facts={weekFacts} /> : null,
          course: holeAnalysis?.available && weekPlayed ? <div data-tv-section="course"><HybridCourse
            tournamentId={tournamentId ?? meta.id}
            analysis={holeAnalysis}
            completed
            head={{ eyebrow: 'The course · how it played', title: hardestTitle(t, weekPlayed.preview[0].hole_no, 'completed'), action: copy('allHoles'), onAction: () => setHolesOpen(true) }}
            lead={<p className="tv57-lead" data-hybrid-course-lead><Parts parts={playedCourseLine(t, weekPlayed.parts, weekPlayed.preview[0].avg_to_par, 'completed')} /></p>}
            shares={tourBucketShares(holeAnalysis.holes)}
            labels={{ hard: 'HARDEST THIS WEEK', easy: 'EASIEST THIS WEEK', key: `Field average to par over ${finalRounds} rounds. Lighter is harder, red is under par.` }}
          /><HolesSheet phase={pulse.state} currentRound={liveRound} open={holesOpen} onClose={() => setHolesOpen(false)} tournamentId={tournamentId ?? meta.id} roundsPresent={holeAnalysis.rounds_present ?? []} /></div> : null,
        }}
        tournamentId={tournamentId ?? meta.id}
        eventName={meta.name ?? ''}
        eventTourCode={tourCode}
        eventSeasonYear={meta.start_date ? new Date(meta.start_date).getFullYear() : undefined}
        eventEndDate={meta.end_date ?? null}
        entries={leaderboardRows}
        onFullBoard={openFullBoard}
        eventType={meta.event_type ?? null}
        currentRound={meta.current_round ?? null}
        totalRounds={scheduledRounds}
        phase="completed"
        championSrId={meta.winner_id}
        currentRoundStatus={meta.current_round_status ?? null}
        eventStatus={meta.status ?? null}
        venuePar={meta.venue_par ?? null}
        venueYardage={meta.venue_yardage ?? null}
        purse={meta.purse ?? null}
      />
    </section>
  ) : null;
  const heroTournament = {
    id: meta.id, name: meta.name ?? '', status: meta.status ?? '', currentRoundStatus: meta.current_round_status ?? null,
    startDate: meta.start_date ?? '', endDate: meta.end_date ?? '',
    tourSlug: mapTourSlug(meta.tour_code ?? ''), tourName: meta.tour_full_name ?? meta.tour_code?.toUpperCase() ?? '',
    venueName: meta.venue_name ?? null, venueCity: meta.venue_city ?? null, venueCountry: meta.venue_country ?? null,
    venuePar: meta.venue_par ?? null, eventType: meta.event_type ?? null, winnerId: meta.winner_id ?? null,
  } as unknown as HeroTournament;
  const courseHoles = courseHolesQuery.isError ? [] : courseHolesQuery.data ?? [];
  const glance = glanceFacts(courseHoles);
  const roundAnalysis = liveRoundAnalysis?.available ? liveRoundAnalysis : null;
  const livePlayed = roundAnalysis ? playedCourse(roundAnalysis.holes, 'live') : null;
  const contestFinished = pulse.state === 'completed';
  const contestAnalysis = contestFinished ? holeAnalysis : roundAnalysis;
  const contestPlayed = contestAnalysis?.available ? playedCourse(contestAnalysis.holes, contestFinished ? 'completed' : 'live') : null;
  const contestCourse = contestHybridOn && contestAnalysis?.available && contestPlayed ? <div data-tv-section="course"><HybridCourse
    tournamentId={tournamentId ?? meta.id} analysis={contestAnalysis} completed={contestFinished}
    head={{ eyebrow: `The course · ${contestFinished ? 'how it played' : 'so far'}`, title: hardestTitle(t, contestPlayed.preview[0].hole_no, contestFinished ? 'completed' : 'live'), action: copy('allHoles'), onAction: () => setHolesOpen(true) }}
    lead={contestFinished ? <p className="tv57-lead" data-hybrid-course-lead><Parts parts={playedCourseLine(t, contestPlayed.parts, contestPlayed.preview[0].avg_to_par, 'completed')} /></p> : undefined}
    shares={tourBucketShares(contestAnalysis.holes)}
    labels={{ hard: contestFinished ? 'HARDEST THIS WEEK' : 'HARDEST TODAY', easy: contestFinished ? 'EASIEST THIS WEEK' : 'EASIEST TODAY', key: contestFinished ? `Field average to par over ${contestAnalysis.rounds_present.length} rounds. Lighter is harder, red is under par.` : `Field average to par in round ${liveRound}. Lighter is harder, red is under par.` }}
  /><HolesSheet phase={pulse.state} currentRound={liveRound} open={holesOpen} onClose={() => setHolesOpen(false)} tournamentId={tournamentId ?? meta.id} roundsPresent={contestAnalysis.rounds_present} /></div> : null;

  /* Brief 57B: hero tiles, Your players and Our picks come from the overview's band;
     tee times, the field, last year and the course follow from the page's own reads. */
  const upcomingField = fieldQuery.isError ? [] : fieldQuery.data ?? [];
  const upcomingFieldSize = heroTeeGroups.length ? new Set(heroTeeGroups.flatMap(g => g.players.map(p => p.id).filter(Boolean))).size : upcomingField.length;
  const upcomingHeroState: HeroState = situationState.kind === 'upcoming' ? situationState : { kind: 'upcoming', variant: 'far', countdown: '', meta: '' } as HeroState;
  const upcomingSection = upcomingHybrid ? <>
    <HeroBoardSection
      overviewHybrid
      tournamentPage={{}}
      tournamentId={tournamentId ?? meta.id}
      eventName={meta.name ?? ''}
      eventTourCode={tourCode}
      eventSeasonYear={meta.start_date ? new Date(meta.start_date).getFullYear() : undefined}
      eventEndDate={meta.end_date ?? null}
      entries={leaderboardRows}
      eventType={meta.event_type ?? null}
      currentRound={meta.current_round ?? null}
      totalRounds={scheduledRounds}
      phase="upcoming"
      championSrId={meta.winner_id}
      currentRoundStatus={meta.current_round_status ?? null}
      eventStatus={meta.status ?? null}
      venuePar={meta.venue_par ?? null}
      venueYardage={meta.venue_yardage ?? null}
      purse={meta.purse ?? null}
    />
    {strokeBoard ? <div id="the-act"><HybridTeeSection phase="upcoming" onRound={setTeeRoundChoice} groups={teeGroups} round={selectedTeeRound} rounds={drawnRounds} onAll={() => setTeeTimesOpen(true)} meta={meta} picks={ourPickIds} follows={playerFollows.ids} field={fieldQuery.data ?? []} defender={lastYear?.[0]?.name ?? meta.defending_champion} rows={leaderboardRows} /></div> : null}
    <HybridFieldSection field={upcomingField} tour={tourCode} />
    <HybridLastYear rows={lastYear ?? []} facts={priorHistory.facts} entries={priorHistory.rows} year={lastYearQuery.year} tour={tourCode} />
    {glance ? <div data-tv-section="course"><HybridUpcomingCourse holes={courseHoles} tournamentId={tournamentId ?? meta.id}
      head={{ eyebrow: t('tournamentHead.course.eyebrow', { state: copy('atGlance') }), title: courseLeadTitle(t as never, glance.par, glance.yards) }}
      after={<HybridTiles cells={upcomingGlanceTiles(glance)} />} /></div> : null}
  </> : null;
  const liveSection = liveHybrid ? (
    <section id="the-act">
      <HeroBoardSection
        overviewHybrid
        tournamentPage={{
          beforeBoard: situationCopy ? <div data-tournament-situation><SituationBand segments={situationCopy} note={situationNote} /></div> : null,
          boardHead: { eyebrow: copy('board'), title: boardTitle(t, leaderboardRows, 'live', meta.winner_id), action: t('tournamentHead.fullBoard') },
          afterMovers: <HybridRaceSection meta={meta} rows={leaderboardRows} />,
          afterPicks: <HybridTeeSection groups={teeGroups} round={selectedTeeRound} rounds={drawnRounds} onAll={() => setTeeTimesOpen(true)} meta={meta} picks={ourPickIds} follows={playerFollows.ids} field={fieldQuery.data ?? []} defender={lastYear?.[0]?.name ?? meta.defending_champion} rows={leaderboardRows} />,
          course: roundAnalysis && livePlayed ? <div data-tv-section="course"><HybridCourse
            tournamentId={tournamentId ?? meta.id}
            analysis={roundAnalysis}
            head={{ eyebrow: t('tournamentHead.course.eyebrow', { state: copy('soFar') }), title: hardestTitle(t, livePlayed.preview[0].hole_no, 'live'), action: copy('allHoles'), onAction: () => setHolesOpen(true) }}
            shares={tourBucketShares(roundAnalysis.holes)}
            labels={{ hard: 'HARDEST TODAY', easy: 'EASIEST TODAY', key: `Field average to par in round ${liveRound}. Lighter is harder, red is under par.` }}
          /><HolesSheet phase={pulse.state} currentRound={liveRound} open={holesOpen} onClose={() => setHolesOpen(false)} tournamentId={tournamentId ?? meta.id} roundsPresent={roundAnalysis.rounds_present ?? []} /></div> : null,
        }}
        tournamentId={tournamentId ?? meta.id}
        eventName={meta.name ?? ''}
        eventTourCode={tourCode}
        eventSeasonYear={meta.start_date ? new Date(meta.start_date).getFullYear() : undefined}
        eventEndDate={meta.end_date ?? null}
        entries={leaderboardRows}
        onFullBoard={openFullBoard}
        eventType={meta.event_type ?? null}
        currentRound={meta.current_round ?? null}
        totalRounds={liveTotalRounds}
        phase="live"
        liveKind={liveHeroState.kind}
        currentRoundStatus={meta.current_round_status ?? null}
        eventStatus={meta.status ?? null}
        venuePar={meta.venue_par ?? null}
        venueYardage={meta.venue_yardage ?? null}
        purse={meta.purse ?? null}
      />
    </section>
  ) : null;

  return (
    <TourHubShell immersive immersiveStatusBar>
      <TourPageShell
        headerB
        immersive
        background={TOUR_CANVAS}
        title={meta?.name ?? 'Tournament'}
        subtitle={meta?.venue_name ?? undefined}
        backFallback="/tourhub?tab=schedule"
      >
      <div className="tournament-v3" style={{fontFamily:'inherit'}}>
        {hybridPage ? <div data-tv-section="hero" data-hero-wrap=""><OverviewHybridPhoto tournament={heroTournament} state={awaitingPlayoff ? situationState : upcomingHybrid ? upcomingHeroState : finalHybrid || contestFinished ? finalHeroState : liveHeroState} rows={contestHybridOn ? leaderboard ?? [] : leaderboardRows} image={courseImageUrl} dates={meta.start_date ? formatOverviewDateRange(meta.start_date, meta.end_date) : null} startDay={upcomingHybrid ? heroStartDayForm(meta).text || null : null} roundState={liveHybrid ? liveRoundShared.result ?? null : null} first={upcomingHybrid ? earliestTeeTime(heroTeeGroups) : null} zone={upcomingHybrid ? eventZone(meta) : liveRoundShared.meta?.course_timezone ?? meta.course_timezone ?? meta.timezone ?? null} fieldSize={upcomingHybrid ? upcomingFieldSize : leaderboardRows.length} countdown={upcomingHybrid && meta.start_date ? getOverviewCountdown(meta.start_date) : []} cupRows={upcomingHybrid && meta.event_type === 'cup' ? leaderboard ?? null : undefined} titleRef={nameRef} facts={liveFactsLine({ field: fieldQuery.isError ? null : fieldQuery.data?.length ?? null, purse: meta.purse ?? null, par: glance?.par ?? meta.venue_par ?? null, yards: glance?.yards ?? meta.venue_yardage ?? null })} /></div> : <TournamentHero nameRef={nameRef} meta={meta} phase={pulse.state} rows={leaderboardRows} field={fieldQuery.isError?[]:fieldQuery.data??[]} last={lastYear??[]} wonAt={lastYearQuery.isError?null:lastYearQuery.winningScore} holes={courseHolesQuery.isError?[]:courseHolesQuery.data??[]} image={courseImageUrl} firstTee={earliestTeeTime(heroTeeGroups)} drawnField={heroTeeGroups.length?new Set(heroTeeGroups.flatMap(g=>g.players.map(p=>p.id).filter(Boolean))).size:null}/>}
        {!awaitingPlayoff && !finalHybrid && !contestHybridOn && pulse.state==='completed' && champion?.player && champion.score!=null && <ChampionStrip name={champion.player.full_name} playerKey={champion.player.id} avatarCandidates={resolvePlayerAvatarCandidates({name:champion.player.full_name,photoUrl:champion.player.photo_url,tourSlug:tourCode})} score={score(champion.score)} scoreValue={champion.score} scoreLabel={runner?.score!=null?championScoreLabel(runner.score-champion.score,runner.score===champion.score):undefined} narrativeParts={championNarrative(meta,leaderboardRows)}/>}
        {liveSection}
        {finalSection}
        {upcomingSection}
        {contestCourse}
        {!hybridPage && <section id="the-act">
          {situationCopy ? <div data-tournament-situation><SituationBand segments={situationCopy} note={situationNote} /></div> : null}
          {weekBlock&&<section className="tv-section" data-tv-section="completed-week"><CompletedWeekBlock facts={weekFacts} rows={leaderboardRows} onFullBoard={openFullBoard} tourCode={tourCode}/></section>}
          {pulse.state!=='upcoming'&&hasBoard&&!weekBlock&&!(completedStroke&&weekFactsQuery.isLoading)&&<section className="tv-section" data-tv-section="board"><MeasuredTournamentHead fallbackTitle={pulse.state==='live'&&sharedLeadPair(leaderboardRows)?t('tournamentHead.board.sharedTwo'):undefined} chooseFallback={boardHeadForm} eyebrow={copy(pulse.state==='completed'?'finalBoard':'board')} title={boardTitle(t,leaderboardRows,pulse.state,meta.winner_id)} live={pulse.state==='live'&&roundInPlay(meta)} action={t('tournamentHead.fullBoard')} onAction={openFullBoard}/><MiniBoard tournamentId={tournamentId??meta.id} entries={leaderboardRows} currentRound={meta.current_round??playedRounds(leaderboardRows)} phase={pulse.state==='completed'?'completed':'live'} presentation="tournament" winnerPlayerId={champion?.player?.id??null} tourSlug={tourCode}/></section>}
        </section>}
        {!hybridPage && picksEnabled && <div data-tv-section="picks"><HeroBoardSection picksOnly currentRoundStatus={meta.current_round_status} eventStatus={meta.status} tournamentId={tournamentId??meta.id} entries={leaderboardRows} phase={pulse.state} currentRound={meta.current_round??null} championSrId={meta.winner_id} eventName={meta.name??''} eventTourCode={tourCode} eventSeasonYear={meta.start_date?new Date(meta.start_date).getFullYear():undefined} venuePar={meta.venue_par} totalRounds={scheduledRounds}/></div>}
        {!liveHybrid&&pulse.state==='live'&&strokeBoard&&<RaceSection meta={meta} phase={pulse.state} rows={leaderboardRows}/>}
        {!hybridPage&&strokeBoard&&<TeeV3Section groups={teeGroups} phase={pulse.state} round={selectedTeeRound} rounds={drawnRounds} onRound={setTeeRoundChoice} onAll={()=>setTeeTimesOpen(true)} meta={meta} picks={ourPickIds} follows={playerFollows.ids} field={fieldQuery.data??[]} defender={lastYear?.[0]?.name??meta.defending_champion} rows={leaderboardRows}/>}
        {!hybridPage&&pulse.state!=='upcoming'&&strokeBoard&&!weekBlock&&<NumbersSection meta={meta} phase={pulse.state} rows={leaderboardRows} field={fieldQuery.data?.length??0} picks={ourPickIds}/>}
        {!hybridPage&&<CourseV3Section id={tournamentId??meta.id} phase={pulse.state} holes={courseHolesQuery.isError?[]:courseHolesQuery.data??[]} analysis={holeAnalysis??null} rows={leaderboardRows} currentRound={meta.current_round??1}/>}
        {pulse.state!=='upcoming'&&<div data-tv-section="moments"><MomentsSection phase={pulse.state} tournamentId={tournamentId??meta.id} tourCode={tourCode} hybrid={hybridPage}/></div>}

        <div style={{ height: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }} />
      </div>

      {strokeBoard && (
      <AllTeeTimesSheet
        open={teeTimesOpen}
        onClose={() => setTeeTimesOpen(false)}
        tournamentId={tournamentId!}
        tournamentName={meta.name}
        defaultRound={selectedTeeRound}
        maxAvailableRound={highestDrawnRound ?? selectedTeeRound}
        drawnRounds={drawnRounds}
        entries={leaderboardRows}

      />
      )}
      {strokeBoard && (
      <FullBoardSheet
        open={fullBoardOpen}
        onClose={() => setFullBoardOpen(false)}
        tournamentId={tournamentId!}
        meta={meta}
        entries={leaderboardRows}
      />
      )}
      </TourPageShell>
    </TourHubShell>
  );
}

export default TournamentPage;
