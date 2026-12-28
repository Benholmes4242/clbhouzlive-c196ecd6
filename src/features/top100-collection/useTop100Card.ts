/** Brief 267 — the stamp sheet's read and the "New" label's flag. Both return
 *  null on any error, so a failed read only leaves the extra parts out. */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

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
