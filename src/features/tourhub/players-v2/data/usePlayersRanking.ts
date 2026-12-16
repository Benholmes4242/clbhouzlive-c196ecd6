/**
 * usePlayersRanking - the Players ledger source of truth.
 *
 * Per-tour reality (measured against sr_player_statistics + tour_season_rankings):
 *   pga   -> sr_player_statistics (fedex_points DESC), stat label "FEDEX PTS"      [synced]
 *   euro  -> tour_season_rankings (position ASC),      stat label "RTD PTS"        [synced]
 *   lpga  -> tour_season_rankings (position ASC),      stat label "CME PTS"        [synced]
 *   pgad  -> tour_season_rankings (position ASC),      stat label "POINTS"         [synced]
 *
 * The Champions tour is NOT on this page (PlayersTab excludes it from the lens
 * and rejects ?tour=champ), so the hook's parameter type excludes it. Whether
 * Champions belongs here is a product question, not a wiring bug.
 *
 * DB tour_code values, for reference: pga -> 'pga', euro -> 'EURO',
 * lpga -> 'LPGA', pgad -> 'PGAD'.
 *
 * Season is resolved deterministically by (tour_name, year) with a
 * generous limit and a probe: if the current year has no rows, walk
 * back one season.
 */

import { useQuery } from '@tanstack/react-query';
import { currentSeasonYear } from '../../_shared/stats/useLeaderCategories';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import type { TourId } from '../../hooks/useOverviewData';

/** Tours this page can render. Champions is excluded by design. */
export type PlayersTourId = Exclude<TourId, 'champ'>;

export interface RankedRow {
  playerId: string;
  rank: number;
  name: string;
  country: string | null;
  countryCode: string | null;
  photoUrl: string | null;
  tourCode: string | null;
  stat: number | null;
  wins: number | null;
  top10s: number | null;
  eventsPlayed: number | null;
  /** Movement key: player id (PGA) / player_id ?? manual_player_id ?? lower(name). */
  playerKey: string;
  /** Feed name before display normalisation (headshot lookups try it first). */
  rawName: string;
  /** Newest row timestamp (PGA updated_at, other tours scraped_at ?? updated_at). */
  updatedAt: string | null;
  /** PGA season statistics row (Stats lens, hero, stat leaders). Null on other tours. */
  pga: PgaSeasonStats | null;
}

export interface PgaSeasonStats {
  scoring_average: number | null;
  strokes_gained_tee_green: number | null;
  strokes_gained_putting: number | null;
  driving_distance: number | null;
  driving_accuracy: number | null;
  greens_in_reg: number | null;
  sand_saves: number | null;
  putting_average: number | null;
  earnings: number | null;
  top_25s: number | null;
  cuts_made: number | null;
  raw_data: unknown;
}


export interface RankingResult {
  synced: boolean;
  statLabel: string | null;
  rows: RankedRow[];
}

/** Maps tour -> i18n key under `players.statLabel.*`. */
const STAT_LABEL_KEY: Record<PlayersTourId, string> = {
  pga: 'players.statLabel.pga',
  euro: 'players.statLabel.euro',
  lpga: 'players.statLabel.lpga',
  pgad: 'players.statLabel.pgad',
};

/**
 * A ranking of one is a data failure, not a valid state. Below this floor the
 * hook reports unsynced and the page shows its unavailable state rather than
 * rendering "Top 1 by season ranking" as though it were a leaderboard.
 */
const MIN_RANKING_ROWS = 5;

/* Season resolution: currentSeasonYear() in _shared/stats/useLeaderCategories
   is the ONE definition. This file had an identical local copy; it is gone. */

async function resolvePgaSeasonId(raceYear: number | null): Promise<string | null> {
  const year = raceYear ?? currentSeasonYear();
  // Deterministic probe. With a race row the season is exactly the race's
  // (standings and line cards must agree); with no race row, prefer the
  // current year with stats rows, else walk back one season.
  for (const y of raceYear != null ? [raceYear] : [year, year - 1]) {
    const { data, error } = await supabase
      .from('sr_seasons')
      .select('id')
      .eq('tour_name', 'pga')
      .eq('year', y)
      .limit(10);
    if (error) throw error;
    for (const row of data ?? []) {
      const { count, error: cntErr } = await supabase
        .from('sr_player_statistics')
        .select('id', { count: 'exact', head: true })
        .eq('season_id', row.id);
      if (cntErr) throw cntErr;
      if ((count ?? 0) > 0) return row.id;
    }
  }
  return null;
}

