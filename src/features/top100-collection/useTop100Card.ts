/** Brief 267 — the stamp sheet's read and the "New" label's flag. Both return
 *  null on any error, so a failed read only leaves the extra parts out. */
import { useContext } from 'react';
import { QueryClient, QueryClientContext, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';

export interface CardPerson { user_id: string; name: string; avatar_url: string | null; how?: 'played' | 'rated' | 'ticked'; date?: string | null }
export interface Top100CourseCard {
  visible: boolean;
  own: boolean;
  played_with: { people: CardPerson[]; source: 'review' | 'post'; date: string | null } | null;
  friends: { total: number; people: CardPerson[] };
  members: number;
  list_collectors: number;
  share_pct: number | null;
  rare: boolean;
  you: { rounds: number; best: number | null; rating: number | null } | null;
  /** Brief 268: every way the holder has the stamp (played, rated, ticked). */
  ways?: string[];
}

export const top100CardKeys = {
  card: (userId: string, courseId: string, slug: string) => ['top100-course-card', userId, courseId, slug] as const,
  opened: (userId: string) => ['top100-collections-opened', userId] as const,
};

/* Brief 268: call rpc ON the client. Brief 267 lifted it into a bare function, which loses
   supabase-js's `this`; every live call threw, was caught, and the sheet's new parts and the
   "New" label silently never showed. */
type RpcResult = Promise<{ data: unknown; error: unknown }>;
const rpc = (fn: string, args?: Record<string, unknown>): RpcResult => {
  const client = supabase as unknown as { rpc: (f: string, a?: Record<string, unknown>) => RpcResult };
  return args === undefined ? client.rpc(fn) : client.rpc(fn, args);
};

export function useTop100CourseCard(userId: string | null | undefined, courseId: string | null | undefined, slug: string) {
  return useQuery({
    queryKey: top100CardKeys.card(userId ?? '', courseId ?? '', slug),
    enabled: !!userId && !!courseId,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<Top100CourseCard | null> => {
      try {
        const { data, error } = await rpc('get_top100_course_card', { p_user_id: userId, p_course_id: courseId, p_list_slug: slug });
        if (error || !data || typeof data !== 'object') return null;
        const card = data as Top100CourseCard;
        if (!card.visible) return null;
        return { ...card, friends: { total: Number(card.friends?.total) || 0, people: Array.isArray(card.friends?.people) ? card.friends.people : [] } };
      } catch { return null; }
    },
  });
}

/** True once the signed-in member has opened any Top 100 collection. */
export function useTop100CollectionsOpened(userId: string | null | undefined, enabled: boolean) {
  return useQuery({
    queryKey: top100CardKeys.opened(userId ?? ''),
    enabled: enabled && !!userId,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async (): Promise<boolean | null> => {
      try {
        const { data, error } = await rpc('get_top100_collections_opened');
        return error || typeof data !== 'boolean' ? null : data;
      } catch { return null; }
    },
  });
}

/** Brief 269 — the collection page's extra read: rarity for every course, and on your own
 *  page your home, your place among friends, your targets, target news and nations seen. */
export interface ExtrasPerson { user_id: string; name: string; avatar_url: string | null }
export interface Top100Extras {
  visible: boolean;
  own: boolean;
  collectors: number;
  rarity: Record<string, number>;
  home: { name: string; lat: number; lng: number; source: 'club' | 'last_round' } | null;
  friends: { place: number; of: number; rows: (ExtrasPerson & { count: number; place: number; you: boolean })[] } | null;
  wishlist: string[] | null;
  target_news: (ExtrasPerson & { course_id: string; how: 'played' | 'rated' | 'ticked'; date: string | null })[] | null;
  seen_nations: string[] | null;
}

export const top100ExtrasKey = (userId: string, slug: string) => ['top100-collection-extras', userId, slug] as const;

export function useTop100Extras(userId: string | null | undefined, slug: string) {
  return useQuery({
    queryKey: top100ExtrasKey(userId ?? '', slug),
    enabled: !!userId,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<Top100Extras | null> => {
      try {
        const { data, error } = await rpc('get_top100_collection_extras', { p_user_id: userId, p_list_slug: slug });
        if (error || !data || typeof data !== 'object') return null;
        const x = data as Top100Extras;
        if (!x.visible) return null;
        return { ...x, rarity: x.rarity ?? {}, wishlist: x.wishlist ?? null, target_news: x.target_news ?? null, seen_nations: x.seen_nations ?? null };
      } catch { return null; }
    },
  });
}

/** Stars or unstars a target. Returns whether it is now starred, or null if the write failed. */
export async function toggleTop100Target(courseId: string): Promise<boolean | null> {
  // Brief 286: a guest gets the join card; nothing is sent.
  if (gateGuestActionNow('save')) return null;
  try {
    const { data, error } = await rpc('toggle_top100_wishlist', { p_course_id: courseId });
    return error || typeof data !== 'boolean' ? null : data;
  } catch { return null; }
}

export async function markTop100NationSeen(slug: string, nation: string): Promise<void> {
  try { await rpc('mark_top100_nation_seen', { p_list_slug: slug, p_nation: nation }); } catch { /* best-effort */ }
}

/** Brief 271 — stamps waiting to be seen on each list you have opened, for the "+3" on your covers. */
export const top100NewCountsKey = (userId: string) => ['top100-new-counts', userId] as const;

export function useTop100NewCounts(userId: string | null | undefined, enabled: boolean) {
  return useQuery({
    queryKey: top100NewCountsKey(userId ?? ''),
    enabled: enabled && !!userId,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<Record<string, number> | null> => {
      try {
        const { data, error } = await rpc('get_top100_new_counts');
        return error || !data || typeof data !== 'object' || Array.isArray(data) ? null : (data as Record<string, number>);
      } catch { return null; }
    },
  });
}

/** Brief 272 — a member's lists with one or more stamps, for their profile row as
 *  someone else sees it. Safe without a QueryClient (renders as if not yet read). */
export interface Top100ListCount { scope_key: string; label: string; value: number }
const FALLBACK_CLIENT = new QueryClient();
export const top100ListCountsKey = (userId: string) => ['top100-list-counts', userId] as const;

export function useTop100ListCounts(userId: string | null | undefined, enabled: boolean) {
  const client = useContext(QueryClientContext);
  return useQuery({
    queryKey: top100ListCountsKey(userId ?? ''),
    enabled: enabled && !!userId && client != null,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<Top100ListCount[] | null> => {
      try {
        const { data, error } = await rpc('get_top100_list_counts', { p_user_id: userId });
        if (error || !Array.isArray(data)) return null;
        return (data as Top100ListCount[]).filter((row) => row && typeof row.scope_key === 'string' && Number(row.value) > 0);
      } catch { return null; }
    },
  }, client ?? FALLBACK_CLIENT);
}
