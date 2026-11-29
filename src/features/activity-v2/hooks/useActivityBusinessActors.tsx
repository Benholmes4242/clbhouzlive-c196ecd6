/** One loaded-page owner batches current business logos; row consumers only
 * read context and never issue per-row business/profile queries. */
import { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { resolveActivityActor } from '../utils/resolveActivityActor';
import type { ActivityFeedRowV2 } from './useActivityFeedV2';

export interface ActivityBusiness { id: string; name: string; logo_url: string | null; slug: string | null }
const empty = new Map<string, ActivityBusiness>();
export const ActivityBusinessActorsContext = createContext<Map<string, ActivityBusiness>>(empty);
export function useActivityBusinessActors(rows: ActivityFeedRowV2[]) {
  const ids = [...new Set(rows.map(resolveActivityActor).filter(a => a.kind === 'business').map(a => a.id).filter((id): id is string => !!id))].sort();
  const query = useQuery({
    queryKey: ['activity-business-actors', ids], enabled: ids.length > 0,
    staleTime: 60_000, retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.from('business_accounts').select('id, name, logo_url, slug').in('id', ids);
      if (error) throw error;
      return new Map((data ?? []).map(b => [b.id, b]));
    },
  });
  return query.isError ? empty : query.data ?? empty;
}
export function useResolvedActivityActor(row: ActivityFeedRowV2 | null | undefined) {
  const businesses = useContext(ActivityBusinessActorsContext);
  const actor = resolveActivityActor(row ?? {});
  const live = actor.kind === 'business' && actor.id ? businesses.get(actor.id) : undefined;
  return { ...actor, name: live?.name ?? actor.name,
    avatarUrl: live?.logo_url || actor.avatarUrl,
    route: actor.kind === 'business' ? actor.id ? `/business/${live?.slug || actor.id}` : null
      : (row?.actor_route_id ?? actor.id) ? `/${row?.actor_kind === 'business' ? 'business' : 'profile'}/${row?.actor_route_id ?? actor.id}` : null };
}