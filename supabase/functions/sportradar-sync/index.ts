import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { resolveTimezone } from '../_shared/countryTimezoneMap.ts'
import { roundStarted } from '../_shared/roundState.ts'

import { corsFor } from '../_shared/cors.ts';
import { internalOrAdmin } from '../_shared/callerAuth.ts';
import { logSportradarCall } from '../_shared/sportradarCallLog.ts';
import { gateInternalAction } from './internalActions.ts';
import { backfillMissingLeaderboards } from './missingLeaderboards.ts';
import { syncScorecardsWith } from './scorecards.ts';
import { runScorecardIntegrity } from './scorecardIntegrity.ts';
// URL Builders - Match Sportradar docs exactly
// Uses SPORTRADAR_ACCESS_LEVEL env var (trial or production) instead of hardcoding
const getAccessLevel = () => Deno.env.get('SPORTRADAR_ACCESS_LEVEL') || 'production';

// Base for tour-scoped endpoints: /golf/{access_level}/{tour}/v3/{lang}
const getTourBaseUrl = (tour: string = 'pga') => `https://api.sportradar.com/golf/${getAccessLevel()}/${tour}/v3/en`;

// Base for global endpoints (no tour): /golf/{access_level}/v3/{lang}
import { isRetiredTourName, refuseRetiredTour } from '../_shared/tourRetirement.ts';
import { readAllRows, writeChangedRows, writeSequentialRows, type SyncRow } from '../_shared/rowDiff.ts';
import { ensurePlayerIds, getExistingPlayerIds } from '../_shared/playerBatch.ts';
import { unknownTournament } from '../_shared/knownTournament.ts';
import { unknownPlayer } from '../_shared/knownPlayer.ts';

function noteSyncWrite(supabase: any, table: string, counts: any) {
  if (!counts) return;
  const all = supabase.__brief101Writes ??= new Map<string, any>();
  const prior = all.get(table) ?? { considered: 0, written: 0, skipped: 0, failed: 0 };
  for (const key of ['considered', 'written', 'skipped', 'failed']) prior[key] += counts[key] ?? 0;
  all.set(table, prior);
}
function syncWriteSummary(supabase: any, debug: any) {
  const summary = Object.fromEntries(supabase.__brief101Writes ?? []);
  for (const [table, counts] of Object.entries(debug?.writes ?? {})) {
    if (summary[table] === undefined) summary[table] = counts;
  }
  return summary;
}

