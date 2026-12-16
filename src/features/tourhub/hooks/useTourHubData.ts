import { isRetiredOnlyPlayer } from '@/features/tourhub/constants/tourMap';
import { currentSeasonFor } from '../_shared/currentSeason';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { BoardEntry } from '../leaderboard/BoardTable';
// Single definition of which season is current; do not re-derive it here.
import { currentSeasonYear } from '../_shared/stats/useLeaderCategories';

// Major tour code override — Sportradar stores Grand Slams under EURO season
const MAJOR_NAMES_TO_PGA: string[] = [
  'masters tournament',
  'pga championship',
  'u.s. open',
  'the open championship',
];

function isMiscodedMajor(name: string, tourCode: string | null): boolean {
  if (tourCode === 'pga') return false;
  const lower = name.toLowerCase();
  return MAJOR_NAMES_TO_PGA.some(m => lower.includes(m))
    && !lower.includes('senior')
    && !lower.includes('women')
    && !lower.includes('bmw');
}

// Types based on database schema
export interface TourSeason {
  id: string;
  sr_id: string;
  tour_name: string;
  year: number;
  name: string;
}

export interface TourTournament {
  id: string;
  sr_id: string;
  season_id: string;
  name: string;
  status: string;
  start_date: string;
  end_date: string;
  purse: number | null;
  currency: string | null;
  venue_name: string | null;
  venue_city: string | null;
  venue_state: string | null;
  venue_country: string | null;
  venue_course_name: string | null;
  venue_par: number | null;
  venue_yardage: number | null;
  defending_champion: string | null;
  timezone: string | null;
  /** Tour code from sr_seasons.tour_name (e.g. 'pga', 'EURO') */
  tour_code: string | null;
  /** Full tour label from sr_seasons.tour_full_name (e.g. 'PGA Tour') */
  tour_full_name: string | null;
  /** Winner's finishing score (for completed tournaments) */
  winner_score?: number | string | null;
  /**
   * Live-state fields populated by tournament-live-sync during inprogress
   * (some persist on closed events too — see the Phase 1 audit notes for the
   * coverage caveats).
   */
  current_round?: number | null;
  cutline?: number | null;
  projected_cutline?: number | null;
  /**
   * NOTE: winner_id stores the player's sr_id (Sportradar UUID), NOT
   * sr_players.id. To resolve a player from this column you must join via
   * sr_players.sr_id. In practice we derive the winner from the leaderboard
   * (position === 1) instead — see SummaryTab/WinnerCard. Kept in the type
   * for completeness; do not consume directly.
   */
  winner_id?: string | null;
  /**
   * Champion narrative — populated by the prediction pipeline (despite the
   * name, this is forward-looking, not retrospective). Not consumed in
   * Phase 1.
   */
  champion_narrative?: string | null;
}

export interface TourPlayer {
  id: string;
  sr_id: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string;
  birth_date: string | null;
  birth_place: string | null;
  residence: string | null;
  college: string | null;
  college_normalized: string | null;
  turned_pro: number | null;
  country: string | null;
  country_code: string | null;
  photo_url: string | null;
  height: string | null;
  weight: string | null;
  pga_tour_id: string | null;
  handedness: string | null;
  tour_codes: string[] | null;
  /** sr_players.headshot_override — a FILENAME KEY, never a URL. */
  headshot_override?: string | null;
}

// Raw data structure from SportsRadar
interface RawStatistics {
  world_rank?: number;
  points?: number;
  points_rank?: number;
  earnings?: number;
  earnings_rank?: number;
  scoring_avg?: number;
  drive_avg?: number;
  drive_acc?: number;
  gir_pct?: number;
  putt_avg?: number;
  sand_saves_pct?: number;
  scrambling_pct?: number;
  birdies_per_round?: number;
  holes_per_eagle?: number;
  strokes_gained?: number;
  strokes_gained_tee_green?: number;
  strokes_gained_total?: number;
  first_place?: number;
  second_place?: number;
  third_place?: number;
  top_10?: number;
  top_25?: number;
  cuts?: number;
  cuts_made?: number;
  events_played?: number;
  withdrawals?: number;
}

