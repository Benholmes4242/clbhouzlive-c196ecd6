import { picksEnabledForTour } from '../../../_shared/picksEnabledForTour';
import { overviewQueryReady, OverviewReadinessBand } from '../overviewShells';
/**
 * TYPE — THE HERO EXCEPTION (BRIEF_TOUR_OVERVIEW_TYPE_SCALE, Part 2).
 * The hero is a broadcast surface. Tracked-out caps over photography read
 * larger than their point size, so a ticker segment, a band label or a rank
 * marker takes the AXIS floor of 10 rather than the READ floor of 11 — the
 * same exception granted to the scorecard axis and the chart ticks. It covers
 * COORDINATES AND MARKERS ONLY. It does NOT cover leader names, tournament
 * names, course names, scores, or any sentence: those are language and take
 * 11. Nothing goes below 10.
 */
/**
 * HeroBoardSection — the always-on live leaderboard that EXTENDS DOWNWARD from
 * the hero.
 *
 * It is NOT inside the hero card and it never replaces the photo. The hero is a
 * horizontally swiping carousel whose cards share a definite height
 * (TOTAL_HERO_HEIGHT_TARGET); putting the board inside would have forced every
 * card taller, including upcoming tournaments that have no board and would then
 * carry ~270px of dead space. So the board renders as a section BENEATH the
 * carousel, tracking the active slide: the photo moves horizontally on swipe
 * while the board cross-fades in place.
 *
 * CB57 order, one continuous dark surface with NO seam:
 *   photo → board rows (live/completed) or upcoming facts line (upcoming) →
 *   OUR PICKS block → CB58 leaders' group (live individual events only).
 *   Merged Airy adds inset picks and leaders hairlines. No action or next-round
 *   row. Existing movement and pick-card internal rules are retained
 *   and reported under CB57, not silently removed.
 * There is no stat strip and no COURSE SHAPE panel in this file or in
 * OverviewHero.tsx any more — older briefs described both; neither renders.
 * STRAIGHT bottom edge — the page canvas breathes below it, it does not tuck
 * under a radius.
 *
 * PICKS DO NOT COLLAPSE (BRIEF — THE PICKS COME OUT FROM BEHIND THE CHEVRON,
 * superseding BRIEF_HERO_PICKS_ROW §0a): the picks are the band's content and
 * render whenever picks exist, on every phase. The rule that survives: a
 * vertical scroller under a horizontal pager is a gesture trap and is
 * forbidden. The picks block is a FIXED grid of at most three cards and never
 * scrolls internally — do not turn it into a carousel or a scroller.
 *
 * The band renders on UPCOMING slides too. With no board there are no rows —
 * and NO placeholder or reserved height for them (§1).
 *
 * CB57: board rows are fixed, never internally scrollable; the photo remains
 * the tournament door. CB58 adds only the signed-off leaders' group, without
 * placeholder or reserved height.
 */

import React, { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Trophy } from 'lucide-react';

import { AMBER, GOLD, INK, WHITE_ALPHA_06, WHITE_ALPHA_65, TOPAR_UNDER_DARK, LIVE_INK, STATUS_NEGATIVE } from '../../../_shared/tokens';
import { MiniBoard } from '../../../tournament-v2/sections/MiniBoard';
import { CompletedWeekBlock } from '../../../tournament-v2/sections/CompletedWeekBlock';
import { useTournamentWeekFacts } from '../../../tournament-v2/data/useTournamentWeekFacts';
import { hasStrokeBoard } from '../../../_shared/eventFormat';
import { useTourSelection } from '../../../context/TourSelectionContext';
import { PlayerAvatar } from '../../PlayerAvatar';
import { useAIPredictions, type AITopContender } from '../../../hooks/useAIPredictions';
import { useTournamentTeeTimes } from '../../../hooks/useTournamentTeeTimes';
import { useTournamentLastYearTop4 } from '../../../hooks/useTournamentLastYearTop4';
import {useUpcomingOverview} from '../useUpcomingOverview';
import {UpcomingFacts, YourUpcomingPlayers, UpcomingLastYear, UpcomingCourse, upcomingPar5Count} from '../UpcomingOverviewSections';
import {useTourPlayerFollows} from '../../../leaderboard/useTourPlayerFollows';
import { inRequiredRoundWindow, leaderOf, neededGross } from './whatsNext';
import { surnameOf } from '../../../_shared/playerName';
import { PicksSheet } from './PicksSheet';
import type { HeroState } from '../HybridHero.utils';
import { fieldHasStarted, rowHasStarted } from '../../../overview/boardStarted';
import { glanceFacts, startDayForm } from '../../../tournament-v2/data/tournamentRules';
import { usePickTeeTimes } from '../../../tournament-v2/data/usePickTeeTimes';
import { formatDayMonthShortGB, formatTimeHm24, formatWeekdayLong, formatWeekdayShortGB } from '@/i18n/format';
import { boardMovementMap, statusWord, todayFromEntry, type BoardEntry } from '../../../leaderboard/BoardTable';
import { normalizeStatus } from '../../../_shared/resultStatus';
import { resolvePlayerAvatarCandidates } from '../../../_shared/resolvePlayerAvatar';
import { OVERVIEW, pickMovementCards, type MovementCard } from '../overviewTokens';
import { fmtScore } from '../../../utils/fmtScore';
import { getScoreColor } from '../../../_shared/scoreColor';
import { LeadersGroup } from './LeadersGroup';
import { isSkinsGame, skinsTableTitle, skinsHoleTitle } from '../../../skins/skinsRules';
import { useSkinsGame } from '../../../skins/useSkinsGame';
import { SkinsFactBand, SkinsTable, SkinsHoleByHole } from '../../../skins/SkinsSections';
import { useTournamentCourseHoles } from '../../../tournament-v2/data/useTournamentCourseHoles';
import { OurRecordSheet } from './OurRecordSheet';
import { finishedVerdict, resultPosition, type PickResult } from './pickInsightRules';
import { Button } from '@/components/ui/button';
import './pickPanels.css';
import {PicksBlock} from './PicksBlock';
import { LiveHeroBoard } from './LiveHeroBoard';
import { HeroSectionHead } from '../HeroSectionHead';
import { moversTitle, type PicksIntro } from '../heroHeadRules';
import { LivePicksBlock } from './LivePicksBlock';
import { livePickSentences } from './livePickSentences';
import { LiveCourse, LiveFacts, LiveFirstTees, useLiveOverview } from '../LiveOverviewSections';
import { effectiveCurrentRound, initialSurname, liveFactCells } from '../liveStateRules';
import { HybridTiles, HybridBoard, HybridMovers, HybridCourse, HybridHead } from '../OverviewHybridSections';
import { OverviewHybridPicks } from '../OverviewHybridPicks';
import { HybridYourPlayers, HybridLastYear, HybridUpcomingCourse } from '../OverviewHybridUpcoming';
import { hybridLiveTiles, hybridUpcomingTiles, hybridCompletedTiles, hybridFinalWeekday, type HybridTile } from '../hybridOverviewRules';
import { useTournamentHoleAnalysis } from '../../../tournament-v2/data/useTournamentHoleAnalysis';
import { resolveChampionEntry } from '../../../_shared/boardEntity';
import { wonChart } from '../../../tournament-v2/data/weekFactsRules';
import { WonChart } from '../../../tournament-v2/sections/WonChart';
import { copy } from '../../../tournament-v2/data/tournamentRules';
import { wonTitleFromFacts, leaderboardTitle, teeTimesTitle } from '../heroHeadRules';
import { skinsBiggestPot } from '../../../skins/skinsRules';
import { useNavigate } from 'react-router-dom';


