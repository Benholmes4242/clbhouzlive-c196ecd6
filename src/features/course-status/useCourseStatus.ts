/** Brief 247 — the single-subject course status reads. Each returns nothing
 *  on error, so a failed read removes its surface and never breaks the page.
 *  Status is re-ranked within a minute of any rating: 60s stale, refetched on
 *  mount and when the app comes back into view. */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { isStatusTier } from '@/features/status/statusRules';
import { COURSE_STATUS_STALE_MS } from './courseStatusRules';
import type { BusinessCourseStatus, CourseStatus, CourseStatusTeam, UnseenCourseStatus } from './courseStatusTypes';

export const courseStatusKeys = {
  course: (courseId: string) => ['course-status', courseId] as const,
  business: (businessId: string) => ['course-status-business', businessId] as const,
  unseen: ['course-status-unseen'] as const,
};
const live = { staleTime: COURSE_STATUS_STALE_MS, refetchOnMount: true, refetchOnWindowFocus: true, retry: false } as const;
const object = (data: unknown): data is Record<string, unknown> => !!data && typeof data === 'object' && !Array.isArray(data);

export function useCourseStatus(courseId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: courseStatusKeys.course(courseId ?? ''),
    enabled: !!courseId && enabled,
    ...live,
    queryFn: async (): Promise<CourseStatus | null> => {
      try {
        const { data, error } = await supabase.rpc('get_course_status', { p_course_id: courseId as string });
        if (error || !object(data)) return null;
        return data as unknown as CourseStatus;
      } catch { return null; }
    },
  });
}

export function useBusinessCourseStatus(businessId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: courseStatusKeys.business(businessId ?? ''),
    enabled: !!businessId && enabled,
    ...live,
    queryFn: async (): Promise<BusinessCourseStatus | null> => {
      try {
        const { data, error } = await supabase.rpc('get_business_course_status', { p_business_id: businessId as string });
        if (error || !object(data)) return null;
        return data as unknown as BusinessCourseStatus;
      } catch { return null; }
    },
  });
}

/** The team read keeps its own state, on the lifecycle of the list cache, rather
 *  than a query: the Insights page it sits on is drawn in places that carry no
 *  query client, and this section must never be the thing that breaks the
 *  page. Read on mount; read again when the app comes back into view and the
 *  last answer is over a minute old. A failed read settles as nothing. */
export function useCourseStatusTeam(businessId: string | null | undefined): { data: CourseStatusTeam | null; isPending: boolean } {
  const [state, setState] = useState<{ id: string; data: CourseStatusTeam | null } | null>(null);
  useEffect(() => {
    if (!businessId) return;
    let active = true;
    let at = 0;
    const read = async () => {
      at = Date.now();
      let data: CourseStatusTeam | null = null;
      try {
        const answer = await supabase.rpc('get_course_status_team', { p_business_id: businessId });
        if (!answer.error && object(answer.data)) data = answer.data as unknown as CourseStatusTeam;
      } catch { data = null; }
      if (active) setState({ id: businessId, data });
    };
    void read();
    const onVisible = () => { if (!document.hidden && Date.now() - at >= COURSE_STATUS_STALE_MS) void read(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; document.removeEventListener('visibilitychange', onVisible); };
  }, [businessId]);
  const settled = !!businessId && state?.id === businessId;
  return { data: settled ? state.data : null, isPending: !!businessId && !settled };
}

/** Once per app open: never refetched by itself. */
export function useUnseenCourseStatus(enabled = true) {
  return useQuery({
    queryKey: courseStatusKeys.unseen,
    enabled,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    queryFn: async (): Promise<UnseenCourseStatus | null> => {
      try {
        const { data, error } = await supabase.rpc('get_unseen_course_status');
        if (error || !object(data)) return null;
        const event = data as unknown as UnseenCourseStatus;
        return typeof event.event_id === 'string' && event.event_id && isStatusTier(event.tier) ? event : null;
      } catch { return null; }
    },
  });
}

export async function markCourseStatusSeen(eventId: string): Promise<void> {
  try { await supabase.rpc('mark_course_status_seen', { p_event_id: eventId }); } catch { /* shown once this open whatever the write does */ }
}
