/**
 * firstPaintGate — the Clubhouse's ONE first-paint gate (Brief 254).
 *
 * THE RULE: once the Clubhouse skeleton hides, nothing on screen may change
 * height or position except by the member's own scrolling. So the skeleton
 * waits for every read that decides a first-page card's shape, not only the
 * round chain: the round chain, the consequence sources and course meta, the
 * week pick, the member's own posts, the Top 10 blocks, the golf context with
 * the hole shapes it needs, and the details of single-video posts.
 *
 * Readiness is isFetched / settled, NEVER isLoading. A source that is
 * disabled (signed out, no ids) counts as settled.
 *
 * FIRST_PAINT_CAP_MS caps the whole gate so a slow network never turns a fast
 * feed into a blank screen; past it the feed paints and whatever is still
 * outstanding lands in space reserved for it (pending round card, Top 10
 * shell). It is used ONLY by the Clubhouse. The profile Posts tab and business
 * profiles keep useRoundChainGate and its 600ms cap unchanged.
 *
 * Later pages (usePageRelease): a page of posts joins the rendered list only
 * once its own enrichment has settled, under the same cap, so posts already on
 * screen never move because a later page is loading.
 */
import { useEffect, useRef, useState } from 'react';

export const FIRST_PAINT_CAP_MS = 1500;

export interface FirstPaintSources {
  /** Score ids -> rounds, both settled. */
  roundChain: boolean;
  consequence: boolean;
  courseMeta: boolean;
  /** Signed out counts as known. */
  weekPick: boolean;
  /** Signed out counts as fetched; signed in waits for the read AND its merge. */
  ownFeed: boolean;
  tenBlocks: boolean;
  /** The golf context read and the hole shapes of the rounds it attaches. */
  golfContext: boolean;
  videoDetails: boolean;
}

export const FIRST_PAINT_SOURCE_KEYS: readonly (keyof FirstPaintSources)[] = [
  'roundChain', 'consequence', 'courseMeta', 'weekPick', 'ownFeed', 'tenBlocks', 'golfContext', 'videoDetails',
];

export function firstPaintSettled(sources: FirstPaintSources): boolean {
  return FIRST_PAINT_SOURCE_KEYS.every((key) => sources[key] === true);
}

/**
 * Opens when every source has settled, or `capMs` after the feed first
 * produced posts, whichever comes first. Once open it stays open while armed:
 * a source that goes back to fetching (a later page) never re-closes it.
 */
export function useFirstPaintGate(settled: boolean, armed: boolean, capMs: number = FIRST_PAINT_CAP_MS): boolean {
  const [capped, setCapped] = useState(false);
  const [latched, setLatched] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!armed) {
      if (timer.current != null) { window.clearTimeout(timer.current); timer.current = null; }
      setCapped(false);
      setLatched(false);
      return;
    }
    if (timer.current == null) timer.current = window.setTimeout(() => setCapped(true), capMs);
  }, [armed, capMs]);
  useEffect(() => () => { if (timer.current != null) window.clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (armed && (settled || capped) && !latched) setLatched(true);
  }, [armed, settled, capped, latched]);

  return armed && (latched || settled || capped);
}

/**
 * How many of `count` ranked posts may be rendered. Before first paint
 * (`painted` false) every post is released: the first-paint gate covers them.
 * After it, a growth in `count` (the next page) is held until `settled`, or
 * `capMs` after it arrived.
 */
export function usePageRelease(count: number, settled: boolean, painted: boolean, capMs: number = FIRST_PAINT_CAP_MS): number {
  const [released, setReleased] = useState(count);
  const open = !painted || settled || count <= released;
  useEffect(() => {
    if (open) { setReleased(count); return; }
    const id = window.setTimeout(() => setReleased(count), capMs);
    return () => window.clearTimeout(id);
  }, [open, count, capMs]);
  return open ? count : Math.min(released, count);
}

export interface AccumulatedMap<V> { map: Map<string, V>; known: ReadonlySet<string> }

/**
 * A page-level read is keyed by its id list, so every appended page starts a
 * NEW read and the old result disappears until it returns: attached round
 * rows, detailed video layouts and Top 10 rails would blink out on cards
 * already on screen. This keeps what earlier settled reads returned. An id a
 * settled read covered and did not return is removed; `known` is every id a
 * settled read has covered.
 */
export function useAccumulatedMap<V>(
  map: ReadonlyMap<string, V> | null | undefined,
  settled: boolean,
  ids: readonly string[],
  resetKey: unknown,
): AccumulatedMap<V> {
  const ref = useRef<{ key: unknown; src: unknown; idsKey: string; out: AccumulatedMap<V> }>({
    key: resetKey, src: null, idsKey: '', out: { map: new Map(), known: new Set() },
  });
  if (ref.current.key !== resetKey) {
    ref.current = { key: resetKey, src: null, idsKey: '', out: { map: new Map(), known: new Set() } };
  }
  const idsKey = ids.join(',');
  if (settled && (ref.current.src !== (map ?? null) || ref.current.idsKey !== idsKey)) {
    const next = new Map(ref.current.out.map);
    const known = new Set(ref.current.out.known);
    for (const id of ids) {
      known.add(id);
      const value = map?.get(id);
      if (value !== undefined) next.set(id, value); else next.delete(id);
    }
    ref.current = { key: resetKey, src: map ?? null, idsKey, out: { map: next, known } };
  }
  return ref.current.out;
}
