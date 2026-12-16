import { withoutRetiredOnlyPlayers } from '@/features/tourhub/_shared/retiredPlayers';
import { useCallback } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useDebounce } from '@/hooks/useDebounce';
import type {
  PersonHit,
  CourseHit,
  PlayerHit,
  ClubHit,
  VideoHit,
  PostHit,
  ProHit,
  BusinessHit,
} from '../lib/searchNavigation';

export type Scope =
  | 'all'
  | 'people'
  | 'pros'
  | 'clubs'
  | 'businesses'
  | 'courses'
  | 'players'
  | 'videos'
  | 'posts'
  /** people, pros, clubs and businesses only, each up to p_limit. */
  | 'directory';

export type SearchBuckets = {
  people: PersonHit[];
  pros: ProHit[];
  businesses: BusinessHit[];
  courses: CourseHit[];
  players: PlayerHit[];
  clubs: ClubHit[];
  videos: VideoHit[];
  posts: PostHit[];
};

const EMPTY: SearchBuckets = {
  people: [],
  pros: [],
  businesses: [],
  courses: [],
  players: [],
  clubs: [],
  videos: [],
  posts: [],
};

/** A missing key (older RPC) is an empty bucket, never an error. */
export function normalize(raw: unknown): SearchBuckets {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const r = raw as Record<string, unknown>;
  return {
    people: Array.isArray(r.people) ? (r.people as PersonHit[]) : [],
    pros: Array.isArray(r.pros) ? (r.pros as ProHit[]) : [],
    businesses: Array.isArray(r.businesses) ? (r.businesses as BusinessHit[]) : [],
    courses: Array.isArray(r.courses) ? (r.courses as CourseHit[]) : [],
    players: Array.isArray(r.players) ? (r.players as PlayerHit[]) : [],
    clubs: Array.isArray(r.clubs) ? (r.clubs as ClubHit[]) : [],
    videos: Array.isArray(r.videos) ? (r.videos as VideoHit[]) : [],
    posts: Array.isArray(r.posts) ? (r.posts as PostHit[]) : [],
  };
}

/** One search page: the RPC plus the posts post_type follow-up read (part 2 moves
 *  it into the RPC). Throws on the RPC error so the query surfaces it. */
export async function fetchGlobalSearchV2(q: string, scope: Scope, limit: number, offset: number): Promise<SearchBuckets> {
  const { data: raw, error: err } = await supabase.rpc('global_search_v2', {
    p_query: q,
    p_scope: scope,
    p_limit: limit,
    p_offset: offset,
  });
  if (err) throw new Error(err.message);
  const buckets = normalize(raw);
  // Search uses compact generic rows, not ten rail cards. Classify the
  // page in one read (the legacy search response does not project kind).
  if (buckets.posts.length) {
    const { data: kinds, error: kindError } = await supabase.from('posts').select('id, post_type').in('id', buckets.posts.map(p => p.id));
    const allowed = new Set((kinds ?? []).filter(p => p.post_type !== 'top_ten').map(p => p.id));
    buckets.posts = kindError ? [] : buckets.posts.filter(p => allowed.has(p.id));
  }
  // Brief 212: a player whose only tour is retired is not a search result.
  buckets.players = await withoutRetiredOnlyPlayers(buckets.players, p => p.id);
  return buckets;
}

/**
 * Brief 93 §3a: a React Query read keyed by scope, trimmed debounced term,
 * limit and offset. keepPreviousData holds the last results on screen while
 * the next term loads (no skeleton swap per keystroke) and an earlier term is
 * served from cache. isLoading is true only when there is nothing to show.
 */
export function useGlobalSearchV2(opts: {
  query: string;
  scope: Scope;
  enabled?: boolean;
  limit?: number;
  offset?: number;
  debounceMs?: number;
}) {
  const {
    query,
    scope,
    enabled = true,
    limit = scope === 'all' ? 5 : 25,
    offset = 0,
    debounceMs = 250,
  } = opts;

  const debounced = useDebounce(query, debounceMs);
  const q = debounced.trim();
  const active = enabled && q.length > 0;

  const result = useQuery({
    queryKey: ['global-search-v2', scope, q, limit, offset],
    queryFn: () => fetchGlobalSearchV2(q, scope, limit, offset),
    enabled: active,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });

  const { refetch: rqRefetch } = result;
  const refetch = useCallback(() => { void rqRefetch(); }, [rqRefetch]);

  if (!active) return { data: EMPTY, isLoading: false, error: null as Error | null, debouncedQuery: debounced, refetch };
  const error = result.isError && !result.isPlaceholderData ? (result.error as Error) : null;
  return {
    data: error ? EMPTY : result.data ?? EMPTY,
    isLoading: result.data === undefined && !result.isError,
    error,
    debouncedQuery: debounced,
    refetch,
  };
}
