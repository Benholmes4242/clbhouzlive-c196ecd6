/** Scorecard pull for one tour event. Every feed hole and its round aggregates
 * travel in ONE diffed upsert pipeline, with no aggregate update second pass. */
import { ensurePlayerIds } from '../_shared/playerBatch.ts';
import { readAllRows, writeChangedRows, type SyncRow, type WriteCounts } from '../_shared/rowDiff.ts';

export interface ScorecardDeps {
  fetchJson: (url: string, description: string) => Promise<any>;
  baseUrl: (tour: string) => string;
}

export function scorecardRows(tournamentId: string, playerId: string, round: number, holes: any[]) {
  return holes.map((hole: any) => {
    const played = typeof hole.strokes === 'number' && hole.strokes > 0;
    return {
      tournament_id: tournamentId,
      player_id: playerId,
      round_number: round,
      hole_number: hole.number,
      strokes: played ? hole.strokes : null,
      par: hole.par,
      score_to_par: played ? hole.strokes - (hole.par || 0) : null,
      raw_data: hole,
    };
  });
}

const SCORECARD_COLUMNS = [
  'tournament_id', 'player_id', 'round_number', 'hole_number', 'strokes', 'par', 'score_to_par', 'raw_data',
  'round_score', 'round_strokes', 'thru', 'birdies', 'bogeys', 'eagles', 'pars', 'double_bogeys',
  'holes_in_one', 'other_scores', 'starting_hole',
];

export function scorecardRoundStats(playerEntry: any) {
  const stats = playerEntry.statistics || {};
  const hasRoundData = playerEntry.score !== undefined || playerEntry.strokes !== undefined ||
    playerEntry.birdies !== undefined || stats.birdies !== undefined;
  if (!hasRoundData) return null;
  return {
    round_score: playerEntry.score ?? stats.score ?? null,
    round_strokes: playerEntry.strokes ?? stats.strokes ?? null,
    thru: playerEntry.thru ?? stats.thru ?? null,
    birdies: playerEntry.birdies ?? stats.birdies ?? null,
    bogeys: playerEntry.bogeys ?? stats.bogeys ?? null,
    eagles: playerEntry.eagles ?? stats.eagles ?? null,
    pars: playerEntry.pars ?? stats.pars ?? null,
    double_bogeys: playerEntry.double_bogeys ?? stats.double_bogeys ?? null,
    holes_in_one: playerEntry.holes_in_one ?? stats.holes_in_one ?? null,
    other_scores: playerEntry.other_scores ?? stats.other_scores ?? null,
    starting_hole: playerEntry.starting_hole ?? stats.starting_hole ?? null,
  };
}

/** Aggregates belong only on hole 1. If the feed has no hole 1, retain and
 * update an existing hole-1 row; never invent one where none exists. */
export function mergeScorecardPayload(
  tournamentId: string, playerId: string, round: number, holes: any[], playerEntry: any,
  current: readonly SyncRow[],
) {
  const rows = scorecardRows(tournamentId, playerId, round, holes) as SyncRow[];
  const stats = scorecardRoundStats(playerEntry);
  if (stats) {
    const holeOne = rows.find(row => row.hole_number === 1);
    if (holeOne) Object.assign(holeOne, stats);
    else {
      const stored = current.find(row => row.player_id === playerId && row.round_number === round && row.hole_number === 1);
      if (stored) rows.push({ ...stored, ...stats });
    }
  }
  return rows;
}

