/**
 * useScheduleDefendingChampionPhotos
 *
 * Fetches defending-champion player photos for Schedule page upcoming rows.
 * Brief 94: reads through the shared get_players_by_names cache
 * (src/lib/tour/playersByNames.ts), the same one the hero uses.
 *
 * Inputs an array of upcoming tournaments (only those that pass the
 * Phase 2 show-the-section threshold) and returns a Map keyed by
 * tournament.id → { name, photoUrl }.
 *
 * Photos are best-effort — name mismatches gracefully return `photoUrl: null`
 * so the row still renders the defending champion's name.
 *
 * Cache: 30 minutes — defending champions don't change between page loads.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPlayersByNames } from '@/lib/tour/playersByNames';
import type { TourTournament } from './useTourHubData';

export interface DefendingChampionEntry {
  name: string;
  photoUrl: string | null;
}

export type DefendingChampionMap = Map<string, DefendingChampionEntry>;

interface ScheduleTournamentLike {
  id: string;
  defending_champion?: string | null;
}

/**
 * Builds the Map without fetching — used as the synchronous fallback when
 * the query is empty or loading. Ensures the row always has the name.
 */
function buildNameOnlyMap(
  tournaments: ScheduleTournamentLike[],
): DefendingChampionMap {
  const map: DefendingChampionMap = new Map();
  tournaments.forEach((t) => {
    if (t.defending_champion) {
      map.set(t.id, { name: t.defending_champion, photoUrl: null });
    }
  });
  return map;
}

export function useScheduleDefendingChampionPhotos(
  tournaments: ScheduleTournamentLike[] | undefined | null,
) {
  // Stable cache key from the sorted unique list of names actually being looked up
  const champNames = (tournaments ?? [])
    .map((t) => t.defending_champion)
    .filter((n): n is string => !!n);
  const uniqueNames = Array.from(new Set(champNames)).sort();
  const queryClient = useQueryClient();

  return useQuery<DefendingChampionMap>({
    queryKey: ['schedule', 'defending-champions', uniqueNames],
    queryFn: async () => {
      if (!tournaments || tournaments.length === 0 || uniqueNames.length === 0) {
        return buildNameOnlyMap(tournaments ?? []);
      }

      const photoByLowerName = new Map<string, string | null>();
      try {
        const data = await getPlayersByNames(queryClient, uniqueNames);
        data.forEach((p) => {
          const fullName = `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim().toLowerCase();
          if (fullName) photoByLowerName.set(fullName, p.photo_url ?? null);
        });
      } catch (error) {
        console.warn('[useScheduleDefendingChampionPhotos] Lookup failed:', (error as Error)?.message);
      }

      const map: DefendingChampionMap = new Map();
      tournaments.forEach((t) => {
        if (!t.defending_champion) return;
        const lookup = t.defending_champion.toLowerCase();
        map.set(t.id, {
          name: t.defending_champion,
          photoUrl: photoByLowerName.get(lookup) ?? null,
        });
      });
      return map;
    },
    enabled: Array.isArray(tournaments),
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000,
    placeholderData: (prev) => prev,
  });
}

/** Re-export the input shape so consumers can narrow as needed. */
export type { TourTournament };
