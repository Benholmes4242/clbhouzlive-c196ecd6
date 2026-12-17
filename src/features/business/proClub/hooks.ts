/** Brief 215 reads. Every key sits under one of the Brief 116 prefixes, so the
 * one write hook (useProfilePersonWrite) refreshes the course read, the club
 * ask state, the club search and get_pro_club with the invalidations it already
 * makes; nothing here needs a second list of keys to keep in step.
 */
import { useQuery } from '@tanstack/react-query';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { peopleKeys } from '@/features/business/profilePeople/hooks';
import { proClubApi } from './api';

export const proClubKeys = {
  course: (courseId?: string, viewer?: string) => [...peopleKeys.public, 'course-pros', courseId, viewer ?? 'guest'] as const,
  club: (userId?: string) => [...peopleKeys.public, 'pro-club', userId] as const,
  ask: (businessId?: string, viewer?: string) => [...peopleKeys.mine, 'club-ask', businessId, viewer] as const,
  search: (query: string, viewer?: string) => [...peopleKeys.mine, 'club-search', query, viewer] as const,
};

export function useCourseClubPros(courseId: string | undefined, enabled: boolean) {
  const { user } = useSupabaseSession();
  return useQuery({ queryKey: proClubKeys.course(courseId, user?.id), enabled: !!courseId && enabled, retry: false, queryFn: () => proClubApi.coursePros(courseId as string) });
}
export function useClubProAskState(businessId: string | undefined, enabled: boolean) {
  const { user } = useSupabaseSession();
  return useQuery({ queryKey: proClubKeys.ask(businessId, user?.id), enabled: !!businessId && !!user?.id && enabled, retry: false, queryFn: () => proClubApi.askState(businessId as string) });
}
export function useProClub(userId: string | undefined, enabled: boolean) {
  return useQuery({ queryKey: proClubKeys.club(userId), enabled: !!userId && enabled, retry: false, queryFn: () => proClubApi.proClub(userId as string) });
}
export function useClubSearchForPro(query: string, enabled: boolean) {
  const { user } = useSupabaseSession();
  const term = query.trim();
  return useQuery({ queryKey: proClubKeys.search(term, user?.id), enabled: enabled && !!user?.id && term.length >= 2, retry: false, queryFn: () => proClubApi.search(term) });
}
