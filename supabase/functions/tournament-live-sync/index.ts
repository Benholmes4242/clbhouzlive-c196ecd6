import { corsFor } from '../_shared/cors.ts';
import { activeTournamentRows, activeSyncTours, isRetiredTourName } from '../_shared/tourRetirement.ts';
/**
 * tournament-live-sync — Sync ALL in-hours live tournaments per invocation
 *
 * Called by pg_cron every minute. Fetches every inprogress tournament,
 * filters to those within playing hours (5 AM – 9 PM local), and syncs
 * ALL of them in parallel. Gated tournaments get their last_live_sync
 * stamped so the round-robin debt is cleared.
 *
 * Every in-hours tournament is processed each minute; provider fetches use
 * ../_shared/sportradarCadence.ts. Local writes and close-out stay ungated.
 * Supabase Realtime broadcasts DB changes instantly to all connected clients.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { isWithinPlayingHoursForTimezone, isTournamentDay } from '../_shared/countryTimezoneMap.ts'
import { getActiveRound } from '../_shared/roundState.ts'
import { dispatchTeeAlerts } from './teeAlerts.ts'
import { shouldFetchLeaderboard, shouldFetchScorecards, shouldFetchHoleStats, shouldFetchInPlayTeeTimes, shouldResolveStatus, shouldFetchPreEventTeeTimes, nextTeeTimesRound } from '../_shared/sportradarCadence.ts'
import { logSportradarCall } from '../_shared/sportradarCallLog.ts'
import { chunkRows, readAllRows, writeChangedRows, type SyncRow } from '../_shared/rowDiff.ts'
import { getTourSlug } from '../_shared/tourSlug.ts'
import { LIVE_POLL_STATUSES, STALE_AUTO_CLOSE_STATUSES, CLOSED_FEED_STATUSES, statusToWrite, soleWinnerSrId, shouldDateClose, dateClosePayload } from './liveStatus.ts'

const getAccessLevel = () => Deno.env.get('SPORTRADAR_ACCESS_LEVEL') || 'production';
const getTourBaseUrl = (tour: string = 'pga') =>
  `https://api.sportradar.com/golf/${getAccessLevel()}/${tour}/v3/en`;

// Build a readable abbreviated team name from a list of player members.
function buildAbbrName(players: Array<{ last_name?: string | null; abbr_name?: string | null }>): string {
  return players
    .map(p => p.last_name || p.abbr_name || '?')
    .join(' / ');
}

interface PendingLiveTournament {
  id: string;
  sr_id: string;
  name: string;
  season_id: string;
}

interface StatusResolverResult {
  tournamentId: string;
  tournamentName: string;
  resolved: boolean;
  reason: string;
}

interface TournamentSyncResult {
  name: string;
  records: number;
  gated: boolean;
  gateReason?: string;
  transitionedToClosed: boolean;
  roundCompleteTriggered: boolean;
  error?: string;
  durationMs: number;
}

type TournamentPatch = { id: string; values: Record<string, unknown> };

function noteLiveWrite(supabase: any, table: string, counts: any) {
  if (!counts) return;
  const all = (supabase as any).__brief101Writes ??= new Map<string, any>();
  const prior = all.get(table) ?? { considered: 0, written: 0, skipped: 0, failed: 0 };
  for (const key of ['considered', 'written', 'skipped', 'failed']) prior[key] += counts[key] ?? 0;
  all.set(table, prior);
}

async function writeTournamentPatches(supabase: any, patches: TournamentPatch[], label: string) {
  const totals: any = { considered: 0, written: 0, skipped: 0, failed: 0 };
  const failedIds = new Set<string>();
  if (!patches.length) return { counts: totals, failedIds };
  const columns = [...new Set(patches.flatMap(patch => ['id', ...Object.keys(patch.values)]))].join(',');
  const current = await readAllRows((from, to) => supabase.from('sr_tournaments')
    .select(columns).in('id', patches.map(patch => patch.id)).order('id', { ascending: true }).range(from, to), label);

  // A failed current-row read falls back to update-only writes, never sparse
  // upserts that could insert an incomplete tournament.
  if (current === null) {
    for (const patch of patches) {
      const counts = await writeChangedRows({
        rows: [{ id: patch.id, ...patch.values }], current: null, keys: ['id'], label,
        upsert: async () => {
          const result = await supabase.from('sr_tournaments').update(patch.values).eq('id', patch.id);
          if (result.error) failedIds.add(patch.id);
          return result;
        },
      });
      for (const key of ['considered', 'written', 'skipped', 'failed']) totals[key] += (counts as any)[key];
    }
  } else {
    const counts = await writeChangedRows({
      rows: patches.map(patch => ({ id: patch.id, ...patch.values })), current, keys: ['id'], label,
      upsert: async rows => {
        const result = await supabase.from('sr_tournaments').upsert(rows, { onConflict: 'id' });
        if (result.error && rows.length === 1) failedIds.add(String(rows[0].id));
        return result;
      },
    });
    Object.assign(totals, counts);
  }
    console.log(`[TournamentWrites] ${label} rows_considered=${totals.considered} rows_written=${totals.written} rows_skipped=${totals.skipped} rows_failed=${totals.failed}`);
  noteLiveWrite(supabase, 'sr_tournaments', totals);
  return { counts: totals, failedIds };
}

function createTournamentPatchQueue(supabase: any) {
  const patches: TournamentPatch[] = [];
  return {
    enqueue(id: string, values: Record<string, unknown>) { patches.push({ id, values }); },
    async flush() {
      const groups = new Map<string, TournamentPatch[]>();
      for (const patch of patches) {
        const shape = Object.keys(patch.values).sort().join(',');
        groups.set(shape, [...(groups.get(shape) ?? []), patch]);
      }
      const totals: any = { considered: 0, written: 0, skipped: 0, failed: 0 };
      for (const [shape, rows] of groups) {
        const { counts } = await writeTournamentPatches(supabase, rows, `queued ${shape}`);
        for (const key of ['considered', 'written', 'skipped', 'failed']) totals[key] += (counts as any)[key];
      }
      patches.length = 0;
      return totals;
    },
  };
}

Deno.serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();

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

    // Create sync log entry
    const { data: syncLog } = await supabase
      .from('sr_sync_log')
      .insert({ sync_type: 'live_auto_sync', tour_id: 'all', status: 'pending' })
      .select()
      .single();
    const syncLogId = syncLog?.id;

    // ── Housekeeping (lightweight, every invocation — no API calls) ───
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    // 0. Manual close-out for an event that was closed before the
    //    reconciliation existed: POST { reconcileTournamentId }.
    let manualBody: any = null;
    try { manualBody = req.method === 'POST' ? await req.clone().json() : null; } catch { manualBody = null; }
    if (manualBody?.reconcileTournamentId) {
      const { data: t } = await supabase
        .from('sr_tournaments')
        .select('id, sr_id, name, season_id, start_date, timezone')
        .eq('id', manualBody.reconcileTournamentId)
        .maybeSingle();
      if (!t) {
        return new Response(JSON.stringify({ error: 'Tournament not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      if (!(await activeTournamentRows(supabase, [t])).length) return new Response(JSON.stringify({ error: 'Tour retired' }), { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      const r = await reconcileFinal(supabase, sportradarApiKey, t);
      return new Response(JSON.stringify({ reconciled: t.name, ...r }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // 1. Auto-close stale tournaments whose end_date has passed.
    //    Nothing polls after the final group finishes, so before closing, each
    //    stale event gets ONE full leaderboard fetch; when the feed reports it
    //    closed, that pass writes the final rounds without the thru gate.
    //    BRIEF_TOUR_CLOSE_ONLY_WHEN_FINAL: an event closes by date only when
    //    that fetch reported a final feed status, or its end_date is more than
    //    STALE_CLOSE_BACKSTOP_DAYS ago. A date close never names a winner.
    const { data: staleCandidates } = await supabase
      .from('sr_tournaments')
      .select('id, sr_id, name, season_id, start_date, end_date, timezone')
      .in('status', STALE_AUTO_CLOSE_STATUSES) // never a playoff/suspended event
      .lt('end_date', today);
    const staleTournaments: Array<{ id: string; name: string }> = [];
    const staleCloseIds: string[] = [];
    for (const t of await activeTournamentRows(supabase, staleCandidates ?? [])) {
      let final = false;
      let feedStatus: string | undefined;
      try {
        const r = await reconcileFinal(supabase, sportradarApiKey, t);
        final = r.final; feedStatus = r.sportradarStatus;
      } catch (e: any) { console.error(`[LiveSync] Close-out fetch failed for ${t.name}:`, e?.message ?? String(e)); }
      if (!shouldDateClose(final, String(t.end_date), today)) {
        console.log(`[LiveSync] Left open ${t.name}: feed '${feedStatus ?? 'unknown'}', end_date ${t.end_date}`);
        continue;
      }
      staleCloseIds.push(t.id);
    }

    const staleCounts = { considered: staleCloseIds.length, written: 0, skipped: 0, failed: 0 };
    for (const chunk of chunkRows(staleCloseIds)) {
      const { data: closed, error } = await supabase.from('sr_tournaments').update(dateClosePayload())
        .in('id', chunk).in('status', STALE_AUTO_CLOSE_STATUSES).select('id,name');
      if (!error) {
        staleCounts.written += closed?.length ?? 0;
        staleTournaments.push(...(closed ?? []));
        continue;
      }
      console.error(`[LiveSync] Date close batch failed; retrying per tournament:`, error.message);
      for (const id of chunk) {
        const { data: closedRow, error: rowError } = await supabase.from('sr_tournaments').update(dateClosePayload())
          .eq('id', id).in('status', STALE_AUTO_CLOSE_STATUSES).select('id,name');
        if (rowError) {
          staleCounts.failed++;
          console.error(`[LiveSync] Date close failed for ${id}:`, rowError.message);
        } else {
          staleCounts.written += closedRow?.length ?? 0;
          staleTournaments.push(...(closedRow ?? []));
        }
      }
    }
    noteLiveWrite(supabase, 'sr_tournaments', staleCounts);

    if (staleTournaments.length) {
      console.log(`[LiveSync] Auto-closed ${staleTournaments.length} stale tournament(s):`,
        staleTournaments.map((t: any) => t.name).join(', '));
    }

    // 2. Status resolver — uses 1 API call per pending tournament
    const statusResolverResults = shouldResolveStatus(now)
      ? await resolveToLiveStatus(supabase, sportradarApiKey, today)
      : [];
    const resolved = statusResolverResults.filter(r => r.resolved).length;
    if (resolved > 0) {
      console.log(`[LiveSync] Status resolver: ${resolved} tournament(s) transitioned to inprogress`);
    }

    // 3. Pre-tournament tee times sync — for tournaments starting within 3 days
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    const todayStr = today;
    const futureStr = threeDaysFromNow.toISOString().split('T')[0];
    
    const { data: upcomingTournaments } = await supabase
      .from('sr_tournaments')
      .select('id, sr_id, name, season_id, start_date')
      .in('status', ['created', 'scheduled'])
      .lte('start_date', futureStr)
      .gte('start_date', todayStr);

    if (upcomingTournaments?.length) {
      if (shouldFetchPreEventTeeTimes(now)) {
        console.log(`[LiveSync] ${upcomingTournaments.length} upcoming tournament(s) within 3 days — syncing tee times`);
        for (const upcoming of await activeTournamentRows(supabase, upcomingTournaments)) {
          const { data: uSeason } = await supabase.from('sr_seasons').select('year, tour_name').eq('id', upcoming.season_id).maybeSingle();
          const uYear = uSeason?.year || new Date().getFullYear();
          const uTourSlug = getTourSlugForTeeTimes(uSeason?.tour_name || 'pga');
          if (!uTourSlug) continue;

          try {
            const syncUrl = `${supabaseUrl}/functions/v1/sportradar-sync`;
            for (const roundNumber of [1, 2]) {
              await fetch(syncUrl, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${supabaseServiceKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  action: 'tee_times',
                  tournamentId: upcoming.sr_id,
                  tourId: uTourSlug,
                  year: uYear,
                  roundNumber,
                }),
              });
            }
            console.log(`[LiveSync] Pre-tournament tee times synced for ${upcoming.name}`);
          } catch (e) {
            console.warn(`[LiveSync] Pre-tournament tee times failed for ${upcoming.name}: ${e.message}`);
          }
        }
      }

      // ── Auto-regeneration: refresh stale predictions for imminent tournaments ──
      for (const upcoming of await activeTournamentRows(supabase, upcomingTournaments)) {
        try {
          const startDate = new Date(upcoming.start_date);
          const now = new Date();
          const hoursUntilStart = (startDate.getTime() - now.getTime()) / (1000 * 60 * 60);

          // Only auto-regenerate if tournament starts within 24 hours
          if (hoursUntilStart > 24 || hoursUntilStart < 0) continue;

          // Check if predictions exist and how old they are
          const { data: existingPrediction } = await supabase
            .from('ai_predictions')
            .select('id, generated_at')
            .eq('tournament_id', upcoming.id)
            .order('generated_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (!existingPrediction) {
            console.log(`[LiveSync] No predictions for ${upcoming.name} (starts in ${Math.round(hoursUntilStart)}h) — triggering generation`);
          } else {
            const generatedAt = new Date(existingPrediction.generated_at);
            const ageHours = (now.getTime() - generatedAt.getTime()) / (1000 * 60 * 60);

            if (ageHours < 48) {
              continue; // Predictions are fresh enough
            }
            console.log(`[LiveSync] Predictions for ${upcoming.name} are ${Math.round(ageHours)}h old (starts in ${Math.round(hoursUntilStart)}h) — triggering regeneration`);
          }

          // Trigger regeneration
          const genUrl = `${supabaseUrl}/functions/v1/generate-predictions`;
          await fetch(genUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${supabaseServiceKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              tournamentId: upcoming.id,
              forceRegenerate: true,
            }),
          });
          console.log(`[LiveSync] Auto-regeneration triggered for ${upcoming.name}`);
        } catch (e) {
          console.warn(`[LiveSync] Auto-regeneration failed for ${upcoming.name}: ${e.message}`);
        }
      }
    }

    const { data: liveTournaments, error: queryError } = await supabase
      .from('sr_tournaments')
      .select('id, sr_id, name, status, start_date, end_date, season_id, last_live_sync, timezone')
      .in('status', LIVE_POLL_STATUSES) // inprogress + playoff + suspended
      .order('last_live_sync', { ascending: true, nullsFirst: true });

    if (queryError) {
      throw new Error(`Failed to query live tournaments: ${queryError.message}`);
    }

    // No inprogress tournaments: return early (zero API calls)
    if (!liveTournaments || liveTournaments.length === 0) {
      await dispatchTeeAlerts(supabase);
      const msg = 'No live tournaments found';
      console.log(`[LiveSync] ${msg}`);
      if (syncLogId) {
        await supabase.from('sr_sync_log').update({
          status: 'success', records_synced: 0, completed_at: new Date().toISOString(),
          error_message: JSON.stringify({ message: msg, writes: Object.fromEntries((supabase as any).__brief101Writes ?? []) })
        }).eq('id', syncLogId);
      }
      return new Response(
        JSON.stringify({ success: true, message: msg, duration: Date.now() - startTime }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[LiveSync] version=2026-10-26-close-only-when-final-v5`);
    console.log(`[LiveSync] Found ${liveTournaments.length} inprogress tournament(s)`);

    // ── Sync all tournaments (gated ones get stamped, not skipped) ────
    const tournamentPatches = createTournamentPatchQueue(supabase);
    const syncResults = await Promise.all(
      (await activeTournamentRows(supabase, liveTournaments)).map(tournament => syncTournament(supabase, sportradarApiKey, tournament, now, tournamentPatches))
    );
    await tournamentPatches.flush();

    const totalRecords = syncResults.reduce((sum, r) => sum + r.records, 0);
    const inHoursCount = syncResults.filter(r => !r.gated).length;
    const gatedCount = syncResults.filter(r => r.gated).length;
    const totalDuration = Date.now() - startTime;

    if (syncLogId) {
      await supabase.from('sr_sync_log').update({
        status: 'success', records_synced: totalRecords, completed_at: new Date().toISOString(),
        error_message: JSON.stringify({ writes: Object.fromEntries((supabase as any).__brief101Writes ?? []) }),
      }).eq('id', syncLogId);
    }

    console.log(`[LiveSync] ✓ Complete: ${inHoursCount} synced, ${gatedCount} gated, ${totalRecords} records in ${totalDuration}ms`);

    // Existing minute run, after fresh scores/draws; no new schedule or cron.
    await dispatchTeeAlerts(supabase);

    return new Response(
      JSON.stringify({
        success: true,
        tournaments: syncResults.map(r => ({
          name: r.name,
          records: r.records,
          gated: r.gated,
          gateReason: r.gateReason,
          transitionedToClosed: r.transitionedToClosed,
          roundCompleteTriggered: r.roundCompleteTriggered,
          error: r.error,
          durationMs: r.durationMs,
        })),
        summary: { inHoursCount, gatedCount, totalRecords, totalDuration },
        staleClosed: staleTournaments.length,
        statusResolved: resolved,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[LiveSync] Fatal error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ── Per-tournament sync (FIX 1 + FIX 2) ──────────────────────────────
// FIX 1: Gated tournaments stamp last_live_sync so round-robin advances.
// FIX 2: Called for ALL tournaments per invocation, not just the stalest.
//
// Round detection lives in ../_shared/roundState.ts (getActiveRound) — the
// single source of truth. Do not re-derive the active round in this file.


async function syncTournament(
  supabase: any,
  sportradarApiKey: string,
  tournament: any,
  now: Date,
  tournamentPatches: ReturnType<typeof createTournamentPatchQueue>,
): Promise<TournamentSyncResult> {
  const tStart = Date.now();
  const tournamentTz = tournament.timezone || 'America/New_York';
  const timeCheck = isWithinPlayingHoursForTimezone(tournamentTz);
  const dateCheck = isTournamentDay(tournament.start_date, tournament.end_date, tournamentTz);

  // ── FIX 1: Stamp gated tournaments so round-robin advances ───────
  // Still compute/write current round from our DB here: the playing-hours gate
  // only protects Sportradar API calls, not local rollover state.
  if (!timeCheck.allowed) {
    console.log(`[LiveSync] Gated: ${tournament.name} — ${timeCheck.reason}`);
    const active = await getActiveRound(supabase, tournament.id, tournament);
    const roundStatusToWrite: string = active.source === 'leaderboard' ? 'live' : 'scheduled';
    console.log(`[LiveSync] ${tournament.name}: R${active.round} (${active.source}${active.confident ? '' : ', low-confidence'}, sched R${active.scheduledRound}, playing R${active.playingRound}, live R${active.liveRound ?? 'none'}, inProgress=${active.inProgress}) [gated write]`);
    tournamentPatches.enqueue(tournament.id, {
      last_live_sync: new Date().toISOString(),
      current_round: active.round,
      current_round_status: roundStatusToWrite,
    });
    return {
      name: tournament.name,
      records: 0,
      gated: true,
      gateReason: timeCheck.reason,
      transitionedToClosed: false,
      roundCompleteTriggered: false,
      durationMs: Date.now() - tStart,
    };
  }

  // Date check is informational only — trust inprogress status over date range
  if (!dateCheck.isActive) {
    console.log(`[LiveSync] Note: ${dateCheck.reason} — but status is inprogress, syncing anyway (status ${tournament.status})`);
  }

  // Get season info
  const { data: seasonData } = await supabase
    .from('sr_seasons')
    .select('id, year, tour_name')
    .eq('id', tournament.season_id)
    .maybeSingle();

  const year = seasonData?.year || new Date().getFullYear();
  const tour = mapTourName(seasonData?.tour_name || 'pga');

  // ── Sync leaderboard ─────────────────────────────────────────────
  let leaderboardRecords = 0;
  let sportradarStatus: string | undefined;
  let syncError: string | undefined;

  if (shouldFetchLeaderboard(now)) {
    try {
      const result = await syncLeaderboard(supabase, sportradarApiKey, tour, year, tournament.sr_id, tournament.id, tournament);
      leaderboardRecords = result.records;
      sportradarStatus = result.sportradarStatus;
    } catch (error) {
      syncError = error.message;
      console.error(`[LiveSync] Leaderboard error for ${tournament.name}:`, error.message);
    }
  }

  // Single source of truth for the active round. Leaderboard-derived when we
  // have data; venue-local date-math only as a pre-play fallback.
  const active = await getActiveRound(supabase, tournament.id, tournament);
  const roundToWrite: number | undefined = active.round;
  // Pre-play state so the client can distinguish "R3 scheduled" from "R3 live"
  // without re-implementing round detection.
  const roundStatusToWrite: string = active.source === 'leaderboard' ? 'live' : 'scheduled';
  console.log(`[LiveSync] ${tournament.name}: R${active.round} (${active.source}${active.confident ? '' : ', low-confidence'}, sched R${active.scheduledRound}, playing R${active.playingRound}, live R${active.liveRound ?? 'none'}, inProgress=${active.inProgress})`);



  // ── Round-completion detection ────────────────────────────────────
  let roundCompleteTriggered = false;
  if (leaderboardRecords > 0) {
    try {
      roundCompleteTriggered = await checkAndTriggerRoundComplete(supabase, tournament.id, tournament.name);
    } catch (err) {
      console.error(`[LiveSync] Round-complete check error:`, err.message);
    }
  }

  // ── Periodic hole stats safety net (shared quota cadence) ────────
  const tourSlug = getTourSlug(seasonData?.tour_name || 'pga');
  const shouldSyncHoleStats = shouldFetchHoleStats(now);

  if (shouldSyncHoleStats && tourSlug) {
    try {
      console.log(`[LiveSync] Running periodic hole stats sync for ${tournament.name}`);
      const syncUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/sportradar-sync`;
      await fetch(syncUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'hole_stats',
          tournamentId: tournament.sr_id,
          tourId: tourSlug,
          year: year,
        }),
      });
      console.log(`[LiveSync] Hole stats refreshed for ${tournament.name}`);
    } catch (e) {
      console.warn(`[LiveSync] Hole stats sync failed for ${tournament.name}: ${e.message}`);
    }
  } else if (shouldSyncHoleStats && !tourSlug) {
    console.log(`[LiveSync] Skipping hole stats for ${tournament.name} — unsupported tour`);
  }

  // ── Periodic next-round tee times (shared quota cadence) ───────
  const teeTimesTourSlug = getTourSlugForTeeTimes(seasonData?.tour_name || 'pga');
  const shouldSyncTeeTimes = shouldFetchInPlayTeeTimes(now);
  const teeTimesRound = nextTeeTimesRound(active.round);

  if (shouldSyncTeeTimes && teeTimesTourSlug && teeTimesRound !== null) {
    try {
      console.log(`[LiveSync] Syncing tee times for ${tournament.name}`);
      const syncUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/sportradar-sync`;
      await fetch(syncUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'tee_times',
          tournamentId: tournament.sr_id,
          tourId: teeTimesTourSlug,
          year: year,
          roundNumber: teeTimesRound,
        }),
      });
      console.log(`[LiveSync] Tee times refreshed for ${tournament.name}`);
    } catch (e) {
      console.warn(`[LiveSync] Tee times sync failed for ${tournament.name}: ${e.message}`);
    }
  }

  // ── Periodic active-round scorecards (shared quota cadence) ─────
  // PGA, DP World, Champions, LPGA, and Korn Ferry tours get hole-by-hole scorecards
  const scorecardTours = activeSyncTours(['pga', 'euro', 'champ', 'lpga', 'pgad']);
  const shouldSyncScorecards = shouldFetchScorecards(now) && scorecardTours.includes(tour.toLowerCase());

  if (shouldSyncScorecards) {
    try {
      const activeRound = roundToWrite ?? 1;
      console.log(`[LiveSync] Triggering scorecards sync for ${tournament.name}, round ${activeRound}`);

      const syncUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/sportradar-sync`;
      await fetch(syncUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'scorecards',
          tournamentId: tournament.sr_id,
          tourId: tour,
          roundNumber: activeRound,
          year: year,
        }),
      });

      console.log(`[LiveSync] Scorecards sync complete for ${tournament.name}, round ${activeRound}`);
    } catch (e) {
      console.warn(`[LiveSync] Scorecards sync failed for ${tournament.name}: ${e.message}`);
    }
  } else if (shouldFetchScorecards(now) && !scorecardTours.includes(tour)) {
    console.log(`[LiveSync] Skipping scorecards for ${tournament.name} — ${tour} tour not prioritised`);
  }

  // ── Lifecycle: check if Sportradar reports tournament as closed ───
  let transitionedToClosed = false;
  const closedStatuses = CLOSED_FEED_STATUSES;

  if (sportradarStatus && closedStatuses.includes(sportradarStatus.toLowerCase())) {
    console.log(`[LiveSync] Sportradar reports ${tournament.name} as '${sportradarStatus}' — transitioning to closed`);

    // winner_id only for exactly ONE position-1 row with strokes; a tie names nobody.
    const { data: leaderRows } = await supabase
      .from('sr_leaderboards')
      .select('position, strokes, sr_players!inner(sr_id)')
      .eq('tournament_id', tournament.id)
      .eq('position', 1)
      .gt('strokes', 0);
    const winnerId: string | null = soleWinnerSrId((leaderRows ?? []).map((r: any) => ({ position: r.position, strokes: r.strokes, sr_id: r.sr_players?.sr_id ?? null })));
    if (!winnerId && (leaderRows?.length ?? 0) > 1) {
      console.log(`[LiveSync] ${tournament.name}: ${leaderRows!.length} rows at position 1 — winner_id left null`);
    }

    const updatePayload: any = { status: 'closed', last_live_sync: new Date().toISOString() };
    if (winnerId) updatePayload.winner_id = winnerId;
    if (roundToWrite !== undefined) updatePayload.current_round = roundToWrite;
    updatePayload.current_round_status = 'complete';

    const { failedIds: closeFailures } = await writeTournamentPatches(supabase, [{ id: tournament.id, values: updatePayload }], 'feed-final close');
    const closeError = closeFailures.has(tournament.id);

    if (!closeError) {
      transitionedToClosed = true;
      console.log(`[LiveSync] ✓ Transitioned ${tournament.name} to closed${winnerId ? ` (winner: ${winnerId})` : ''}`);

      // ── Final hole stats sync on tournament close ──────────────
      if (tourSlug) {
        try {
          console.log(`[LiveSync] Running final hole stats sync for ${tournament.name}`);
          const syncUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/sportradar-sync`;
          await fetch(syncUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'hole_stats',
              tournamentId: tournament.sr_id,
              tourId: tourSlug,
              year: year,
            }),
          });
          console.log(`[LiveSync] Final hole stats completed for ${tournament.name}`);
        } catch (e) {
          console.warn(`[LiveSync] Final hole stats failed for ${tournament.name}: ${e.message}`);
        }
      }

      // ── Final tee times sync on tournament close ──────────────
      const closeTeeTimesSlug = getTourSlugForTeeTimes(seasonData?.tour_name || 'pga');
      if (closeTeeTimesSlug) {
        try {
          console.log(`[LiveSync] Running final tee times sync for ${tournament.name}`);
          const syncUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/sportradar-sync`;
          await fetch(syncUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'tee_times',
              tournamentId: tournament.sr_id,
              tourId: closeTeeTimesSlug,
              year: year,
            }),
          });
          console.log(`[LiveSync] Final tee times completed for ${tournament.name}`);
        } catch (e) {
          console.warn(`[LiveSync] Final tee times failed for ${tournament.name}: ${e.message}`);
        }
      }

      // ── Final all-rounds scorecard sync on tournament close ──────
      if (tourSlug) {
        console.log(`[LiveSync] Running final all-rounds scorecard sync for ${tournament.name}`);
        const syncUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/sportradar-sync`;

        for (const round of [1, 2, 3, 4]) {
          let attempts = 0;
          let success = false;

          while (attempts < 3 && !success) {
            try {
              console.log(`[LiveSync] Syncing scorecard round ${round} for ${tournament.name} (attempt ${attempts + 1}/3)`);
              const res = await fetch(syncUrl, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  action: 'scorecards',
                  tournamentId: tournament.sr_id,
                  tourId: tourSlug,
                  year: year,
                  roundNumber: round,
                }),
              });
              if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
              console.log(`[LiveSync] ✓ Scorecard round ${round} completed for ${tournament.name}`);
              success = true;
            } catch (e) {
              attempts++;
              console.warn(`[LiveSync] Scorecard round ${round} attempt ${attempts}/3 failed for ${tournament.name}: ${e.message}`);
              if (attempts < 3) await new Promise(r => setTimeout(r, 2000 * attempts)); // 2s then 4s backoff
            }
          }

          if (!success) {
            console.error(`[LiveSync] ❌ SCORECARD SYNC PERMANENTLY FAILED — tournament: ${tournament.name} (${tournament.id}), round: ${round}. Manual backfill required.`);
          }

          // Delay between rounds to avoid Sportradar rate limiting
          await new Promise(r => setTimeout(r, 800));
        }
        console.log(`[LiveSync] Final all-rounds scorecard sync finished for ${tournament.name}`);
      }
    }
  } else {
    // Update last_live_sync timestamp and current_round
    const updatePayload: any = { last_live_sync: new Date().toISOString() };
    // Feed playoff/suspended statuses are written through, never replaced by inprogress.
    const nextStatus = statusToWrite(sportradarStatus, tournament.status);
    if (nextStatus) {
      updatePayload.status = nextStatus;
      console.log(`[LiveSync] ${tournament.name}: status ${tournament.status} → ${nextStatus} (feed '${sportradarStatus}')`);
    }
    if (roundToWrite !== undefined) {
      updatePayload.current_round = roundToWrite;
      updatePayload.current_round_status = roundStatusToWrite;
    }
    tournamentPatches.enqueue(tournament.id, updatePayload);
  }

  const durationMs = Date.now() - tStart;
  console.log(`[LiveSync] ✓ ${tournament.name}: ${leaderboardRecords} records in ${durationMs}ms${roundCompleteTriggered ? ' [round-complete triggered]' : ''}`);

  return {
    name: tournament.name,
    records: leaderboardRecords,
    gated: false,
    transitionedToClosed,
    roundCompleteTriggered,
    error: syncError,
    durationMs,
  };
}

// ── Round-completion detection ───────────────────────────────────────

async function checkAndTriggerRoundComplete(
  supabase: any, tournamentId: string, tournamentName: string
): Promise<boolean> {
  const { data: entries } = await supabase
    .from('sr_leaderboards')
    .select('round_1, round_2, round_3, round_4, status')
    .eq('tournament_id', tournamentId)
    .not('status', 'in', '("cut","wd","dq","dns")');

  if (!entries || entries.length === 0) return false;

  let completedRound: number | null = null;
  let completedCount = 0;
  for (const round of [1, 2, 3, 4]) {
    const scored = entries.filter((e: any) => e[`round_${round}`] != null).length;
    const ratio = scored / entries.length;
    if (ratio >= 0.8) {
      completedRound = round;
      completedCount = scored;
    } else {
      break;
    }
  }

  if (completedRound == null) return false;
  const currentRound = completedRound;

  const { data: existing } = await supabase
    .from('sr_sync_log')
    .select('id')
    .eq('sync_type', 'round_complete')
    .eq('tournament_id', tournamentId)
    .like('error_message', `%round_${currentRound}%`)
    .limit(1);

  if (existing?.length) return false;

  console.log(`[LiveSync] Round ${currentRound} complete for ${tournamentName} (${completedCount}/${entries.length} round scores) — triggering round-complete`);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const response = await fetch(`${supabaseUrl}/functions/v1/tournament-round-complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseServiceKey}`,
      },
      body: JSON.stringify({ tournamentId, roundNumber: currentRound }),
    });

    await supabase.from('sr_sync_log').insert({
      sync_type: 'round_complete',
      tournament_id: tournamentId,
      status: response.ok ? 'success' : 'error',
      error_message: `round_${currentRound}`,
      records_synced: 0,
    });

    return response.ok;
  } catch (err) {
    console.error(`[LiveSync] Failed to invoke tournament-round-complete:`, err.message);
    return false;
  }
}

// ── Helpers ───────────────────────────────────────────────────────────

function mapTourName(tourName: string): string {
  const name = tourName.toLowerCase();
  if (name.includes('liv')) return 'liv';
  if (name.includes('lpga')) return 'lpga';
  if (name.includes('dp world') || name.includes('european') || name.includes('euro')) return 'euro';
  if (name.includes('champions') || name.includes('champ')) return 'champ';
  if (name.includes('korn ferry') || name.includes('pgad')) return 'pgad';
  if (name.includes('pga')) return 'pga';
  return 'pga';
}

// Tour slug mapping for hole statistics — returns null for unsupported tours

// Tour slug mapping for tee times — includes LIV (which has tee time data)
function getTourSlugForTeeTimes(tourName: string): string | null {
  const normalized = (tourName || '').toUpperCase();
  const map: Record<string, string | null> = {
    'PGA': 'pga',
    'LPGA': 'lpga',
    'EURO': 'euro',
    'DP': 'euro',
    'CHAMP': 'champ',
    'PGAD': 'pgad',
    'LIV': 'liv',
    'OLY': null,
    'USGA': null,
  };
  return map[normalized] ?? (normalized.includes('LIV') ? 'liv' : 'pga');
}

// ── Status Resolver ──────────────────────────────────────────────────

async function resolveToLiveStatus(
  supabase: any, apiKey: string, today: string
): Promise<StatusResolverResult[]> {
  const results: StatusResolverResult[] = [];
  const livePatches: TournamentPatch[] = [];

  const { data: pendingLive, error } = await supabase
    .from('sr_tournaments')
    .select('id, sr_id, name, season_id')
    .in('status', ['created', 'scheduled'])
    .lte('start_date', today)
    .gte('end_date', today);

  if (error || !pendingLive?.length) return results;

  const seasonIds = [...new Set(pendingLive.map((t: PendingLiveTournament) => t.season_id).filter(Boolean))];
  const { data: seasons } = await supabase.from('sr_seasons').select('id, year, tour_name').in('id', seasonIds);
  const seasonMap = new Map(seasons?.map((s: any) => [s.id, s]) || []);

  for (const tournament of pendingLive as PendingLiveTournament[]) {
    const season = seasonMap.get(tournament.season_id);
    const year = season?.year || new Date().getFullYear();
    const tour = mapTourName(season?.tour_name || 'pga');
    if (isRetiredTourName(season?.tour_name)) continue;

    try {
      const hasLiveData = await checkForLiveLeaderboard(apiKey, tour, year, tournament.sr_id, tournament.name);

      if (hasLiveData) {
        livePatches.push({ id: tournament.id, values: { status: 'inprogress', last_live_sync: new Date().toISOString() } });
      } else {
        results.push({
          tournamentId: tournament.id, tournamentName: tournament.name,
          resolved: false, reason: 'No leaderboard data from Sportradar'
        });
      }
      await new Promise(resolve => setTimeout(resolve, 250));
    } catch (err) {
      results.push({
        tournamentId: tournament.id, tournamentName: tournament.name,
        resolved: false, reason: `API error: ${err.message}`
      });
    }
  }
  if (livePatches.length) {
    const { failedIds } = await writeTournamentPatches(supabase, livePatches, 'status resolver');
    for (const patch of livePatches) {
      const tournament = (pendingLive as PendingLiveTournament[]).find(t => t.id === patch.id)!;
      const failed = failedIds.has(patch.id);
      results.push({
        tournamentId: patch.id, tournamentName: tournament.name,
        resolved: !failed,
        reason: failed ? 'Update failed' : 'Transitioned to inprogress',
      });
    }
  }
  return results;
}

async function checkForLiveLeaderboard(
  apiKey: string, tour: string, year: number, tournamentSrId: string, tournamentName?: string
): Promise<boolean> {
  const url = `${getTourBaseUrl(tour)}/${year}/tournaments/${tournamentSrId}/leaderboard.json`;
  const label = tournamentName || tournamentSrId.slice(0, 8);

  try {
    logSportradarCall(url, 'StatusLeaderboard');
    const response = await fetch(url, {
      headers: { 'x-api-key': apiKey, 'Accept': 'application/json' }
    });
    if (!response.ok) return false;

    const data = await response.json();
    const leaderboard = data.leaderboard || [];
    if (leaderboard.length === 0) return false;

    let withPosition = 0, withScore = 0, withStrokes = 0;
    for (const entry of leaderboard) {
      if (entry.position !== undefined) withPosition++;
      if (entry.score !== undefined) withScore++;
      if (entry.strokes !== undefined) withStrokes++;
    }

    const hasActualData = withPosition > 0 || withScore > 0 || withStrokes > 0;
    console.log(`[StatusResolver] ${label}: ${leaderboard.length} entries, pos=${withPosition} score=${withScore} strokes=${withStrokes} → ${hasActualData ? 'LIVE' : 'not yet'}`);
    return hasActualData;
  } catch (error) {
    console.error(`[StatusResolver] ${label}: ${error.message}`);
    return false;
  }
}

// ── Sportradar fetch helper ──────────────────────────────────────────

async function fetchSportradar(url: string, apiKey: string, description: string) {
  logSportradarCall(url, description);
  const response = await fetch(url, {
    headers: { 'x-api-key': apiKey, 'Accept': 'application/json' }
  });
  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[LiveSync] API error for ${description}: HTTP ${response.status}`);
    throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
  }
  return response.json();
}

// ── Leaderboard sync ─────────────────────────────────────────────────

interface LeaderboardSyncResult {
  records: number;
  sportradarStatus?: string;
}

/** One full fetch of an ended event. Rounds are written ungated only if the feed itself reports the event closed. */
async function reconcileFinal(supabase: any, apiKey: string, t: any): Promise<{ records: number; sportradarStatus?: string; final: boolean }> {
  const { data: season } = await supabase.from('sr_seasons').select('year, tour_name').eq('id', t.season_id).maybeSingle();
  const year = season?.year || new Date().getFullYear();
  const tour = mapTourName(season?.tour_name || 'pga');
  if (isRetiredTourName(season?.tour_name)) return { records: 0, final: false };
  const r = await syncLeaderboard(supabase, apiKey, tour, year, t.sr_id, t.id, t);
  const final = FINAL_FEED_STATUSES.includes(String(r.sportradarStatus ?? '').toLowerCase());
  console.log(`[LiveSync] Close-out ${t.name}: feed '${r.sportradarStatus}', ${r.records} rows${final ? ' (final, ungated)' : ' (feed not final — gate kept)'}`);
  return { ...r, final };
}

