/**
 * Brief 151 §5 — course photos for ONE rendered list. Called once by the
 * parent (results, Your courses, Highest rated, recents), never per row:
 * one read per distinct sorted id set, cached 30 minutes, off for none.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useCourseThumbnails(ids: readonly (string | null | undefined)[]) {
  const sorted = useMemo(
    () => Array.from(new Set(ids.filter((v): v is string => !!v))).sort(),
    [ids],
  );
  const key = sorted.join('|');
  const q = useQuery<Map<string, string | null>>({
    queryKey: ['search-v2', 'course-thumbs', key],
    enabled: sorted.length > 0,
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('golf_courses')
        .select('id, thumbnail_image')
        .in('id', sorted);
      const m = new Map<string, string | null>();
      if (!error && Array.isArray(data)) {
        for (const r of data as Array<{ id: string; thumbnail_image: string | null }>) m.set(r.id, r.thumbnail_image ?? null);
      }
      return m;
    },
  });
  return q.data ?? null;
}
