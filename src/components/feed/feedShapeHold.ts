/**
 * Brief 283 — SMOOTH AS SILK. Nothing a member is scrolling past changes height mid-flick.
 *
 * Why feeds jumped: both feeds measure each card as it renders. When a card ABOVE the viewport grows or shrinks, the
 * list has to move the scroll position to keep the view still; on iPhone that correction lands during a momentum flick
 * (iOS defers it to the end of the glide, or it cuts the glide short) and reads as a jump back. Cards changed height
 * after they painted because comment previews, Played with tags, Top 100 stamps (and, on profiles, attached round rows)
 * arrived by their own reads, later than the card.
 *
 * The rules this module holds both feeds to:
 *  1. A card that has painted keeps the shape it painted with while the change would be seen or felt.
 *  2. A change may land at once BELOW the viewport (nothing visible moves), or on screen when everything it touches is
 *     below the fold. ABOVE the viewport it waits until scrolling has been idle for SCROLL_IDLE_MS (the glide is over),
 *     and the first card in view is then held where it was (holdScrollAnchor).
 *  3. Checks run at most once per animation frame while scrolling, and once more when scrolling stops.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { holdScrollAnchor } from './stableDrops';

/** No scroll event for this long = the finger is off and the glide has ended. */
export const SCROLL_IDLE_MS = 250;
/** A later page waits at most this long for its card-shaping reads (the feeds' existing cap). */
export const LATE_READ_CAP_MS = 1500;

type Box = { top: number; bottom: number };

/** Below the viewport: always. Above it: only once scrolling is idle. On screen: only when the change is below the fold. */
export function canReshapeCard(card: Box, mediaBottom: number | null, viewport: Box, idle: boolean): boolean {
  if (card.top >= viewport.bottom) return true;
  if (card.bottom <= viewport.top) return idle;
  return mediaBottom != null && mediaBottom >= viewport.bottom;
}

/** A held removal: below the viewport at once, above it only once scrolling is idle, never while on screen. */
export function canDropCard(card: Box, viewport: Box, idle: boolean): boolean {
  if (card.top >= viewport.bottom) return true;
  if (card.bottom <= viewport.top) return idle;
  return false;
}

const lastScrollAt = new WeakMap<HTMLElement, number>();
const tracked = new WeakSet<HTMLElement>();
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function track(scroller: HTMLElement) {
  if (tracked.has(scroller)) return;
  tracked.add(scroller);
  scroller.addEventListener('scroll', () => lastScrollAt.set(scroller, now()), { passive: true });
}

/** True when the scroller has not scrolled for SCROLL_IDLE_MS (or never has). */
export function scrollIsIdle(scroller: HTMLElement, at: number = now()): boolean {
  const last = lastScrollAt.get(scroller);
  return last == null || at - last >= SCROLL_IDLE_MS;
}

/**
 * Runs `check(idle)` now, at most once per frame while the scroller moves, and once more SCROLL_IDLE_MS after it
 * stops. Returns the cleanup.
 */
export function watchScroll(scroller: HTMLElement, check: (idle: boolean) => void): () => void {
  track(scroller);
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const armIdle = () => {
    if (timer != null) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; check(true); }, SCROLL_IDLE_MS);
  };
  const onScroll = () => {
    lastScrollAt.set(scroller, now());
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; check(false); });
    armIdle();
  };
  const idle = scrollIsIdle(scroller);
  check(idle);
  if (!idle) armIdle();
  scroller.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    scroller.removeEventListener('scroll', onScroll);
    if (frame) cancelAnimationFrame(frame);
    if (timer != null) clearTimeout(timer);
  };
}

const cardEl = (root: ParentNode, id: string) => root.querySelector<HTMLElement>(`[data-post-id="${CSS.escape(id)}"]`);

/**
 * Per-card late data, held to the shape each card painted with. `want(id)` is what the reads say now; `keyOf` says
 * whether two values draw the same shape. Before `painted` (first paint) and for a card seen for the first time, the
 * current value is taken. After that a value that would change a card's shape waits for canReshapeCard. A card the
 * list has not rendered changes at once when it sits after every rendered card (it will measure on arrival), and
 * otherwise waits until it is rendered again. `get` is stable; `version` moves whenever a value it returns changes, so
 * a memoised row renderer can list it as a dependency.
 */
