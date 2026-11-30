import { OverviewReadinessBand, overviewQueryReady, useOverviewBandReady } from '../../components/overview-v3/overviewShells';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import CountryFlag from '@/components/ui/country-flag';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { resolvePlayerAvatarCandidates } from '../../_shared/resolvePlayerAvatar';
import { useRankingsBoards, type RankingsBoard, type RankingsRow } from '../data/useRankingsBoards';
import { isActiveTour } from '../../constants/tourMap';
import { useFollowedBoardRows } from '../data/useFollowedBoardRows';
import { useClimberRankHistory } from '../data/useClimberRankHistory';
import { useTourPlayerFollows } from '../../leaderboard/useTourPlayerFollows';
import { movementFrom } from '../../_shared/movement';
import { INK_FAINT, TREND_UP } from '../../_shared/tokens';
import '../../leaderboard/liveTab63.css';
import './overview65.css';
import { RankingsLead } from './RankingsLead';
import {
  fmtPoints,
  leadSentence,
  ordinalEn,
  pickBiggestClimb,
  sinceLabel,
  sparkline,
  surnameOf,
} from './worldRankingsRules';

const BOARDS: { id: RankingsBoard; label: string }[] = [{ id: 'owgr', label: 'World' }, ...([{ id: 'r2d', label: 'Race to Dubai', tour: 'euro' }, { id: 'cme', label: 'LPGA', tour: 'lpga' }, { id: 'kft', label: 'Korn Ferry', tour: 'pgad' }] as const).filter(board => isActiveTour(board.tour))];

const UNMOVED_INK = 'rgba(248,250,252,0.3)';
/** Brief 65 climb sparkline green (mock65 #3DDC97). */
const CLIMB_GREEN = '#3DDC97';

/**
 * Rank rises retain TREND_UP; falls are muted. Red only means under par on
 * Tour, the same rule as the leaderboard. Rank deltas never use scoreColor.
 */
export function Movement({ value }: { value: number | null }) {
  const up = value != null && value > 0; const down = value != null && value < 0;
  return <span data-movement-tone={up ? 'rise' : down ? 'fall' : 'unchanged'} style={{ textAlign: 'right', fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: up ? TREND_UP : down ? INK_FAINT : UNMOVED_INK }}>{up ? `▲${value}` : down ? `▼${Math.abs(value)}` : '–'}</span>;
}

/**
 * C5's rule, unchanged: the movement track exists only when at least one of
 * the rows actually drawn carries a value. Only the SOURCE changed (90-day
 * window instead of week-over-week). Never a hardcoded board list.
 */
export function hasMovement(rows: RankingsRow[]): boolean {
  return rows.some((r) => r.movement != null && r.movement !== 0);
}

/** Brief 65: the rankings card's movement cell. Same tones as Movement; the
 * colours come from overview65.css (rise #3DDC97, fall .5, unchanged .25), so
 * the shared Movement keeps its other callers' colours. */
function RankMovement({ value }: { value: number | null }) {
  const up = value != null && value > 0; const down = value != null && value < 0;
  return <span className="ov65-rk-mv" data-movement-tone={up ? 'rise' : down ? 'fall' : 'unchanged'}>{up ? `▲${value}` : down ? `▼${Math.abs(value)}` : '–'}</span>;
}

type ThirdColumn = 'movement' | 'wins' | null;

