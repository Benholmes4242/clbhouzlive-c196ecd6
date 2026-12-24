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