/**
 * TEN rows: the leading positions shown on the hero board. The board sits
 * below the photo band, so no chrome clearance applies here.
 */
export const HERO_BOARD_ROWS = 10;

export function shouldShowOverviewBoard(entries: Array<{
  position?: number | null; score?: number | null;
  round_1?: number | null; round_2?: number | null; round_3?: number | null; round_4?: number | null; thru?: number | null;
}>): boolean {
  // Before the first tee every row is T1 at 0; nothing renders until someone starts.
  if (!fieldHasStarted(entries)) return false;
  const rows = entries.slice(0, HERO_BOARD_ROWS);
  if (rows.length === 0) return false;
  return rows.some((row) => row.position != null || (row.score != null && row.score !== 0));
}

const FIGS = { fontVariantNumeric: 'tabular-nums' as const, fontFeatureSettings: '"kern" 1, "liga" 1' };
const WON_LABEL = 'WON';

type SettledFigure = {
  right: string;
  rightColor: string;
  figure: string | null;
  figureColor: string;
};

/**
 * TOUR COLOUR RULE (unchanged from the removed panel): under par is RED,
 * level/over is INK — which on this dark surface is white.
 */
function tourFigColor(v: number | null | undefined): string {
  if (v == null || v === 0) return '#FFFFFF';
  return v < 0 ? TOPAR_UNDER_DARK : '#FFFFFF';
}

function settledFigureFor(
  line: { position: number | null; tied: boolean; score: number | null } | undefined,
): SettledFigure | null {
  if (!line || line.position == null) return null;

  // A TIED FIRST IS NOT A WIN - T1 stays a numeral. Unchanged rule from
  // MICRO_BRIEF_PICKS_ROW_WINNER section 2.
  const won = line.position === 1 && !line.tied;

  return {
    right: won ? WON_LABEL : `${line.tied ? 'T' : ''}${line.position}`,
    rightColor: won ? GOLD : WHITE_ALPHA_65,
    figure: line.score == null ? null : fmtScore(line.score),
    figureColor: tourFigColor(line.score),
  };
}

/**
 * Three equal thirds, not left/centre/right alignment. Figures are NOT heavy:
 * weight 600 with letter-spacing eased to -0.01em; still tabular.
 */