export async function syncScorecardsWith(
  supabase: any,
  deps: ScorecardDeps,
  tour: string,
  year: number,
  tournamentSrId: string,
  roundType: string = 'rounds',
  roundNumber?: number,
) {
  if (!tournamentSrId) return { records: 0, message: 'Tournament ID required', debug: { error: 'missing_tournament_id' } };
  const { data: tournament } = await supabase.from('sr_tournaments').select('id').eq('sr_id', tournamentSrId).maybeSingle();
  if (!tournament) return { records: 0, message: 'Tournament not found in database', debug: { tournamentSrId } };

  let totalRecords = 0;
  const roundsToFetch = roundNumber ? [roundNumber] : [1, 2, 3, 4];
  const debugInfo: any[] = [];
  const writeInfo: WriteCounts[] = [];

  for (const round of roundsToFetch) {
    const roundPadded = String(round).padStart(2, '0');
    const url = `${deps.baseUrl(tour)}/${year}/tournaments/${tournamentSrId}/${roundType}/${roundPadded}/scores.json`;
    try {
      const data = await deps.fetchJson(url, `Scorecards R${round}`);
      debugInfo.push({ round, url, status: 'success' });
      const players = data.players || data.round?.players || [];
      const candidates = players.map((entry: any) => entry.player || entry).filter((p: any) => p.id).map((p: any) => ({
        sr_id: p.id,
        first_name: p.first_name,
        last_name: p.last_name,
        full_name: `${p.first_name || ''} ${p.last_name || ''}`.trim(),
        raw_data: p,
      }));
      const playerIds = await ensurePlayerIds(supabase, candidates);
      const current = await readAllRows((from, to) => supabase.from('sr_scorecards')
        .select(SCORECARD_COLUMNS.join(',')).eq('tournament_id', tournament.id).eq('round_number', round)
        .order('player_id', { ascending: true }).order('hole_number', { ascending: true }).range(from, to), `Scorecards R${round}`);

      // Group compatible wire shapes so omitted aggregate columns keep their
      // former meaning instead of becoming accidental null updates.
      const groups = new Map<string, { rows: SyncRow[]; countable: boolean }>();
      for (const playerEntry of players) {
        const player = playerEntry.player || playerEntry;
        const playerId = playerIds.get(player.id);
        if (!playerId) continue;
        const holes = playerEntry.scores || playerEntry.holes || [];
        const feedRows = mergeScorecardPayload(tournament.id, playerId, round, holes, playerEntry, current ?? []);
        const stats = scorecardRoundStats(playerEntry);
        if (stats) console.log(`[Scorecards] Round ${round} stats for ${player.first_name} ${player.last_name}: birdies=${stats.birdies}, eagles=${stats.eagles}, score=${stats.round_score}`);
        for (const row of feedRows) {
          const fromFeed = holes.some((hole: any) => hole.number === row.hole_number);
          const shape = `${Object.keys(row).sort().join(',')}|${fromFeed}`;
          const group: { rows: SyncRow[]; countable: boolean } = groups.get(shape) ?? { rows: [] as SyncRow[], countable: fromFeed };
          group.rows.push(row);
          groups.set(shape, group);
        }
      }

      const totals: WriteCounts = { considered: 0, written: 0, skipped: 0, failed: 0 };
      for (const group of groups.values()) {
        const counts = await writeChangedRows({
          rows: group.rows, current, keys: ['tournament_id', 'player_id', 'round_number', 'hole_number'],
          label: `Scorecards R${round}`,
          upsert: rows => supabase.from('sr_scorecards').upsert(rows, { onConflict: 'tournament_id,player_id,round_number,hole_number' }),
        });
        totals.considered += counts.considered;
        totals.written += counts.written;
        totals.skipped += counts.skipped;
        totals.failed += counts.failed;
        if (group.countable) totalRecords += counts.considered - counts.failed;
      }
      writeInfo.push(totals);
      console.log(`[Scorecards R${round}] rows_considered=${totals.considered} rows_written=${totals.written} rows_skipped=${totals.skipped} rows_failed=${totals.failed}`);
    } catch (e: any) {
      debugInfo.push({ round, url, status: 'error', error: e.message });
      console.log(`Round ${round} scorecards not available: ${e.message}`);
    }
  }

  return {
    records: totalRecords,
    message: `Synced ${totalRecords} scorecard entries`,
    debug: { rounds: debugInfo, writes: { sr_scorecards: writeInfo } },
  };
}