async function writeCourseHoleRows(supabase: any, courseId: string, rows: SyncRow[]) {
  if (!rows.length) return null;
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))].join(',');
  const current = await readAllRows((from, to) => supabase.from('sr_course_holes')
    .select(columns).eq('course_id', courseId).order('hole_number', { ascending: true }).range(from, to), 'sr_course_holes');
  const counts = await writeChangedRows({
    rows, current, keys: ['course_id', 'hole_number'], label: 'sr_course_holes',
    upsert: chunk => supabase.from('sr_course_holes').upsert(chunk, { onConflict: 'course_id,hole_number' }),
  });
  console.log(`[CourseHoles] rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
  noteSyncWrite(supabase, 'sr_course_holes', counts);
  return counts;
}
const getGlobalBaseUrl = () => `https://api.sportradar.com/golf/${getAccessLevel()}/v3/en`;

// Normalise incoming tourId values to Sportradar URL slugs
// Handles both internal codes (eur, champions-tour) and already-correct slugs (euro, champ)
const normaliseTourSlug = (tour: string): string => {
  const map: Record<string, string> = {
    'eur': 'euro',
    'champions-tour': 'champ',
    'euro': 'euro',
    'champ': 'champ',
    'pga': 'pga',
    'lpga': 'lpga',
    'pgad': 'pgad',
  };
  return map[tour.toLowerCase()] ?? tour.toLowerCase();
};

// Comprehensive tour name → Sportradar API slug mapping
// Returns null for tours where Sportradar doesn't provide hole statistics
function getTourSlug(tourName: string): string | null {
  if (isRetiredTourName(tourName)) return null;
  const normalized = (tourName || '').toUpperCase();
  const map: Record<string, string | null> = {
    'PGA': 'pga',
    'LPGA': 'lpga',
    'EURO': 'euro',
    'DP': 'euro',
    'CHAMP': 'champ',
    'PGAD': 'pgad',
    'OLY': null,    // Olympics — no hole stats endpoint
    'USGA': null,   // USGA — no standard hole stats endpoint
  };
  return map[normalized] ?? 'pga';
}

// Build a readable abbreviated team name from a list of player members.
// Prefer last names ("Smalley / Springer") over Sportradar's pre-built abbr.
function buildAbbrName(players: Array<{ last_name?: string | null; abbr_name?: string | null }>): string {
  return players
    .map(p => p.last_name || p.abbr_name || '?')
    .join(' / ');
}

// Tour slug mapping for tee times; a retired tour has none (Brief 212).
function getTourSlugForTeeTimes(tourName: string): string | null {
  if (isRetiredTourName(tourName)) return null;
  const normalized = (tourName || '').toUpperCase();
  const map: Record<string, string | null> = {
    'PGA': 'pga',
    'LPGA': 'lpga',
    'EURO': 'euro',
    'DP': 'euro',
    'CHAMP': 'champ',
    'PGAD': 'pgad',
    'OLY': null,
    'USGA': null,
  };
  return map[normalized] ?? 'pga';
}

Deno.serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Brief 228 3b. Every action below sits behind this one check: the server
  // (internal secret or service-role key) or a full admin, the role the admin
  // Content page's Tour tab requires. The two maintenance actions keep their
  // own stricter internal-secret gate further down.
  const callerDenied = await internalOrAdmin(req, corsHeaders);
  if (callerDenied) return callerDenied;

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const sportradarApiKey = Deno.env.get('SPORTRADAR_API_KEY');

    if (!sportradarApiKey) {
      return new Response(
        JSON.stringify({ error: 'SPORTRADAR_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const body = await req.json();
    const {
      action,
      tourId,
      year,
      tournamentId,
      playerId,
      seasonYear,
      roundType,
      roundNumber,
      rankingType,
    } = body;

    // The manual all-tour maintenance action is internal-only; existing
    // action callers retain their current authentication and response shape.
    const internalRefusal = gateInternalAction(req, body, corsHeaders);
    if (internalRefusal) return internalRefusal;

    // Default is the current UTC year, never a typed season (a hard-coded 2026 would block next season).
    const effectiveYear = year || seasonYear || new Date().getUTCFullYear();
    const effectiveTour = normaliseTourSlug(tourId || 'pga');
    if (refuseRetiredTour('sportradar-sync', effectiveTour)) return new Response(JSON.stringify({ error: 'Tour retired' }), { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    // Brief 236, 237: a tournament id for the leaderboard, summary, scorecards,
    // tee times or hole statistics must already be one of ours before any
    // Sportradar request is made.
    if (await unknownTournament(supabase, action, tournamentId)) {
      return new Response(JSON.stringify({ error: 'Unknown tournament' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Brief 240: a player profile is only fetched for a player id that is
    // already one of ours, before any Sportradar request or database write.
    if (await unknownPlayer(supabase, action, playerId)) {
      return new Response(JSON.stringify({ error: 'Unknown player' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    
    // Validate roundType - use 'rounds' for REST API path (not 'stroke')
    let effectiveRoundType = 'rounds';
    if (roundType === 'playoff') {
      effectiveRoundType = 'playoff';
    }
    
    console.log(`Sportradar sync: action=${action}, tour=${effectiveTour}, year=${effectiveYear}, tournamentId=${tournamentId}, accessLevel=${getAccessLevel()}`);

    // Create sync log entry
    const { data: syncLog } = await supabase
      .from('sr_sync_log')
      .insert({ 
        sync_type: action || 'schedule', 
        tour_id: effectiveTour, 
        status: 'pending',
        tournament_id: tournamentId || null
      })
      .select()
      .single();

    const syncLogId = syncLog?.id;

    try {
      let result: { records: number; message: string; debug?: any };
      let sweep: Record<string, unknown> | undefined;

      switch (action) {
        case 'backfill_missing_leaderboards':
          sweep = await backfillMissingLeaderboards(supabase, (tour, year, srId) => syncLeaderboard(supabase, sportradarApiKey, normaliseTourSlug(tour), year, srId));
          result = { records: (sweep as any).filled, message: JSON.stringify(sweep), debug: sweep };
          break;
        case 'scorecard_integrity': {
          const integrity = await runScorecardIntegrity(supabase, (tour, year, srId, round) => syncScorecards(supabase, sportradarApiKey, normaliseTourSlug(tour), year, srId, 'rounds', round));
          sweep = integrity;
          result = { records: integrity.rounds_resynced, message: JSON.stringify(integrity), debug: integrity };
          break;
        }
        case 'schedule':
          result = await syncSchedule(supabase, sportradarApiKey, effectiveTour, effectiveYear);
          break;
        case 'players':
          result = await syncPlayers(supabase, sportradarApiKey, effectiveTour, effectiveYear);
          break;
        case 'rankings':
          result = await syncWorldRankings(supabase, sportradarApiKey, effectiveYear, rankingType || 'wgr');
          break;
        case 'leaderboard':
          result = await syncLeaderboard(supabase, sportradarApiKey, effectiveTour, effectiveYear, tournamentId);
          break;
        case 'summary':
          result = await syncTournamentSummary(supabase, sportradarApiKey, effectiveTour, effectiveYear, tournamentId);
          break;
        case 'scorecards':
          result = await syncScorecards(supabase, sportradarApiKey, effectiveTour, effectiveYear, tournamentId, effectiveRoundType, roundNumber);
          break;
        case 'tee_times':
          result = await syncTeeTimes(supabase, sportradarApiKey, effectiveTour, effectiveYear, tournamentId, effectiveRoundType, roundNumber);
          break;
        case 'hole_stats':
          result = await syncHoleStatistics(supabase, sportradarApiKey, effectiveTour, effectiveYear, tournamentId);
          break;
        case 'player_profile':
          result = await syncPlayerProfile(supabase, sportradarApiKey, playerId);
          break;
        case 'player_stats':
          result = await syncPlayerStatistics(supabase, sportradarApiKey, effectiveTour, effectiveYear);
          break;
        case 'seasons':
          result = await syncSeasons(supabase, sportradarApiKey);
          break;
        case 'backfill_hole_stats':
          result = await backfillHoleStatistics(supabase, sportradarApiKey);
          break;
        case 'backfill_tee_times':
          result = await backfillTeeTimes(supabase, sportradarApiKey);
          break;
        default:
          result = await syncSchedule(supabase, sportradarApiKey, effectiveTour, effectiveYear);
      }

      // Update sync log with success
      if (syncLogId) {
        await supabase
          .from('sr_sync_log')
          .update({
            status: 'success',
            records_synced: result.records,
            error_message: JSON.stringify(sweep ?? { message: result.message, writes: syncWriteSummary(supabase, result.debug) }),
            completed_at: new Date().toISOString(),
          })
          .eq('id', syncLogId);
      }

      return new Response(
        JSON.stringify(sweep ?? { success: true, message: result.message, records_synced: result.records, debug: result.debug }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );

    } catch (error) {
      console.error('Sync error:', error);
      if (syncLogId) {
        await supabase
          .from('sr_sync_log')
          .update({ status: 'error', error_message: error.message, completed_at: new Date().toISOString() })
          .eq('id', syncLogId);
      }
      throw error;
    }

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper to fetch from Sportradar with detailed logging
async function fetchSportradar(url: string, apiKey: string, description: string) {
  console.log(`[${description}] Calling: ${url}`);
  
  logSportradarCall(url, description);
  const response = await fetch(url, {
    headers: {
      'x-api-key': apiKey,
      'Accept': 'application/json'
    }
  });
  const statusCode = response.status;
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[${description}] HTTP ${statusCode}: ${errorText.substring(0, 500)}`);
    throw new Error(`Sportradar API error: ${statusCode} - ${errorText.substring(0, 200)}`);
  }
  
  const data = await response.json();
  console.log(`[${description}] HTTP ${statusCode} - Success`);
  return data;
}

// Season row fields: payload values first; dates fall back to the tournaments'
// min start / max end; status falls back to one derived from those dates.
export function seasonFieldsFor(season: any, meta: any, tournaments: any[], tour: string, year: number, today = new Date().toISOString().slice(0, 10)) {
  const starts = tournaments.map((t) => t?.start_date).filter(Boolean).sort();
  const ends = tournaments.map((t) => t?.end_date).filter(Boolean).sort();
  const start_date = meta.start_date || season.start_date || starts[0] || null;
  const end_date = meta.end_date || season.end_date || ends[ends.length - 1] || null;
  let status = meta.status || season.status || null;
  if (!status && start_date && end_date) {
    status = today < start_date ? 'scheduled' : today > end_date ? 'closed' : 'inprogress';
  }
  return {
    tour_id: season.tour?.id || tour,
    tour_name: season.tour?.alias || tour,
    tour_full_name: season.tour?.name,
    year: meta.year || season.year || year,
    name: meta.name || season.name || `${year} Season`,
    status,
    start_date,
    end_date,
  };
}

// ============================================================================
// SCHEDULE - Tour-scoped: /{year}/tournaments/schedule.json
// Captures all new fields: points, winning_share, event_type, scoring_system, etc.
// ============================================================================
async function syncSchedule(supabase: any, apiKey: string, tour: string, year: number) {
  const url = `${getTourBaseUrl(tour)}/${year}/tournaments/schedule.json`;
  const data = await fetchSportradar(url, apiKey, 'Schedule');
  const seasons = data.seasons || [data];
  let totalRecords = 0;

  for (const season of seasons) {
    // The schedule payload carries season metadata under `season` (the top level
    // holds tour + tournaments). Reading only the top level is what left every
    // season row with NULL status/start/end. Identity stays the existing sr_id
    // (payload id or `${tour}-${year}`) so a re-run updates the same row.
    const meta = season.season || data.season || {};
    const seasonSrId = season.id || `${tour}-${year}`;
    const tournaments = season.tournaments || data.tournaments || [];
    const fields = seasonFieldsFor(season, meta, tournaments, tour, year);
    const { data: existingSeason } = await supabase
      .from('sr_seasons')
      .select('id')
      .eq('sr_id', seasonSrId)
      .maybeSingle();

    let seasonDbId: string;
    if (existingSeason) {
      seasonDbId = existingSeason.id;
      const { error: upErr } = await supabase.from('sr_seasons').update(fields).eq('id', seasonDbId);
      if (upErr) console.error(`[Schedule] season update failed ${seasonSrId}:`, upErr.message);
    } else {
      const { data: newSeason, error } = await supabase.from('sr_seasons')
        .insert({ sr_id: seasonSrId, ...fields }).select().single();
      if (error) { console.error(`[Schedule] season insert failed ${seasonSrId}:`, error.message); continue; }
      seasonDbId = newSeason.id;
    }

    for (const tournament of tournaments) {
      const venue = tournament.venue;
      const course = venue?.courses?.[0];
      const winner = tournament.winner;
      const defendingChamp = tournament.defending_champ;
      
      const { data: written, error } = await supabase.from('sr_tournaments').upsert({
        sr_id: tournament.id,
        season_id: seasonDbId,
        name: tournament.name,
        status: tournament.status,
        start_date: tournament.start_date,
        end_date: tournament.end_date,
        purse: tournament.purse ? parseFloat(tournament.purse) : null,
        currency: tournament.currency,
        points_type: tournament.points_type,
        // New fields
        points: tournament.points,
        winning_share: tournament.winning_share,
        parent_id: tournament.parent_id,
        event_type: tournament.event_type,
        scoring_system: tournament.scoring_system,
        network: tournament.network,
        coverage: tournament.coverage,
        course_timezone: tournament.course_timezone,
        cut_round: tournament.cut_round,
        cutline: tournament.cutline,
        projected_cutline: tournament.projected_cutline,
        // Venue fields
        venue_id: venue?.id,
        venue_name: venue?.name,
        venue_city: venue?.city,
        venue_state: venue?.state,
        venue_country: venue?.country,
        venue_zipcode: venue?.zipcode,
        venue_latitude: venue?.latitude,
        venue_longitude: venue?.longitude,
        // Course fields
        venue_course_name: course?.name,
        venue_par: course?.par,
        venue_yardage: course?.yardage,
      // Winner/Defender — branch on team vs single-player shape
        defending_champion: defendingChamp
          ? (Array.isArray(defendingChamp.players) && defendingChamp.players.length > 0
              ? buildAbbrName(defendingChamp.players)
              : `${defendingChamp.first_name || ''} ${defendingChamp.last_name || ''}`.trim() || null)
          : null,
        winner_id: winner?.id,
        timezone: tournament.course_timezone || resolveTimezone(venue?.country, venue?.state),
        raw_data: tournament,
      }, { onConflict: 'sr_id' }).select('id');
      // Count only rows actually written; log every failure by name.
      if (error) console.error(`[Schedule] upsert failed ${tournament.id} ${tournament.name}:`, error.message);
      else totalRecords += written?.length ?? 0;

      // Sync course holes if available
      if (course?.holes) {
        const courseId = course.id || `${tournament.id}-${course.name}`;
        await supabase.from('sr_courses').upsert({
          sr_id: courseId,
          name: course.name,
          city: venue?.city,
          state: venue?.state,
          country: venue?.country,
          par: course.par,
          yardage: course.yardage,
          holes: course.holes?.length || 18,
          latitude: venue?.latitude,
          longitude: venue?.longitude,
          raw_data: course,
        }, { onConflict: 'sr_id' });

        const { data: courseDb } = await supabase
          .from('sr_courses')
          .select('id')
          .eq('sr_id', courseId)
          .maybeSingle();

        if (courseDb) {
          await writeCourseHoleRows(supabase, courseDb.id, course.holes.map((hole: any) => ({
            course_id: courseDb.id,
            hole_number: hole.number,
            par: hole.par,
            yardage: hole.yardage,
            raw_data: hole,
          })));
        }
      }
    }
  }

  return { records: totalRecords, message: `Synced ${totalRecords} tournaments` };
}

// ============================================================================
// PLAYERS - Tour-scoped: /{year}/players/profiles.json
// Captures new fields: abbr_name, handedness, gender, is_amateur, is_member
// ============================================================================
async function syncPlayers(supabase: any, apiKey: string, tour: string, year: number) {
  // Map Sportradar API tour slugs to our internal tour_codes
  const tourCodeMap: Record<string, string> = {
    pga: 'pga', eur: 'EURO', lpga: 'LPGA', pgad: 'PGAD',
    'champions-tour': 'CHAMP',
  };
  const currentTourCode = tourCodeMap[tour.toLowerCase()] || tour;

  // Sportradar URL slugs may differ from the tourId we receive
  const tourUrlSlugMap: Record<string, string> = {
    pga: 'pga', eur: 'euro', lpga: 'lpga', pgad: 'pgad',
    'champions-tour': 'champ',
  };
  const urlSlug = tourUrlSlugMap[tour.toLowerCase()] || tour.toLowerCase();

  const url = `${getTourBaseUrl(urlSlug)}/${year}/players/profiles.json`;

  let data: any;
  try {
    data = await fetchSportradar(url, apiKey, 'Players');
  } catch (err: any) {
    if (err.message?.includes('404') || err.message?.includes('not found')) {
      console.warn(`[syncPlayers] No players endpoint for tour '${tour}' (${url}) — skipping`);
      return { records: 0, message: `Tour '${tour}' has no players endpoint — skipped` };
    }
    throw err;
  }

  const players = data?.players || [];
  let totalRecords = 0;

  for (const player of players) {
    // Fetch existing tour_codes so we can merge (not overwrite)
    const { data: existing } = await supabase
      .from('sr_players')
      .select('tour_codes')
      .eq('sr_id', player.id)
      .maybeSingle();

    const existingCodes: string[] = existing?.tour_codes || [];
    const mergedCodes = Array.from(new Set([...existingCodes, currentTourCode]));

    const { error } = await supabase.from('sr_players').upsert({
      sr_id: player.id,
      first_name: player.first_name,
      last_name: player.last_name,
      full_name: `${player.first_name || ''} ${player.last_name || ''}`.trim(),
      abbr_name: player.abbr_name,
      height: player.height,
      weight: player.weight,
      birth_date: player.birthday || player.birth_date,
      birth_place: player.birth_place,
      residence: player.residence,
      college: player.college,
      turned_pro: player.turned_pro,
      country: player.country,
      country_code: player.country_code,
      handedness: player.handedness,
      gender: player.gender,
      is_amateur: player.amateur || false,
      is_member: player.member || false,
      tour_codes: mergedCodes,
      raw_data: player,
    }, { onConflict: 'sr_id' });
    if (!error) totalRecords++;
  }

  return { records: totalRecords, message: `Synced ${totalRecords} ${currentTourCode} players, tour_codes merged` };
}

// ============================================================================
// SEASONS - Global (no tour): /golf/{access_level}/v3/{lang}/seasons.json
// ============================================================================
async function syncSeasons(supabase: any, apiKey: string) {
  const url = `${getGlobalBaseUrl()}/seasons.json`;
  const data = await fetchSportradar(url, apiKey, 'Seasons');
  
  // The API returns tours with seasons nested inside
  const tours = data.tours || [];
  let totalRecords = 0;

  for (const tour of tours) {
    if (isRetiredTourName(tour.alias) || isRetiredTourName(tour.name)) continue;
    const seasons = tour.seasons || [];
    for (const season of seasons) {
      const { error } = await supabase.from('sr_seasons').upsert({
        sr_id: season.id,
        tour_id: tour.id,
        tour_name: tour.alias,
        tour_full_name: tour.name,
        year: season.year,
        name: season.name || `${season.year} ${tour.name}`,
        status: season.status,
        start_date: season.start_date,
        end_date: season.end_date,
      }, { onConflict: 'sr_id' });
      if (!error) totalRecords++;
    }
  }

  return { 
    records: totalRecords, 
    message: `Synced ${totalRecords} seasons`,
    debug: { url, toursFound: tours.length }
  };
}

// ============================================================================
// WORLD RANKINGS (OWGR) - Global: /players/wgr/{year}/rankings.json
// Per docs: GET https://api.sportradar.com/golf/production/v3/en/players/wgr/2025/rankings.json
// Captures new fields: prior_rank, tied, avg_points, ranking_id, ranking_status
// ============================================================================
async function syncWorldRankings(supabase: any, apiKey: string, year: number, rankingType: 'wgr' | 'rolex' = 'wgr') {
  // Per API docs: /golf/{access_level}/v3/{lang}/players/{wgr|rolex}/{year}/rankings.json
  const endpoint = rankingType === 'rolex' ? 'rolex' : 'wgr';
  const url = `${getGlobalBaseUrl()}/players/${endpoint}/${year}/rankings.json`;
  
  let data: any = null;
  try {
    data = await fetchSportradar(url, apiKey, 'World Rankings');
  } catch (e) {
    console.log(`World rankings endpoint failed: ${e.message}`);
    return { 
      records: 0, 
      message: `World rankings not available: ${e.message}`,
      debug: { url, error: e.message }
    };
  }
  
  // Extract ranking metadata and players
  const ranking = data.rankings?.[0] || data.ranking || {};
  const players = ranking.players || data.players || [];
  let totalRecords = 0;
  const rankingDate = new Date().toISOString().split('T')[0];

  console.log(`[World Rankings] Found ${players.length} players in response`);

  const candidates = players.map((playerData: any) => playerData.player || playerData).filter((p: any) => p.id).map((p: any) => ({
    sr_id: p.id,
    first_name: p.first_name,
    last_name: p.last_name,
    full_name: `${p.first_name || ''} ${p.last_name || ''}`.trim(),
    abbr_name: p.abbr_name,
    country: p.country,
    raw_data: p,
  }));
  const playerIds = await ensurePlayerIds(supabase, candidates);
  const rows: SyncRow[] = [];
  for (const playerData of players) {
    const player = playerData.player || playerData;
    const playerId = playerIds.get(player.id);
    if (!playerId) continue;
    rows.push({
      player_id: playerId,
      rank: playerData.rank || player.rank,
      prior_rank: playerData.prior_rank || player.prior_rank,
      tied: playerData.tied || player.tied || false,
      points: playerData.statistics?.points ?? playerData.points ?? player.points ?? null,
      avg_points: playerData.statistics?.avg_points ?? playerData.avg_points ?? player.avg_points ?? null,
      points_lost: playerData.statistics?.points_lost ?? playerData.points_lost ?? player.points_lost ?? null,
      points_gained: playerData.statistics?.points_gained ?? playerData.points_gained ?? player.points_gained ?? null,
      events_played: playerData.statistics?.events_played ?? playerData.events_played ?? playerData.events ?? player.events_played ?? null,
      ranking_id: ranking.id,
      ranking_status: ranking.status,
      ranking_date: rankingDate,
      ranking_type: rankingType,
      raw_data: playerData,
    });
  }
  if (rows.length) {
    const columns = [...new Set(rows.flatMap(row => Object.keys(row)))].join(',');
    const current = await readAllRows((from, to) => supabase.from('sr_world_rankings')
      .select(columns).eq('ranking_date', rankingDate).eq('ranking_type', rankingType)
      .order('player_id', { ascending: true }).range(from, to), 'sr_world_rankings');
    const counts = await writeChangedRows({
      rows, current, keys: ['player_id', 'ranking_date', 'ranking_type'], label: 'sr_world_rankings',
      upsert: chunk => supabase.from('sr_world_rankings').upsert(chunk, { onConflict: 'player_id,ranking_date,ranking_type' }),
    });
    totalRecords += counts.considered - counts.failed;
    console.log(`[WorldRankings] rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
    noteSyncWrite(supabase, 'sr_world_rankings', counts);
  }

  return {
    records: totalRecords,
    message: `Synced ${totalRecords} ${rankingType.toUpperCase()} rankings`,
    debug: { url, rankingType, playersInResponse: players.length }
  };
}

// ============================================================================
// LEADERBOARD - Tour-scoped: /{year}/tournaments/{tournament_id}/leaderboard.json
// Captures new fields: starting_score, wins, losses
// ============================================================================
async function syncLeaderboard(supabase: any, apiKey: string, tour: string, year: number, tournamentSrId: string) {
  if (!tournamentSrId) {
    return { records: 0, message: 'Tournament ID required', debug: { error: 'missing_tournament_id' } };
  }

  const url = `${getTourBaseUrl(tour)}/${year}/tournaments/${tournamentSrId}/leaderboard.json`;
  
  let data: any;
  try {
    data = await fetchSportradar(url, apiKey, 'Leaderboard');
  } catch (e) {
    return { 
      records: 0, 
      message: `Leaderboard not available: ${e.message}`,
      debug: { url, error: e.message }
    };
  }

  const leaderboard = data.leaderboard || [];
  let totalRecords = 0;

  const { data: tournament } = await supabase
    .from('sr_tournaments')
    .select('id, current_round')
    .eq('sr_id', tournamentSrId)
    .maybeSingle();

  if (!tournament) {
    return { records: 0, message: 'Tournament not found in database', debug: { tournamentSrId } };
  }

  // Update tournament cut info if available
  if (data.cutline !== undefined || data.projected_cutline !== undefined) {
    await supabase.from('sr_tournaments').update({
      cutline: data.cutline,
      projected_cutline: data.projected_cutline,
      cut_round: data.cut_round,
    }).eq('sr_id', tournamentSrId);
  }

  // ──────────────────────────────────────────────────────────────────────
  // Live-round backfill: Sportradar's leaderboard payload only includes
  // COMPLETED rounds in competitor.rounds[]. If the tournament is mid-round,
  // fetch that round's live scores once and synthesize a round object into
  // each competitor's rounds[] before upsert, so raw_data.rounds is the
  // single source of truth for ALL rounds (including in-progress).
  // ──────────────────────────────────────────────────────────────────────
  let liveRoundMap: Map<string, { score: number | null; thru: number | null; strokes: number | null }> | null = null;
  let liveRoundNum: number | null = null;

  const currentRound: number | null = tournament?.current_round ?? null;
  const completedMax = leaderboard.length > 0
    ? Math.max(...leaderboard.map((c: any) => (c.rounds || []).length))
    : 0;

  if (currentRound != null && currentRound > completedMax) {
    liveRoundNum = currentRound;
    const roundPadded = String(currentRound).padStart(2, '0');
    const scoresUrl = `${getTourBaseUrl(tour)}/${year}/tournaments/${tournamentSrId}/rounds/${roundPadded}/scores.json`;
    try {
      const scoresData = await fetchSportradar(scoresUrl, apiKey, `Live R${currentRound} scores`);
      const players = scoresData.players || scoresData.round?.players || [];
      liveRoundMap = new Map();
      for (const pe of players) {
        const srId = (pe.player || pe).id;
        if (!srId) continue;
        const stats = pe.statistics || {};
        liveRoundMap.set(srId, {
          score:   pe.score   ?? stats.score   ?? null,
          thru:    pe.thru    ?? stats.thru    ?? null,
          strokes: pe.strokes ?? stats.strokes ?? null,
        });
      }
    } catch (e) {
      console.warn(`[syncLeaderboard] live round ${currentRound} scores fetch failed: ${e.message} — proceeding without TODAY`);
      liveRoundMap = null;
    }
  }

  // Helper: merge synthesized live round into a competitor's rounds[]
  const mergeLiveRound = (entry: any): any[] => {
    let rounds = [...(entry.rounds || [])];
    // Strip any trailing synthesized round that isn't actually started
    // (stale/empty {score:0,thru:0} from a previous run). Real Sportradar
    // rounds (no `synthesized` flag) are never touched.
    while (
      rounds.length > 0 &&
      rounds[rounds.length - 1]?.synthesized &&
      !roundStarted(rounds[rounds.length - 1])
    ) {
      rounds = rounds.slice(0, -1);
    }
    if (!liveRoundMap || liveRoundNum == null) return rounds;
    const live = liveRoundMap.get(entry.id);
    // Only synthesize when the live round has ACTUALLY started — shared
    // definition with the client readers (CinematicFrame, FullLeaderboard).
    if (live && roundStarted(live) && rounds.length < liveRoundNum) {
      rounds[liveRoundNum - 1] = {
        sequence: liveRoundNum,
        score: live.score,
        thru: live.thru,
        strokes: live.strokes,
        synthesized: true,
      };
    }
    return rounds;
  };


  const teamLeaderboardRows: Array<Record<string, unknown>> = [];
  const playerLeaderboardRows: Array<Record<string, unknown>> = [];
  const teamPlayerRows: SyncRow[] = [];
  const resolvedTeamIds = new Set<string>();
  const playerCandidates = leaderboard.flatMap((entry: any) => {
    const people = Array.isArray(entry.players) && entry.players.length > 0 ? entry.players : [entry.player || entry];
    return people.filter((player: any) => player?.id).map((player: any) => ({
      sr_id: player.id,
      first_name: player.first_name,
      last_name: player.last_name,
      full_name: `${player.first_name || ''} ${player.last_name || ''}`.trim(),
      abbr_name: player.abbr_name,
      country: player.country,
      raw_data: player,
    }));
  });
  const resolvedPlayerIds = await ensurePlayerIds(supabase, playerCandidates);

  for (const entry of leaderboard) {
    const isTeamEntry = Array.isArray(entry.players) && entry.players.length > 0;

    if (isTeamEntry) {
      // ═══ TEAM BRANCH ═══════════════════════════════════════
      const teamSrId = entry.id;
      if (!teamSrId) continue;

      // Player creation finished before any dependent team/leaderboard write.
      const memberPlayerIds: Array<{ id: string; position: number }> = [];
      for (let i = 0; i < entry.players.length; i++) {
        const memberId = resolvedPlayerIds.get(entry.players[i]?.id);
        if (memberId) memberPlayerIds.push({ id: memberId, position: i + 1 });
      }
      if (memberPlayerIds.length === 0) continue;

      // 2. Upsert the sr_teams row
      let teamId: string | null = null;
      const abbrName = buildAbbrName(entry.players);
      const { data: existingTeam } = await supabase
        .from('sr_teams').select('id').eq('sr_id', teamSrId).maybeSingle();

      if (existingTeam) {
        teamId = existingTeam.id;
        await supabase.from('sr_teams').update({
          tournament_id: tournament.id,
          display_name: entry.name,
          abbr_name: abbrName,
          raw_data: entry,
          updated_at: new Date().toISOString(),
        }).eq('id', teamId);
      } else {
        const { data: newTeam } = await supabase.from('sr_teams').insert({
          sr_id: teamSrId,
          tournament_id: tournament.id,
          display_name: entry.name,
          abbr_name: abbrName,
          raw_data: entry,
        }).select().single();
        teamId = newTeam?.id ?? null;
      }
      if (!teamId) continue;

      resolvedTeamIds.add(teamId);
      for (const { id: memberId, position } of memberPlayerIds) {
        teamPlayerRows.push({ team_id: teamId, player_id: memberId, position_in_team: position });
      }

      // 4. Upsert leaderboard row keyed by team_id (player_id MUST be null — XOR check)
      const rounds = mergeLiveRound(entry);
      const activeRoundIndex = (() => {
        for (let i = rounds.length - 1; i >= 0; i--) {
          const r: any = rounds[i];
          if ((r?.thru ?? 0) > 0 && (r?.strokes ?? 0) > 0) return i;
        }
        return -1;
      })();
      const activeRound: any = activeRoundIndex >= 0 ? rounds[activeRoundIndex] : null;
      const derivedThru = activeRound?.thru ?? entry.thru ?? null;
      const derivedToday = activeRound?.score ?? null;
      const derivedTodayRound = activeRoundIndex >= 0 ? activeRoundIndex + 1 : null;
      // today/today_round are now authoritative in this column; raw_data.rounds
      // is still written and CinematicFrame's client-side derivation remains as a fallback.
      const derivedStatus = entry.status || (entry.position != null ? 'active' : null);

      teamLeaderboardRows.push({
        tournament_id: tournament.id,
        team_id: teamId,
        player_id: null,
        position: entry.position,
        position_tied: entry.tied || false,
        score: entry.score,
        strokes: entry.strokes,
        thru: derivedThru,
        // round_1..round_4 on sr_leaderboards are TO-PAR, the same unit as `score`.
        // `.strokes` is the gross figure, which this table does not store.
        round_1: rounds[0]?.score,
        round_2: rounds[1]?.score,
        round_3: rounds[2]?.score,
        round_4: rounds[3]?.score,
        money: entry.money,
        points: entry.points,
        status: derivedStatus,
        starting_score: entry.starting_score,
        today: derivedToday,
        today_round: derivedTodayRound,
        wins: entry.wins,
        losses: entry.losses,
        raw_data: { ...entry, rounds },
      });
      continue;
    }

    // ═══ SINGLE-PLAYER BRANCH (original logic, unchanged) ═══
    const player = entry.player || entry;
    const playerSrId = player.id || entry.id;

    if (!playerSrId) continue;

    const playerId = resolvedPlayerIds.get(playerSrId) ?? null;

    if (playerId) {
      const rounds = mergeLiveRound(entry);
      const activeRoundIndex = (() => {
        for (let i = rounds.length - 1; i >= 0; i--) {
          const r: any = rounds[i];
          if ((r?.thru ?? 0) > 0 && (r?.strokes ?? 0) > 0) return i;
        }
        return -1;
      })();
      const activeRound: any = activeRoundIndex >= 0 ? rounds[activeRoundIndex] : null;
      const derivedThru = activeRound?.thru ?? entry.thru ?? null;
      const derivedToday = activeRound?.score ?? null;
      const derivedTodayRound = activeRoundIndex >= 0 ? activeRoundIndex + 1 : null;
      // today/today_round are now authoritative in this column; raw_data.rounds
      // is still written and CinematicFrame's client-side derivation remains as a fallback.
      const derivedStatus = entry.status || (entry.position != null ? 'active' : null);

      playerLeaderboardRows.push({
        tournament_id: tournament.id,
        player_id: playerId,
        team_id: null,
        position: entry.position,
        position_tied: entry.tied || false,
        score: entry.score,
        strokes: entry.strokes,
        thru: derivedThru,
        // round_1..round_4 on sr_leaderboards are TO-PAR, the same unit as `score`.
        // `.strokes` is the gross figure, which this table does not store.
        round_1: rounds[0]?.score,
        round_2: rounds[1]?.score,
        round_3: rounds[2]?.score,
        round_4: rounds[3]?.score,
        money: entry.money,
        points: entry.points,
        status: derivedStatus,
        starting_score: entry.starting_score,
        today: derivedToday,
        today_round: derivedTodayRound,
        wins: entry.wins,
        losses: entry.losses,
        raw_data: { ...entry, rounds },
      });
    }
  }

  if (teamPlayerRows.length) {
    const current = await readAllRows((from, to) => supabase.from('sr_team_players')
      .select('team_id,player_id,position_in_team').in('team_id', [...resolvedTeamIds])
      .order('team_id', { ascending: true }).order('player_id', { ascending: true }).range(from, to), 'sr_team_players');
    const counts = await writeChangedRows({
      rows: teamPlayerRows, current, keys: ['team_id', 'player_id'], label: 'sr_team_players',
      upsert: rows => supabase.from('sr_team_players').upsert(rows, { onConflict: 'team_id,player_id' }),
    });
    console.log(`[TeamPlayers] rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
    noteSyncWrite(supabase, 'sr_team_players', counts);
  }

  // Brief 101: one batched, diffed write per conflict key, source order kept.
  for (const [rows, idColumn, label] of [
    [teamLeaderboardRows, 'team_id', 'syncLeaderboard team'],
    [playerLeaderboardRows, 'player_id', 'syncLeaderboard'],
  ] as const) {
    if (rows.length === 0) continue;
    const columns = [...new Set(rows.flatMap(r => Object.keys(r)))].join(',');
    const current = await readAllRows((from, to) => supabase.from('sr_leaderboards')
      .select(columns).eq('tournament_id', tournament.id).not(idColumn, 'is', null)
      .order(idColumn, { ascending: true }).range(from, to), `${label} sr_leaderboards`);
    const counts = await writeChangedRows({
      rows, current, keys: ['tournament_id', idColumn], label: `${label} sr_leaderboards`,
      upsert: chunk => supabase.from('sr_leaderboards').upsert(chunk, { onConflict: `tournament_id,${idColumn}` }),
    });
    console.log(`[${label}] sr_leaderboards rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
    noteSyncWrite(supabase, 'sr_leaderboards', counts);
    totalRecords += counts.considered - counts.failed;
  }

  return { 
    records: totalRecords, 
    message: `Synced ${totalRecords} leaderboard entries`,
    debug: { url }
  };
}

// ============================================================================
// SUMMARY - Tour-scoped: /{year}/tournaments/{tournament_id}/summary.json
// Captures weather, broadcast, and field data
// ============================================================================
async function syncTournamentSummary(supabase: any, apiKey: string, tour: string, year: number, tournamentSrId: string) {
  if (!tournamentSrId) {
    return { records: 0, message: 'Tournament ID required', debug: { error: 'missing_tournament_id' } };
  }

  const url = `${getTourBaseUrl(tour)}/${year}/tournaments/${tournamentSrId}/summary.json`;
  
  let data: any;
  try {
    data = await fetchSportradar(url, apiKey, 'Summary');
  } catch (e) {
    return { 
      records: 0, 
      message: `Summary not available: ${e.message}`,
      debug: { url, error: e.message }
    };
  }

  const { data: tournament } = await supabase
    .from('sr_tournaments')
    .select('id')
    .eq('sr_id', tournamentSrId)
    .maybeSingle();

  if (!tournament) {
    return { records: 0, message: 'Tournament not found in database', debug: { tournamentSrId } };
  }

  // Extract weather and broadcast from first round
  const firstRound = data.rounds?.[0] || {};
  const weather = firstRound.weather || {};
  const broadcast = firstRound.broadcast || {};

  const { error } = await supabase.from('sr_tournament_summaries').upsert({
    tournament_id: tournament.id,
    field_size: data.field?.length || data.participants?.length,
    cut_score: data.cut_score || data.cutline,
    weather_conditions: weather.condition,
    temperature: weather.temp,
    wind_speed: weather.wind?.speed,
    wind_direction: weather.wind?.direction,
    broadcast_network: broadcast.network,
    broadcast_cable: broadcast.cable,
    broadcast_internet: broadcast.internet,
    course_conditions: data.course_conditions,
    raw_data: data,
  }, { onConflict: 'tournament_id' });

  // Also sync course info if available
  if (data.venue?.courses) {
    for (const course of data.venue.courses) {
      const courseId = course.id || `${tournamentSrId}-${course.name}`;
      await supabase.from('sr_courses').upsert({
        sr_id: courseId,
        name: course.name,
        city: data.venue.city,
        state: data.venue.state,
        country: data.venue.country,
        country_code: data.venue.country_code,
        latitude: course.latitude || data.venue.latitude,
        longitude: course.longitude || data.venue.longitude,
        par: course.par,
        yardage: course.yardage,
        holes: course.holes?.length || 18,
        raw_data: course,
      }, { onConflict: 'sr_id' });

      if (course.holes) {
        const { data: courseDb } = await supabase
          .from('sr_courses')
          .select('id')
          .eq('sr_id', courseId)
          .maybeSingle();

        if (courseDb) {
          await writeCourseHoleRows(supabase, courseDb.id, course.holes.map((hole: any) => ({
            course_id: courseDb.id,
            hole_number: hole.number,
            par: hole.par,
            yardage: hole.yardage,
            description: hole.description,
            raw_data: hole,
          })));
        }
      }
    }
  }

  return { 
    records: error ? 0 : 1, 
    message: `Synced tournament summary`,
    debug: { url }
  };
}

// ============================================================================
// SCORECARDS - Tour-scoped: /{year}/tournaments/{id}/rounds/{round_number}/scores.json
// Per docs uses "rounds" not "stroke" in URL path
// ============================================================================
async function syncScorecards(
  supabase: any,
  apiKey: string,
  tour: string,
  year: number,
  tournamentSrId: string,
  roundType: string = 'rounds',
  roundNumber?: number
) {
  return syncScorecardsWith(supabase, {
    fetchJson: (url, description) => fetchSportradar(url, apiKey, description),
    baseUrl: getTourBaseUrl,
  }, tour, year, tournamentSrId, roundType, roundNumber);
}

// ============================================================================
// TEE TIMES - Tour-scoped: /{year}/tournaments/{id}/rounds/{round_number}/teetimes.json
// Captures new fields: pairing_id, back_nine
// ============================================================================
async function syncTeeTimes(
  supabase: any, 
  apiKey: string, 
  tour: string,
  year: number,
  tournamentSrId: string,
  roundType: string = 'rounds',
  roundNumber?: number
) {
  if (!tournamentSrId) {
    return { records: 0, message: 'Tournament ID required', debug: { error: 'missing_tournament_id' } };
  }

  const { data: tournament } = await supabase
    .from('sr_tournaments')
    .select('id')
    .eq('sr_id', tournamentSrId)
    .maybeSingle();

  if (!tournament) {
    return { records: 0, message: 'Tournament not found in database', debug: { tournamentSrId } };
  }

  let totalRecords = 0;
  const roundsToFetch = roundNumber ? [roundNumber] : [1, 2, 3, 4];
  const debugInfo: any[] = [];
  const writeInfo: any[] = [];

  for (const round of roundsToFetch) {
    const roundPadded = String(round).padStart(2, '0');
    const url = `${getTourBaseUrl(tour)}/${year}/tournaments/${tournamentSrId}/${roundType}/${roundPadded}/teetimes.json`;
    
    try {
      const data = await fetchSportradar(url, apiKey, `TeeTimes R${round}`);
      
      // Debug: Log response structure
      const topKeys = Object.keys(data);
      console.log(`[TeeTimes R${round}] Response keys: ${topKeys.join(', ')}`);
      if (data.round) console.log(`[TeeTimes R${round}] data.round keys: ${Object.keys(data.round).join(', ')}`);
      if (data.round?.courses) console.log(`[TeeTimes R${round}] data.round.courses has ${data.round.courses.length} courses`);
      
      // Try multiple extraction paths based on API structure
      // Based on logs: data.round.courses[].pairings[] is the correct path
      let pairings: any[] = [];
      
      // Primary path: data.round.courses[0].pairings (American Express has multiple courses)
      if (data.round?.courses && Array.isArray(data.round.courses)) {
        // Collect pairings from ALL courses (multi-course tournaments)
        for (const course of data.round.courses) {
          if (course.pairings && Array.isArray(course.pairings)) {
            pairings = pairings.concat(course.pairings);
          }
        }
        console.log(`[TeeTimes R${round}] Found ${pairings.length} pairings across ${data.round.courses.length} courses`);
      } else if (data.round?.pairings && Array.isArray(data.round.pairings)) {
        pairings = data.round.pairings;
        console.log(`[TeeTimes R${round}] Found ${pairings.length} pairings in data.round.pairings`);
      } else if (data.course?.pairings && Array.isArray(data.course.pairings)) {
        pairings = data.course.pairings;
        console.log(`[TeeTimes R${round}] Found ${pairings.length} pairings in data.course.pairings`);
      } else if (data.courses && Array.isArray(data.courses)) {
        for (const course of data.courses) {
          if (course.pairings && Array.isArray(course.pairings)) {
            pairings = pairings.concat(course.pairings);
          }
        }
        console.log(`[TeeTimes R${round}] Found ${pairings.length} pairings in data.courses`);
      } else if (data.pairings && Array.isArray(data.pairings)) {
        pairings = data.pairings;
        console.log(`[TeeTimes R${round}] Found ${pairings.length} pairings in data.pairings`);
      } else {
        console.log(`[TeeTimes R${round}] Could not find pairings. Sample data: ${JSON.stringify(data).substring(0, 500)}`);
      }
      
      debugInfo.push({ round, url, status: 'success', pairingsFound: pairings.length, topKeys });

      const parentRows: SyncRow[] = pairings.map((pairing: any) => ({
        tournament_id: tournament.id,
        round_number: round,
        tee_time: pairing.tee_time,
        tee_number: pairing.tee_number || pairing.hole || 1,
        pairing_id: pairing.id,
        back_nine: pairing.back_nine || pairing.starting_hole === 10 || false,
        raw_data: pairing,
      }));
      const candidates = pairings.flatMap((pairing: any) => (pairing.players || []).map((entry: any) => entry.player || entry))
        .filter((player: any) => player.id).map((player: any) => ({
          sr_id: player.id,
          first_name: player.first_name,
          last_name: player.last_name,
          full_name: `${player.first_name || ''} ${player.last_name || ''}`.trim(),
          raw_data: player,
        }));
      const playerIds = await ensurePlayerIds(supabase, candidates);
      const parentColumns = ['id', ...new Set(parentRows.flatMap(row => Object.keys(row)))].join(',');
      const currentParents = await readAllRows((from, to) => supabase.from('sr_tee_times')
        .select(parentColumns).eq('tournament_id', tournament.id).eq('round_number', round)
        .order('pairing_id', { ascending: true }).range(from, to), `TeeTimes R${round} parents`);
      const parentKey = (row: SyncRow) => JSON.stringify([row.tournament_id, row.round_number, row.pairing_id]);
      const parentIds = new Map<string, string>();
      for (const row of currentParents ?? []) if (row.id) parentIds.set(parentKey(row), String(row.id));
      const failedParents = new Set<string>();
      const parentCounts = await writeSequentialRows({
        rows: parentRows, current: currentParents, keys: ['tournament_id', 'round_number', 'pairing_id'], label: `TeeTimes R${round} parents`,
        upsert: async rows => {
          const result = await supabase.from('sr_tee_times').upsert(rows, { onConflict: 'tournament_id,round_number,pairing_id' })
            .select('id,tournament_id,round_number,pairing_id');
          if (!result.error) {
            const returned = new Map<string, string>((result.data ?? []).map((row: SyncRow) => [parentKey(row), String(row.id)]));
            for (const row of rows) {
              const id: string | undefined = returned.get(parentKey(row)) ?? parentIds.get(parentKey(row));
              if (id) parentIds.set(parentKey(row), id);
            }
          } else if (rows.length === 1) failedParents.add(parentKey(rows[0]));
          return result;
        },
      });

      const childRows: SyncRow[] = [];
      for (const pairing of pairings) {
        const key = JSON.stringify([tournament.id, round, pairing.id]);
        const teeTimeId = failedParents.has(key) ? null : parentIds.get(key);
        if (!teeTimeId || !pairing.players) continue;
        for (let i = 0; i < pairing.players.length; i++) {
          const player = pairing.players[i].player || pairing.players[i];
          const playerId = playerIds.get(player.id);
          if (playerId) childRows.push({ tee_time_id: teeTimeId, player_id: playerId, position: i + 1 });
        }
        totalRecords++;
      }
      let childCounts = null;
      if (childRows.length) {
        const teeTimeIds = [...new Set(childRows.map(row => String(row.tee_time_id)))];
        const currentChildren = await readAllRows((from, to) => supabase.from('sr_tee_time_players')
          .select('tee_time_id,player_id,position').in('tee_time_id', teeTimeIds)
          .order('tee_time_id', { ascending: true }).order('player_id', { ascending: true }).range(from, to), `TeeTimes R${round} players`);
        childCounts = await writeChangedRows({
          rows: childRows, current: currentChildren, keys: ['tee_time_id', 'player_id'], label: `TeeTimes R${round} players`,
          upsert: rows => supabase.from('sr_tee_time_players').upsert(rows, { onConflict: 'tee_time_id,player_id' }),
        });
      }
      writeInfo.push({ round, parents: parentCounts, players: childCounts });
      console.log(`[TeeTimes R${round}] parents=${JSON.stringify(parentCounts)} players=${JSON.stringify(childCounts)}`);
      noteSyncWrite(supabase, 'sr_tee_times', parentCounts);
      noteSyncWrite(supabase, 'sr_tee_time_players', childCounts);
    } catch (e) {
      debugInfo.push({ round, url, status: 'error', error: e.message });
      console.log(`Round ${round} tee times not available: ${e.message}`);
    }
  }

  return { 
    records: totalRecords, 
    message: `Synced ${totalRecords} tee time groups`,
    debug: { rounds: debugInfo, writes: writeInfo }
  };
}

// ============================================================================
// HOLE STATISTICS - Tour-scoped: /{year}/tournaments/{id}/hole-statistics.json
// Captures new field: avg_diff
// ============================================================================
async function syncHoleStatistics(supabase: any, apiKey: string, tour: string, year: number, tournamentSrId: string, tournamentName?: string) {
  if (!tournamentSrId) {
    return { records: 0, message: 'Tournament ID required', debug: { error: 'missing_tournament_id' } };
  }

  // Check if this tour supports hole statistics
  const tourSlug = getTourSlug(tour);
  if (!tourSlug) {
    console.log(`[Hole Statistics] Skipping ${tournamentName || tournamentSrId} — hole stats not available for ${tour} tour`);
    return { records: 0, message: `Hole stats not available for ${tour} tour`, debug: { tour, skipped: true } };
  }

  const { data: tournament } = await supabase
    .from('sr_tournaments')
    .select('id')
    .eq('sr_id', tournamentSrId)
    .maybeSingle();

  if (!tournament) {
    return { records: 0, message: 'Tournament not found in database', debug: { tournamentSrId } };
  }

  const url = `${getTourBaseUrl(tourSlug)}/${year}/tournaments/${tournamentSrId}/hole-statistics.json`;
  
  let data: any;
  try {
    data = await fetchSportradar(url, apiKey, 'Hole Statistics');
  } catch (e) {
    return { 
      records: 0, 
      message: `Hole statistics not available: ${e.message}`,
      debug: { url, error: e.message }
    };
  }

  // Debug: Log response structure
  const topKeys = Object.keys(data);
  console.log(`[Hole Statistics] Response keys: ${topKeys.join(', ')}`);
  if (data.rounds) console.log(`[Hole Statistics] data.rounds has ${data.rounds.length} rounds`);
  if (data.rounds?.[0]) console.log(`[Hole Statistics] data.rounds[0] keys: ${Object.keys(data.rounds[0]).join(', ')}`);
  if (data.rounds?.[0]?.courses) console.log(`[Hole Statistics] data.rounds[0].courses has ${data.rounds[0].courses.length} courses`);

  let totalRecords = 0;
  
  // Try multiple extraction paths for rounds/holes
  // Based on similar structure: data.rounds[].courses[].holes[] is the likely path
  let rounds: any[] = [];
  
  if (data.rounds && Array.isArray(data.rounds) && data.rounds.length > 0) {
    // Check if holes are nested under courses within each round
    const firstRound = data.rounds[0];
    if (firstRound.courses && Array.isArray(firstRound.courses)) {
      // Structure: rounds[].courses[].holes[]
      for (const round of data.rounds) {
        if (round.courses && Array.isArray(round.courses)) {
          for (const course of round.courses) {
            if (course.holes && Array.isArray(course.holes)) {
              rounds.push({ 
                holes: course.holes, 
                number: round.number, 
                courseName: course.name,
                courseId: course.id
              });
            }
          }
        }
      }
      console.log(`[Hole Statistics] Found holes in data.rounds[].courses[].holes (${rounds.length} round-course combos)`);
    } else if (firstRound.holes && Array.isArray(firstRound.holes)) {
      // Structure: rounds[].holes[]
      rounds = data.rounds;
      console.log(`[Hole Statistics] Found ${rounds.length} rounds with direct holes`);
    } else {
      // Just pass through rounds, may have holes nested differently
      rounds = data.rounds;
      console.log(`[Hole Statistics] Found ${rounds.length} rounds, structure unclear`);
    }
  } else if (data.round?.courses && Array.isArray(data.round.courses)) {
    for (const course of data.round.courses) {
      if (course.holes && Array.isArray(course.holes)) {
        rounds.push({ holes: course.holes, number: data.round.number, courseName: course.name });
      }
    }
    console.log(`[Hole Statistics] Found holes in data.round.courses (${rounds.length} courses)`);
  } else if (data.round?.holes && Array.isArray(data.round.holes)) {
    rounds = [{ holes: data.round.holes, number: data.round.number }];
    console.log(`[Hole Statistics] Found ${data.round.holes.length} holes in data.round.holes`);
  } else if (data.course?.holes && Array.isArray(data.course.holes)) {
    rounds = [{ holes: data.course.holes, number: null }];
    console.log(`[Hole Statistics] Found ${data.course.holes.length} holes in data.course.holes`);
  } else if (data.courses && Array.isArray(data.courses)) {
    for (const course of data.courses) {
      if (course.holes && Array.isArray(course.holes)) {
        rounds.push({ holes: course.holes, number: null, courseName: course.name });
      }
    }
    console.log(`[Hole Statistics] Found holes in data.courses (${rounds.length} courses)`);
  } else if (data.holes && Array.isArray(data.holes)) {
    rounds = [{ holes: data.holes, number: null }];
    console.log(`[Hole Statistics] Found ${data.holes.length} holes in data.holes`);
  } else {
    console.log(`[Hole Statistics] Could not find holes. Sample: ${JSON.stringify(data).substring(0, 500)}`);
  }

  // Debug: log first hole sample to identify field structure
  if (rounds.length > 0 && rounds[0].holes?.length > 0) {
    const sampleHole = rounds[0].holes[0];
    console.log('=== SPORTRADAR HOLE STATS RAW ===');
    console.log(`Tour: ${tourSlug}, Keys: ${Object.keys(sampleHole).join(', ')}`);
    console.log('First hole sample:', JSON.stringify(sampleHole, null, 2));
    console.log('=== END RAW ===');
  }

  const rows: SyncRow[] = [];
  for (const round of rounds) {
    const roundNum = round.number || null;
    for (const hole of round.holes || []) {
      const stats = hole.statistics || {};
      rows.push({
        tournament_id: tournament.id,
        round_number: roundNum,
        hole_number: hole.number,
        par: hole.par,
        yardage: hole.yardage,
        scoring_average: stats.scoring_avg ?? stats.scoring_average ?? hole.strokes_avg ?? hole.scoring_average ?? hole.scoring_avg ?? null,
        avg_diff: stats.avg_diff ?? stats.relative_to_par ?? hole.avg_diff ?? hole.diff ?? null,
        eagles: stats.eagles ?? hole.eagles ?? 0,
        birdies: stats.birdies ?? hole.birdies ?? 0,
        pars: stats.pars ?? hole.pars ?? 0,
        bogeys: stats.bogeys ?? hole.bogeys ?? 0,
        double_bogeys: stats.double_bogeys ?? hole.double_bogeys ?? 0,
        other: stats.other ?? hole.other ?? hole.other_scores ?? 0,
        rank: stats.rank ?? hole.rank ?? null,
        raw_data: hole,
      });
    }
  }
  let writeCounts: any = null;
  if (rows.length) {
    const columns = [...new Set(rows.flatMap(row => Object.keys(row)))].join(',');
    const current = await readAllRows((from, to) => supabase.from('sr_hole_statistics')
      .select(columns).eq('tournament_id', tournament.id)
      .order('round_number', { ascending: true }).order('hole_number', { ascending: true }).range(from, to), 'sr_hole_statistics');
    const counts = await writeSequentialRows({
      rows, current, keys: ['tournament_id', 'round_number', 'hole_number'], label: 'sr_hole_statistics',
      upsert: chunk => supabase.from('sr_hole_statistics').upsert(chunk, { onConflict: 'tournament_id,round_number,hole_number' }),
    });
    totalRecords += counts.considered - counts.failed;
    writeCounts = counts;
    console.log(`[HoleStatistics] rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
    noteSyncWrite(supabase, 'sr_hole_statistics', counts);
  }

  return { 
    records: totalRecords, 
    message: `Synced ${totalRecords} hole statistics`,
    debug: { url, topKeys, roundsFound: rounds.length, writes: { sr_hole_statistics: writeCounts } }
  };
}

// ============================================================================
// BACKFILL HOLE STATISTICS — Iterate all closed tournaments missing hole data
// ============================================================================
async function backfillHoleStatistics(supabase: any, apiKey: string) {
  // ── Step 1: Clean up zero-data rows from unsupported tours ──
  const unsupportedTourNames = ['OLY', 'USGA'];
  const { data: unsupportedSeasons } = await supabase
    .from('sr_seasons')
    .select('id')
    .in('tour_name', unsupportedTourNames);

  if (unsupportedSeasons?.length) {
    const seasonIds = unsupportedSeasons.map((s: any) => s.id);
    const { data: unsupportedTournaments } = await supabase
      .from('sr_tournaments')
      .select('id, name')
      .in('season_id', seasonIds);

    for (const t of (unsupportedTournaments || [])) {
      const { count: zeroRows } = await supabase
        .from('sr_hole_statistics')
        .select('*', { count: 'exact', head: true })
        .eq('tournament_id', t.id)
        .or('scoring_average.is.null,scoring_average.eq.0');

      if (zeroRows && zeroRows > 0) {
        await supabase
          .from('sr_hole_statistics')
          .delete()
          .eq('tournament_id', t.id)
          .or('scoring_average.is.null,scoring_average.eq.0');
        console.log(`[Backfill] Cleaned ${zeroRows} zero-data rows for ${t.name} (unsupported tour)`);
      }
    }
  }

  // ── Step 2: Get all closed tournaments ──
  const { data: tournaments, error: qErr } = await supabase
    .from('sr_tournaments')
    .select('id, sr_id, name, season_id')
    .eq('status', 'closed')
    .order('end_date', { ascending: false });

  if (qErr || !tournaments?.length) {
    return { records: 0, message: 'No closed tournaments found', debug: { error: qErr?.message } };
  }

  let totalRecords = 0;
  let processed = 0;
  let skipped = 0;
  const total = tournaments.length;
  const results: { name: string; records: number; skipped?: boolean; reason?: string }[] = [];

  for (const tournament of tournaments) {
    processed++;

    // Get season info for API URL and tour slug
    const { data: season } = await supabase
      .from('sr_seasons')
      .select('year, tour_name')
      .eq('id', tournament.season_id)
      .maybeSingle();

    const year = season?.year || new Date().getFullYear();
    const tourName = season?.tour_name || 'pga';
    
    // Use centralized tour slug mapping
    const tourSlug = getTourSlug(tourName);
    if (!tourSlug) {
      results.push({ name: tournament.name, records: 0, skipped: true, reason: `unsupported tour: ${tourName}` });
      skipped++;
      continue;
    }

    // Check if fully populated (all rows have data)
    const { count: rowsWithData } = await supabase
      .from('sr_hole_statistics')
      .select('*', { count: 'exact', head: true })
      .eq('tournament_id', tournament.id)
      .gt('scoring_average', 0);

    const { count: totalRows } = await supabase
      .from('sr_hole_statistics')
      .select('*', { count: 'exact', head: true })
      .eq('tournament_id', tournament.id);

    // Skip only if we have rows AND all of them have real data
    if (rowsWithData && rowsWithData > 0 && rowsWithData === totalRows) {
      results.push({ name: tournament.name, records: 0, skipped: true, reason: `fully populated (${rowsWithData} rows)` });
      skipped++;
      continue;
    }

    console.log(`[Backfill] (${processed}/${total}) Syncing ${tournament.name} — ${rowsWithData || 0}/${totalRows || 0} rows have data`);

    try {
      const result = await syncHoleStatistics(supabase, apiKey, tourSlug, year, tournament.sr_id, tournament.name);
      totalRecords += result.records;
      results.push({ name: tournament.name, records: result.records });
    } catch (e) {
      console.error(`[Backfill] Error for ${tournament.name}: ${e.message}`);
      results.push({ name: tournament.name, records: 0, reason: e.message });
    }

    // Rate limit: 1.5 seconds between tournaments
    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  console.log(`[Backfill] Complete: ${totalRecords} records, ${skipped} skipped, ${processed} processed`);
  return { 
    records: totalRecords, 
    message: `Backfilled hole stats: ${totalRecords} records across ${processed} tournaments (${skipped} skipped)`,
    debug: { results }
  };
}

// ============================================================================
// PLAYER PROFILE - Global: /v3/en/players/{player_id}/profile.json
// Per docs, this is a global endpoint (no tour in path)
// ============================================================================
async function syncPlayerProfile(supabase: any, apiKey: string, playerSrId: string) {
  if (!playerSrId) {
    return { records: 0, message: 'Player ID required', debug: { error: 'missing_player_id' } };
  }

  // Per API docs: /golf/{access_level}/v3/{lang}/players/{player_id}/profile.json
  const url = `${getGlobalBaseUrl()}/players/${playerSrId}/profile.json`;
  const data = await fetchSportradar(url, apiKey, 'Player Profile');
  const player = data.player || data;

  const { data: dbPlayer } = await supabase.from('sr_players').upsert({
    sr_id: playerSrId,
    first_name: player.first_name,
    last_name: player.last_name,
    full_name: `${player.first_name || ''} ${player.last_name || ''}`.trim(),
    abbr_name: player.abbr_name,
    height: player.height,
    weight: player.weight,
    birth_date: player.birthday || player.birth_date,
    birth_place: player.birth_place,
    residence: player.residence,
    college: player.college,
    turned_pro: player.turned_pro,
    country: player.country,
    country_code: player.country_code,
    handedness: player.handedness,
    gender: player.gender,
    is_amateur: player.amateur || false,
    is_member: player.member || false,
    raw_data: player,
  }, { onConflict: 'sr_id' }).select().single();

  if (dbPlayer) {
    await supabase.from('sr_player_profiles').upsert({
      player_id: dbPlayer.id,
      bio: player.bio,
      career_earnings: player.statistics?.career?.earnings,
      career_wins: player.statistics?.career?.wins,
      pga_tour_wins: player.statistics?.career?.pga_tour_wins,
      majors_won: player.statistics?.career?.majors_won,
      best_world_ranking: player.statistics?.career?.best_world_ranking,
      raw_data: data,
    }, { onConflict: 'player_id' });
  }

  return { records: 1, message: `Synced player profile`, debug: { url } };
}

// ============================================================================
// PLAYER STATISTICS - Tour-scoped: /{year}/players/statistics.json
// Note: Per docs, only available for PGA Tour
// Captures new fields
// ============================================================================
async function syncPlayerStatistics(supabase: any, apiKey: string, tour: string, year: number) {
  // Map incoming tourId param → Sportradar URL path slug
  const tourUrlMap: Record<string, string> = {
    pga: 'pga',
    lpga: 'lpga',
    eur: 'euro',
    euro: 'euro',
    'champions-tour': 'champ',
    champ: 'champ',
  };
  const tourUrlSlug = tourUrlMap[tour] || tour;
  const url = `${getTourBaseUrl(tourUrlSlug)}/${year}/players/statistics.json`;
  const data = await fetchSportradar(url, apiKey, 'Player Statistics');
  const players = data.players || [];
  let totalRecords = 0;

  // Filter by both year AND tour_name to avoid maybeSingle() returning null
  // when multiple tours exist for the same year
  // Keys = tourId param values; Values = tour_name in sr_seasons table
  const tourNameMap: Record<string, string> = {
    pga: 'pga',
    lpga: 'LPGA',
    eur: 'EURO',
    euro: 'EURO',
    'champions-tour': 'CHAMP',
    champ: 'CHAMP',
  };
  const tourName = tourNameMap[tour] || tour;
  const { data: season } = await supabase
    .from('sr_seasons')
    .select('id')
    .eq('year', year)
    .eq('tour_name', tourName)
    .limit(1)
    .maybeSingle();

  if (!season) {
    return { records: 0, message: 'Season not found - sync schedule first', debug: { url } };
  }

  const playerIds = await getExistingPlayerIds(supabase, players.map((entry: any) => (entry.player || entry).id).filter(Boolean));
  const rows: SyncRow[] = [];
  for (const playerEntry of players) {
    const player = playerEntry.player || playerEntry;
    const stats = playerEntry.statistics || player.statistics || {};
    const playerId = playerIds?.get(player.id);
    if (!playerId) continue;
    rows.push({
      player_id: playerId,
      season_id: season.id,
      fedex_points: stats.fedex_points || stats.points,
      fedex_rank: stats.fedex_rank || stats.points_rank,
      events_played: stats.events_played,
      cuts_made: stats.cuts_made,
      cuts_missed: stats.cuts_missed,
      wins: stats.first_place || stats.wins,
      second_place: stats.second_place,
      third_place: stats.third_place,
      top_10s: stats.top_10 || stats.top_10s,
      top_25s: stats.top_25 || stats.top_25s,
      withdrawals: stats.withdrawals,
      scoring_average: stats.scoring_avg || stats.scoring_average,
      driving_distance: stats.drive_avg || stats.driving_distance,
      driving_accuracy: stats.drive_acc || stats.driving_accuracy,
      greens_in_reg: stats.gir_pct || stats.greens_in_regulation,
      putting_average: stats.putt_avg || stats.putting_average,
      sand_saves: stats.sand_saves_pct || stats.sand_saves,
      holes_per_eagle: stats.holes_per_eagle,
      holes_proximity_avg: stats.holes_proximity_avg,
      strokes_gained_putting: stats.strokes_gained,
      strokes_gained_tee_green: stats.strokes_gained_tee_green,
      total_driving: stats.total_driving,
      earnings: stats.earnings,
      earnings_rank: stats.earnings_rank,
      raw_data: playerEntry,
    });
  }
  let writeCounts: any = null;
  if (rows.length) {
    const columns = [...new Set(rows.flatMap(row => Object.keys(row)))].join(',');
    const current = await readAllRows((from, to) => supabase.from('sr_player_statistics')
      .select(columns).eq('season_id', season.id).order('player_id', { ascending: true }).range(from, to), 'sr_player_statistics');
    writeCounts = await writeChangedRows({
      rows, current, keys: ['player_id', 'season_id'], label: 'sr_player_statistics',
      upsert: chunk => supabase.from('sr_player_statistics').upsert(chunk, { onConflict: 'player_id,season_id' }),
    });
    totalRecords += writeCounts.considered - writeCounts.failed;
    console.log(`[PlayerStatistics] rows_considered=${writeCounts.considered} rows_written=${writeCounts.written} rows_skipped=${writeCounts.skipped} rows_failed=${writeCounts.failed}`);
    noteSyncWrite(supabase, 'sr_player_statistics', writeCounts);
  }

  return { records: totalRecords, message: `Synced ${totalRecords} player statistics`, debug: { url, writes: { sr_player_statistics: writeCounts } } };
}

// ============================================================================
// BACKFILL TEE TIMES — Sync tee times for all completed/inprogress tournaments
// ============================================================================
async function backfillTeeTimes(supabase: any, apiKey: string) {
  const { data: tournaments } = await supabase
    .from('sr_tournaments')
    .select('id, sr_id, name, season_id, status')
    .in('status', ['closed', 'inprogress'])
    .order('end_date', { ascending: false });

  if (!tournaments?.length) return { records: 0, message: 'No tournaments found' };

  let totalRecords = 0;
  let processed = 0;
  let skipped = 0;
  const debug: any[] = [];

  for (const tournament of tournaments) {
    processed++;

    // Get season info
    const { data: season } = await supabase
      .from('sr_seasons')
      .select('year, tour_name')
      .eq('id', tournament.season_id)
      .maybeSingle();

    const year = season?.year || new Date().getFullYear();
    const tourSlug = getTourSlugForTeeTimes(season?.tour_name || 'pga');
    if (isRetiredTourName(season?.tour_name)) { skipped++; continue; }
    
    if (!tourSlug) {
      skipped++;
      debug.push({ name: tournament.name, status: 'skipped', reason: 'unsupported tour' });
      continue;
    }

    // Check if already has tee time data
    const { count: existingRows } = await supabase
      .from('sr_tee_times')
      .select('*', { count: 'exact', head: true })
      .eq('tournament_id', tournament.id);

    if (existingRows && existingRows > 0) {
      skipped++;
      continue;
    }

    console.log(`[Backfill Tee Times] (${processed}/${tournaments.length}) Syncing ${tournament.name}`);

    try {
      const result = await syncTeeTimes(supabase, apiKey, tourSlug, year, tournament.sr_id, 'rounds');
      totalRecords += result?.records || 0;
      debug.push({ name: tournament.name, status: 'synced', records: result?.records || 0 });
    } catch (e) {
      console.error(`[Backfill Tee Times] Error for ${tournament.name}: ${e.message}`);
      debug.push({ name: tournament.name, status: 'error', error: e.message });
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  return {
    records: totalRecords,
    message: `Backfilled tee times for ${processed} tournaments (${skipped} skipped)`,
    debug,
  };
}