function StatCell({
  label,
  value,
  color,
  sub,
  align = 'left',
}: {
  label: string;
  value: string;
  color?: string;
  sub?: string | null;
  align?: 'left' | 'center' | 'right';
}) {
  return (
    <div style={{ flex: '1 1 0', minWidth: 0, textAlign: align }}>
      <div
        style={{
          fontSize: 10 /* AXIS 10 — HERO BROADCAST EXCEPTION: tracked marker/coordinate over photography (see file header) */,
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: WHITE_ALPHA_65,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: 0,
          lineHeight: 1.05,
          marginTop: 2,
          color: color ?? '#FFFFFF',
          ...FIGS,
        }}
      >
        {value}
      </div>
      {sub && (
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: WHITE_ALPHA_65,
            marginTop: 2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

export interface TournamentPageSlots {
  /** Situation band between the tiles and the board. */
  beforeBoard?: ReactNode;
  /** Board heading on the tournament page. */
  boardHead?: { eyebrow: string; title: string; action?: string };
  /** How it's unfolding, after the movers. */
  afterMovers?: ReactNode;
  /** Tee times, after the picks rail. */
  afterPicks?: ReactNode;
  /** The page's own course card replaces the overview course card, after afterPicks. */
  course?: ReactNode;
  /** Brief 57A, final: How it was won replaces the overview's won section; movers are omitted. */
  won?: ReactNode;
  /** Brief 57A, final: after How it was won (the champion's hole types). */
  afterWon?: ReactNode;
  /** Brief 57A, final: maps the completed tiles (the page's week-facts tiles). */
  finalTiles?: (base: HybridTile[]) => HybridTile[];
}

interface HeroBoardSectionProps {
  /** Briefs 48–48B: only OverviewHero opts in; tournament defaults stay frozen. */
  overviewHybrid?: boolean;
  /** Brief 57: the tournament page's live hybrid layout (with overviewHybrid).
   * Picks read this tournament, never the overview's viewing selection.
   * Absent on the overview, whose order and sections are unchanged. */
  tournamentPage?: TournamentPageSlots;
  eventEndDate?: string | null;
  tournamentId: string;
  eventName?: string;
  eventTourCode?: string;
  eventSeasonYear?: number;
  /** Event page opts into the SAME picks/sheets, without overview-only bands. */
  picksOnly?: boolean;
  /** Overview live phase only: 'live' | 'suspended' opts into the live-state
   * sections (LiveOverviewSections / LiveHeroBoard / LivePicksBlock). */
  liveKind?: 'live' | 'suspended' | null;
  currentRoundStatus?: string | null;
  eventStatus?: string | null;
  now?: Date;
  entries: BoardEntry[];
  leaderboardLoading?: boolean;
  eventType?: string | null;
  /**
   * Active round. NULL on an upcoming (or completed) slide, where the band
   * exists only to carry the picks row — TODAY is meaningless without it.
   */
  currentRound: number | null;
  /**
   * The lifecycle phase of the slide, derived by `boardPhaseFor` from the ONE
   * HeroState OverviewHero computes — never from the carousel's `slide.type`,
   * so the photo and the board cannot describe the same event differently.
   */
  phase: 'live' | 'upcoming' | 'completed';
  /**
   * The champion's Sportradar id (sr_tournaments.winner_id), i.e. the same
   * champion the hero's ChampionStrip crowns. NULL on live/upcoming slides and
   * whenever the winner could not be resolved authoritatively — in which case
   * no trophy renders. Never compared by name or by position (a T1 playoff
   * loser is not the champion).
   */
  championSrId?: string | null;
  /** Team-event champions have no tournament winner_id, so members are matched by player id. */
  championPlayerIds?: string[];
  /** Rounds in this event, from the one HeroState derivation. Null off live/suspended. */
  totalRounds?: number | null;
  /** Venue par (to-par → gross conversion for the picks sheet's required round). */
  venuePar?: number | null;
  /** Venue yardage — the upcoming fact band's YARDS fallback after glance yards. */
  venueYardage?: number | null;
  purse?: number | null;
  onRowTap?: (playerId: string) => void;
  onFullBoard?: () => void;
  boardUpdatedAt?: number;
}

/**
 * The band's phase, read off the single HeroState. Suspended play keeps the
 * live columns (its scores are live scores); every `results` variant is
 * completed; upcoming is upcoming.
 */
export function boardPhaseFor(state: HeroState): HeroBoardSectionProps['phase'] {
  if (state.kind === 'live' || state.kind === 'suspended') return 'live';
  if (state.kind === 'results') return 'completed';
  return 'upcoming';
}

/**
 * Champion gate — the SAME rule as HybridHero's ChampionStrip: OverviewHero
 * passes `championSrId` only when `isChampionResolvable(state)` holds, and the
 * trophy is matched here by id alone. Never compared by name or by position
 * (a T1 playoff loser is not the champion).
 *
 * The champion's BOARD player id, resolved by id alone: the leaderboard row
 * whose player carries the champion's sr_id. Position is never consulted.
 */
export function resolveChampionPlayerId(
  entries: Array<{ player?: { id?: string | null; sr_id?: string | null } | null }>,
  championSrId: string | null | undefined,
  phase: HeroBoardSectionProps['phase'],
): string | null {
  if (phase !== 'completed' || !championSrId) return null;
  for (const entry of entries) {
    const player = entry?.player;
    if (player?.sr_id && String(player.sr_id) === String(championSrId) && player.id) {
      return String(player.id);
    }
  }
  return null;
}

/** A pick earns the trophy only when the pick IS the champion, by player id. */
export function pickWonTournament(
  pickPlayerId: string | null | undefined,
  championPlayerId: string | null,
  championPlayerIds: string[] = [],
): boolean {
  if (!pickPlayerId) return false;
  if (championPlayerId && String(pickPlayerId) === championPlayerId) return true;
  return championPlayerIds.some((id) => String(pickPlayerId) === String(id));
}

export function overviewTournamentDoorKey(phase: HeroBoardSectionProps['phase']): string {
  if (phase === 'completed') return 'overview.ticker.fullResults';
  if (phase === 'upcoming') return 'overview.leaderboardBand.ctaUpcoming';
  return 'overview.ticker.fullLeaderboard';
}

export function shouldLoadUpcomingFacts(phase: HeroBoardSectionProps['phase']): boolean {
  return phase === 'upcoming';
}

export interface UpcomingHeroFact {
  label: string;
  value: string;
  trailing: string | null;
  trailingColor: string;
}

export function compactUpcomingFacts(facts: Array<UpcomingHeroFact | null>): UpcomingHeroFact[] {
  return facts.filter((fact): fact is UpcomingHeroFact => fact !== null);
}

/** Skins-only dispatch also suppresses picks; standard bands never call skins reads. */
export function HeroBoardSection(props: HeroBoardSectionProps) {
  if (isSkinsGame(props.eventName)) {
    if (props.picksOnly || props.phase === 'upcoming') return null;
    return <SkinsOverviewBand {...props} />;
  }
  return <StandardHeroBoardSection {...props} />;
}
function StandardHeroBoardSection({
  tournamentId,
  entries,
  currentRound: providerRound,
  phase,
  championSrId,
  championPlayerIds = [],
  venuePar = null,
  venueYardage = null,
  purse = null,
  totalRounds = null,
  onRowTap,
  onFullBoard,
  boardUpdatedAt = 0,
  leaderboardLoading = false,
  eventType = null,
  eventName,
  eventTourCode,
  eventSeasonYear,
  picksOnly = false,
  liveKind = null,
  currentRoundStatus = null,
  eventStatus = null,
  now,
  overviewHybrid = false,
  eventEndDate = null,
  tournamentPage,
}: HeroBoardSectionProps) {
  const { t } = useTranslation('tourhub');
  /* LIVE STATES: one stage decision for facts, board, course and picks. */
  // One round for every board label: the provider's round capped by the scores.
  const currentRound = providerRound == null ? null : effectiveCurrentRound(providerRound, entries);
  const live = useLiveOverview(!picksOnly && phase === 'live' && liveKind && currentRound != null && totalRounds != null ? tournamentId : null,
    liveKind && currentRound != null && totalRounds != null ? { kind: liveKind, round: currentRound, totalRounds, entries, currentRoundStatus, status: eventStatus } : null, now);
  const liveStageNow = live.on ? live.stage : null;
  /* Before the first tee the feed gives every row position 1 and a 0 score;
     a board of T1 E is false, so the board waits for the first started row. */
  const hasBoard = phase !== 'upcoming' && shouldShowOverviewBoard(entries);
  /* COMPLETED STATE: finished stroke-play events replace the ten-row board
     with the shared CompletedWeekBlock. Null facts keep today's board. */
  const completedStroke = !picksOnly && phase === 'completed' && hasStrokeBoard(eventType);
  const weekFactsQuery = useTournamentWeekFacts(tournamentId, completedStroke);
  const weekFacts = completedStroke ? weekFactsQuery.data ?? null : null;
  const weekAnalysisQuery = useTournamentHoleAnalysis(overviewHybrid && completedStroke ? tournamentId : null, null);

  const { viewingTournamentId, viewingTourSlug } = useTourSelection();
  const pickTourCode = eventTourCode ?? viewingTourSlug ?? 'pga';
  const picksTid = picksOnly || tournamentPage ? tournamentId : (viewingTournamentId ?? tournamentId);
  const picksEnabled = picksEnabledForTour(pickTourCode);
  const predictionsQuery = useAIPredictions(picksEnabled ? picksTid : null);
  const predictions = predictionsQuery.data;
  const picks = (picksEnabled ? predictions?.topContenders ?? [] : []) as AITopContender[];
  const hasPicks = picks.length > 0;
  const [picksOpen, setPicksOpen] = useState(false);
  const [tappedPick, setTappedPick] = useState<string | null>(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const pickPlayerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const p of picks) if (p?.playerId) ids.add(String(p.playerId));
    return ids.size > 0 ? ids : undefined;
  }, [picks]);

  /* Picks tee line: the stored tee sheet for the current round (round 1 when
     upcoming), and which picks have started under the one has-started rule. */
  const teeRound = phase === 'upcoming' ? 1 : (liveStageNow?.delayedRound ?? liveStageNow?.nextRound ?? currentRound ?? 1);
  const pickTeesQuery = usePickTeeTimes(picksTid, teeRound, picks.map((p) => String(p?.playerId ?? '')), { enabled: picksEnabled && phase !== 'completed' });
  const pickTees = pickTeesQuery.data;
  const startedPlayers = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) {
      if (!rowHasStarted(entry)) continue;
      if (entry?.player?.id) set.add(String(entry.player.id));
      for (const m of entry?.team?.members ?? []) if (m?.player?.id) set.add(String(m.player.id));
    }
    return set;
  }, [entries]);

  const boardByPlayer = useMemo(() => {
    const map = new Map<string, { position: number | null; tied: boolean; score: number | null; status?: string | null }>();
    for (const entry of entries) {
      const line = { position: entry.position ?? null, tied: Boolean(entry.position_tied), score: entry.score ?? null, status: entry.status ?? null };
      const id = entry?.player?.id;
      if (id) {
        map.set(String(id), line);
        continue;
      }
      for (const member of entry?.team?.members ?? []) {
        const memberId = member?.player?.id;
        if (memberId) map.set(String(memberId), line);
      }
    }
    return map;
  }, [entries]);

  const championPlayerId = useMemo(
    () => resolveChampionPlayerId(entries, championSrId, phase),
    [championSrId, entries, phase],
  );
  const allPredictionPlayers = [...picks, ...(predictions?.darkHorses ?? [])];
  const pickResults: PickResult[] = allPredictionPlayers.map(p => {
    const line = boardByPlayer.get(p.playerId);
    const entry = entries.find(e=>e.player?.id===p.playerId);
    return { playerId:p.playerId, playerName:p.playerName, position:line?.position ?? null, tied:line?.tied, score:line?.score, status:line?.status,
      percentile: phase==='completed' && line?.position!=null && entries.length>1 ? Math.round((entries.length-line.position)/(entries.length-1)*100) : null,
      thru:entry?.thru };
  });
  const championIds = [...championPlayerIds,...(championPlayerId ? [championPlayerId]:[])];
  const winnerEntry=entries.find(e=>e.player?.id && championIds.includes(e.player.id));
  const winner=winnerEntry?.player ? {playerId:winnerEntry.player.id,playerName:winnerEntry.player.full_name ?? '',position:winnerEntry.position ?? null,score:winnerEntry.score} : null;
  const runnerUp=entries.filter(e=>e.player?.id && !championIds.includes(e.player.id) && e.score!=null).sort((a,b)=>Number(a.score)-Number(b.score))[0];

  const upcoming = useUpcomingOverview(!picksOnly && phase === 'upcoming' ? tournamentId : null);
  const follows = useTourPlayerFollows(!picksOnly && phase === 'upcoming');

  // §4.1 / §4.2 — live and suspended only (both map to phase 'live').
  const inPlay = phase === 'live';
  const leader = useMemo(() => (inPlay ? leaderOf(entries) : null), [inPlay, entries]);
  const neededByPlayer = useMemo(() => {
    const map = new Map<string, number>();
    if (!inPlay || !leader || totalRounds == null || !inRequiredRoundWindow(currentRound, totalRounds)) return map;
    for (const p of picks) {
      if (!p?.playerId) continue;
      const g = neededGross(venuePar, leader.total, boardByPlayer.get(String(p.playerId))?.score ?? null);
      if (g != null) map.set(String(p.playerId), g);
    }
    return map;
  }, [inPlay, leader, picks, venuePar, boardByPlayer, currentRound, totalRounds]);

  /* §C — ROUND N MOVEMENT. The same full-field boardMovementMap the MOV column
     used, so the guard is identical to the old hasMovement: in play, a prior
     round to rank against, at least one non-zero delta. */
  const movementCards = useMemo<MovementCard[]>(() => {
    return inPlay ? roundMovementCards(entries, currentRound, venuePar, pickTourCode) : [];
  }, [inPlay, currentRound, entries, venuePar, pickTourCode]);

  /* §E.1 — where the picks stand. A fixed sentence from the board: the
     best-placed pick and its gap to the lead. Absent when no pick is on it. */
  const picksIntroData = useMemo<PicksIntro | null>(() => {
    if (!inPlay || !leader || leader.total == null || !fieldHasStarted(entries)) return null;
    let best: { name: string; position: number; tied: boolean; score: number } | null = null;
    for (const p of picks) {
      const line = p?.playerId ? boardByPlayer.get(String(p.playerId)) : undefined;
      if (!line || line.position == null || line.score == null) continue;
      if (!best || line.position < best.position) best = { name: surnameOf(p.playerName), position: line.position, tied: line.tied, score: line.score };
    }
    if (!best) return null;
    const pos = `${best.tied ? 'T' : ''}${best.position}`;
    if (best.position === 1 && !best.tied) return { kind: 'leads', name: best.name };
    const gap = best.score - leader.total;
    if (gap <= 0) return { kind: 'level', name: best.name, pos };
    return { kind: 'behind', name: best.name, pos, gap };
  }, [inPlay, leader, picks, boardByPlayer, entries]);
  const picksIntro = useMemo(() => {
    if (!inPlay || !leader || leader.total == null || !fieldHasStarted(entries)) return null;
    let best: { name: string; position: number; tied: boolean; score: number } | null = null;
    for (const p of picks) {
      const line = p?.playerId ? boardByPlayer.get(String(p.playerId)) : undefined;
      if (!line || line.position == null || line.score == null) continue;
      if (!best || line.position < best.position) best = { name: surnameOf(p.playerName), position: line.position, tied: line.tied, score: line.score };
    }
    if (!best) return null;
    const pos = `${best.tied ? 'T' : ''}${best.position}`;
    if (best.position === 1 && !best.tied) return t('overview.picksIntro.leads', { name: best.name });
    const gap = best.score - leader.total;
    if (gap <= 0) return t('overview.picksIntro.level', { name: best.name, pos });
    return t('overview.picksIntro.behind', { name: best.name, pos, count: gap });
  }, [inPlay, leader, picks, boardByPlayer, entries, t]);

  const liveLines = useMemo(() => {
    const map = new Map<string, { position: number | null; tied: boolean; score: number | null; status?: string | null; thru?: number | null; started?: boolean }>();
    if (!liveStageNow) return map;
    for (const e of entries) {
      const id = e?.player?.id;
      if (id) map.set(String(id), { position: e.position ?? null, tied: Boolean(e.position_tied), score: e.score ?? null, status: e.status ?? null, thru: e.thru ?? null, started: todayFromEntry(e, liveStageNow.round) != null });
    }
    return map;
  }, [entries, liveStageNow]);
  const startHoles = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of live.firstTees) for (const p of g.players) if (p.id && !map.has(p.id)) map.set(p.id, g.startingHole);
    return map;
  }, [live.firstTees]);
  const liveCells = liveStageNow ? liveFactCells({ stage: liveStageNow.stage, round: liveStageNow.round, entries, par: venuePar ?? live.meta?.venue_par ?? null, yards: glanceFacts(live.holes)?.yards ?? venueYardage ?? live.meta?.venue_yardage ?? null, purse: purse ?? live.meta?.purse ?? null, cut: live.cut }) : [];

  /* Upcoming: picks close the band after the course; live/completed keep them after the board. */
  const picksBlock = hasPicks ? (
        <PicksBlock
          picks={picks}
          tourCode={pickTourCode}
          tournamentId={picksTid}
          seasonYear={eventSeasonYear ?? null}
          currentRound={currentRound}
          pickResults={pickResults.filter(r=>picks.some(p=>p.playerId===r.playerId))}
          onOpenRecord={()=>setRecordOpen(true)}
          phase={phase}
          boardByPlayer={boardByPlayer}
          teeByPlayer={phase === 'completed' ? null : pickTees ?? null}
          startedPlayers={startedPlayers}
          championPlayerId={championPlayerId}
          championPlayerIds={championPlayerIds}
          intro={picksIntro}
          tournamentLiveHead={picksOnly && phase === 'live' ? {
            intro: picksIntroData,
            stage: currentRoundStatus === 'suspended' ? 'suspended' : ['complete', 'closed'].includes(currentRoundStatus ?? '') ? 'between' : !entries.some(e => todayFromEntry(e,currentRound) != null) ? 'beforeTee' : currentRound === totalRounds ? 'final' : 'live',
            delayedRound: currentRoundStatus === 'delayed' ? currentRound : null,
          } : undefined}
          onOpenPick={(id) => { setTappedPick(id); setPicksOpen(true); }}
        />
  ) : null;

  return (
    <OverviewReadinessBand id="band" base={live.ready && overviewQueryReady({ isFetched: predictionsQuery.ready }, picksEnabled && !!picksTid) && overviewQueryReady(weekFactsQuery, completedStroke) && overviewQueryReady(weekAnalysisQuery, overviewHybrid && completedStroke) && overviewQueryReady(pickTeesQuery, picksEnabled && phase !== 'completed' && !!picksTid && picks.some(p => !!p.playerId))} expect={hasPicks && hasStrokeBoard(eventType) ? ['picks'] : []}>
    {/* Brief 217: no ground of its own. The band sits over the hero photo's
        lower edge and every page that mounts it is already on PAGE_CANVAS. */}
    <div data-hero-next="" style={{ background: 'transparent' }}>
      {overviewHybrid ? <>
        {hasStrokeBoard(eventType) ? <>
          {phase === 'upcoming' ? <>
            <HybridTiles cells={hybridUpcomingTiles({ field: upcoming.field.length, purse, wonAt: upcoming.winningScore, par: venuePar, yards: glanceFacts(upcoming.holes)?.yards ?? venueYardage, par5s: upcomingPar5Count(upcoming.holes) })} />
            <HybridYourPlayers followed={follows.ids} field={upcoming.field} drawn={upcoming.drawn} zone={upcoming.zone} />
            {/* Brief 57B: the tournament page places its own last year and course after the picks. */}
            {tournamentPage ? null : <>
            <HybridLastYear rows={upcoming.last} facts={upcoming.priorFacts} entries={upcoming.priorRows} year={upcoming.priorYear} tour={pickTourCode} />
            <HybridUpcomingCourse holes={upcoming.holes} tournamentId={tournamentId} />
            </>}
          </> : (() => {
            const done = phase === 'completed';
            const last = done ? weekFacts?.rounds ?? Math.max(1, ...entries.flatMap(e => [e.round_1, e.round_2, e.round_3, e.round_4].map((v, i) => v != null ? i + 1 : 0))) : liveStageNow?.round ?? currentRound ?? 1;
            const winner = done ? resolveChampionEntry(entries, { winner_id: championSrId, event_type: eventType }) : null;
            const cut = done ? { status: 'complete', currentRound: last, cutRound: 2, cutline: weekFacts?.cut?.line ?? null } : live.cut;
            const baseTiles = done ? hybridCompletedTiles(entries, winner, cut).map(c => c.key === 'margin' && weekFacts?.margin != null ? { ...c, value: weekFacts.playoff ? 'PO' : String(weekFacts.margin) } : c.key === 'field' && weekFacts?.cut ? { ...c, value: String(weekFacts.cut.made) } : c) : liveStageNow ? hybridLiveTiles({ stage: liveStageNow.stage, round: last, entries, par: venuePar ?? live.meta?.venue_par ?? null, yards: glanceFacts(live.holes)?.yards ?? venueYardage, purse, cut }, eventType === 'team') : [];
            const tiles = done && tournamentPage?.finalTiles ? tournamentPage.finalTiles(baseTiles) : baseTiles;
            const pageFinal = done && !!tournamentPage;
            const chart = done && weekFacts ? wonChart(weekFacts, entries, 335) : null;
            return <>
              <HybridTiles cells={tiles} />
              {tournamentPage?.beforeBoard}
              {liveStageNow?.stage === 'beforeTee' ? <section><HybridHead eyebrow="Leaderboard" title={teeTimesTitle(t as never, live.firstTees)} action={onFullBoard ? `All ${entries.length} ›` : undefined} onAction={onFullBoard} /><div className="ov48-card"><LiveFirstTees inCard groups={live.firstTees} zone={live.zone} tournamentId={tournamentId} tournamentName={eventName ?? null} /></div></section> : hasBoard ? <HybridBoard tournamentId={tournamentId} entries={entries} round={last} completed={done} stage={liveStageNow?.stage} nextRound={liveStageNow?.nextRound} zone={live.zone} winnerId={winner?.id} cut={cut} onFullBoard={onFullBoard} onRowTap={onRowTap} head={tournamentPage?.boardHead} /> : null}
              {pageFinal ? null : <HybridMovers cards={done ? roundMovementCards(entries, last, venuePar, pickTourCode) : movementCards} round={last} weekday={done ? hybridFinalWeekday(eventEndDate) : null} />}
              {tournamentPage?.afterMovers}
              {pageFinal ? <>{tournamentPage?.won}{tournamentPage?.afterWon}</> : chart && weekFacts ? <section data-hybrid-won><HybridHead eyebrow={copy('wasWon')} title={wonTitleFromFacts(t as never, weekFacts, { end: eventEndDate })} /><div className="ov48-card ov48-chart-card"><WonChart facts={weekFacts} rows={entries} tourCode={pickTourCode} /></div></section> : null}
              {tournamentPage ? null : <HybridCourse tournamentId={tournamentId} analysis={done ? weekAnalysisQuery.isError ? null : weekAnalysisQuery.data ?? null : live.analysis} completed={done} roundCount={last} />}
            </>;
          })()}
          {hasPicks ? <OverviewHybridPicks picks={picks} tour={pickTourCode} phase={phase} entries={entries} tees={pickTees ?? null} round={liveStageNow?.round ?? currentRound} par={venuePar} zone={phase === 'upcoming' ? upcoming.zone : live.zone} intro={picksIntroData} results={pickResults} championIds={championIds} onOpen={id => { setTappedPick(id); setPicksOpen(true); }} onRecord={() => phase === 'completed' ? setRecordOpen(true) : setPicksOpen(true)} /> : null}
          {tournamentPage ? <>{tournamentPage.afterPicks}{tournamentPage.course}</> : null}
        </> : null}
      </> : liveStageNow ? <>
        <LiveFacts cells={liveCells} />
        {movementCards.length > 0 && currentRound != null ? <RoundMovementBand round={currentRound} cards={movementCards} padding="0 20px 0" /> : null}
        {liveStageNow.stage === 'beforeTee'
          ? <LiveFirstTees groups={live.firstTees} zone={live.zone} tournamentId={tournamentId} tournamentName={eventName ?? null} />
          : <LiveHeroBoard tournamentId={tournamentId} entries={entries} stage={liveStageNow.stage} round={liveStageNow.round} nextRound={liveStageNow.nextRound} totalRounds={totalRounds} tourSlug={pickTourCode} zone={live.zone} pickPlayerIds={pickPlayerIds} onRowTap={onRowTap} onFullBoard={onFullBoard} boardUpdatedAt={boardUpdatedAt} />}
        <LeadersGroup tournamentId={tournamentId} entries={entries} currentRound={currentRound} totalRounds={totalRounds}
          phase={phase} leaderboardLoading={leaderboardLoading} eventType={eventType} tourSlug={pickTourCode} zone={live.zone} status={eventStatus ?? live.meta?.status} currentRoundStatus={currentRoundStatus ?? live.meta?.current_round_status} now={now} onRowTap={onRowTap} live suspended={liveStageNow.stage === 'suspended'} roundState={liveStageNow} />
        <LiveCourse holes={live.holes} tournamentId={tournamentId} stage={liveStageNow.stage} round={liveStageNow.round} analysis={live.analysis} />
        {hasPicks ? <LivePicksBlock picks={picks} tourCode={pickTourCode} seasonYear={eventSeasonYear ?? null} stage={liveStageNow.stage} round={liveStageNow.round} roundState={liveStageNow}
          boardByPlayer={liveLines} teeByPlayer={pickTees ?? null} startHoleByPlayer={startHoles} zone={live.zone} intro={liveStageNow.stage === 'beforeTee' ? null : picksIntroData}
          sentences={livePickSentences(liveStageNow.stage, liveStageNow.round, picks, entries, live.cut)}
          onOpenPick={(id) => { setTappedPick(id); setPicksOpen(true); }} onOpenRecord={() => setRecordOpen(true)} /> : null}
      </> : <>
      {!picksOnly && movementCards.length > 0 && currentRound != null ? (
        <RoundMovementBand round={currentRound} cards={movementCards} />
      ) : null}

      {weekFacts ? <CompletedWeekBlock facts={weekFacts} rows={entries} onFullBoard={onFullBoard} tourCode={pickTourCode} /> : null}

      {!picksOnly && hasBoard && !weekFacts && !(completedStroke && weekFactsQuery.isLoading) ? (
        <MiniBoard
          tourSlug={pickTourCode}
          totalRounds={totalRounds}
          tournamentId={tournamentId}
          entries={entries}
          limit={10}
          onFullBoard={onFullBoard}
          boardUpdatedAt={boardUpdatedAt}
          currentRound={currentRound}
          theme="heroBoard"
          afterMovers={movementCards.length > 0 && currentRound != null}
          phase={phase === 'completed' ? 'completed' : 'live'}
          pickPlayerIds={pickPlayerIds}
          onRowTap={onRowTap}
        />
      ) : null}

      {!picksOnly && phase === 'upcoming' ? <UpcomingFacts first={upcoming.first} zone={upcoming.zone} field={upcoming.field.length} purse={purse} par={venuePar} yards={glanceFacts(upcoming.holes)?.yards ?? venueYardage} startDayNamed={startDayForm(upcoming.startDate, upcoming.zone).weekday} par5s={upcomingPar5Count(upcoming.holes)} wonAt={upcoming.winningScore} /> : null}

      {phase !== 'upcoming' ? picksBlock : null}
      {!picksOnly && phase === 'upcoming' ? <>
        <YourUpcomingPlayers member={follows.ids.size > 0} followed={follows.ids} field={upcoming.field} drawn={upcoming.drawn} zone={upcoming.zone} />
        <UpcomingLastYear rows={upcoming.last} facts={upcoming.priorFacts} entries={upcoming.priorRows} year={upcoming.priorYear} tourCode={pickTourCode} />
        <UpcomingCourse holes={upcoming.holes} tournamentId={tournamentId} />
      </> : null}
      {phase === 'upcoming' ? picksBlock : null}
      {!picksOnly && <LeadersGroup tournamentId={tournamentId} entries={entries} currentRound={currentRound} totalRounds={totalRounds}
        phase={phase} leaderboardLoading={leaderboardLoading} eventType={eventType} tourSlug={pickTourCode} onRowTap={onRowTap} />}
      </>}
      {hasPicks ? (
        <PicksSheet
          open={picksOpen}
          onClose={() => setPicksOpen(false)}
          picks={picks}
          predictions={predictions ?? null}
          eventName={eventName ?? predictions?.tournament?.name ?? ''}
          venueName={predictions?.tournament?.venueName || null}
          neededByPlayer={neededByPlayer}
          tournamentId={picksTid}
          tourCode={pickTourCode}
          phase={phase}
          currentRound={currentRound}
          initialPlayerId={tappedPick}
          results={pickResults}
          championIds={championIds}
          winner={winner}
          winningMargin={winner?.score!=null && runnerUp?.score!=null ? runnerUp.score-winner.score : null}
        />
      ) : null}
      {eventSeasonYear != null && <OurRecordSheet open={recordOpen} onClose={()=>setRecordOpen(false)} tour={pickTourCode} year={eventSeasonYear}/>}

    </div>
    </OverviewReadinessBand>
  );
}

