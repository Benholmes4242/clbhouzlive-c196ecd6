/** Tour-sync write reduction (Brief 101), shared by sportradar-sync and
 * tournament-live-sync. Compare only a row's written fields; JSON object order
 * is immaterial, array order is not. `ignore` columns (thru_updated_at) are
 * written when a row is written but never make a row count as changed.
 * A failed complete read disables diffing (write everything, as before); a
 * failed batch falls back to per-row writes so one bad row loses nothing else.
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
  ignore: readonly string[] = [],
): T[] {
  const priorByKey = new Map(current.map(row => [conflictIdentity(row, keys), row]));
  return rows.filter(row => {
    const prior = priorByKey.get(conflictIdentity(row, keys));
    if (!prior) return true;
    // Undefined properties are omitted by the JSON wire format, not writes.
    const columns = Object.keys(row).filter(key => row[key] !== undefined && !ignore.includes(key));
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

export const SYNC_READ_PAGE = 1000;
type PageResult = { data: SyncRow[] | null; error: { message: string } | null };

/** Complete population via stable pages; null on any page failure. */
export async function readAllRows(
  page: (from: number, to: number) => PromiseLike<PageResult>,
  label = 'rows',
): Promise<SyncRow[] | null> {
  const all: SyncRow[] = [];
  for (let from = 0; ; from += SYNC_READ_PAGE) {
    try {
      const { data, error } = await page(from, from + SYNC_READ_PAGE - 1);
      if (error) {
        console.error(`[rowDiff] ${label} read failed; writing all rows this pass:`, error.message);
        return null;
      }
      all.push(...(data ?? []));
      if ((data ?? []).length < SYNC_READ_PAGE) return all;
    } catch (error) {
      console.error(`[rowDiff] ${label} read threw; writing all rows this pass:`, error instanceof Error ? error.message : String(error));
      return null;
    }
  }
}

export interface WriteCounts { considered: number; written: number; skipped: number; failed: number }

/** Nullable keys cannot participate in ordinary conflict identity, and repeated
 * incoming keys must retain sequential last-write-wins behavior. Those rows go
 * straight through in source order; unique non-null rows remain diffable. */
export function partitionSequentialRows<T extends SyncRow>(
  rows: readonly T[], current: readonly SyncRow[], keys: readonly string[],
) {
  const valid = (row: SyncRow) => keys.length > 0 && keys.every(key => row[key] != null);
  const identity = (row: SyncRow) => stableSerialize(keys.map(key => row[key]));
  const frequencies = new Map<string, number>();
  for (const row of rows) if (valid(row)) {
    const key = identity(row);
    frequencies.set(key, (frequencies.get(key) ?? 0) + 1);
  }
  const diffRows = rows.filter(row => valid(row) && frequencies.get(identity(row)) === 1);
  const diffKeys = new Set(diffRows.map(identity));
  const directRows = rows.filter(row => !valid(row) || frequencies.get(identity(row)) !== 1);
  const diffCurrent = current.filter(row => valid(row) && diffKeys.has(identity(row)));
  return { diffRows, diffCurrent, directRows };
}

export function addWriteCounts(target: WriteCounts, next: WriteCounts) {
  target.considered += next.considered;
  target.written += next.written;
  target.skipped += next.skipped;
  target.failed += next.failed;
  return target;
}

/** Diff unique rows and send nullable/repeated identities through sequentially. */
export async function writeSequentialRows<T extends SyncRow>(opts: {
  rows: readonly T[]; current: readonly SyncRow[] | null; keys: readonly string[];
  ignore?: readonly string[]; label: string;
  upsert: (rows: T[]) => PromiseLike<{ error: { message: string } | null }>;
}): Promise<WriteCounts> {
  const totals: WriteCounts = { considered: 0, written: 0, skipped: 0, failed: 0 };
  const { rows, current, keys, ignore = [], label, upsert } = opts;
  const parts = partitionSequentialRows(rows, current ?? [], keys);
  addWriteCounts(totals, await writeChangedRows({ rows: parts.diffRows, current: current ? parts.diffCurrent : null, keys, ignore, label, upsert }));
  addWriteCounts(totals, await writeChangedRows({ rows: parts.directRows, current: null, keys, ignore, label, upsert }));
  return totals;
}

/** Diff (unless current is null), chunk at 500, upsert; per-row fallback. */
export async function writeChangedRows<T extends SyncRow>(opts: {
  rows: readonly T[]; current: readonly SyncRow[] | null; keys: readonly string[];
  ignore?: readonly string[]; label: string;
  upsert: (rows: T[]) => PromiseLike<{ error: { message: string } | null }>;
}): Promise<WriteCounts> {
  const { rows, current, keys, ignore = [], label, upsert } = opts;
  const pending = current ? changedRows(rows, current, keys, ignore) : [...rows];
  const counts: WriteCounts = {
    considered: rows.length, written: 0, skipped: rows.length - pending.length, failed: 0,
  };
  const attempt = async (rows: T[]) => {
    try { return await upsert(rows); }
    catch (error) { return { error: { message: error instanceof Error ? error.message : String(error) } }; }
  };
  for (const chunk of chunkRows(pending)) {
    const { error } = await attempt(chunk);
    if (!error) { counts.written += chunk.length; continue; }
    console.error(`[rowDiff] ${label} batch of ${chunk.length} failed; retrying per row:`, error.message);
    for (const row of chunk) {
      const { error: rowError } = await attempt([row]);
      if (rowError) {
        counts.failed++;
        console.error(`[rowDiff] ${label} row failed ${stableSerialize(keys.map(k => row[k]))}:`, rowError.message);
      } else counts.written++;
    }
  }
  return counts;
}