export interface TourPlayerStatistics {
  id: string;
  player_id: string;
  season_id: string;
  // Core stats from columns
  fedex_points: number | null;
  fedex_rank: number | null;
  events_played: number | null;
  cuts_made: number | null;
  wins: number | null;
  top_10s: number | null;
  top_25s: number | null;
  scoring_average: number | null;
  driving_distance: number | null;
  driving_accuracy: number | null;
  greens_in_reg: number | null;
  putting_average: number | null;
  sand_saves: number | null;
  holes_per_eagle: number | null;
  holes_proximity_avg: string | null;
  total_driving: number | null;
  // Extracted from raw_data
  world_rank: number | null;
  earnings: number | null;
  earnings_rank: number | null;
  scrambling: number | null;
  birdies_per_round: number | null;
  strokes_gained_total: number | null;
  strokes_gained_tee_green: number | null;
  strokes_gained: number | null;
  // From the sr_player_statistics COLUMN, never raw_data (raw_data.strokes_gained
  // is null on all 220 live 2026 PGA rows). Measured 2026-09-20: 220/220 populated.
  strokes_gained_putting: number | null;
  // Season the figures belong to, so a caller can assert value and rank agree.
  season_year?: number | null;
  // Joined player data
  player?: TourPlayer;
}

// Hook: Get current/latest season
// Priority: Season with tournaments that have data (not empty)
export function useTourSeason() {
  return useQuery({
    queryKey: ['tourhub', 'season'],
    queryFn: async () => {
      // Get current year (2026)
      const currentYear = new Date().getFullYear();
      
      // First: Find PGA season for current year that HAS tournaments
      const { data: pgaSeasonWithTournaments } = await supabase
        .from('sr_seasons')
        .select(`
          *,
          tournaments:sr_tournaments(id)
        `)
        .or('tour_name.eq.pga,tour_name.ilike.%PGA%')
        .eq('year', currentYear)
        .order('year', { ascending: false });
      
      // Find the season with most tournaments
      if (pgaSeasonWithTournaments && pgaSeasonWithTournaments.length > 0) {
        const seasonsWithData = pgaSeasonWithTournaments
          .filter(s => s.tournaments && s.tournaments.length > 0)
          .sort((a, b) => (b.tournaments?.length || 0) - (a.tournaments?.length || 0));
        
        if (seasonsWithData.length > 0) {
          const best = seasonsWithData[0];
          console.log('[useTourSeason] Using PGA season with tournaments:', best.name, '- count:', best.tournaments?.length);
          // Remove tournaments from returned data
          const { tournaments: _, ...seasonData } = best;
          return seasonData as TourSeason;
        }
      }
      
      // Fallback: Check for any season with player statistics
      const { data: statsSeasons } = await supabase
        .from('sr_player_statistics')
        .select('season_id')
        .limit(1);
      
      if (statsSeasons && statsSeasons.length > 0) {
        const { data: seasonWithStats, error } = await supabase
          .from('sr_seasons')
          .select('*')
          .eq('id', statsSeasons[0].season_id)
          .single();
        
        if (!error && seasonWithStats) {
          console.log('[useTourSeason] Using season with player stats:', seasonWithStats.name);
          return seasonWithStats as TourSeason;
        }
      }
      
      // Final fallback: the current PGA season by date (never the newest year).
      const current = await currentSeasonFor('pga');
      if (!current) return null;
      const { data, error } = await supabase
        .from('sr_seasons')
        .select('*')
        .eq('id', current.id)
        .single();
      
      if (error) {
        console.error('Error fetching season:', error);
        return null;
      }
      console.log('[useTourSeason] Using fallback season:', data.name);
      return data as TourSeason;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook: Get all tournaments for a season (or all if no seasonId)
interface UseTourTournamentsOptions {
  refetchInterval?: number | false;
}

export function useTourTournaments(seasonId?: string, options?: UseTourTournamentsOptions) {
  return useQuery({
    queryKey: ['tourhub', 'tournaments', seasonId || 'all'],
    queryFn: async () => {
      // Get tournaments with season join for tour info
      let query = supabase
        .from('sr_tournaments')
        .select('*, season:sr_seasons(tour_name, tour_full_name)')
        // BRIEF_TEAM_EVENTS — generic fetch behind leaderboard/board surfaces.
        // Stroke and team carry to-par boards; cups/match do not.
        .in('event_type', ['stroke', 'team'])
        .order('start_date', { ascending: true });
      
      // Only filter by season if explicitly provided AND we want season-specific
      // For the Overview/Golf Universe, we want all tournaments
      if (seasonId) {
        // Get tournaments from this season OR any tournaments with matching year
        const { data: seasonData } = await supabase
          .from('sr_seasons')
          .select('year')
          .eq('id', seasonId)
          .single();
        
        if (seasonData?.year) {
          // Get all seasons for this year
          const { data: yearSeasons } = await supabase
            .from('sr_seasons')
            .select('id')
            .eq('year', seasonData.year);
          
          if (yearSeasons && yearSeasons.length > 0) {
            const seasonIds = yearSeasons.map(s => s.id);
            query = query.in('season_id', seasonIds);
          } else {
            query = query.eq('season_id', seasonId);
          }
        } else {
          query = query.eq('season_id', seasonId);
        }
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('Error fetching tournaments:', error);
        return [];
      }
      console.log('[useTourTournaments] Loaded tournaments:', data?.length || 0);
      
      // Enrich tournaments with tour info from joined season
      // Apply major tour code override for miscoded Grand Slams
      return (data || []).map((t: any) => {
        const rawTourCode = t.season?.tour_name || null;
        const rawTourFullName = t.season?.tour_full_name || null;
        const tourCode = isMiscodedMajor(t.name, rawTourCode) ? 'pga' : rawTourCode;
        const tourFullName = isMiscodedMajor(t.name, rawTourCode) ? 'PGA Tour' : rawTourFullName;
        return {
          ...t,
          tour_code: tourCode,
          tour_full_name: tourFullName,
          season: undefined,
        };
      }) as TourTournament[];
    },
    enabled: true,
    staleTime: 5 * 60 * 1000,
    refetchInterval: options?.refetchInterval,
  });
}

// Hook: Get single tournament
export function useTourTournament(tournamentId: string) {
  return useQuery({
    queryKey: ['tourhub', 'tournament', tournamentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sr_tournaments')
        .select('*, season:sr_seasons(tour_name, tour_full_name)')
        // BRIEF_TEAM_EVENTS — see the list query above.
        .in('event_type', ['stroke', 'team'])
        .eq('id', tournamentId)
        .single();
      
      if (error) {
        console.error('Error fetching tournament:', error);
        return null;
      }
      const t = data as any;
      const rawTourCode = t.season?.tour_name || null;
      const tourCode = isMiscodedMajor(t.name, rawTourCode) ? 'pga' : rawTourCode;
      const tourFullName = isMiscodedMajor(t.name, rawTourCode) ? 'PGA Tour' : (t.season?.tour_full_name || null);
      return {
        ...t,
        tour_code: tourCode,
        tour_full_name: tourFullName,
        season: undefined,
      } as TourTournament;
    },
    enabled: !!tournamentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get all players
export function useTourPlayers(search?: string) {
  return useQuery({
    queryKey: ['tourhub', 'players', search],
    queryFn: async () => {
      const columns = 'id, sr_id, first_name, last_name, full_name, birth_date, birth_place, residence, college, college_normalized, turned_pro, country, country_code, photo_url, height, weight, pga_tour_id, handedness, tour_codes';
      const allPlayers: TourPlayer[] = [];
      const batchSize = 1000;
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        let query = supabase
          .from('sr_players')
          .select(columns)
          .order('full_name', { ascending: true })
          .range(offset, offset + batchSize - 1);

        if (search && search.length >= 2) {
          query = query.ilike('full_name', `%${search}%`);
        }

        const { data, error } = await query;

        if (error) {
          console.error('Error fetching players:', error);
          return allPlayers.filter(p => !isRetiredOnlyPlayer(p.tour_codes));
        }

        if (data && data.length > 0) {
          allPlayers.push(...(data as TourPlayer[]));
          offset += batchSize;
          hasMore = data.length === batchSize;
        } else {
          hasMore = false;
        }
      }

      console.log('[useTourPlayers] total rows returned:', allPlayers.length);
      // Brief 212: a player whose only tour is retired is not listed or searchable.
      return allPlayers.filter(p => !isRetiredOnlyPlayer(p.tour_codes));
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
    placeholderData: (prev: any) => prev,
  });
}

// Hook: Get single player
export function useTourPlayer(playerId: string) {
  return useQuery({
    queryKey: ['tourhub', 'player', playerId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sr_players')
        .select('*')
        .eq('id', playerId)
        .single();
      
      if (error) throw error;
      return data as TourPlayer;
    },
    enabled: !!playerId,
    staleTime: 5 * 60 * 1000,
  });
}

// Helper: Extract and transform raw_data statistics
function extractRawStats(rawData: { statistics?: RawStatistics } | null): Partial<TourPlayerStatistics> {
  if (!rawData?.statistics) return {};
  
  const stats = rawData.statistics;
  return {
    world_rank: stats.world_rank && stats.world_rank > 0 ? stats.world_rank : null,
    earnings: stats.earnings ?? null,
    earnings_rank: stats.earnings_rank ?? null,
    scrambling: stats.scrambling_pct ?? null,
    birdies_per_round: stats.birdies_per_round ?? null,
    strokes_gained_total: stats.strokes_gained_total ?? null,
    strokes_gained_tee_green: stats.strokes_gained_tee_green ?? null,
    strokes_gained: stats.strokes_gained ?? null,
    // Fill in missing column data from raw
    scoring_average: stats.scoring_avg ?? null,
    driving_distance: stats.drive_avg ?? null,
    driving_accuracy: stats.drive_acc ?? null,
    greens_in_reg: stats.gir_pct ?? null,
    putting_average: stats.putt_avg ?? null,
    sand_saves: stats.sand_saves_pct ?? null,
    top_10s: stats.top_10 ?? null,
    top_25s: stats.top_25 ?? null,
    wins: stats.first_place ?? null,
    fedex_points: stats.points ?? null,
    fedex_rank: stats.points_rank ?? null,
  };
}

// Hook: Get player statistics with player info joined
// Includes season fallback: if requested season has 0 rows, uses most recent season with data
export function useTourPlayerStatistics(seasonId?: string) {
  return useQuery({
    queryKey: ['tourhub', 'player-statistics', seasonId],
    queryFn: async () => {
      // First get statistics for the requested season
      let query = supabase
        .from('sr_player_statistics')
        .select('*');
      
      if (seasonId) {
        query = query.eq('season_id', seasonId);
      }
      
      let { data: stats, error: statsError } = await query;
      
      if (statsError) {
        console.error('Error fetching player statistics:', statsError);
        return [];
      }
      
      // Season fallback: if 0 rows for requested season, find most recent season with data
      if ((!stats || stats.length === 0) && seasonId) {
        console.log('[useTourPlayerStatistics] No stats for season', seasonId, '— trying fallback');
        const { data: fallbackRow } = await supabase
          .from('sr_player_statistics')
          .select('season_id')
          .order('updated_at', { ascending: false })
          .limit(1);
        
        if (fallbackRow?.length && fallbackRow[0].season_id !== seasonId) {
          const fallbackSeasonId = fallbackRow[0].season_id;
          console.log('[useTourPlayerStatistics] Falling back to season', fallbackSeasonId);
          const { data: fallbackStats, error: fallbackError } = await supabase
            .from('sr_player_statistics')
            .select('*')
            .eq('season_id', fallbackSeasonId);
          
          if (!fallbackError && fallbackStats?.length) {
            stats = fallbackStats;
          }
        }
      }
      
      if (!stats || stats.length === 0) return [];
      
      // Get player IDs
      const playerIds = [...new Set(stats.map(s => s.player_id))];
      
      // Fetch players
      const { data: players, error: playersError } = await supabase
        .from('sr_players')
        .select('*')
        .in('id', playerIds);
      
      if (playersError) {
        console.error('Error fetching players for stats:', playersError);
      }
      
      // Join player data and extract raw stats
      const playerMap = new Map(players?.map(p => [p.id, p]) || []);
      const enrichedStats = stats.map(stat => {
        const rawExtracted = extractRawStats(stat.raw_data as { statistics?: RawStatistics } | null);
        
        return {
          ...stat,
          // Use column data first, fall back to raw_data
          fedex_points: stat.fedex_points ?? rawExtracted.fedex_points ?? null,
          fedex_rank: stat.fedex_rank ?? rawExtracted.fedex_rank ?? null,
          wins: stat.wins ?? rawExtracted.wins ?? null,
          top_10s: stat.top_10s ?? rawExtracted.top_10s ?? null,
          top_25s: stat.top_25s ?? rawExtracted.top_25s ?? null,
          scoring_average: stat.scoring_average ?? rawExtracted.scoring_average ?? null,
          driving_distance: stat.driving_distance ?? rawExtracted.driving_distance ?? null,
          driving_accuracy: stat.driving_accuracy ?? rawExtracted.driving_accuracy ?? null,
          greens_in_reg: stat.greens_in_reg ?? rawExtracted.greens_in_reg ?? null,
          putting_average: stat.putting_average ?? rawExtracted.putting_average ?? null,
          sand_saves: stat.sand_saves ?? rawExtracted.sand_saves ?? null,
          // Always from raw
          world_rank: rawExtracted.world_rank ?? null,
          earnings: rawExtracted.earnings ?? null,
          earnings_rank: rawExtracted.earnings_rank ?? null,
          scrambling: rawExtracted.scrambling ?? null,
          birdies_per_round: rawExtracted.birdies_per_round ?? null,
          strokes_gained_total: rawExtracted.strokes_gained_total ?? null,
          strokes_gained_tee_green: rawExtracted.strokes_gained_tee_green ?? null,
          strokes_gained: rawExtracted.strokes_gained ?? null,
          // Column, not raw_data.
          strokes_gained_putting: stat.strokes_gained_putting ?? null,
          player: playerMap.get(stat.player_id),
        } as TourPlayerStatistics;
      });
      
      // Debug: log stats before sorting
      const withWorldRank = enrichedStats.filter(s => s.world_rank && s.world_rank > 0);
      const withWins = enrichedStats.filter(s => s.wins && s.wins > 0);
      const withFedexRank = enrichedStats.filter(s => s.fedex_rank && s.fedex_rank > 0);
      console.log('[useTourPlayerStatistics] Data summary:', {
        totalStats: enrichedStats.length,
        withWorldRank: withWorldRank.length,
        withWins: withWins.length,
        withFedexRank: withFedexRank.length,
        sampleRanked: withWorldRank.slice(0, 5).map(s => ({
          playerName: s.player?.full_name,
          playerId: s.player_id,
          worldRank: s.world_rank,
          wins: s.wins,
          fedexRank: s.fedex_rank,
        })),
      });
      
      // Sort by world_rank (properly handling 0/null as unranked)
      return enrichedStats.sort((a, b) => {
        const aRank = a.world_rank && a.world_rank > 0 ? a.world_rank : Infinity;
        const bRank = b.world_rank && b.world_rank > 0 ? b.world_rank : Infinity;
        if (aRank !== bRank) return aRank - bRank;
        // Secondary sort by fedex_rank
        const aFedex = a.fedex_rank && a.fedex_rank > 0 ? a.fedex_rank : Infinity;
        const bFedex = b.fedex_rank && b.fedex_rank > 0 ? b.fedex_rank : Infinity;
        if (aFedex !== bFedex) return aFedex - bFedex;
        // Tertiary sort by events played
        return (b.events_played || 0) - (a.events_played || 0);
      });
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Check if tables have data (for empty state handling)
export function useTourHubDataStatus() {
  return useQuery({
    queryKey: ['tourhub', 'data-status'],
    queryFn: async () => {
      const [tournaments, players, playerStats, leaderboards, teeTimes, holeStats, summaries] = await Promise.all([
        supabase.from('sr_tournaments').select('id', { count: 'exact', head: true }),
        supabase.from('sr_players').select('id', { count: 'exact', head: true }),
        supabase.from('sr_player_statistics').select('id', { count: 'exact', head: true }),
        supabase.from('sr_leaderboards').select('id', { count: 'exact', head: true }),
        supabase.from('sr_tee_times').select('id', { count: 'exact', head: true }),
        supabase.from('sr_hole_statistics').select('id', { count: 'exact', head: true }),
        supabase.from('sr_tournament_summaries').select('id', { count: 'exact', head: true }),
      ]);
      
      return {
        tournaments: tournaments.count || 0,
        players: players.count || 0,
        playerStats: playerStats.count || 0,
        leaderboards: leaderboards.count || 0,
        teeTimes: teeTimes.count || 0,
        holeStats: holeStats.count || 0,
        summaries: summaries.count || 0,
      };
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get leaderboard for a tournament (empty state aware)
// Returns rows joined with both player and team — consumers should use
// resolveLeaderboardEntity to get a uniform entity object.
export function useTourLeaderboard(tournamentId: string) {
  return useQuery<BoardEntry[]>({
    queryKey: ['tourhub', 'leaderboard', tournamentId],
    queryFn: async (): Promise<BoardEntry[]> => {
      const { data, error } = await supabase
        .from('sr_leaderboards')
        .select(`
          *,
          player:sr_players!sr_leaderboards_player_id_fkey(*),
          team:sr_teams!sr_leaderboards_team_id_fkey(
            id, sr_id, display_name, abbr_name, country,
            members:sr_team_players(
              position_in_team,
              player:sr_players!sr_team_players_player_id_fkey(
                id, sr_id, first_name, last_name, full_name, photo_url, country
              )
            )
          )
        `)
        .eq('tournament_id', tournamentId)
        .order('position', { ascending: true });

      if (error) throw error;
      return (data ?? []) as unknown as BoardEntry[];
    },
    enabled: !!tournamentId,
    staleTime: 30_000,             // 30s — matches sync interval
    refetchInterval: false,        // No polling — Realtime pushes updates
    refetchOnWindowFocus: true,
  });
}

// Hook: Get tee times for a tournament (empty state aware)
export function useTourTeeTimes(tournamentId: string) {
  return useQuery({
    queryKey: ['tourhub', 'tee-times', tournamentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sr_tee_times')
        .select('*')
        .eq('tournament_id', tournamentId)
        .order('round_number', { ascending: true });
      
      if (error) {
        console.error('Error fetching tee times:', error);
        return [];
      }
      return data || [];
    },
    enabled: !!tournamentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get hole statistics for a tournament (empty state aware)
export function useTourHoleStats(tournamentId: string) {
  return useQuery({
    queryKey: ['tourhub', 'hole-stats', tournamentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sr_hole_statistics')
        .select('*')
        .eq('tournament_id', tournamentId)
        .order('hole_number', { ascending: true });
      
      if (error) {
        console.error('Error fetching hole statistics:', error);
        return [];
      }
      return data || [];
    },
    enabled: !!tournamentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get tournament summary (empty state aware)
export function useTourTournamentSummary(tournamentId: string) {
  return useQuery({
    queryKey: ['tourhub', 'tournament-summary', tournamentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sr_tournament_summaries')
        .select('*')
        .eq('tournament_id', tournamentId)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching tournament summary:', error);
        return null;
      }
      return data || null;
    },
    enabled: !!tournamentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get enriched tee times with player details
export function useTourTeeTimesEnriched(tournamentId: string, roundNumber?: number) {
  return useQuery({
    queryKey: ['tourhub', 'tee-times-enriched', tournamentId, roundNumber],
    queryFn: async () => {
      let query = supabase
        .from('sr_tee_times')
        .select(`
          *,
          players:sr_tee_time_players(
            *,
            player:sr_players(id, full_name, country, country_code, photo_url)
          )
        `)
        .eq('tournament_id', tournamentId)
        .order('tee_time', { ascending: true });
      
      if (roundNumber) {
        query = query.eq('round_number', roundNumber);
      }
      
      const { data, error } = await query;
      if (error) {
        console.error('Error fetching enriched tee times:', error);
        return [];
      }
      return data || [];
    },
    enabled: !!tournamentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get tournament scoring stats aggregated from scorecards
export function useTournamentScoringStats(tournamentId: string) {
  return useQuery({
    queryKey: ['tourhub', 'scoring-stats', tournamentId],
    queryFn: async () => {
      // Get scorecards with round summaries (hole_number = 1 has round totals)
      const { data: scorecards, error } = await supabase
        .from('sr_scorecards')
        .select('*')
        .eq('tournament_id', tournamentId)
        .eq('hole_number', 1)
        .not('round_score', 'is', null);
      
      if (error) {
        console.error('Error fetching scoring stats:', error);
        return null;
      }
      
      if (!scorecards || scorecards.length === 0) return null;
      
      // Aggregate by round
      const roundStats = new Map<number, { scores: number[]; birdies: number; eagles: number; bogeys: number; doubleBogeys: number; pars: number }>();
      
      for (const card of scorecards) {
        if (!card.round_number || card.round_score === null) continue;
        
        const existing = roundStats.get(card.round_number) || { scores: [], birdies: 0, eagles: 0, bogeys: 0, doubleBogeys: 0, pars: 0 };
        existing.scores.push(card.round_score);
        existing.birdies += card.birdies || 0;
        existing.eagles += card.eagles || 0;
        existing.bogeys += card.bogeys || 0;
        existing.doubleBogeys += card.double_bogeys || 0;
        existing.pars += card.pars || 0;
        roundStats.set(card.round_number, existing);
      }
      
      const rounds = Array.from(roundStats.entries()).map(([round, stats]) => ({
        round,
        lowScore: Math.min(...stats.scores),
        avgScore: stats.scores.reduce((a, b) => a + b, 0) / stats.scores.length,
        playerCount: stats.scores.length,
        totalBirdies: stats.birdies,
        totalEagles: stats.eagles,
        totalBogeys: stats.bogeys,
        totalDoubleBogeys: stats.doubleBogeys,
        totalPars: stats.pars,
      })).sort((a, b) => a.round - b.round);
      
      const totalBirdies = rounds.reduce((a, r) => a + r.totalBirdies, 0);
      const totalEagles = rounds.reduce((a, r) => a + r.totalEagles, 0);
      const totalBogeys = rounds.reduce((a, r) => a + r.totalBogeys, 0);
      const totalDoubleBogeys = rounds.reduce((a, r) => a + r.totalDoubleBogeys, 0);
      const totalPars = rounds.reduce((a, r) => a + r.totalPars, 0);
      
      return {
        rounds,
        totals: { birdies: totalBirdies, eagles: totalEagles, bogeys: totalBogeys, doubleBogeys: totalDoubleBogeys, pars: totalPars },
      };
    },
    enabled: !!tournamentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook: Get single player's statistics for the CURRENT season only.
//
// SEASON FILTER (2026-09-20): this read used to order by created_at and take one
// row with no season filter, so it returned the most recently INSERTED row - a
// prior season's figures for the 56 of 276 players with no current-season row,
// shown under a heading that says "the season" and with no ranks beside them
// (rankMaps IS season-filtered). Insertion order and season order are
// independent, so created_at is wrong in every case.
//
// There is deliberately NO fallback to an earlier season: null is correct and
// the page already renders the no-stats shape (no headline figure, counting row
// derived from results, Against the field hidden). currentSeasonYear() from
// _shared/stats/useLeaderCategories is the single definition of which season is current.
export function useSinglePlayerStatistics(playerId: string | undefined) {
  const seasonYear = currentSeasonYear();
  return useQuery({
    // Season is part of the key so a rollover cannot serve a cached prior-season row.
    queryKey: ['tourhub', 'single-player-statistics', playerId, seasonYear],
    queryFn: async () => {
      if (!playerId) return null;

      const { data, error } = await supabase
        .from('sr_player_statistics')
        .select('*, sr_seasons!inner(year)')
        .eq('player_id', playerId)
        .eq('sr_seasons.year', seasonYear)
        .order('year', { referencedTable: 'sr_seasons', ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (!data) return null;
      
      
      // Extract raw stats same way as bulk hook
      const rawExtracted = extractRawStats(data.raw_data as { statistics?: RawStatistics } | null);
      
      return {
        ...data,
        fedex_points: data.fedex_points ?? rawExtracted.fedex_points ?? null,
        fedex_rank: data.fedex_rank ?? rawExtracted.fedex_rank ?? null,
        wins: data.wins ?? rawExtracted.wins ?? null,
        top_10s: data.top_10s ?? rawExtracted.top_10s ?? null,
        top_25s: data.top_25s ?? rawExtracted.top_25s ?? null,
        scoring_average: data.scoring_average ?? rawExtracted.scoring_average ?? null,
        driving_distance: data.driving_distance ?? rawExtracted.driving_distance ?? null,
        driving_accuracy: data.driving_accuracy ?? rawExtracted.driving_accuracy ?? null,
        greens_in_reg: data.greens_in_reg ?? rawExtracted.greens_in_reg ?? null,
        putting_average: data.putting_average ?? rawExtracted.putting_average ?? null,
        sand_saves: data.sand_saves ?? rawExtracted.sand_saves ?? null,
        world_rank: rawExtracted.world_rank ?? null,
        earnings: rawExtracted.earnings ?? null,
        earnings_rank: rawExtracted.earnings_rank ?? null,
        scrambling: rawExtracted.scrambling ?? null,
        birdies_per_round: rawExtracted.birdies_per_round ?? null,
        strokes_gained_total: rawExtracted.strokes_gained_total ?? null,
        strokes_gained_tee_green: rawExtracted.strokes_gained_tee_green ?? null,
        strokes_gained: rawExtracted.strokes_gained ?? null,
        // Column, not raw_data.
        strokes_gained_putting: data.strokes_gained_putting ?? null,
        // Always the current season by construction; carried so callers can assert.
        season_year: seasonYear,
      } as TourPlayerStatistics;
    },
    enabled: !!playerId,
    staleTime: 5 * 60 * 1000,
  });
}
