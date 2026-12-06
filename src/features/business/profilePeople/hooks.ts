/** Session-scoped reads never retain a previous viewer's admin/listing payload.
 * Every profile-person write invalidates all three reads, including public guest caches.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { profilePeopleApi } from './api';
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
export type PersonWrite = { kind: 'add'; businessId: string; userId: string; title: string } | { kind: 'respond'; id: string; accept: boolean } | { kind: 'remove'; id: string } | { kind: 'title'; id: string; title: string };
export function useProfilePersonWrite() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (write: PersonWrite) => {
    switch (write.kind) {
      case 'add': return profilePeopleApi.add(write.businessId, write.userId, write.title);
      case 'respond': return profilePeopleApi.respond(write.id, write.accept);
      case 'remove': return profilePeopleApi.remove(write.id);
      case 'title': return profilePeopleApi.title(write.id, write.title);
    }
  }, onSuccess: async () => { await Promise.all(Object.values(peopleKeys).map(queryKey => client.invalidateQueries({ queryKey }))); } });
}