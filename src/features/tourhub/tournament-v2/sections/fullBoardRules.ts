/**
 * Brief 117 full-board sheet rules. Every input is already owned by the sheet:
 * entries, metadata and BoardTable's today/column derivation. No reads and no
 * second score/name authority. Finished champions retain resolveChampionEntry;
 * team and player captions retain the board's short display forms.
 */
import { resolveBoardEntity, resolveChampionEntry, teamNamesNeedInitials } from '../../_shared/boardEntity';
import { tournamentIsFinished } from '../../_shared/cutDisplay';
import { isDemotedStatus } from '../../_shared/resultStatus';
import { shortenName } from '../../components/overview-v3/HybridHero.utils';
import { leaderSummary } from '../../leaderboard/leaderboardRules';
import { todayFromEntry, type BoardColumns, type BoardEntry, type BoardFieldAverage } from '../../leaderboard/BoardTable';
import type { TournamentMeta } from '../../leaderboard/useTournamentMeta';
import { fmtScore } from '../../utils/fmtScore';
import { dateRange } from '../data/tournamentRules';

export interface FullBoardTile {
  key: 'winner' | 'low-round' | 'field' | 'leader' | 'low-today' | 'field-today';
  label: string;
  value: string;
  caption: string;
  underPar: boolean;
}

export type FullBoardKicker =
  | { kind: 'finished'; text: 'FINAL BOARD'; round: null }
  | { kind: 'live'; text: `LIVE · ROUND ${number}`; round: number }
  | { kind: 'full'; text: 'FULL BOARD'; round: null };

const roundsOf = (entry: BoardEntry): Array<number | null | undefined> => [
  entry.round_1,
  entry.round_2,
  entry.round_3,
  entry.round_4,
];

const mean = (values: number[]): number | null => values.length
  ? values.reduce((sum, value) => sum + value, 0) / values.length
  : null;

