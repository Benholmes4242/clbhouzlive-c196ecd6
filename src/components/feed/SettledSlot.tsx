/**
 * SettledSlot — Brief 254 §2.6. An in-feed rail (Who to follow, Pros and
 * Creators to follow, the Tour slot) reads its own data, so it used to render
 * nothing and then appear at full height, pushing the cards under it down.
 *
 * THE RULE: content arrives into space already reserved for it, or outside the
 * viewport. So:
 *  - `reserve` given (a rail whose settled height is fixed and measured):
 *    while loading, a blank block of exactly that height stands in; the rail
 *    replaces it in place. If the rail settles EMPTY the block stays while any
 *    part of it is in view and goes once it is fully outside.
 *  - no `reserve` (the Tour slot, whose height depends on the tournament's
 *    state and cannot be known before its data): the content is mounted only
 *    while the slot is fully outside the viewport.
 * Whenever something is added or removed above the viewport, the first card in
 * view is held where it is (holdScrollAnchor).
 *
 * Rails that do not pass `state` to this wrapper are untouched.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { isOutsideViewport } from './stableDrops';

export type SettledSlotState = 'loading' | 'ready' | 'empty';

function scrollerOf(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return null;
}

/** Records the first card in view; the returned function puts it back where
 *  it was over the next frames (the list re-measures after a change). */
export function holdScrollAnchor(scroller: HTMLElement): () => void {
  const box = scroller.getBoundingClientRect();
  let anchor: { el: HTMLElement; top: number } | null = null;
  for (const el of scroller.querySelectorAll<HTMLElement>('[data-post-id]')) {
    const rect = el.getBoundingClientRect();
    if (!isOutsideViewport(rect, box)) { anchor = { el, top: rect.top }; break; }
  }
  return () => {
    if (!anchor) return;
    const held = anchor;
    let frames = 0;
    const settle = () => {
      if (held.el.isConnected) {
        const delta = held.el.getBoundingClientRect().top - held.top;
        if (Math.abs(delta) >= 1) scroller.scrollTop += delta;
      }
      if (++frames < 4) requestAnimationFrame(settle);
    };
    settle();
  };
}

export function SettledSlot({ state, reserve, children }: { state: SettledSlotState; reserve?: number; children: React.ReactNode }) {
  const marker = useRef<HTMLDivElement | null>(null);
  /** 'block' = the reserved block is standing; 'content' = children mounted; 'none' = nothing. */
  // Mounted with its data already there: the rail is part of the card's first render, nothing moves.
  const initial = state === 'ready' ? 'content' : state === 'loading' && reserve != null ? 'block' : 'none';
  const [shown, setShown] = useState<'block' | 'content' | 'none'>(initial);
  const realign = useRef<(() => void) | null>(null);

  // What the slot WANTS to be, given the state.
  const want: 'block' | 'content' | 'none' = state === 'ready' ? 'content' : state === 'loading' ? (reserve != null ? 'block' : 'none') : 'none';

  useEffect(() => {
    if (shown === want) return;
    // In place, no movement: the block appearing before anything painted under it is the
    // loading state itself; the rail replacing a block of its own height moves nothing.
    if (want === 'block' && shown === 'none') { setShown('block'); return; }
    if (want === 'content' && shown === 'block') { setShown('content'); return; }
    // Anything else changes the slot's height: only while it is fully outside the viewport.
    const el = marker.current;
    const scroller = scrollerOf(el);
    const apply = () => {
      if (scroller) realign.current = holdScrollAnchor(scroller);
      setShown(want);
    };
    if (!el || !scroller) { apply(); return; }
    const outside = () => {
      const box = scroller.getBoundingClientRect();
      const top = el.getBoundingClientRect().top;
      const height = shown === 'block' ? reserve ?? 0 : (el.nextElementSibling as HTMLElement | null)?.getBoundingClientRect().height ?? 0;
      return isOutsideViewport({ top, bottom: top + height }, box) && !(height === 0 && top > box.top && top < box.bottom);
    };
    if (outside()) { apply(); return; }
    const onScroll = () => { if (outside()) { scroller.removeEventListener('scroll', onScroll); apply(); } };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [shown, want, reserve]);

  useLayoutEffect(() => {
    const run = realign.current;
    realign.current = null;
    run?.();
  }, [shown]);

  return (
    <>
      <div ref={marker} data-settled-slot={shown} aria-hidden style={{ height: 0 }} />
      {shown === 'block' ? <div data-settled-slot-reserve aria-hidden style={{ height: reserve }} /> : null}
      {/* The rail stays mounted from the start so its own reads run; it draws nothing until it has data. */}
      <div style={shown === 'content' ? undefined : { display: 'none' }}>{children}</div>
    </>
  );
}
