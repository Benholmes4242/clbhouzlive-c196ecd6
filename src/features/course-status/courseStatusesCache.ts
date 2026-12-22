/** Brief 247 §2. Plates beside course names come only from get_course_statuses,
 *  which returns a row for each course holding a status (it works signed out).
 *  Same lifecycle as statusMembersCache: a miss-caching batch shared by every
 *  row on screen (one call per screenful), at most 500 ids per call, with
 *  generation guards so an old request never restores a plate. Status is
 *  re-ranked within a minute of any rating, so entries live for 60 seconds and
 *  are dropped when the app comes back into view. */
import { supabase } from '@/integrations/supabase/client';
import type { StatusTier } from '@/features/honours/statusTypes';
import { COURSE_STATUSES_CHUNK, COURSE_STATUS_STALE_MS } from './courseStatusRules';

type Entry = { value: StatusTier | null; at: number };
type Deferred = { resolve: (tier: StatusTier | null) => void; reject: (error: unknown) => void; generation: number };
const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<StatusTier | null>>();
const queue = new Map<string, Deferred>();
const listeners = new Set<() => void>();
let scheduled = false;
let generation = 0;
let watching = false;

const isTier = (value: unknown): value is StatusTier => value === 'top1' || value === 'top5' || value === 'top10';

function watchFocus() {
  if (watching || typeof document === 'undefined') return;
  watching = true;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cache.size) invalidateCourseStatuses(); });
}
export function subscribeCourseStatuses(listener: () => void) {
  watchFocus();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function cachedCourseStatus(id: string): StatusTier | null | undefined {
  const entry = cache.get(id);
  return entry && Date.now() - entry.at < COURSE_STATUS_STALE_MS ? entry.value : undefined;
}
export function invalidateCourseStatuses() {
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
  for (let offset = 0; offset < ids.length; offset += COURSE_STATUSES_CHUNK) {
    const chunk = ids.slice(offset, offset + COURSE_STATUSES_CHUNK);
    try {
      const { data, error } = await supabase.rpc('get_course_statuses', { p_course_ids: chunk });
      if (error) throw error;
      if (data != null && !Array.isArray(data)) throw new Error('unreadable');
      const tiers = new Map<string, StatusTier>();
      for (const row of data ?? []) if (row && typeof row.course_id === 'string' && isTier(row.tier)) tiers.set(row.course_id, row.tier);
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
export async function readCourseStatuses(courseIds: readonly string[]) {
  const ids = [...new Set(courseIds.filter(Boolean))];
  const values = await Promise.all(ids.map(id => {
    const cached = cachedCourseStatus(id);
    if (cached !== undefined) return Promise.resolve(cached);
    const inFlight = pending.get(id);
    if (inFlight) return inFlight;
    const promise = new Promise<StatusTier | null>((resolve, reject) => queue.set(id, { resolve, reject, generation }));
    pending.set(id, promise);
    if (!scheduled) { scheduled = true; queueMicrotask(() => { void flush(); }); }
    return promise;
  }));
  const courses = new Map<string, StatusTier>();
  ids.forEach((id, i) => { const tier = values[i]; if (tier) courses.set(id, tier); });
  return courses;
}
