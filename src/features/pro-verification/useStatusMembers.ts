import { useEffect, useMemo, useState } from 'react';
import type { StatusTier } from '@/features/honours/statusTypes';
import { cachedStatusMember, readStatusMembers, subscribeStatusMembers } from './statusMembersCache';

/** Brief 241: same lifecycle as useVerifiedMembers; a failed read settles
 * with no tiers rather than throwing into the member-name UI. */
export function useStatusMembers(userIds: readonly (string | null | undefined)[]) {
  const key = JSON.stringify([...new Set(userIds.filter((id): id is string => !!id))].sort());
  const ids = useMemo(() => JSON.parse(key) as string[], [key]);
  const [revision, setRevision] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; members: Map<string, StatusTier> } | null>(null);
  useEffect(() => subscribeStatusMembers(() => { setLoaded(null); setRevision(value => value + 1); }), []);
  useEffect(() => {
    let active = true;
    if (ids.length) void readStatusMembers(ids).then(members => {
      if (active) setLoaded({ key, members });
    }).catch(() => { if (active) setLoaded({ key, members: new Map() }); });
    return () => { active = false; };
  }, [ids, key, revision]);
  const members = new Map<string, StatusTier>();
  for (const id of ids) {
    const cached = cachedStatusMember(id);
    const tier = cached ?? (cached === undefined && loaded?.key === key ? loaded.members.get(id) : null);
    if (tier) members.set(id, tier);
  }
  return { members, isLoading: ids.some(id => cachedStatusMember(id) === undefined) && loaded?.key !== key };
}
