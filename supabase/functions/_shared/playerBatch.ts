/** Database adapter for Brief 101 missing-player dependencies. Candidates keep
 * caller-specific payloads and first-seen order; only confirmed IDs are returned. */
import { chunkRows, missingPlayerRows, readAllRows, type SyncRow } from './rowDiff.ts';

export type PlayerCandidate = SyncRow & { sr_id: string };

export async function getExistingPlayerIds(supabase: any, srIds: readonly string[]) {
  const ids = new Map<string, string>();
  const unique = [...new Set(srIds.filter(Boolean))];
  for (let offset = 0; offset < unique.length; offset += 200) {
    const batch = unique.slice(offset, offset + 200);
    const rows = await readAllRows((from, to) => supabase.from('sr_players')
      .select('id,sr_id').in('sr_id', batch).order('sr_id', { ascending: true }).range(from, to), 'sr_players identities');
    if (rows === null) return null;
    for (const row of rows) if (row.id && row.sr_id) ids.set(String(row.sr_id), String(row.id));
  }
  return ids;
}

export async function ensurePlayerIds(supabase: any, candidates: readonly PlayerCandidate[]) {
  const unique = [...new Map(candidates.filter(p => p.sr_id).map(p => [p.sr_id, p])).values()];
  let ids = await getExistingPlayerIds(supabase, unique.map(p => p.sr_id));

  // A failed identity read falls back to the former per-player path rather than
  // attempting duplicate inserts or abandoning every dependent table.
  if (ids === null) {
    ids = new Map<string, string>();
    for (const player of unique) {
      try {
        const { data: existing } = await supabase.from('sr_players').select('id').eq('sr_id', player.sr_id).maybeSingle();
        if (existing?.id) { ids.set(player.sr_id, existing.id); continue; }
        const { data: inserted } = await supabase.from('sr_players').insert(player).select('id,sr_id').single();
        if (inserted?.id) ids.set(player.sr_id, inserted.id);
      } catch (error) {
        console.error(`[playerBatch] fallback failed for ${player.sr_id}:`, error instanceof Error ? error.message : String(error));
      }
    }
    return ids;
  }

  const missing = missingPlayerRows(unique, ids);
  for (const chunk of chunkRows(missing)) {
    const { data, error } = await supabase.from('sr_players').insert(chunk).select('id,sr_id');
    if (!error) {
      for (const row of data ?? []) if (row.id && row.sr_id) ids.set(row.sr_id, row.id);
      continue;
    }
    console.error(`[playerBatch] insert batch of ${chunk.length} failed; retrying per row:`, error.message);
    for (const player of chunk) {
      const { data: inserted, error: rowError } = await supabase.from('sr_players').insert(player).select('id,sr_id').single();
      if (!rowError && inserted?.id) ids.set(player.sr_id, inserted.id);
      else console.error(`[playerBatch] insert failed for ${player.sr_id}:`, rowError?.message ?? 'no returned id');
    }
  }

  // Concurrent creators can win an insert race. Re-read only unresolved IDs;
  // never overwrite their profiles or invent dependent-row identities.
  const unresolved = unique.map(p => p.sr_id).filter(srId => !ids.has(srId));
  if (unresolved.length) {
    const resolved = await getExistingPlayerIds(supabase, unresolved);
    if (resolved) for (const [srId, id] of resolved) ids.set(srId, id);
  }
  return ids;
}