export {pickTeeText,pickTeeDayLabel,teeHeadingFits,pickStatusToken} from './PicksBlock';
/**
 * §C — ROUND N MOVEMENT. Three cards at most, never padded. Ben's ruling
 * (7 Nov 2026): only the arrow carries direction colour — live green up,
 * darker warning red down, never the under-par red. Places remain white;
 * to-par retains its independent score colour law.
 */
/** Movement has one full-field source across the overview and feed slot;
 * lifecycle gating belongs to each caller, including finished-round reuse. */
export function roundMovementCards(entries: BoardEntry[], round: number | null | undefined, venuePar: number | null | undefined, tourCode: string | null | undefined): MovementCard[] {
    if (round == null || round < 2 || !fieldHasStarted(entries)) return [];
    const map = boardMovementMap(entries, round);
    const cards: MovementCard[] = [];
    for (const e of entries) {
      const delta = map.get(e.player?.id ?? e.team?.id ?? e.id);
      if (delta == null || delta === 0) continue;
      const name = e.player?.full_name?.trim() || e.team?.display_name?.trim() || '';
      const toPar = todayFromEntry(e, round);
      const complete = e.thru != null && e.thru >= 18;
      cards.push({
        key: e.id,
        name,
        candidates: e.player ? resolvePlayerAvatarCandidates({ name, photoUrl: e.player.photo_url ?? null, tourSlug: tourCode }) : [],
        delta,
        toPar,
        gross: complete && toPar != null && typeof venuePar === 'number' && venuePar > 0 ? venuePar + toPar : null,
      });
    }
    return pickMovementCards(cards);
}

