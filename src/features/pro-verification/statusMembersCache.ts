/** Brief 241. Status tiers beside names come only from get_status_marks, which
 * returns a row for each member who holds a tier and whose honours the viewer
 * may see (it works signed out). Same lifecycle as verifiedMembersCache: a
 * five-minute, miss-caching batch shared by sibling names, at most 300 ids
 * per call, with generation guards so an old request never restores a plate. */
import { supabase } from '@/integrations/supabase/client';
import type { StatusTier } from '@/features/honours/statusTypes';

export const STATUS_MEMBERS_STALE_MS = 300_000;
export const STATUS_MEMBERS_CHUNK = 300;
type Entry = { value: StatusTier | null; at: number };
type Deferred = { resolve: (tier: StatusTier | null) => void; reject: (error: unknown) => void; generation: number };
const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<StatusTier | null>>();
const queue = new Map<string, Deferred>();
const listeners = new Set<() => void>();
let scheduled = false;
let generation = 0;

const isTier = (value: unknown): value is StatusTier => value === 'top1' || value === 'top5' || value === 'top10';

export function subscribeStatusMembers(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function cachedStatusMember(id: string): StatusTier | null | undefined {
  const entry = cache.get(id);
  return entry && Date.now() - entry.at < STATUS_MEMBERS_STALE_MS ? entry.value : undefined;
}
export function invalidateStatusMembers() {
  generation += 1;
  cache.clear();
  pending.clear();
  for (const deferred of queue.values()) deferred.resolve(null);
  queue.clear();
  listeners.forEach(listener => listener());
}
async function flush() {
  scheduled = false;
  const batch = new Map(queue);
  queue.clear();
  const ids = [...batch.keys()];
  for (let offset = 0; offset < ids.length; offset += STATUS_MEMBERS_CHUNK) {
    const chunk = ids.slice(offset, offset + STATUS_MEMBERS_CHUNK);
    try {
      const { data, error } = await (supabase.rpc as unknown as (
        name: string, args: { p_user_ids: string[] },
      ) => Promise<{ data: { user_id: string; tier: string }[] | null; error: unknown }>)('get_status_marks', { p_user_ids: chunk });
      if (error) throw error;
      if (data != null && !Array.isArray(data)) throw new Error('unreadable');
      const tiers = new Map<string, StatusTier>();
      for (const row of data ?? []) if (row && typeof row.user_id === 'string' && isTier(row.tier)) tiers.set(row.user_id, row.tier);
      for (const id of chunk) {
        const deferred = batch.get(id);
        if (!deferred) continue;
        const current = deferred.generation === generation;
        const value = tiers.get(id) ?? null;
        if (current) { cache.set(id, { value, at: Date.now() }); pending.delete(id); }
        deferred.resolve(current ? value : null);
      }
    } catch (error) {
      for (const id of chunk) {
        const deferred = batch.get(id);
        if (!deferred) continue;
        if (deferred.generation === generation) pending.delete(id);
        deferred.reject(error);
      }
    }
  }
}
export async function readStatusMembers(userIds: readonly string[]) {
  const ids = [...new Set(userIds.filter(Boolean))];
  const values = await Promise.all(ids.map(id => {
    const cached = cachedStatusMember(id);
    if (cached !== undefined) return Promise.resolve(cached);
    const inFlight = pending.get(id);
    if (inFlight) return inFlight;
    const promise = new Promise<StatusTier | null>((resolve, reject) => queue.set(id, { resolve, reject, generation }));
    pending.set(id, promise);
    if (!scheduled) { scheduled = true; queueMicrotask(() => { void flush(); }); }
    return promise;
  }));
  const members = new Map<string, StatusTier>();
  ids.forEach((id, i) => { const tier = values[i]; if (tier) members.set(id, tier); });
  return members;
}
