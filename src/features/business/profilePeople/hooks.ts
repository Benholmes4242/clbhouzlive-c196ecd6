/** Session-scoped reads never retain a previous viewer's admin/listing payload.
 * Every profile-person write invalidates all three reads, including public guest caches,
 * and does so when the call is refused too (Brief 215b): a refusal means someone else
 * acted first, so the screen is out of date either way.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { profilePeopleApi } from './api';
import { proClubApi } from '@/features/business/proClub/api';
export const peopleKeys = { public: ['business-people'] as const, admin: ['business-profile-people-admin'] as const, mine: ['my-profile-listings'] as const };
export function useBusinessPeople(businessId?: string) {
  const { user } = useSupabaseSession();
  return useQuery({ queryKey: [...peopleKeys.public, businessId, user?.id ?? 'guest'], enabled: !!businessId, queryFn: () => businessId ? profilePeopleApi.people(businessId) : Promise.resolve([]) });
}
export function useProfilePeopleAdmin(businessId?: string, canManage = false) {
  const { user } = useSupabaseSession();
  return useQuery({ queryKey: [...peopleKeys.admin, businessId, user?.id], enabled: !!businessId && !!user?.id && canManage, queryFn: () => businessId ? profilePeopleApi.admin(businessId) : Promise.resolve([]) });
}
export function useMyProfileListings() {
  const { user } = useSupabaseSession();
  return useQuery({ queryKey: [...peopleKeys.mine, user?.id], enabled: !!user?.id, queryFn: profilePeopleApi.mine });
}
export type PersonWrite = { kind: 'add'; businessId: string; userId: string; title: string } | { kind: 'respond'; id: string; accept: boolean } | { kind: 'remove'; id: string } | { kind: 'title'; id: string; title: string }
  /* Brief 215: a pro asks a club, and anyone on the club's team answers. */
  | { kind: 'ask'; businessId: string; title: string } | { kind: 'answer'; id: string; accept: boolean }
  /* Brief 215b: a pro withdraws their own waiting request (never 'remove'). */
  | { kind: 'cancel'; id: string }
  /* Brief 216: a pro already on the club's team shows their own team row. */
  | { kind: 'show'; businessId: string; title?: string | null };
export function useProfilePersonWrite() {
  const client = useQueryClient();
  return useMutation<unknown, unknown, PersonWrite>({ mutationFn: (write: PersonWrite) => {
    switch (write.kind) {
      case 'add': return profilePeopleApi.add(write.businessId, write.userId, write.title);
      case 'respond': return profilePeopleApi.respond(write.id, write.accept);
      case 'remove': return profilePeopleApi.remove(write.id);
      case 'title': return profilePeopleApi.title(write.id, write.title);
      case 'ask': return proClubApi.request(write.businessId, write.title);
      case 'answer': return proClubApi.respond(write.id, write.accept);
      case 'cancel': return proClubApi.cancel(write.id);
      case 'show': return proClubApi.showMe(write.businessId, write.title);
    }
  }, onSettled: async (_data, _error, write) => {
    const keys: (readonly unknown[])[] = Object.values(peopleKeys);
    /* The team row itself changed, so the team page must agree, on a refusal too. */
    if (write.kind === 'show') keys.push(['business-team', write.businessId]);
    await Promise.all(keys.map(queryKey => client.invalidateQueries({ queryKey })));
  } });
}