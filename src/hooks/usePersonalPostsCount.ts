import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { postKeys } from '@/queryKeys/posts';
import { NOT_ROUND_POST_FILTER } from '@/lib/posts/isRoundPost';

/**
 * Fetches total post count for a personal (user) profile.
 *
 * THE COUNT COUNTS WHAT THE GRID CAN SHOW. get_profile_posts (deployed)
 * requires status = 'published' AND at least one post_media row, and rounds are
 * media-less, so a count without those filters reported posts the grid could
 * never render — 22 members saw a number the grid contradicted. The count
 * mirrors get_profile_posts exactly, with no exceptions (review posts
 * included, as the grid returns them):
 *   status = 'published'  ·  a post_media row exists  ·  post_type IS NULL OR post_type <> 'round'
 *
 * The media requirement is expressed as an inner join and de-duplicated in JS:
 * an exact head count over a join counts JOINED ROWS (one per media item), so a
 * three-photo post would count three times.
 */
export function usePersonalPostsCount(userId?: string) {
  return useQuery({
    queryKey: postKeys.actorPostsCount('personal', userId ?? ''),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('id, post_media!inner(post_id)')
        .eq('actor_type', 'personal')
        .eq('actor_id', userId!)
        .eq('status', 'published')
        .or(NOT_ROUND_POST_FILTER)
        .limit(5000);

      if (error) {
        console.error('[usePersonalPostsCount] error', error);
        throw error;
      }

      const ids = new Set((data ?? []).map((row) => (row as { id: string }).id));
      return ids.size;
    },
    staleTime: 60_000,
  });
}
