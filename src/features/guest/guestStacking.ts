/**
 * WHERE THE JOIN CARD STACKS (Brief 287). "The prompt sits on top of whatever
 * screen it is on": the fullscreen viewer, a sheet, a passport, search.
 *
 * The card's usual layers sit just under the bottom nav (so the nav stays
 * bright above the shade on a plain page). When something is open over the
 * page, the card goes above the highest of:
 *   - any layer claimed through overlayLayers (the fullscreen viewer, review,
 *     likes and comments sheets, the scorecard, the media viewer), and
 *   - any open overlay portalled to <body> (a fixed, visible element directly
 *     under body or one level down, outside #root), which covers the overlays
 *     that do not claim a layer.
 * Read once when the card opens. The card's own shade and panel are skipped.
 */
import { Z } from '@/config/zIndex';
import { highestClaimedLayer } from '@/lib/overlayLayers';

function isOwn(el: Element): boolean {
  return el.hasAttribute('data-guest-gate-card') || el.hasAttribute('data-guest-gate-shade');
}

function fixedOverlayZ(el: Element): number {
  if (isOwn(el) || el.id === 'root') return -Infinity;
  const cs = window.getComputedStyle(el);
  if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return -Infinity;
  const z = Number.parseInt(cs.zIndex, 10);
  if (!Number.isFinite(z)) return -Infinity;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return -Infinity;
  return z;
}

/** The highest z-index of anything open over the page, or -Infinity. */
export function topOpenOverlayZ(): number {
  let top = highestClaimedLayer();
  if (typeof document === 'undefined' || !document.body) return top;
  for (const child of Array.from(document.body.children)) {
    if (child.id === 'root' || isOwn(child)) continue;
    top = Math.max(top, fixedOverlayZ(child));
    for (const inner of Array.from(child.children)) top = Math.max(top, fixedOverlayZ(inner));
  }
  return top;
}

/** The card's shade and panel: its usual layers, or just above whatever is open. */
export function guestCardLayers(base: { shade: number; card: number }, openTop: number): { shade: number; card: number } {
  if (!Number.isFinite(openTop) || openTop <= Z.bottomNav || openTop < base.shade) return base;
  return { shade: openTop + 1, card: openTop + 2 };
}
