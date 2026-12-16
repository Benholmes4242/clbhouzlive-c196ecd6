/**
 * useSearchEmptyStateV2 — one RPC call powering the SearchOverlayV2
 * default (no-query) state: in-action players, people-to-follow, popular
 * courses. Live-event headline freshness matters, so the cache expires
 * after 5 minutes; people/courses change slowly enough that window-focus
 * refetch is disabled.
 */
import { withoutRetiredOnlyPlayers } from '@/features/tourhub/_shared/retiredPlayers';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useActiveActor } from '@/context/ActiveActorContext';
import { supabase } from '@/integrations/supabase/client';
import { isRetiredTour } from '@/features/tourhub/constants/tourMap';

export type EmptyStateEvent = {
  id: string;
  name: string;
  is_live: boolean;
  tour_slug?: string | null;
};

export type EmptyStatePlayer = {
  id: string;
  full_name: string;
  abbr_name: string | null;
  country: string | null;
  country_code: string | null;
  headshot_override: string | null;
  world_rank: number | null;
};

export type EmptyStateSuggestion = {
  id: string;
  display_name: string | null;
  username: string | null;
  profile_photo_url: string | null;
  reason_type: 'followed_by' | 'plays' | 'popular' | string;
  reason_detail: string | null;
  home_club: string | null;
  /** 18-hole rounds; 0 counts as absent. */
  rounds_tracked: number;
  score: number;
};

export type EmptyStateCourse = {
  id: string;
  name: string;
  sub_country: string | null;
  country: string | null;
  avg_rating: number | null;
  rating_count: number | null;
};

export interface EmptyStatePayload {
  event?: EmptyStateEvent;
  players: EmptyStatePlayer[];
  suggested_people: EmptyStateSuggestion[];
  popular_courses: EmptyStateCourse[];
}

export const SEARCH_EMPTY_STATE_KEY = ['search-empty-state-v2'] as const;

export type EmptyStateViewer = { type: 'personal' | 'business'; id: string } | null;

/** The viewer the suggested-people rows read follow state for (same rule as
 *  SuggestedPersonRow: active actor, else the signed-in member). */
export function useEmptyStateViewer(): EmptyStateViewer {
  const { user } = useSupabaseSession();
  const { activeActor } = useActiveActor();
  const id = activeActor?.id ?? user?.id;
  return id ? { type: activeActor?.type ?? 'personal', id } : null;
}

/**
 * Brief 93 §3c: one `follows` read for every suggested person, written into
 * each row's canonical useFollowState key before the rows mount, so the
 * overlay no longer fires one request per suggestion. A failed read seeds
 * nothing; the rows then fall back to their own reads as before.
 */
export async function seedSuggestedFollows(queryClient: QueryClient, viewer: EmptyStateViewer, ids: string[]): Promise<void> {
  if (!viewer || ids.length === 0) return;
  let rows: { following_actor_id: string }[] | null = null;
  try {
    const { data, error } = await supabase
      .from('follows')
      .select('following_actor_id')
      .eq('follower_actor_type', viewer.type)
      .eq('follower_actor_id', viewer.id)
      .eq('following_actor_type', 'personal')
      .in('following_actor_id', ids);
    if (error) return;
    rows = (data ?? []) as { following_actor_id: string }[];
  } catch {
    return;
  }
  const followed = new Set(rows.map((r) => r.following_actor_id));
  for (const id of ids) {
    queryClient.setQueryData(['follow-status', viewer.type, viewer.id, 'personal', id], followed.has(id));
  }
}

export function searchEmptyStateQueryFn(queryClient: QueryClient, viewer: EmptyStateViewer) {
  return async (): Promise<EmptyStatePayload> => {
    const { data, error } = await (supabase.rpc('search_empty_state_v2') as unknown as PromiseLike<{ data: unknown; error: { message: string } | null }>);
    if (error) throw error;
    const j = (data ?? {}) as Partial<EmptyStatePayload>;
    const payload: EmptyStatePayload = {
      event: isRetiredTour(j.event?.tour_slug) ? undefined : j.event,
      players: isRetiredTour(j.event?.tour_slug) ? [] : await withoutRetiredOnlyPlayers(j.players ?? [], p => p.id),
      suggested_people: j.suggested_people ?? [],
      popular_courses: j.popular_courses ?? [],
    };
    await seedSuggestedFollows(queryClient, viewer, payload.suggested_people.map((p) => p.id));
    return payload;
  };
}

export const SEARCH_EMPTY_STATE_OPTIONS = {
  staleTime: 5 * 60_000,
  refetchOnWindowFocus: false,
  gcTime: 30 * 60 * 1000,
} as const;

/**
 * Brief 95 §5: re-run the batched follow seed from the cached zero state on
 * every overlay open (glyph pointerdown and open), so seeded rows stay fresh
 * without per-row reads. A pointerdown and the open that follows it share one
 * read (2 s window).
 */
let lastReseedAt = 0;
export function reseedSuggestedFollows(queryClient: QueryClient, viewer: EmptyStateViewer): Promise<void> {
  const payload = queryClient.getQueryData<EmptyStatePayload>(SEARCH_EMPTY_STATE_KEY);
  if (!payload || !viewer) return Promise.resolve();
  const now = Date.now();
  if (now - lastReseedAt < 2000) return Promise.resolve();
  lastReseedAt = now;
  return seedSuggestedFollows(queryClient, viewer, payload.suggested_people.map((p) => p.id));
}

/** Warm the zero state (idle preloader and search-glyph pointerdown). */
export function prefetchSearchEmptyState(queryClient: QueryClient, viewer: EmptyStateViewer) {
  return queryClient.prefetchQuery({
    queryKey: SEARCH_EMPTY_STATE_KEY,
    queryFn: searchEmptyStateQueryFn(queryClient, viewer),
    ...SEARCH_EMPTY_STATE_OPTIONS,
  });
}

export function useSearchEmptyStateV2(enabled: boolean) {
  const queryClient = useQueryClient();
  const viewer = useEmptyStateViewer();
  return useQuery({
    queryKey: SEARCH_EMPTY_STATE_KEY,
    enabled,
    ...SEARCH_EMPTY_STATE_OPTIONS,
    queryFn: searchEmptyStateQueryFn(queryClient, viewer),
  });
}