const FINAL_FEED_STATUSES = ['closed', 'complete', 'completed', 'official'];

/**
 * One round cell. LIVE: written only when the player is through 18 and has
 * strokes — a partial round must never be stored as a finished one while
 * people are on the course. FINAL (feed reports the event closed): the thru
 * gate is lifted. The strokes > 0 check stays in BOTH modes, so a player who
 * missed the cut (no final-round strokes) keeps a null cell — never 0.
 */
function roundCell(rounds: Array<{ thru: number; strokes: number; score: number | null }>, i: number, isFinal: boolean): number | null {
  const r = rounds.length > i ? rounds[i] : undefined;
  if (!r || !(r.strokes > 0)) return null;
  if (!isFinal && !(r.thru >= 18)) return null;
  return r.score ?? null;
}

/** On a final payload a still-'active' (or position-only) finisher becomes COMPLETE; CUT/WD/DQ/MDF/DNS are kept as the feed sent them. */
function finalStatus(status: string | null, isFinal: boolean): string | null {
  if (!isFinal) return status;
  if (status == null || status.trim().toLowerCase() === 'active') return 'COMPLETE';
  return status;
}

async function syncLeaderboard(
  supabase: any, apiKey: string, tour: string, year: number,
  tournamentSrId: string, tournamentDbId: string,
  tournament: { id: string; name: string; start_date: string; timezone: string | null }
): Promise<LeaderboardSyncResult> {
  const url = `${getTourBaseUrl(tour)}/${year}/tournaments/${tournamentSrId}/leaderboard.json`;
  const data = await fetchSportradar(url, apiKey, 'Leaderboard');

  const sportradarStatus = data.status || data.tournament?.status;
  const leaderboard = data.leaderboard || [];

  // CLOSE-OUT RECONCILIATION. While play is live a round is written only once
  // that player is through 18 (roundCell gate). When the FEED itself says the
  // event is over, the event finishing is what makes every round final: this
  // pass writes each round from the final payload without the thru gate, and
  // marks finishers COMPLETE so nothing downstream infers it from thru.
  const isFinal = FINAL_FEED_STATUSES.includes(String(sportradarStatus ?? '').toLowerCase());
  if (isFinal) console.log(`[LiveSync] Final payload (${sportradarStatus}) for ${tournament.name} — writing rounds without thru gate`);

  // Active round is computed by getActiveRound() AFTER this upsert finishes —
  // it reads the freshly-written sr_leaderboards rows. We don't compute or
  // return a round here anymore; that prevents fallback-overrides-leaderboard
  // bugs (the Italian Open regression).

  let records = 0;

  // ── History writer (BRIEF_LEADERBOARD_HISTORY_WRITER) ────────────────
  // ONE fetch per sync pass of the rows we are about to overwrite, keyed by
  // player_id. Change detection compares against this map — never a per-player
  // SELECT inside the loop.
  // A LIV pass writes team rows and player rows from the SAME leaderboard, so
  // the one fetch fills TWO maps off the same result set — one keyed by
  // player_id, one by team_id. sr_leaderboards holds exactly one of the two per
  // row, which is why a row can never land in both maps.
  const priorByPlayer = new Map<string, any>();
  const priorByTeam = new Map<string, any>();
  const priorRows = await readAllRows((from, to) => supabase.from('sr_leaderboards')
    .select('player_id,team_id,position,position_tied,score,thru,today').eq('tournament_id', tournamentDbId)
    .order('player_id', { ascending: true }).order('team_id', { ascending: true }).range(from, to), 'LiveSync history');
  const historyReady = priorRows !== null;
  for (const r of priorRows ?? []) {
    if (r.player_id) priorByPlayer.set(r.player_id as string, r);
    else if (r.team_id) priorByTeam.set(r.team_id as string, r);
  }

  const historyRows: any[] = [];

  const numOrNull = (v: any): number | null =>
    v === null || v === undefined || v === '' ? null : Number.isNaN(Number(v)) ? null : Number(v);
  const boolOrNull = (v: any): boolean | null =>
    v === null || v === undefined ? null : !!v;

  /** True when any of the five tracked fields differ, or no prior row exists. */
  function leaderboardChanged(prior: any | undefined, next: {
    position: any; position_tied: any; score: any; thru: any; today: any;
  }): boolean {
    if (!prior) return true; // 1.3 — first sight of a player opens the sequence
    return (
      numOrNull(prior.position) !== numOrNull(next.position) ||
      boolOrNull(prior.position_tied) !== boolOrNull(next.position_tied) ||
      numOrNull(prior.score) !== numOrNull(next.score) ||
      numOrNull(prior.thru) !== numOrNull(next.thru) ||
      numOrNull(prior.today) !== numOrNull(next.today)
    );
  }




  const teamLeaderboardRows: Array<Record<string, unknown>> = [];
  const playerLeaderboardRows: Array<Record<string, unknown>> = [];

  for (const entry of leaderboard) {
    const isTeamEntry = Array.isArray(entry.players) && entry.players.length > 0;

    if (isTeamEntry) {
      // ═══ TEAM BRANCH ══════════════════════════════════════
      const teamSrId = entry.id;
      if (!teamSrId) continue;

      // 1. Upsert each team member (real player sr_ids)
      const memberPlayerIds: Array<{ id: string; position: number }> = [];
      for (let i = 0; i < entry.players.length; i++) {
        const member = entry.players[i];
        if (!member?.id) continue;

        let memberId: string | null = null;
        const { data: existingMember } = await supabase
          .from('sr_players').select('id').eq('sr_id', member.id).maybeSingle();

        if (existingMember) {
          memberId = existingMember.id;
        } else {
          const { data: newMember } = await supabase.from('sr_players').insert({
            sr_id: member.id,
            first_name: member.first_name,
            last_name: member.last_name,
            full_name: `${member.first_name || ''} ${member.last_name || ''}`.trim(),
            country: member.country,
          }).select().single();
          memberId = newMember?.id ?? null;
        }
        if (memberId) memberPlayerIds.push({ id: memberId, position: i + 1 });
      }
      if (memberPlayerIds.length === 0) continue;

      // 2. Upsert sr_teams
      let teamId: string | null = null;
      const abbrName = buildAbbrName(entry.players);
      const { data: existingTeam } = await supabase
        .from('sr_teams').select('id').eq('sr_id', teamSrId).maybeSingle();

      if (existingTeam) {
        teamId = existingTeam.id;
        await supabase.from('sr_teams').update({
          tournament_id: tournamentDbId,
          display_name: entry.name,
          abbr_name: abbrName,
          raw_data: entry,
          updated_at: new Date().toISOString(),
        }).eq('id', teamId);
      } else {
        const { data: newTeam } = await supabase.from('sr_teams').insert({
          sr_id: teamSrId,
          tournament_id: tournamentDbId,
          display_name: entry.name,
          abbr_name: abbrName,
          raw_data: entry,
        }).select().single();
        teamId = newTeam?.id ?? null;
      }
      if (!teamId) continue;

      // 3. Upsert sr_team_players
      for (const { id: memberId, position } of memberPlayerIds) {
        await supabase.from('sr_team_players').upsert({
          team_id: teamId,
          player_id: memberId,
          position_in_team: position,
        }, { onConflict: 'team_id,player_id' });
      }

      // 4. Upsert leaderboard row keyed by team_id
      const roundsRaw = Array.isArray(entry.rounds) ? entry.rounds : [];
      const rounds = roundsRaw.map((r: any) => ({
        thru: typeof r?.thru === 'number' ? r.thru : parseInt(String(r?.thru ?? ''), 10) || 0,
        strokes: typeof r?.strokes === 'number' ? r.strokes : parseInt(String(r?.strokes ?? ''), 10) || 0,
        score: typeof r?.score === 'number' ? r.score : null,
      }));
      const activeRound = rounds.length > 0
        ? [...rounds].reverse().find((r: any) => r.thru > 0 && r.strokes > 0) || null
        : null;
      const fallbackThru = typeof entry.thru === 'number' ? entry.thru : parseInt(String(entry.thru ?? ''), 10) || 0;
      const derivedThru = activeRound?.thru ?? (fallbackThru > 0 ? fallbackThru : null);
      const derivedStatus = finalStatus(entry.status || (entry.position != null ? 'active' : null), isFinal);

      // History, team side (BRIEF_LEADERBOARD_HISTORY_WRITER §1.3, extended).
      // A LIV team standing moves for exactly the same reasons a player's does,
      // so it takes the same five-field comparison against the same in-memory
      // map, and writes player_id null — the XOR constraint on
      // sr_leaderboard_history makes the row unambiguously a TEAM row.
      const teamHistToday = activeRound?.score ?? null;
      const teamHistTodayRound = activeRound ? rounds.indexOf(activeRound) + 1 : null;
      if (
        historyReady && leaderboardChanged(priorByTeam.get(teamId), {
          position: entry.position,
          position_tied: entry.tied || false,
          score: entry.score,
          thru: derivedThru,
          today: teamHistToday,
        })
      ) {
        historyRows.push({
          tournament_id: tournamentDbId,
          team_id: teamId,
          player_id: null,
          position: entry.position ?? null,
          position_tied: entry.tied || false,
          score: entry.score ?? null,
          thru: derivedThru,
          today: teamHistToday,
          status: derivedStatus,
          today_round: teamHistTodayRound,
          strokes: entry.strokes ?? null,
        });
      }

      teamLeaderboardRows.push({
        tournament_id: tournamentDbId,
        team_id: teamId,
        player_id: null,
        position: entry.position,
        position_tied: entry.tied || false,
        score: entry.score,
        strokes: entry.strokes,
        thru: derivedThru,
        thru_updated_at: derivedThru !== null && derivedThru > 0 ? new Date().toISOString() : null,
        round_1: roundCell(rounds, 0, isFinal),
        round_2: roundCell(rounds, 1, isFinal),
        round_3: roundCell(rounds, 2, isFinal),
        round_4: roundCell(rounds, 3, isFinal),
        today: activeRound?.score ?? null,
        today_round: activeRound ? rounds.indexOf(activeRound) + 1 : null,
        money: entry.money,
        points: entry.points,
        status: derivedStatus,
        raw_data: entry,
      });
      continue;
    }

    // ═══ SINGLE-PLAYER BRANCH (existing logic, unchanged) ═══
    const playerSrId = entry.player?.id || entry.id;
    if (!playerSrId) continue;

    const firstName = entry.player?.first_name || entry.first_name;
    const lastName = entry.player?.last_name || entry.last_name;
    const country = entry.player?.country || entry.country;

    let { data: player } = await supabase
      .from('sr_players').select('id').eq('sr_id', playerSrId).maybeSingle();

    if (!player) {
      const { data: newPlayer } = await supabase.from('sr_players').insert({
        sr_id: playerSrId,
        first_name: firstName,
        last_name: lastName,
        full_name: `${firstName || ''} ${lastName || ''}`.trim(),
        country: country,
      }).select().single();
      player = newPlayer;
    }

    if (player) {
      const roundsRaw = Array.isArray(entry.rounds) ? entry.rounds : [];
      const rounds = roundsRaw.map((r: any) => ({
        thru: typeof r?.thru === 'number' ? r.thru : parseInt(String(r?.thru ?? ''), 10) || 0,
        strokes: typeof r?.strokes === 'number' ? r.strokes : parseInt(String(r?.strokes ?? ''), 10) || 0,
        score: typeof r?.score === 'number' ? r.score : null,
      }));

      const activeRound = rounds.length > 0
        ? [...rounds].reverse().find((r: any) => r.thru > 0 && r.strokes > 0) || null
        : null;
      const fallbackThru = typeof entry.thru === 'number' ? entry.thru : parseInt(String(entry.thru ?? ''), 10) || 0;
      const derivedThru = activeRound?.thru ?? (fallbackThru > 0 ? fallbackThru : null);
      const derivedStatus = finalStatus(entry.status || (entry.position != null ? 'active' : null), isFinal);

      if ((entry.player?.last_name || entry.last_name) === 'Smotherman') {
        console.log('[LiveSync Debug] Smotherman rounds:', JSON.stringify(roundsRaw));
        console.log('[LiveSync Debug] Smotherman activeRound:', JSON.stringify(activeRound));
        console.log('[LiveSync Debug] Smotherman derivedThru:', derivedThru);
      }
      // Same derived values the upsert writes (4.2) — no second derivation.
      const histToday = activeRound?.score ?? null;
      const histTodayRound = activeRound ? rounds.indexOf(activeRound) + 1 : null;
      if (
        historyReady && leaderboardChanged(priorByPlayer.get(player.id), {
          position: entry.position,
          position_tied: entry.tied || false,
          score: entry.score,
          thru: derivedThru,
          today: histToday,
        })
      ) {
        historyRows.push({
          tournament_id: tournamentDbId,
          player_id: player.id,
          team_id: null,
          position: entry.position ?? null,
          position_tied: entry.tied || false,
          score: entry.score ?? null,
          thru: derivedThru,
          today: histToday,
          status: derivedStatus,
          today_round: histTodayRound,
          strokes: entry.strokes ?? null,
        });
      }

      playerLeaderboardRows.push({
        tournament_id: tournamentDbId,
        player_id: player.id,
        team_id: null,
        position: entry.position,
        position_tied: entry.tied || false,
        score: entry.score,
        strokes: entry.strokes,
        thru: derivedThru,
        thru_updated_at: derivedThru !== null && derivedThru > 0 ? new Date().toISOString() : null,
        round_1: roundCell(rounds, 0, isFinal),
        round_2: roundCell(rounds, 1, isFinal),
        round_3: roundCell(rounds, 2, isFinal),
        round_4: roundCell(rounds, 3, isFinal),
        today: activeRound?.score ?? null,
        today_round: activeRound ? rounds.indexOf(activeRound) + 1 : null,
        money: entry.money,
        points: entry.points,
        status: derivedStatus,
        raw_data: entry,
      });
    }
  }

  // Brief 101: one batched, diffed write per conflict key. Unchanged rows
  // (thru_updated_at excluded from the comparison) are skipped and keep their
  // stored values; records still counts every row that is current afterwards.
  records += await flushLeaderboardRows(supabase, tournamentDbId, teamLeaderboardRows, 'team_id', 'LiveSync team');
  records += await flushLeaderboardRows(supabase, tournamentDbId, playerLeaderboardRows, 'player_id', 'LiveSync');

  // ── Best-effort archive write: ONE insert per pass, never blocks the sync ──
  if (historyRows.length > 0) {
    try {
      const { error: histErr } = await supabase.from('sr_leaderboard_history').insert(historyRows);
      if (histErr) {
        console.error(`[LiveSync history] insert failed (${historyRows.length} rows dropped):`, histErr.message);
      } else {
        console.log(`[LiveSync history] ${historyRows.length} changed rows archived`);
      }
    } catch (e: any) {
      console.error('[LiveSync history] insert threw (ignored):', e?.message ?? String(e));
    }
  }

  return { records, sportradarStatus };

}

/** Batched leaderboard writer for one conflict key (Brief 101). */
async function flushLeaderboardRows(
  supabase: any, tournamentDbId: string, rows: Array<Record<string, unknown>>,
  idColumn: 'player_id' | 'team_id', label: string,
): Promise<number> {
  if (rows.length === 0) return 0;
  const columns = [...new Set(rows.flatMap(r => Object.keys(r)))].join(',');
  const current = await readAllRows((from, to) => supabase.from('sr_leaderboards')
    .select(columns).eq('tournament_id', tournamentDbId).not(idColumn, 'is', null)
    .order(idColumn, { ascending: true }).range(from, to), `${label} sr_leaderboards`);
  const counts = await writeChangedRows({
    rows, current, keys: ['tournament_id', idColumn], ignore: ['thru_updated_at'], label: `${label} sr_leaderboards`,
    upsert: chunk => supabase.from('sr_leaderboards').upsert(chunk, { onConflict: `tournament_id,${idColumn}` }),
  });
  console.log(`[${label}] sr_leaderboards rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
  noteLiveWrite(supabase, 'sr_leaderboards', counts);
  return counts.considered - counts.failed;
}
