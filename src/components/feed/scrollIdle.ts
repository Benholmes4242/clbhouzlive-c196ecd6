/**
 * Brief 284 — when has a feed scroller last moved. Shared by the Brief 283 holds (feedShapeHold) and the scroll anchor
 * (stableDrops.holdScrollAnchor), so both read the same clock.
 */

/** No scroll event for this long = the finger is off and the glide has ended. */
export const SCROLL_IDLE_MS = 250;

const lastScrollAt = new WeakMap<HTMLElement, number>();
const tracked = new WeakSet<HTMLElement>();
export const scrollClock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Start recording the scroller's scroll events (once per scroller). */
export function track(scroller: HTMLElement) {
  if (tracked.has(scroller)) return;
  tracked.add(scroller);
  scroller.addEventListener('scroll', () => lastScrollAt.set(scroller, scrollClock()), { passive: true });
}

/** Record a scroll now (a listener that sees the event first). */
export function markScrolled(scroller: HTMLElement, at: number = scrollClock()) {
  lastScrollAt.set(scroller, at);
}

/** True when the scroller has not scrolled for SCROLL_IDLE_MS (or never has). */
export function scrollIsIdle(scroller: HTMLElement, at: number = scrollClock()): boolean {
  const last = lastScrollAt.get(scroller);
  return last == null || at - last >= SCROLL_IDLE_MS;
}
