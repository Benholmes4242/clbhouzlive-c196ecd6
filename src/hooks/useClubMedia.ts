import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';

/**
 * Phase 1 Fix #2: Shared hook for club media to prevent triple API calls
 * Single source of truth for all media queries across CourseMediaTab and AboutMediaStrip
 */
export const useClubMedia = (clubId: string, limit: number = 30) => {
  /* Brief 254 §5.2 — get-club-media is members-and-guests only (Brief 228), so
     it is only called once there is a session; signed out it would answer 401. */
  const { user } = useSupabaseSession();
  const userId = user?.id ?? null;
  return useQuery({
    queryKey: ['club-media', clubId, userId], // Unified key - limit is ignored for caching
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('get-club-media', {
        body: { clubId, limit: 30 } // Always fetch 30, slice in component
      });

      if (error) throw error;
      return data?.edges ?? [];
    },
    enabled: !!clubId && !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};