function RankingRow({ row, onOpen, third, followed, leaderPoints }: {
  row: RankingsRow;
  onOpen?: () => void;
  third: ThirdColumn;
  followed: boolean;
  leaderPoints: number | null;
}) {
  const barPct = row.points != null && leaderPoints != null && leaderPoints > 0
    ? Math.round((row.points / leaderPoints) * 100)
    : null;
  const leader = row.rank === 1;
  return <button type="button" className="ov65-rk-row ov65-rk-grid" data-third={third ?? 'none'} disabled={!onOpen} onClick={onOpen} data-rank-row data-followed={followed || undefined}>
    <span className="ov65-rk-pos" data-leader={leader || undefined}>{row.rank}</span>
    <span className="ov65-rk-av">
      <SquircleAvatar size={34} hideRing alt={row.playerName} srcCandidates={resolvePlayerAvatarCandidates({ name: row.playerName, photoUrl: row.photoUrl })} />
      <span data-flag className="ov65-rk-flag"><CountryFlag country={row.country} size="sm" className="border-none" /></span>
    </span>
    <span className="ov65-rk-who">
      <b>{row.playerName}{followed ? <i data-followed-star className="ov65-rk-star">★</i> : null}</b>
      {barPct != null ? <span data-points-bar className="ov65-rk-bar"><i data-points-fill data-leader={leader || undefined} style={{ width: `${barPct}%` }} /></span> : null}
    </span>
    {third === 'movement' ? <RankMovement value={row.movement} /> : null}
    {third === 'wins' ? <span data-wins className="ov65-rk-mv">{row.wins == null ? '' : row.wins}</span> : null}
    <span className="ov65-rk-pts">{row.points == null ? '' : fmtPoints(row.points)}</span>
  </button>;
}

/** Brief 65: the card's header row; the lead itself is the section title. */
function ColumnHeader({ third, comparisonDate }: { third: ThirdColumn; comparisonDate: string | null }) {
  const { t } = useTranslation('tourhub');
  return (
    <div data-col-header className="ov65-rk-head ov65-rk-grid" data-third={third ?? 'none'} style={{ whiteSpace: 'nowrap' }}>
      <span>{t('overview.rankings.colHash', { defaultValue: '#' })}</span>
      <span />
      <span>{t('overview.rankings.colPlayer')}</span>
      {third ? <span data-col="third" style={{ textAlign: 'right' }}>{third === 'wins' ? t('overview.rankings.colWins') : t('overview.rankings.colSince', { date: comparisonDate ? sinceLabel(comparisonDate) : '' })}</span> : null}
      <span>{t('overview.rankings.colPts', { defaultValue: 'PTS' })}</span>
    </div>
  );
}

function ClimbCard({ rows, basisDays, comparisonDate, latestDate, onOpen }: {
  rows: RankingsRow[];
  basisDays: number | null;
  comparisonDate: string | null;
  latestDate: string | null;
  onOpen: (playerId: string) => void;
}) {
  const climber = basisDays != null ? pickBiggestClimb(rows) : null;
  const history = useClimberRankHistory(climber?.playerId ?? null, latestDate);
  useOverviewBandReady('climber', overviewQueryReady(history, !!climber?.playerId && !!latestDate));
  if (!climber || climber.movement == null || !climber.playerId) return null;
  const line = sparkline(history.data ?? []);
  return (
    <button type="button" data-climb-card className="ov65-climb" onClick={() => onOpen(climber.playerId as string)}>
      <span style={{ minWidth: 0 }}>
        <span data-eyebrow="world-rankings-1" className="ov65-climb-label" style={{ textTransform: 'uppercase' }}>
          <Trans ns="tourhub" i18nKey="overview.rankings.climbLabel" />
        </span>
        <span className="ov65-climb-line">
          <Trans
            ns="tourhub"
            i18nKey="overview.rankings.climbLine"
            values={{
              name: surnameOf(climber.playerName),
              count: climber.movement,
              ordinal: ordinalEn(climber.rank),
              date: comparisonDate ? sinceLabel(comparisonDate) : '',
            }}
            components={{
              up: <span data-up />,
              m: <span />,
            }}
          />
        </span>
      </span>
      {line ? (
        <svg data-climb-line width={84} height={30} viewBox="0 0 84 30" aria-hidden="true" style={{ marginLeft: 'auto', flex: 'none' }}>
          <polyline points={line.points} fill="none" stroke={CLIMB_GREEN} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={line.last.x} cy={line.last.y} r={3} fill={CLIMB_GREEN} />
        </svg>
      ) : null}
    </button>
  );
}

