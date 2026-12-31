/**
 * stableDrops — Brief 254 §2.2. Clubhouse only (CardFeed's `stableLayout`).
 *
 * dropUnresolvedRounds and the Top 10 rule remove a post whose round or block
 * the viewer cannot read. Before first paint that happens inside the gate, as
 * always. AFTER first paint a card the member can see must not vanish and pull
 * the cards below it up: its removal is HELD while any part of it is inside
 * the viewport, and applied once it is fully outside (CardFeed anchors the
 * scroll when the card sat above the viewport).
 *
 * A removal, once applied, is final for this list: a later page putting the
 * round chain back in flight must not bring the card back for a moment.
 */
import type { FeedPost } from '@/components/media-system/types/media';
import type { PostGolfContext } from '@/hooks/feed/usePostGolfContext';
import { isDetailedVideo, type PostVideoDetails } from '@/features/video-details/videoDetailsModel';
import { scrollIsIdle, track } from './scrollIdle';

/** What the page-level reads say about one card (Brief 254 §2.4/§2.5). */
export interface CardEnrichment { golf: PostGolfContext | null; video: PostVideoDetails | null; /** The Top 10 block is here. */ ten?: boolean }

/** The parts of a card's enrichment that change its HEIGHT: the attached round
 *  row, the detailed-video layout, and a Top 10 block's pill row (the rail
 *  itself replaces its shell at the same height; the pills are extra). */
export function cardShapeKey(post: Pick<FeedPost, 'caption' | 'mediaItems'> & Partial<Pick<FeedPost, 'actorType'>>, e: CardEnrichment): string {
  return `${e.golf?.roundScoreId ? 'round' : '-'}|${isDetailedVideo(post, e.video, e.golf) ? 'detailed' : '-'}|${e.ten ? 'ten' : '-'}`;
}

/** A painted card may change shape only out of sight: fully outside the
 *  viewport, or with everything under its media below the fold. */
export function mayReshape(card: { top: number; bottom: number }, mediaBottom: number | null, viewport: { top: number; bottom: number }): boolean {
  if (isOutsideViewport(card, viewport)) return true;
  return mediaBottom != null && mediaBottom >= viewport.bottom;
}

export interface StableDropState {
  /** Removed for good. */
  gone: Set<string>;
  /** Wanted gone, kept because the member can still see it. */
  held: Set<string>;
  /** Ids rendered by the previous pass. */
  rendered: Set<string>;
}

export const newStableDropState = (): StableDropState => ({ gone: new Set(), held: new Set(), rendered: new Set() });

/**
 * @param incoming  the list before any removal
 * @param wantGone  ids the settled rules want removed this pass
 * @param painted   false until the skeleton has hidden
 * Mutates `state`; returns the ids to render.
 */
export function applyStableDrops<T extends { id: string }>(
  incoming: readonly T[],
  wantGone: ReadonlySet<string>,
  painted: boolean,
  state: StableDropState,
): T[] {
  for (const id of wantGone) {
    if (state.gone.has(id) || state.held.has(id)) continue;
    if (painted && state.rendered.has(id)) state.held.add(id);
    else state.gone.add(id);
  }
  const present = new Set(incoming.map((p) => p.id));
  for (const id of [...state.held]) if (!present.has(id)) state.held.delete(id);
  const out = incoming.filter((p) => !state.gone.has(p.id));
  state.rendered = new Set(out.map((p) => p.id));
  return out.length === incoming.length ? (incoming as T[]) : out;
}

/** Release held ids that `inView` no longer reports; true when any left. */
export function releaseHeld(state: StableDropState, inView: (id: string) => boolean): string[] {
  const released: string[] = [];
  for (const id of [...state.held]) {
    if (inView(id)) continue;
    state.held.delete(id);
    state.gone.add(id);
    released.push(id);
  }
  return released;
}

/** Fully outside: no part of the card overlaps the scroller's box. */
export function isOutsideViewport(card: { top: number; bottom: number }, viewport: { top: number; bottom: number }): boolean {
  return card.bottom <= viewport.top || card.top >= viewport.bottom;
}

/** Records the first card in view; the returned function puts it back where
 *  it was over the next frames (the list re-measures after a change). */
/* Brief 284: the anchor only ever corrects for the LIST moving, never for the member's own scroll. It measures where
   the first card in view sits on screen, so a finger dragging the list (or a glide still running) looks exactly like a
   card above it changing height: correcting for it pulled the list back against the finger, a few frames at a time,
   once per late read (the top post "bouncing" off the top islands after the Clubhouse loads). While the list is being
   scrolled nothing it is allowed to change can move that card (Brief 283 holds every change above the viewport until
   scrolling is idle), so there is nothing to correct: the anchor stands down. It also stands down the moment the
   member touches, wheels or presses the list during its settle frames. */
export function holdScrollAnchor(scroller: HTMLElement): () => void {
  track(scroller);
  const box = scroller.getBoundingClientRect();
  let anchor: { el: HTMLElement; top: number } | null = null;
  for (const el of scroller.querySelectorAll<HTMLElement>('[data-post-id]')) {
    const rect = el.getBoundingClientRect();
    if (!isOutsideViewport(rect, box)) { anchor = { el, top: rect.top }; break; }
  }
  return () => {
    if (!anchor || !scrollIsIdle(scroller)) return;
    const held = anchor;
    let stopped = false;
    const gestures = ['touchstart', 'touchmove', 'wheel', 'pointerdown'] as const;
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fix());
    const stop = () => {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      for (const g of gestures) scroller.removeEventListener(g, stop);
    };
    for (const g of gestures) scroller.addEventListener(g, stop, { passive: true });
    function fix() {
      if (stopped || !held.el.isConnected) return;
      const delta = held.el.getBoundingClientRect().top - held.top;
      if (Math.abs(delta) >= 1) scroller.scrollTop += delta;
    }
    fix();
    /* The list re-lays itself out after the change (and may correct itself
       too): a ResizeObserver fires after that layout and BEFORE the frame is
       painted, so the anchor is back in place in the same frame it moved. */
    if (observer) {
      for (const el of scroller.querySelectorAll('[data-testid="virtuoso-item-list"], [data-viewport-type]')) observer.observe(el, { box: 'border-box' });
      if (scroller.firstElementChild) observer.observe(scroller.firstElementChild, { box: 'border-box' });
    }
    let frames = 0;
    const settle = () => {
      if (stopped) return;
      fix();
      if (++frames < 8) requestAnimationFrame(settle);
      else stop();
    };
    requestAnimationFrame(settle);
  };
}
