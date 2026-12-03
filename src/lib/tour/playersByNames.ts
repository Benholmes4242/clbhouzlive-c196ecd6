/**
 * Brief 94 · Tour champion lookup by exact name.
 *
 * Both defending-champion readers (hero carousel, schedule photos) go through
 * the server's indexed get_players_by_names RPC and share one six-hour cache
 * per set of names, so a 30 s hero refetch never re-queries sr_players.
 * The server owns matching (first word vs first_name, rest vs last_name,
 * case-insensitive, ( ) , stripped); this module only dedupes and trims.
 */
import type { QueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const PLAYERS_BY_NAMES_STALE_MS = 6 * 60 * 60 * 1000;
const PLAYERS_BY_NAMES_GC_MS = 24 * 60 * 60 * 1000;
const COLUMNS = 'sr_id, first_name, last_name, photo_url, pga_tour_id, headshot_override';

export interface PlayerByName {
  sr_id: string;
  first_name: string | null;
  last_name: string | null;
  photo_url: string | null;
  pga_tour_id: string | null;
  headshot_override: string | null;
}

/** Trimmed, case-insensitively unique (first spelling kept), sorted. */
function normaliseNames(names: string[]): string[] {
  const seen = new Map<string, string>();
  for (const raw of names) {
    const n = (raw ?? '').trim();
    if (!n) continue;
    const k = n.toLowerCase();
    if (!seen.has(k)) seen.set(k, n);
  }
  return Array.from(seen.values()).sort();
}

export function playersByNamesKey(names: string[]) {
  return ['tour-players-by-names', normaliseNames(names)] as const;
}

export async function fetchPlayersByNames(names: string[]): Promise<PlayerByName[]> {
  const p_names = normaliseNames(names);
  if (p_names.length === 0) return [];
  const { data, error } = await (supabase as any)
    .rpc('get_players_by_names', { p_names })
    .select(COLUMNS);
  if (error) throw error;
  return (data ?? []) as PlayerByName[];
}

export function getPlayersByNames(qc: QueryClient, names: string[]): Promise<PlayerByName[]> {
  return qc.fetchQuery({
    queryKey: playersByNamesKey(names),
    queryFn: () => fetchPlayersByNames(names),
    staleTime: PLAYERS_BY_NAMES_STALE_MS,
    gcTime: PLAYERS_BY_NAMES_GC_MS,
  });
}
