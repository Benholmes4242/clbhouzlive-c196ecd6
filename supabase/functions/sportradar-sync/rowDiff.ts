/** Staged Tour-sync rules, independent of Supabase/Deno. Compare only a row's
 * written fields; JSON object order is immaterial, array order is not.
 * Production callers remain unchanged until the Brief 101 write-policy rulings.
 * Keep this module local while only sportradar-sync owns it; move shared code
 * into _shared before a second function imports it (deployment isolation).
 */
export type SyncRow = Record<string, unknown>;
export const SYNC_BATCH_SIZE = 500;

export function stableSerialize(value: unknown): string {
  return JSON.stringify(value, (_key, item) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      return Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]]));
    }
    return item;
  }) ?? 'undefined';
}

function conflictIdentity(row: SyncRow, keys: readonly string[]): string {
  if (keys.length === 0 || keys.some(key => row[key] == null)) {
    throw new Error(`Missing conflict key: ${keys.join(',')}`);
  }
  return stableSerialize(keys.map(key => row[key]));
}

export function changedRows<T extends SyncRow>(
  rows: readonly T[], current: readonly SyncRow[], keys: readonly string[],
): T[] {
  const priorByKey = new Map(current.map(row => [conflictIdentity(row, keys), row]));
  return rows.filter(row => {
    const prior = priorByKey.get(conflictIdentity(row, keys));
    if (!prior) return true;
    // Undefined properties are omitted by the JSON wire format, not writes.
    const columns = Object.keys(row).filter(key => row[key] !== undefined);
    const project = (source: SyncRow) => Object.fromEntries(columns.map(key => [key, source[key]]));
    return stableSerialize(project(row)) !== stableSerialize(project(prior));
  });
}

export function chunkRows<T>(rows: readonly T[]): T[][] {
  const chunks: T[][] = [];
  for (let offset = 0; offset < rows.length; offset += SYNC_BATCH_SIZE) {
    chunks.push(rows.slice(offset, offset + SYNC_BATCH_SIZE));
  }
  return chunks;
}

export function missingPlayerRows<T extends SyncRow & { sr_id: string }>(
  players: readonly T[], existing: ReadonlyMap<string, string>,
): T[] {
  const seen = new Set(existing.keys());
  return players.filter(player => {
    if (!player.sr_id || seen.has(player.sr_id)) return false;
    seen.add(player.sr_id);
    return true;
  });
}

/** Dependency injection makes the dependency barrier testable without reads
 * or writes: wait for missing-player creation before building dependent rows.
 * A failed creation must not hand invented IDs to the dependent writer.
 */
export async function withMissingPlayers<T extends SyncRow & { sr_id: string }, R>(
  players: readonly T[], existing: ReadonlyMap<string, string>,
  create: (rows: T[]) => Promise<Array<{ sr_id: string; id: string }>>,
  write: (ids: ReadonlyMap<string, string>) => Promise<R>,
): Promise<R> {
  const ids = new Map(existing);
  const missing = missingPlayerRows(players, ids);
  if (missing.length > 0) {
    for (const player of await create(missing)) ids.set(player.sr_id, player.id);
  }
  return write(ids);
}