// Minimal structural shapes for row casts.

interface PgaStatRow extends PgaSeasonStats {
  player_id: string;
  fedex_points: number | string | null;
  wins: number | null;
  top_10s: number | null;
  events_played: number | null;
  updated_at: string | null;
}

interface PlayerRow {
  id: string;
  full_name: string | null;
  country: string | null;
  country_code: string | null;
  photo_url: string | null;
  tour_codes: string[] | null;
}
interface TourSeasonRankingRow {
  player_id: string | null;
  manual_player_id: string | null;
  player_name: string | null;
  position: number | null;
  points: number | string | null;
  wins: number | null;
  tournaments_played: number | null;
  country: string | null;
  tour_code: string | null;
  scraped_at: string | null;
  updated_at: string | null;
}

import { withoutRetiredOnlyPlayers } from '../../_shared/retiredPlayers';
import { activeTourCodes } from '../../constants/tourMap';

const PLAYER_SELECT = 'id, full_name, country, country_code, photo_url, tour_codes';
const SEASON_RANKING_SELECT =
  'player_id, manual_player_id, player_name, position, points, wins, tournaments_played, country, tour_code, scraped_at, updated_at';

/**
 * @param raceYear the standings season from resolveStandingsSeason. `undefined`
 *   while it resolves (query waits), `null` when no season has points
 *   (currentSeasonYear() with the walk-back fallback), else exact.
 */