export function RoundMovementBand({ round, cards, gutter = 20, padding = '0 20px 10px' }: { round: number; cards: MovementCard[]; gutter?: number; padding?: string }) {
  const { t } = useTranslation('tourhub');
  return (
    <div data-overview-movement style={{ padding }}>
      <HeroSectionHead inset={false} eyebrow={t('overview.biggestMovers', { round })} title={moversTitle(t as never, cards.map(c => ({ name: surnameOf(c.name), delta: c.delta })))} />
      <div data-overview-movement-row style={cards.length === 2
        ? { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', columnGap: 32, marginTop: 8 }
        : cards.length === 1
          ? { display: 'flex', justifyContent: 'center', marginTop: 8 }
          : { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', columnGap: 8, marginTop: 8 }}>
        {/* Brief 44 — no face: initial + surname (15/700) over the unchanged movement line. */}
        {cards.map((c, i) => (
          <div key={c.key} data-overview-movement-card style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', height: 46, boxSizing: 'border-box', minWidth: 0, padding: 0, ...(cards.length === 2 ? { justifySelf: i === 0 ? 'end' : 'start' } : {}) }}>
            <div style={{ minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
              <div data-movement-name style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2, color: 'var(--tour-mover-name)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{initialSurname(c.name)}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 3, lineHeight: 1.2, fontSize: 11.5, fontWeight: 700, whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', ...FIGS }}>
              <span data-movement-dir={c.delta > 0 ? 'up' : 'down'} style={{ flex: 'none', color: c.delta > 0 ? LIVE_INK : STATUS_NEGATIVE }}>
                {c.delta > 0 ? '\u25B2' : '\u25BC'}
              </span>
              <span data-movement-places style={{ flex: 'none', color: OVERVIEW.ink }}>{Math.abs(c.delta)}</span>
              {c.toPar != null ? (
                /* Gross was dropped so the figure fits on one line at chip width;
                   bare to-par keeps its independent score colour law. */
                <span data-movement-score style={{ fontSize: 10.5, fontWeight: 600, flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', ...FIGS }}>
                  <span data-movement-topar style={{ color: getScoreColor(c.toPar, 'dark') }}>{fmtScore(c.toPar)}</span>
                </span>
              ) : null}
            </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HeroBoardSection;

/** Briefs 47/47A: skins facts, board and hole cards replace the stroke presentation;
 * course keeps its shared renderer. No predictions/picks readers mount here. */
function SkinsOverviewBand({ tournamentId, entries, phase, championSrId, boardUpdatedAt = 0, liveKind, currentRound, totalRounds, currentRoundStatus, eventStatus, now, overviewHybrid = false }: HeroBoardSectionProps) {
  const navigate = useNavigate();
  const skins = useSkinsGame(tournamentId, entries, true, boardUpdatedAt, { finished: phase === 'completed', championId: championSrId ?? null });
  const course = useTournamentCourseHoles(tournamentId);
  const live = useLiveOverview(phase === 'live' && liveKind ? tournamentId : null,
    phase === 'live' && liveKind ? { kind: liveKind, round: currentRound ?? 1, totalRounds: totalRounds ?? 1, entries, currentRoundStatus, status: eventStatus } : null, now);
  const r = skins.result;
  return <OverviewReadinessBand id="band" base={!skins.isLoading && live.ready} expect={[]}>
    {r ? <div data-overview-skins data-hero-next="" style={{ background: 'transparent' }}>
      {overviewHybrid ? <>
        <HybridTiles cells={(phase === 'completed' ? [['Skins', r.skinsWon], ['Holes tied', r.holesTied], ['Biggest pot', skinsBiggestPot(r)], ['Playoff', r.playoff?.pot ?? '–']] : [['Skins won', r.skinsWon], ['Carrying', r.carrying], ['Next hole', r.nextWorth ?? '–'], ['Holes tied', r.holesTied]]).map(([label, value]) => ({ key: String(label), label: String(label), value: String(value) }))} />
        <HybridHead eyebrow="The skins" title={skinsTableTitle({ ...r, finished: r.finished || phase === 'completed' })} live={phase === 'live' && !r.finished} action="Hole by hole ›" onAction={() => navigate(`/tourhub/tournament/${tournamentId}`)} />
        <div className="ov48-card ov48-skins-card"><SkinsTable overviewHybrid result={r} entryById={skins.entryById} tournamentId={tournamentId} /></div>
      </> : <><SkinsFactBand result={r} final={phase === 'completed' && r.finished} />
      <div className="skins-gutter">
        <HeroSectionHead inset={false} eyebrow="The skins" title={skinsTableTitle({ ...r, finished: r.finished || phase === 'completed' })} live={phase === 'live' && !r.finished} />
        <div style={{ marginTop: 12 }}><SkinsTable result={r} entryById={skins.entryById} tournamentId={tournamentId} /></div>
        <div style={{ marginTop: 24, marginBottom: 12 }}><HeroSectionHead inset={false} eyebrow="Hole by hole" title={skinsHoleTitle(r)} /></div>
        <SkinsHoleByHole result={r} />
      </div>
      {live.on ? <LiveCourse holes={live.holes} tournamentId={tournamentId} stage={live.stage.stage} round={live.stage.round} analysis={live.analysis} /> : <UpcomingCourse holes={course.isError ? [] : course.data ?? []} tournamentId={tournamentId} />}
      </>}
    </div> : null}
  </OverviewReadinessBand>;
}
