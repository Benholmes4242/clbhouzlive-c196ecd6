/** Brief 53: verified businesses read only id/is_verified, in one microtask batch
 * across sibling results. Session cache includes misses and failed reads;
 * generation guards prevent pre-invalidation requests restoring old badges. */
import { supabase } from '@/integrations/supabase/client';

export const VERIFIED_BUSINESSES_STALE_MS = Infinity;
type Entry = { value: string | null; at: number };
type Deferred = { resolve: (member: string | null) => void; reject: (error: unknown) => void; generation: number };
const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<string | null>>();
const queue = new Map<string, Deferred>();
const listeners = new Set<() => void>();
let scheduled = false;
let generation = 0;

export function subscribeVerifiedBusinesses(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function cachedVerifiedBusiness(id: string): string | null | undefined {
  const entry = cache.get(id);
  return entry && Date.now() - entry.at < VERIFIED_BUSINESSES_STALE_MS ? entry.value : undefined;
}
export function invalidateVerifiedBusinesses() {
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
  for (let offset = 0; offset < ids.length; offset += 500) {
    const chunk = ids.slice(offset, offset + 500);
    try {
      const { data, error } = await supabase.from('business_accounts').select('id,is_verified').in('id', chunk);
      if (error) throw error;
      const members = new Set((data ?? []).filter(row => row.is_verified).map(row => row.id));
      for (const id of chunk) {
        const deferred = batch.get(id);
        if (!deferred) continue;
        const current = deferred.generation === generation;
        const value = members.has(id) ? id : null;
        if (current) { cache.set(id, { value, at: Date.now() }); pending.delete(id); }
        deferred.resolve(current ? value : null);
      }
    } catch {
      // Fail closed, including cached misses, so a failed screen never retries per row.
      for (const id of chunk) {
        const deferred = batch.get(id);
        if (!deferred) continue;
        if (deferred.generation === generation) {
          cache.set(id, { value: null, at: Date.now() });
          pending.delete(id);
        }
        deferred.resolve(null);
      }
    }
  }
}
export async function readVerifiedBusinesses(userIds: readonly string[]) {
  const ids = [...new Set(userIds.filter(Boolean))];
  const values = await Promise.all(ids.map(id => {
    const cached = cachedVerifiedBusiness(id);
    if (cached !== undefined) return Promise.resolve(cached);
    const inFlight = pending.get(id);
    if (inFlight) return inFlight;
    const promise = new Promise<string | null>((resolve, reject) => queue.set(id, { resolve, reject, generation }));
    pending.set(id, promise);
    if (!scheduled) { scheduled = true; queueMicrotask(() => { void flush(); }); }
    return promise;
  }));
  return new Set(values.filter((value): value is string => value !== null));
}