export function usePlayersRanking(tour: PlayersTourId, raceYear?: number | null) {
  const { t, i18n } = useTranslation('tourhub');
  const statLabelFor = (id: PlayersTourId): string => t(STAT_LABEL_KEY[id]);
  return useQuery<RankingResult>({
    queryKey: ['players-v2', 'ranking', tour, raceYear ?? currentSeasonYear(), raceYear != null, i18n.language],
    enabled: raceYear !== undefined,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    queryFn: async () => {
      if (tour === 'pga') {
        const seasonId = await resolvePgaSeasonId(raceYear ?? null);
        if (!seasonId) return { synced: false, statLabel: null, rows: [] };
        const { data: stats, error: statsErr } = await supabase
          .from('sr_player_statistics')
          .select(
            // fedex_rank is NOT selected. Measured across both stored seasons it
            // is a per-event finishing position (2025: Fleetwood 1, Henley 2,
            // Scheffler 4 = the Tour Championship result, not the season
            // standing), it ties (T5, T7, T11) and it repeats within a season.
            // Rendering it as the # of a points-ordered list guaranteed
            // disagreement. The # is now the sort position.
            'player_id, fedex_points, wins, top_10s, events_played, scoring_average, strokes_gained_tee_green, strokes_gained_putting, driving_distance, driving_accuracy, greens_in_reg, sand_saves, putting_average, earnings, top_25s, cuts_made, raw_data, updated_at',
          )

          .eq('season_id', seasonId)
          .order('fedex_points', { ascending: false, nullsFirst: false })
          .limit(300);
        if (statsErr) throw statsErr;
        if (!stats?.length) return { synced: false, statLabel: null, rows: [] };
        // A player with no season points has no season ranking. Zero is not a
        // NULL, so the query's nullsFirst:false does not catch it and a
        // zero-point row lands wherever an unstable descending sort puts it -
        // which is how Stefano Mazzoli (0 pts, 5 events) reached the top.
        const statsRows = await withoutRetiredOnlyPlayers((stats as unknown as PgaStatRow[]).filter(
          (s) => s.fedex_points != null && Number(s.fedex_points) > 0,
        ), (s) => s.player_id);
        if (!statsRows.length) return { synced: false, statLabel: null, rows: [] };
        const playerIds = [...new Set(statsRows.map((s) => s.player_id))];
        const { data: players, error: playersErr } = await supabase
          .from('sr_players')
          .select(PLAYER_SELECT)
          .in('id', playerIds);
        if (playersErr) throw playersErr;
        const pmap = new Map(((players ?? []) as unknown as PlayerRow[]).map((p) => [p.id, p]));
        // Points descending is authoritative, so the position IS the rank: the
        // column and the order agree by construction, not by luck.
        const ordered = [...statsRows].sort(
          (a, b) => Number(b.fedex_points) - Number(a.fedex_points),
        );
        const rows: RankedRow[] = ordered.map((s, i) => {
          const p = pmap.get(s.player_id);
          return {
            playerId: s.player_id,
            rank: i + 1,
            name: p?.full_name ?? 'Unknown',
            country: p?.country ?? null,
            countryCode: p?.country_code ?? null,
            photoUrl: p?.photo_url ?? null,
            tourCode: activeTourCodes(p?.tour_codes)[0] ?? 'pga',
            stat: s.fedex_points != null ? Number(s.fedex_points) : null,
            wins: s.wins ?? null,
            top10s: s.top_10s ?? null,
            eventsPlayed: s.events_played ?? null,
            playerKey: s.player_id,
            rawName: p?.full_name ?? 'Unknown',
            updatedAt: s.updated_at ?? null,
            pga: {
              scoring_average: s.scoring_average, strokes_gained_tee_green: s.strokes_gained_tee_green,
              strokes_gained_putting: s.strokes_gained_putting, driving_distance: s.driving_distance,
              driving_accuracy: s.driving_accuracy, greens_in_reg: s.greens_in_reg, sand_saves: s.sand_saves,
              putting_average: s.putting_average, earnings: s.earnings, top_25s: s.top_25s, cuts_made: s.cuts_made,
              raw_data: s.raw_data,
            },
          };
        });

        if (rows.length < MIN_RANKING_ROWS) {
          return { synced: false, statLabel: null, rows: [] };
        }
        return { synced: true, statLabel: statLabelFor('pga'), rows };
      }


      const year = raceYear ?? currentSeasonYear();
      const primary = await supabase
        .from('tour_season_rankings' as never)
        .select(SEASON_RANKING_SELECT)
        .eq('tour_code', tour)
        .eq('season_year', year)
        .order('position', { ascending: true })
        .limit(400);
      if (primary.error) throw primary.error;
      let rankings = (primary.data ?? []) as unknown as TourSeasonRankingRow[];
      if (!rankings.length && raceYear == null) {
        const alt = await supabase
          .from('tour_season_rankings' as never)
          .select(SEASON_RANKING_SELECT)
          .eq('tour_code', tour)
          .eq('season_year', year - 1)
          .order('position', { ascending: true })
          .limit(400);
        if (alt.error) throw alt.error;
        rankings = (alt.data ?? []) as unknown as TourSeasonRankingRow[];
      }
      // Client-side guard mirroring the ingest floor: reject rows that cannot
      // be a player. A null player id with no manual override is not a person,
      // and an 80+ character "name" is prose - the DP World row currently in
      // production is the Race to Dubai eligibility footnote, with the alt text
      // of a flag <img> ("Flag for USA") sitting in country.
      rankings = rankings.filter(
        (r) =>
          !!(r.player_id ?? r.manual_player_id) &&
          (r.player_name ?? '').length <= 80,
      );
      rankings = await withoutRetiredOnlyPlayers(rankings, (r) => r.player_id ?? r.manual_player_id);
      if (!rankings.length) return { synced: false, statLabel: null, rows: [] };
      const playerIds = [
        ...new Set(
          rankings
            .map((r) => (r.player_id ?? r.manual_player_id) as string | null)
            .filter((v): v is string => !!v),
        ),
      ];
      let players: PlayerRow[] = [];
      if (playerIds.length) {
        const { data: pdata, error: playersErr } = await supabase
          .from('sr_players')
          .select(PLAYER_SELECT)
          .in('id', playerIds);
        if (playersErr) throw playersErr;
        players = (pdata ?? []) as unknown as PlayerRow[];
      }
      const pmap = new Map(players.map((p) => [p.id, p]));
      const rows: RankedRow[] = rankings.map((r) => {
        const pid = (r.player_id ?? r.manual_player_id ?? '') as string;
        const p = pid ? pmap.get(pid) : undefined;
        return {
          playerId: pid,
          rank: r.position ?? 0,
          name: p?.full_name ?? r.player_name ?? 'Unknown',
          country: p?.country ?? r.country ?? null,
          countryCode: p?.country_code ?? null,
          photoUrl: p?.photo_url ?? null,
          tourCode: activeTourCodes(p?.tour_codes)[0] ?? tour,
          stat: r.points != null ? Number(r.points) : null,
          wins: r.wins ?? null,
          top10s: null,
          eventsPlayed: r.tournaments_played ?? null,
          playerKey: pid || (r.player_name ?? '').toLowerCase(),
          rawName: r.player_name ?? p?.full_name ?? 'Unknown',
          updatedAt: r.scraped_at ?? r.updated_at ?? null,
          pga: null,
        };

      });
      if (rows.length < MIN_RANKING_ROWS) {
        return { synced: false, statLabel: null, rows: [] };
      }
      return { synced: true, statLabel: statLabelFor(tour), rows };
    },
  });
}
