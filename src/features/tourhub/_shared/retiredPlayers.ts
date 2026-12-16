/**
 * Players whose only tour is retired (Brief 212). ONE cached read, shared by
 * every list, search, suggestion and player tap, so no surface keeps its own
 * test. Which tours are retired is asked of the shared retirement rule only.
 *
 *  - Lists, search and suggestions leave these players out.
 *  - On another tour's event board the row stays as played but opens no page
 *    (Ben's ruling, 16 Dec 2026).
 *  - A failed read hides nobody: the player page still gives not found by
 *    direct link, from the player's own tours.
 */
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isRetiredOnlyPlayer, retiredTourCodes } from '../constants/tourMap';

const NONE: ReadonlySet<string> = new Set<string>();
let cached: Promise<ReadonlySet<string>> | null = null;

async function load(): Promise<ReadonlySet<string>> {
  const { data, error } = await supabase
    .from('sr_players')
    .select('id, tour_codes')
    .overlaps('tour_codes', retiredTourCodes());
  if (error) throw error;
  const rows = (data ?? []) as { id: string; tour_codes: string[] | null }[];
  return new Set(rows.filter(row => isRetiredOnlyPlayer(row.tour_codes)).map(row => row.id));
}

/** Ids of players with no tour but a retired one. Never throws. */
export function retiredOnlyPlayerIds(): Promise<ReadonlySet<string>> {
  if (!cached) {
    cached = Promise.resolve().then(load).catch(() => { cached = null; return NONE; });
  }
  return cached;
}

/** Test seam: forget the cached read. */
export function resetRetiredOnlyPlayers(): void { cached = null; }

/** Rows whose player is not retired-only; `idOf` names the row's player id. */
export async function withoutRetiredOnlyPlayers<T>(rows: readonly T[], idOf: (row: T) => string | null | undefined): Promise<T[]> {
  if (!rows.length) return [...rows];
  const hidden = await retiredOnlyPlayerIds();
  return hidden.size ? rows.filter(row => { const id = idOf(row); return !id || !hidden.has(id); }) : [...rows];
}

/** Render-time copy of the same set; empty until the read lands. */
export function useRetiredOnlyPlayerIds(): ReadonlySet<string> {
  const [ids, setIds] = useState<ReadonlySet<string>>(NONE);
  useEffect(() => {
    let live = true;
    void retiredOnlyPlayerIds().then(next => { if (live && next.size) setIds(next); });
    return () => { live = false; };
  }, []);
  return ids;
}
