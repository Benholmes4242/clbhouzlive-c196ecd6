import { useCallback, useEffect, useState } from 'react';

const KEY = 'clbhouz.recent-searches';
const MAX = 8;
/** Brief 151 §3: storage keeps MAX; the list shows the newest SHOWN. */
export const RECENTS_SHOWN = 6;

export type RecentEntityKind = 'person' | 'pro' | 'club' | 'business' | 'course' | 'player';

/** Brief 151 §3 — what was opened. `hit` is the row's hit object as rendered:
 *  person/pro → PersonHit, club/business → ClubHit, course → CourseHit,
 *  player → PlayerHit. */
export interface RecentEntity {
  kind: RecentEntityKind;
  hit: { id: string } & Record<string, unknown>;
  title: string;
  sub: string;
  image: string | null;
}

/** `query` stays for word recents; entity recents carry `entity` (and the
 *  title as `query`, so older readers still see a string). */
export type RecentItem = { id: string; query: string; ts: number; entity?: RecentEntity };

function read(): RecentItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, MAX);
  } catch {
    /* storage unavailable - recents disabled */
    return [];
  }
}

function write(items: RecentItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
  } catch {
    /* storage unavailable - recents disabled */
  }
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const entityKey = (e: RecentEntity) => `${e.kind}:${e.hit.id}`;

export function useRecentSearchesV2() {
  const [items, setItems] = useState<RecentItem[]>(() => read());

  const refresh = useCallback(() => setItems(read()), []);

  const save = useCallback((query: string) => {
    const q = (query ?? '').trim();
    if (!q) return;
    const cur = read().filter(
      (i) => i.entity || i.query.toLowerCase() !== q.toLowerCase(),
    );
    const next: RecentItem[] = [
      { id: newId(), query: q, ts: Date.now() },
      ...cur,
    ].slice(0, MAX);
    write(next);
    setItems(next);
  }, []);

  /** De-duplicated by kind + hit id, newest first. */
  const saveEntity = useCallback((entity: RecentEntity) => {
    if (!entity?.hit?.id) return;
    const key = entityKey(entity);
    const cur = read().filter((i) => !i.entity || entityKey(i.entity) !== key);
    const next: RecentItem[] = [
      { id: newId(), query: entity.title, ts: Date.now(), entity },
      ...cur,
    ].slice(0, MAX);
    write(next);
    setItems(next);
  }, []);

  const remove = useCallback((id: string) => {
    const next = read().filter((i) => i.id !== id);
    write(next);
    setItems(next);
  }, []);

  const clear = useCallback(() => {
    write([]);
    setItems([]);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  return { items, save, saveEntity, remove, clear, refresh };
}
