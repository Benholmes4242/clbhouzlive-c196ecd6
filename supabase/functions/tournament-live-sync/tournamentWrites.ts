/** Brief 111: existing tournament patches are update-only, never insert/upsert.
 * This adapter owns diff counts and invocation-local failure evidence. Every
 * failed tournament write immediately marks the existing run log as error;
 * final summaries must retain that error rather than overwrite it with success.
 */
import { changedRows, readAllRows, type WriteCounts } from '../_shared/rowDiff.ts';

export type TournamentPatch = { id: string; name?: string; values: Record<string, unknown> };
type Failure = { id: string; name: string; message: string };

export function recordTournamentWriteFailure(supabase: any, failure: Failure) {
  const failures: Map<string, Failure> = supabase.__tournamentWriteFailures ??= new Map();
  failures.set(failure.id, failure);
}

export function tournamentWriteFailures(supabase: any): Failure[] {
  return [...(supabase.__tournamentWriteFailures ?? new Map<string, Failure>()).values()];
}

export function tournamentRunSummary(supabase: any, details: Record<string, unknown>) {
  const failures = tournamentWriteFailures(supabase);
  return {
    status: failures.length ? 'error' : 'success',
    error_message: JSON.stringify({ ...details, ...(failures.length ? { tournament_write_errors: failures } : {}) }),
  };
}

async function persistTournamentFailures(supabase: any) {
  if (!supabase.__tournamentWriteRunId || !tournamentWriteFailures(supabase).length) return;
  const { error } = await supabase.from('sr_sync_log')
    .update(tournamentRunSummary(supabase, {})).eq('id', supabase.__tournamentWriteRunId);
  if (error) console.error('[TournamentWrites] Failed to record run error:', error.message);
}

export async function writeTournamentPatches(supabase: any, patches: TournamentPatch[], label: string) {
  const counts: WriteCounts = { considered: patches.length, written: 0, skipped: 0, failed: 0 };
  const failedIds = new Set<string>();
  if (!patches.length) return { counts, failedIds };
  const columns = [...new Set(patches.flatMap(patch => ['id', 'name', ...Object.keys(patch.values)]))].join(',');
  const current = await readAllRows((from, to) => supabase.from('sr_tournaments')
    .select(columns).in('id', patches.map(patch => patch.id)).order('id', { ascending: true }).range(from, to), label);
  for (const patch of patches) {
    const row = { ...patch.values, id: patch.id };
    if (current !== null && changedRows([row], current, ['id']).length === 0) {
      counts.skipped++;
      continue;
    }
    let error: { message: string } | null;
    try {
      ({ error } = await supabase.from('sr_tournaments').update(patch.values).eq('id', patch.id));
    } catch (caught) {
      error = { message: caught instanceof Error ? caught.message : String(caught) };
    }
    if (error) {
      counts.failed++;
      failedIds.add(patch.id);
      const stored = current?.find(item => item.id === patch.id);
      recordTournamentWriteFailure(supabase, { id: patch.id, name: patch.name ?? String(stored?.name ?? patch.id), message: error.message });
      console.error(`[TournamentWrites] ${label} ${patch.name ?? patch.id}:`, error.message);
    } else counts.written++;
  }
  console.log(`[TournamentWrites] ${label} rows_considered=${counts.considered} rows_written=${counts.written} rows_skipped=${counts.skipped} rows_failed=${counts.failed}`);
  const all = supabase.__brief101Writes ??= new Map<string, WriteCounts>();
  const prior: WriteCounts = all.get('sr_tournaments') ?? { considered: 0, written: 0, skipped: 0, failed: 0 };
  for (const key of ['considered', 'written', 'skipped', 'failed'] as const) prior[key] += counts[key];
  all.set('sr_tournaments', prior);
  await persistTournamentFailures(supabase);
  return { counts, failedIds };
}

export function createTournamentPatchQueue(supabase: any) {
  const patches: TournamentPatch[] = [];
  return {
    enqueue(id: string, values: Record<string, unknown>, name?: string) { patches.push({ id, values, name }); },
    async flush() {
      const groups = new Map<string, TournamentPatch[]>();
      for (const patch of patches) {
        const shape = Object.keys(patch.values).sort().join(',');
        groups.set(shape, [...(groups.get(shape) ?? []), patch]);
      }
      const totals: WriteCounts = { considered: 0, written: 0, skipped: 0, failed: 0 };
      for (const [shape, rows] of groups) {
        const { counts } = await writeTournamentPatches(supabase, rows, `queued ${shape}`);
        for (const key of ['considered', 'written', 'skipped', 'failed'] as const) totals[key] += counts[key];
      }
      patches.length = 0;
      return totals;
    },
  };
}