/** Signed one-decimal field arithmetic; a rounded zero is E, never −0.0. */
export function formatFieldScore(value: number): string {
  const rounded = Number(value.toFixed(1));
  if (rounded === 0) return 'E';
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)}`;
}

export function fullBoardFinished(meta: Pick<TournamentMeta, 'status' | 'winner_id'>): boolean {
  return !!meta.winner_id || tournamentIsFinished(meta.status);
}

export function fullBoardKicker(
  meta: Pick<TournamentMeta, 'status' | 'winner_id'>,
  columns: Pick<BoardColumns, 'liveRound'>,
): FullBoardKicker {
  if (fullBoardFinished(meta)) return { kind: 'finished', text: 'FINAL BOARD', round: null };
  if (columns.liveRound != null) return { kind: 'live', text: `LIVE · ROUND ${columns.liveRound}`, round: columns.liveRound };
  return { kind: 'full', text: 'FULL BOARD', round: null };
}

export function fullBoardMetaLine(meta: TournamentMeta, playersCount: string): string {
  return [
    meta.venue_name ?? meta.venue_course_name,
    meta.venue_city,
    dateRange(meta.start_date, meta.end_date),
    playersCount,
  ].map(part => part?.trim()).filter(Boolean).join(' · ');
}

/** The Leaderboards page rule: trimmed, case-insensitive full_name containment. */
export function filterFullBoard(entries: BoardEntry[], query: string): BoardEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter(entry => (entry.player?.full_name ?? '').toLowerCase().includes(needle));
}

function shortBoardName(entry: BoardEntry, needsInitials: boolean): string {
  const entity = resolveBoardEntity(entry, needsInitials, 'short');
  if (entity.kind === 'team') return entity.lines.join(' / ');
  return shortenName(entity.lines[0] ?? '');
}

function roundValue(
  entry: BoardEntry,
  round: number,
  currentRound: number | null,
  liveRound: number | null,
): number | null {
  if (round === liveRound) return todayFromEntry(entry, currentRound);
  return roundsOf(entry)[round - 1] ?? null;
}

function roundStatistics(
  entries: BoardEntry[],
  columns: BoardColumns,
  currentRound: number | null,
) {
  const byRound = columns.rounds.map(round => {
    const values = entries.flatMap(entry => {
      const value = roundValue(entry, round, currentRound, columns.liveRound);
      return value == null ? [] : [value];
    });
    return { round, values, mean: mean(values) };
  });
  const played = byRound.filter(item => item.mean != null);
  const hardest = played.reduce<(typeof played)[number] | null>((current, item) => {
    if (current == null || (item.mean as number) > (current.mean as number)) return item;
    return current;
  }, null);
  return { byRound, played, hardest };
}

/** Optional BoardTable row. Fewer than ten scored rows means no average at all. */
export function fullBoardFieldAverage(
  entries: BoardEntry[],
  columns: BoardColumns,
  currentRound: number | null,
): BoardFieldAverage | null {
  const scoredRows = entries.filter(entry => columns.rounds.some(round =>
    roundValue(entry, round, currentRound, columns.liveRound) != null,
  )).length;
  if (scoredRows < 10) return null;
  const stats = roundStatistics(entries, columns, currentRound);
  if (stats.played.length === 0) return null;
  const rounds = stats.byRound.map(item => ({
    round: item.round,
    text: item.mean == null ? null : formatFieldScore(item.mean),
    hardest: item.round === stats.hardest?.round,
  }));
  const total = stats.played.reduce((sum, item) => sum + (item.mean ?? 0), 0);
  return { rounds, totalText: formatFieldScore(total), scoredRows, hardestRound: stats.hardest?.round ?? null };
}

export function fullBoardTiles(
  entries: BoardEntry[],
  meta: TournamentMeta,
  columns: BoardColumns,
): FullBoardTile[] {
  const currentRound = meta.current_round ?? null;
  const stats = roundStatistics(entries, columns, currentRound);
  if (stats.played.length === 0) return [];
  const needsInitials = teamNamesNeedInitials(entries);
  const name = (entry: BoardEntry) => shortBoardName(entry, needsInitials);

  if (fullBoardFinished(meta)) {
    const tiles: FullBoardTile[] = [];
    const winner = resolveChampionEntry(entries, meta);
    if (winner?.score != null) {
      const secondBest = entries
        .filter(entry => entry.id !== winner.id && entry.score != null)
        .reduce<number | null>((best, entry) => best == null || (entry.score as number) < best ? entry.score : best, null);
      const margin = secondBest == null ? null : secondBest - winner.score;
      tiles.push({
        key: 'winner',
        label: 'WINNER',
        value: fmtScore(winner.score),
        caption: `${name(winner)}${margin == null ? '' : margin === 0 ? ', in a playoff' : `, by ${margin}`}`,
        underPar: winner.score < 0,
      });
    }

    const low = Math.min(...stats.played.flatMap(item => item.values));
    const lowEntries = entries.filter(entry => roundsOf(entry).some(value => value === low));
    const lowRounds = stats.played.filter(item => item.values.includes(low)).map(item => `R${item.round}`);
    const lowNames = lowEntries.map(name);
    const lowNameCaption = `${lowNames.slice(0, 2).join(', ')}${lowNames.length > 2 ? ` + ${lowNames.length - 2} more` : ''}`;
    tiles.push({
      key: 'low-round',
      label: 'LOW ROUND',
      value: meta.venue_par == null ? fmtScore(low) : String(meta.venue_par + low),
      caption: `${lowNameCaption}${lowRounds.length ? ` · ${lowRounds.join(', ')}` : ''}`,
      underPar: meta.venue_par == null && low < 0,
    });

    const allValues = stats.played.flatMap(item => item.values);
    const fieldMean = mean(allValues);
    if (fieldMean != null) {
      tiles.push({
        key: 'field',
        label: 'FIELD',
        value: formatFieldScore(fieldMean),
        caption: `per round${stats.hardest ? ` · R${stats.hardest.round} hardest` : ''}`,
        underPar: fieldMean < 0,
      });
    }
    return tiles;
  }

  const isLive = columns.liveRound != null || (meta.status ?? '').toLowerCase() === 'inprogress';
  if (!isLive || currentRound == null) return [];
  const tiles: FullBoardTile[] = [];
  const lead = leaderSummary(entries);
  if (lead?.leader.score != null) {
    tiles.push({
      key: 'leader',
      label: 'LEADER',
      value: fmtScore(lead.leader.score),
      caption: lead.count > 1
        ? `${lead.count} tied`
        : `${name(lead.leader)}${lead.lead == null ? '' : `, ${lead.lead} clear`}`,
      underPar: lead.leader.score < 0,
    });
  }

  const todayEntries = entries.flatMap(entry => {
    const value = todayFromEntry(entry, currentRound);
    return value == null ? [] : [{ entry, value }];
  });
  if (todayEntries.length) {
    const low = Math.min(...todayEntries.map(item => item.value));
    const lowEntries = todayEntries.filter(item => item.value === low);
    const first = lowEntries[0];
    const thru = first.entry.thru;
    const progress = thru == null ? '' : thru >= 18 ? ', F' : `, thru ${thru}`;
    tiles.push({
      key: 'low-today',
      label: 'LOW TODAY',
      value: fmtScore(low),
      caption: lowEntries.length > 1
        ? `${name(first.entry)} + ${lowEntries.length - 1} more`
        : `${name(first.entry)}${progress}`,
      underPar: low < 0,
    });

    const todayMean = mean(todayEntries.map(item => item.value));
    const earlierMeans = stats.byRound
      .filter(item => item.round < currentRound && item.mean != null)
      .map(item => item.mean as number);
    const caption = earlierMeans.length && todayMean != null && earlierMeans.every(value => todayMean > value)
      ? 'hardest round so far'
      : earlierMeans.length && todayMean != null && earlierMeans.every(value => todayMean < value)
        ? 'easiest round so far'
        : 'per player today';
    if (todayMean != null) {
      tiles.push({
        key: 'field-today',
        label: 'FIELD TODAY',
        value: formatFieldScore(todayMean),
        caption,
        underPar: todayMean < 0,
      });
    }
  }
  return tiles;
}

/** Shared THRU predicate's row-level clause, exported for focused rule tests. */
export function thruRowIsOnCourse(entry: BoardEntry, currentRound: number | null): boolean {
  return !isDemotedStatus(entry.status)
    && todayFromEntry(entry, currentRound) != null
    && entry.thru != null
    && entry.thru > 0
    && entry.thru < 18;
}
