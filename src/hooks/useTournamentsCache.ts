/**
 * useTournamentsCache — Single shared cache for sr_tournaments data.
 * 
 * Replaces 13–18 independent sr_tournaments queries with 3 parallel queries.
 * Consumer hooks read from this cache via select transforms.
 * 
 * Coverage:
 * - Live/starting-soon tournaments
 * - Recently completed (last 21 days — wide enough for the hero's 14-day cap)
 * - Upcoming (next 14 days, limit 20)
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  COMPLETED_BUCKET_DAYS,
  UPCOMING_WINDOW_DAYS,
} from '@/features/tourhub/components/overview-v3/HybridHero.utils';

// Union of all fields needed by any consumer hook
const CACHE_SELECT = `
  id, name, status, event_type, start_date, end_date, purse, currency, winning_share,
  venue_id, venue_name, venue_course_name, venue_city, venue_state, venue_country, venue_par, venue_yardage,
  winner_id, defending_champion, champion_narrative, season_id,
  current_round, current_round_status, situation_note,
  season:sr_seasons!inner(id, tour_id, tour_name, year)
`;

export interface CachedTournament {
  id: string;
  name: string;
  status: string;
  event_type: string | null;
  start_date: string;
  end_date: string;
  purse: number | null;
  winning_share: number | null;
  currency: string | null;
  venue_id: string | null;
  venue_name: string | null;
  venue_course_name: string | null;
  venue_city: string | null;
  venue_state: string | null;
  venue_country: string | null;
  venue_par: number | null;
  venue_yardage: number | null;
  winner_id: string | null;
  defending_champion: string | null;
  champion_narrative: string | null;
  season_id: string | null;
  current_round: number | null;
  current_round_status: string | null;
  /** Hand-set editorial note (e.g. why a round was cancelled). Nullable. */
  situation_note?: string | null;
  
  season: {
    id: string;
    tour_id: string;
    tour_name: string;
    year: number;
  };
}

export interface TournamentsCache {
  live: CachedTournament[];
  completed: CachedTournament[];
  upcoming: CachedTournament[];
  /** All three combined for convenience */
  all: CachedTournament[];
}

export async function fetchTournamentsCache(): Promise<TournamentsCache> {
  const today = new Date().toISOString().split('T')[0];
  // Completed bucket window — measured in DAYS against end_date (a `date`
  // column), deliberately WIDER than the hero's RESULTS_CAP_DAYS display cap so
  // the cap is enforceable in the selection rather than silently pre-applied by
  // the query (MICRO_BRIEF_TOUR_SEASON_COMPLETE_WINDOW §1).
  const completedFromDate = new Date(
    Date.now() - COMPLETED_BUCKET_DAYS * 86_400_000
  ).toISOString().split('T')[0];

  // Upcoming horizon — used as a soft cap on the rail; the hero picks the
  // first per-tour event from this set, so an over-wide window is safe but a
  // declared constant keeps the intent (UPCOMING_WINDOW_DAYS) visible.
  void UPCOMING_WINDOW_DAYS;

  const [liveRes, completedRes, upcomingRes] = await Promise.all([
    // Live + unresolved (playoff / suspended / weather / delayed).
    // Per tournamentState.ts vocabulary — these all mean "play not finished",
    // so they belong in the LIVE bucket (kept featured, never crowned).
    supabase
      .from('sr_tournaments')
      .select(CACHE_SELECT)
      // BRIEF_TOURHUB_TIDY_AND_TYPE §1 — stroke and team have board semantics;
      // cup/match stay excluded because they cannot assert to-par leaders.
      // BRIEF_NON_STROKE_GATE_2 §2 — all three buckets are leader-asserting: this
      // cache feeds HybridHero.utils, HeroBoardBand, useActiveMensMajor,
      // useUpcomingTournaments and TourPickerSheet (the overview hero's second
      // route). Cups/match play never carry a leader here.
      .in('event_type', ['stroke', 'team'])
      .in('status', [
        'inprogress', 'in_progress',
        'playoff', 'inplayoff', 'in_playoff',
        'suspended', 'delayed', 'weather', 'holdup',
      ])
      .order('start_date', { ascending: true })
      .order('purse', { ascending: false }),

    // Completed within COMPLETED_BUCKET_DAYS (days against end_date)
    supabase
      .from('sr_tournaments')
      .select(CACHE_SELECT)
      .in('event_type', ['stroke', 'team'])
      .in('status', ['closed', 'complete'])
      .gte('end_date', completedFromDate)
      .lte('end_date', today)
      .order('end_date', { ascending: false })
      .order('purse', { ascending: false }),

    // Upcoming (broader window for coverage)
    supabase
      .from('sr_tournaments')
      .select(CACHE_SELECT)
      .in('event_type', ['stroke', 'team'])
      .in('status', ['scheduled', 'created'])
      // Brief 74 §1: keep a scheduled event until its end date passes, so a
      // start-day event (or one whose status the feed has not flipped) stays.
      .gte('end_date', today)
      .order('start_date', { ascending: true })
      .order('purse', { ascending: false })
      .limit(100),
  ]);

  if (liveRes.error) throw liveRes.error;
  if (completedRes.error) throw completedRes.error;
  if (upcomingRes.error) throw upcomingRes.error;

  const live = (liveRes.data || []) as unknown as CachedTournament[];
  const completed = (completedRes.data || []) as unknown as CachedTournament[];
  const upcoming = (upcomingRes.data || []) as unknown as CachedTournament[];

  return {
    live,
    completed,
    upcoming,
    all: [...live, ...completed, ...upcoming],
  };
}

export function useTournamentsCache() {
  return useQuery({
    queryKey: ['tournaments-cache'],
    queryFn: fetchTournamentsCache,
    staleTime: 30_000,        // 30s — matches live sync interval
    refetchInterval: 60_000,  // 1min polling fallback
    refetchOnWindowFocus: true,
  });
}