export function useCardHold<T>(opts: {
  ids: readonly string[];
  want: (id: string) => T;
  keyOf: (value: T) => string;
  scroller: HTMLElement | null;
  painted: boolean;
}): { get: (id: string) => T | undefined; version: number } {
  const { ids, want, keyOf, scroller, painted } = opts;
  const held = useRef(new Map<string, { value: T; key: string }>());
  const shown = useRef(new Map<string, T>());
  const version = useRef(0);
  const [tick, setTick] = useState(0);
  const anchor = useRef<(() => void) | null>(null);
  const out = new Map<string, T>();
  const waiting: string[] = [];
  for (const id of ids) {
    const value = want(id);
    const key = keyOf(value);
    const cur = held.current.get(id);
    if (!painted || !cur || cur.key === key) {
      held.current.set(id, { value, key });
      out.set(id, value);
    } else {
      out.set(id, cur.value);
      waiting.push(id);
    }
  }
  let changed = out.size !== shown.current.size;
  if (!changed) for (const [id, v] of out) if (shown.current.get(id) !== v || !shown.current.has(id)) { changed = true; break; }
  if (changed) { shown.current = out; version.current += 1; }
  const latest = useRef({ want, keyOf, ids });
  latest.current = { want, keyOf, ids };
  const get = useCallback((id: string) => shown.current.get(id), []);
  /* Track the scroller from the start, so a change that arrives mid-flick knows the flick is on. */
  useEffect(() => { if (scroller) track(scroller); }, [scroller]);
  const waitingKey = waiting.join(',');
  useEffect(() => {
    if (!scroller || !waitingKey) return;
    const pending = waitingKey.split(',');
    const check = (idle: boolean) => {
      const { want: w, keyOf: k, ids: all } = latest.current;
      const box = scroller.getBoundingClientRect();
      const order = new Map(all.map((id, i) => [id, i]));
      let lastRendered = -1;
      for (const el of scroller.querySelectorAll<HTMLElement>('[data-post-id]')) {
        const i = order.get(el.dataset.postId ?? '');
        if (i != null && i > lastRendered) lastRendered = i;
      }
      let applied = false;
      for (const id of pending) {
        const cur = held.current.get(id);
        const value = w(id);
        const key = k(value);
        if (!cur || cur.key === key) continue;
        const el = cardEl(scroller, id);
        const ok = el
          ? canReshapeCard(el.getBoundingClientRect(), el.querySelector<HTMLElement>('[data-feed-section="media"], [data-review-media]')?.getBoundingClientRect().bottom ?? null, box, idle)
          : (order.get(id) ?? -1) > lastRendered;
        if (!ok) continue;
        if (!applied) anchor.current = holdScrollAnchor(scroller);
        held.current.set(id, { value, key });
        applied = true;
      }
      if (applied) setTick((t) => t + 1);
    };
    return watchScroll(scroller, check);
  }, [scroller, waitingKey, tick]);
  useLayoutEffect(() => {
    const run = anchor.current;
    anchor.current = null;
    run?.();
  }, [tick]);
  return { get, version: version.current };
}

/* SHAPE KEYS — what decides each late piece's height on a card. Equal keys draw the same shape, so a change between
   them lands at once (a renamed actor, a moved ordinal); a different key waits for canReshapeCard. */
type PreviewLike = { comment_id: string; content: string | null; thread_count?: number; recent?: ReadonlyArray<{ comment_id: string; content: string | null }> } | null | undefined;
export function commentShapeKey(preview: PreviewLike): string {
  if (!preview) return '';
  const lines = preview.recent?.length ? preview.recent : [preview];
  return `${lines.filter((l) => (l.content ?? '').trim().length > 0).map((l) => `${l.comment_id}:${(l.content ?? '').length}`).join('|')}#${preview.thread_count ?? 0}`;
}
export function stampShapeKey(stamp: { list_slug: string } | null | undefined): string {
  return stamp ? 'stamp' : '';
}
export function peopleShapeKey(people: ReadonlyArray<{ userId: string; kind?: string }> | null | undefined): string {
  return people?.length ? people.map((p) => `${p.kind ?? 'user'}:${p.userId}`).join(',') : '';
}
/** Profile cards: a golf context can turn a single video into the detailed layout, so its arrival is a shape change. */
export function golfShapeKey(ctx: object | null | undefined): string {
  return ctx ? 'golf' : '';
}