export function WorldRankings() {
  const navigate = useNavigate();
  const { t } = useTranslation('tourhub');
  const [board, setBoard] = useState<RankingsBoard>('owgr');
  const rankingsQuery = useRankingsBoards(board);
  const { data, isLoading } = rankingsQuery;
  const follows = useTourPlayerFollows();
  const followedIds = [...follows.ids];
  const followed = useFollowedBoardRows(board, followedIds, data?.latestDate ?? null, followedIds.length > 0);

  const allRows = data?.rows ?? [];
  useOverviewBandReady('unused-rankings', overviewQueryReady(rankingsQuery));
  if (!isLoading && allRows.length === 0) return <OverviewReadinessBand id="rankings" hero base={overviewQueryReady(rankingsQuery)} expect={[]} />;
  const rows = allRows.slice(0, 5);
  const basisDays = data?.basisDays ?? null;
  const leaderPoints = rows[0]?.points ?? null;

  const third: ThirdColumn =
    board === 'owgr'
      ? basisDays != null && hasMovement(rows) ? 'movement' : null
      : rows.some((r) => r.wins != null) ? 'wins' : null;

  // Your players: members only (the follows hook returns an empty set for
  // guests, so nothing below ever renders for them).
  const isFollowed = (r: RankingsRow) => r.playerId != null && follows.ids.has(r.playerId);
  const followedRows = followed.data ?? [];
  const topIds = new Set(rows.map((r) => r.playerId));
  const belowFive = followedRows
    .filter((r) => !topIds.has(r.playerId))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map((r) => ({
      ...r,
      movement:
        board === 'owgr' && r.playerId && data?.comparisonRanks
          ? movementFrom(r.rank, data.comparisonRanks[r.playerId] ?? null)
          : null,
    }));
  const followedCount = followedRows.length;

  const openPlayer = (playerId: string) => navigate(`/tourhub/player/${playerId}`);

  return (
<OverviewReadinessBand id="rankings" hero base={overviewQueryReady(rankingsQuery)} expect={board === 'owgr' ? ['climber'] : []}>
    <section data-overview-band="rankings" className="ov65">
      <RankingsLead hybrid sentence={leadSentence(rows, board === 'owgr' ? null : data?.eventsLeft ?? null)} boardName={BOARDS.find(b => b.id === board)?.label ?? t('overview.rankings.sectionEyebrow')} eyebrow={t('overview.rankings.sectionEyebrow')} action={t('overview.rankings.linkLabel')} onAction={() => navigate('/tourhub?tab=players&view=all&lens=stats&stat=world_rank')}>
        <div className="lb63-chips" role="group" aria-label={t('overview.rankings.sectionEyebrow')} data-rankings-chips>
          {BOARDS.map(option => <button key={option.id} type="button" className="lb63-chip" aria-pressed={option.id === board} onClick={() => setBoard(option.id)}><b>{option.label}</b></button>)}
        </div>
      </RankingsLead>
      <div className="ov48-card ov65-rk-card" data-rankings-card>
        <ColumnHeader third={third} comparisonDate={data?.comparisonDate ?? null} />
        {rows.map((row) => (
          <RankingRow
            key={`${row.rank}-${row.playerId ?? row.playerName}`}
            row={row}
            third={third}
            followed={isFollowed(row)}
            leaderPoints={leaderPoints}
            onOpen={row.playerId ? () => openPlayer(row.playerId as string) : undefined}
          />
        ))}
        {belowFive.length > 0 ? (
          <div data-your-players>
            <div className="ov65-rk-group">{t('overview.rankings.yourPlayers')} · {t('overview.rankings.followedCount', { count: followedCount })}</div>
            {belowFive.map((row) => (
              <RankingRow
                key={`mine-${row.rank}-${row.playerId ?? row.playerName}`}
                row={row}
                third={third}
                followed
                leaderPoints={leaderPoints}
                onOpen={row.playerId ? () => openPlayer(row.playerId as string) : undefined}
              />
            ))}
          </div>
        ) : null}
        {board === 'owgr' ? (
          <ClimbCard rows={allRows} basisDays={basisDays} comparisonDate={data?.comparisonDate ?? null} latestDate={data?.latestDate ?? null} onOpen={openPlayer} />
        ) : null}
      </div>
    </section>
    </OverviewReadinessBand>
  );
}
