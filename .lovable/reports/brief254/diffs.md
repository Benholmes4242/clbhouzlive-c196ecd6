# Brief 254 — every source-file diff

Baseline: f1113457f0.

## src/components/feed/CardFeed.tsx

```diff
diff --git a/src/components/feed/CardFeed.tsx b/src/components/feed/CardFeed.tsx
index fe1a731352..48eab2a70d 100644
--- a/src/components/feed/CardFeed.tsx
+++ b/src/components/feed/CardFeed.tsx
@@ -25,6 +25,9 @@ import { onLentLaneReturned } from '@/video/fullscreenVerticalWarm';
 import type { RoundCourseMeta } from './roundPostItem';
 import type { ConsequenceSources } from '@/features/explore-magazine/consequences';
 import { dropUnresolvedRounds } from './dropUnresolvedRounds';
+import { isRoundPost } from '@/lib/posts/isRoundPost';
+import { applyStableDrops, cardShapeKey, holdScrollAnchor, isOutsideViewport, mayReshape, newStableDropState, releaseHeld, type CardEnrichment } from './stableDrops';
+import type { TenPostBlock } from '@/components/topTen/topTenModel';
 import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
 import { Virtuoso, type VirtuosoHandle, type StateSnapshot } from 'react-virtuoso';
 import type { CommentOpenSource } from '@/types/commentOpenSource';
@@ -262,6 +265,15 @@ export interface CardFeedProps {
    *  the rail fetches its own data. When the divider shares the index the
    *  rail goes first. */
   renderBeforePost?: (postIndex: number) => React.ReactNode;
+  /** Brief 254 §1.2 — the Top 10 blocks read by the page (Clubhouse) so its
+   *  first-paint gate can wait for them. `known` is every post id a settled
+   *  read has covered. Absent: CardFeed reads them itself, exactly as before. */
+  tenPosts?: { map: Map<string, TenPostBlock>; settled: boolean; known?: ReadonlySet<string> };
+  /** Brief 254 §2.2 — Clubhouse only. A card the rules remove after first
+   *  paint stays while any part of it is in view (see stableDrops.ts). */
+  stableLayout?: boolean;
+  /** True once the page's skeleton has hidden. Only read with stableLayout. */
+  firstPainted?: boolean;
 }
 
 export interface CardFeedHandle {
@@ -322,16 +334,44 @@ export const CardFeed = forwardRef<CardFeedHandle, CardFeedProps>(function CardF
   leadCount = 0,
   homeRoundPlot = false,
   renderBeforePost,
+  tenPosts: tenPostsProp,
+  stableLayout = false,
+  firstPainted = false,
 }, ref) {
-  const tenPosts = useTenPostBlocks(incomingPosts.filter(p => p.postType === 'top_ten').map(p => p.id));
+  // Read here only when the page does not pass the blocks (an empty id list disables the read).
+  const ownTenPosts = useTenPostBlocks(tenPostsProp ? [] : incomingPosts.filter(p => p.postType === 'top_ten').map(p => p.id));
+  const tenPosts = tenPostsProp ?? ownTenPosts;
+  const tenKnown = tenPostsProp?.known;
+  /** A Top 10 post whose block is still on its way (shell), per post once the page tracks `known`. */
+  const tenPending = useCallback(
+    (post: FeedPost) => post.postType === 'top_ten' && !tenPosts.map.has(post.id) && !(tenPosts.settled || tenKnown?.has(post.id)),
+    [tenPosts.map, tenPosts.settled, tenKnown],
+  );
 
   /* A round post renders the round card or nothing — see dropUnresolvedRounds.
      Dropped before any index is assigned; feedItems' postIndex is remapped so
      neighbours of a dropped card read contiguous indices (borderTop intact). */
-  const posts = useMemo(
-    () => omitUnreadableTens(dropUnresolvedRounds(incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled), tenPosts.map, tenPosts.settled),
-    [incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled, tenPosts.map, tenPosts.settled],
+  const rulePosts = useMemo(
+    () => {
+      const kept = omitUnreadableTens(dropUnresolvedRounds(incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled), tenPosts.map, tenPosts.settled);
+      // A block an EARLIER settled read could not return stays unreadable while a later page's read runs.
+      return tenKnown && !tenPosts.settled ? kept.filter(p => p.postType !== 'top_ten' || tenPosts.map.has(p.id) || !tenKnown.has(p.id)) : kept;
+    },
+    [incomingPosts, postScoreIdMap, postRoundMap, postRoundsSettled, tenPosts.map, tenPosts.settled, tenKnown],
   );
+  /* Brief 254 §2.2 — after first paint a removal waits until the card is fully
+     outside the viewport; once applied it is final for this list. */
+  const stableDrops = useRef(newStableDropState());
+  const [dropTick, setDropTick] = useState(0);
+  const posts = useMemo(() => {
+    if (!stableLayout) return rulePosts;
+    const keep = new Set(rulePosts.map(p => p.id));
+    const wantGone = new Set<string>();
+    for (const p of incomingPosts) if (!keep.has(p.id)) wantGone.add(p.id);
+    return applyStableDrops(incomingPosts, wantGone, firstPainted, stableDrops.current);
+    // eslint-disable-next-line react-hooks/exhaustive-deps -- dropTick re-runs after a held card is released
+  }, [stableLayout, rulePosts, incomingPosts, firstPainted, dropTick]);
+  const heldDrops = stableLayout ? stableDrops.current.held : null;
   const feedItems = useMemo<ClubhouseFeedItem[] | undefined>(() => {
     if (!incomingFeedItems || posts === incomingPosts) return incomingFeedItems;
     const indexOf = new Map(posts.map((p, i) => [p.id, i]));
@@ -353,6 +393,87 @@ export const CardFeed = forwardRef<CardFeedHandle, CardFeedProps>(function CardF
   const virtuosoRef = useRef<VirtuosoHandle | null>(null);
   const scrollerElRef = useRef<HTMLElement | null>(null);
 
+  /* Brief 254 §2.2 — release a held card once no part of it is in view, and
+     keep what the member is looking at where it is: the first card inside the
+     viewport is the anchor, and any distance it moved because a card ABOVE it
+     went is given back to the scroller over the next frames (Virtuoso
+     re-measures after the list changes). */
+  const dropRealign = useRef<(() => void) | null>(null);
+  const heldCount = heldDrops?.size ?? 0;
+  useEffect(() => {
+    const scroller = scrollerElRef.current;
+    if (!stableLayout || !scroller || heldCount === 0) return;
+    const check = () => {
+      const box = scroller.getBoundingClientRect();
+      const find = (id: string) => scroller.querySelector<HTMLElement>(`[data-post-id="${CSS.escape(id)}"]`);
+      const released = releaseHeld(stableDrops.current, (id) => {
+        const el = find(id);
+        return !!el && !isOutsideViewport(el.getBoundingClientRect(), box);
+      });
+      if (!released.length) return;
+      dropRealign.current = holdScrollAnchor(scroller);
+      setDropTick((v) => v + 1);
+    };
+    check();
+    scroller.addEventListener('scroll', check, { passive: true });
+    return () => scroller.removeEventListener('scroll', check);
+  }, [stableLayout, heldCount, dropTick]);
+  /* Brief 254 §2.4/§2.5 — the feed payload cannot say that a photo or video
+     post carries an attached round, or that a video is detailed: only the golf
+     context and video details reads can. When one of them lands AFTER a card
+     has painted and would change that card's shape (the round row or the video
+     teaser appears), the card keeps the shape it painted with until the change
+     is out of sight: the card is fully outside the viewport, or everything
+     under its media is below the fold. */
+  const latched = useRef(new Map<string, CardEnrichment>());
+  const [latchTick, setLatchTick] = useState(0);
+  const wantEnrichment = useCallback(
+    (id: string): CardEnrichment => ({ golf: golfContextMap?.get(id) ?? null, video: videoDetailsMap?.get(id) ?? null, ten: tenPosts.map.has(id) }),
+    [golfContextMap, videoDetailsMap, tenPosts.map],
+  );
+  const enrichmentFor = useCallback((post: FeedPost): CardEnrichment => {
+    const want = wantEnrichment(post.id);
+    if (!stableLayout) return want;
+    const cur = latched.current.get(post.id);
+    if (!firstPainted || !cur || cardShapeKey(post, cur) === cardShapeKey(post, want)) {
+      latched.current.set(post.id, want);
+      return want;
+    }
+    return cur;
+    // eslint-disable-next-line react-hooks/exhaustive-deps -- latchTick re-reads the latch after a deferred reshape
+  }, [wantEnrichment, stableLayout, firstPainted, latchTick]);
+  useEffect(() => {
+    const scroller = scrollerElRef.current;
+    if (!stableLayout || !firstPainted || !scroller) return;
+    const byId = new Map(posts.map((p) => [p.id, p]));
+    const waiting = () => [...latched.current].filter(([id, cur]) => {
+      const post = byId.get(id);
+      return !!post && cardShapeKey(post, cur) !== cardShapeKey(post, wantEnrichment(id));
+    });
+    if (waiting().length === 0) return;
+    const check = () => {
+      const box = scroller.getBoundingClientRect();
+      let applied = false;
+      for (const [id] of waiting()) {
+        const el = scroller.querySelector<HTMLElement>(`[data-post-id="${CSS.escape(id)}"]`);
+        const media = el?.querySelector<HTMLElement>('[data-feed-section="media"]') ?? null;
+        if (el && !mayReshape(el.getBoundingClientRect(), media?.getBoundingClientRect().bottom ?? null, box)) continue;
+        if (!applied) dropRealign.current = holdScrollAnchor(scroller);
+        latched.current.set(id, wantEnrichment(id));
+        applied = true;
+      }
+      if (applied) { setLatchTick((v) => v + 1); setDropTick((v) => v + 1); }
+    };
+    check();
+    scroller.addEventListener('scroll', check, { passive: true });
+    return () => scroller.removeEventListener('scroll', check);
+  }, [stableLayout, firstPainted, posts, wantEnrichment, latchTick]);
+  useLayoutEffect(() => {
+    const run = dropRealign.current;
+    dropRealign.current = null;
+    run?.();
+  }, [dropTick]);
+
   // ONE comments_v2 read per loaded page for the inline comment preview.
   // BRIEF 20 A3: review-targeted cards preview the REVIEW's thread, never 'post'.
   const reviewTargetByPost = useMemo(() => {
@@ -1013,7 +1134,8 @@ export const CardFeed = forwardRef<CardFeedHandle, CardFeedProps>(function CardF
               <FeedCard
                 layout="mediaFirst"
                 tenPostBlock={tenPosts.map.get(post.id)}
-                tenPostPending={!tenPosts.settled && post.postType === 'top_ten'}
+                tenPillsHeld={stableLayout && tenPosts.map.has(post.id) && enrichmentFor(post).ten === false}
+                tenPostPending={tenPending(post) || (post.postType === 'top_ten' && !!heldDrops?.has(post.id) && !tenPosts.map.has(post.id))}
                 post={post}
                 liked={!!likeState?.liked}
                 likeCount={likeState?.count ?? post.likeCount ?? 0}
@@ -1044,20 +1166,25 @@ export const CardFeed = forwardRef<CardFeedHandle, CardFeedProps>(function CardF
                   return sid ? postRoundMap?.get(sid) ?? null : null;
                 })()}
                 postRoundPending={(() => {
+                  // A held card (stableDrops) keeps the pending round card's shape until it leaves the viewport.
+                  if (heldDrops?.has(post.id) && post.postType !== 'top_ten') return true;
                   if (postRoundsSettled) return false;
                   const sid = postScoreIdMap?.get(post.id) ?? null;
+                  // Brief 254 (Clubhouse): while the score-id read itself is in flight a round post is
+                  // known only by its type; it paints as the pending round card, never as an empty slab.
+                  if (!sid && stableLayout && isRoundPost(post)) return true;
                   return !!sid && !postRoundMap?.get(sid);
                 })()}
                 onRoundTap={onRoundTap}
-                golfContext={golfContextMap?.get(post.id) ?? null}
-                golfHoles={golfHoleMap?.get(golfContextMap?.get(post.id)?.courseId ?? '')}
-                videoDetails={videoDetailsMap?.get(post.id) ?? null}
+                golfContext={enrichmentFor(post).golf}
+                golfHoles={golfHoleMap?.get(enrichmentFor(post).golf?.courseId ?? '')}
+                videoDetails={enrichmentFor(post).video}
                 golfHole={(() => {
-                  const ctx = golfContextMap?.get(post.id);
+                  const ctx = enrichmentFor(post).golf;
                   return ctx ? golfHoleFor(ctx, golfHoleMap) : null;
                 })()}
                 golfRoundShape={(() => {
-                  const sid = golfContextMap?.get(post.id)?.roundScoreId;
+                  const sid = enrichmentFor(post).golf?.roundScoreId;
                   return sid ? golfShapeMap?.get(sid) ?? null : null;
                 })()}
                 onGolfRoundTap={onGolfRoundTap}
@@ -1112,6 +1239,11 @@ export const CardFeed = forwardRef<CardFeedHandle, CardFeedProps>(function CardF
       getLikeState,
       tenPosts.map,
       tenPosts.settled,
+      tenPending,
+      heldDrops,
+      heldCount,
+      enrichmentFor,
+      stableLayout,
       handleOpenMedia,
       onComment,
       onCourse,
```

## src/components/feed/FeedCard.tsx

```diff
diff --git a/src/components/feed/FeedCard.tsx b/src/components/feed/FeedCard.tsx
index 6dd5240de0..08b645248d 100644
--- a/src/components/feed/FeedCard.tsx
+++ b/src/components/feed/FeedCard.tsx
@@ -72,7 +72,7 @@ import { clampFeedMediaRatio, mediaMaxHeight } from './feedMediaSizing';
 import { ExploreCard } from '@/features/explore-magazine/ExploreCard';
 import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
 import type { RoundMedalCounts } from '@/features/explore-magazine/useBatchRoundMedals';
-import { roundPostItem } from './roundPostItem';
+import { roundPostItem, roundPlotReserve } from './roundPostItem';
 import { featuredRoundFrom, decideFeatured, type FeaturedTrigger } from './featuredRoundTrigger';
 import { FeaturedRoundCard } from '@/features/explore-magazine/FeaturedRoundCard';
 import type { RoundCourseMeta } from './roundPostItem';
@@ -173,6 +173,9 @@ export interface FeedCardProps {
    * never paints without its scorecard and then gains one.
    */
   postRoundPending?: boolean;
+  /** Brief 254 §2.3 — the Top 10 block landed after this card painted as a shell: the rail takes the shell's
+   *  place at the same height and the pill row (26px + 10px) waits until the card is out of sight. */
+  tenPillsHeld?: boolean;
   /** Opens the attached round's scorecard. */
   onRoundTap?: (post: FeedPost, round: PostRound) => void;
   /** Batched hole shape for this round (useRoundHoleShapes, page level).
@@ -353,6 +356,7 @@ const FeedCardImpl: React.FC<FeedCardProps> = ({
   courseContext,
   postRound,
   postRoundPending,
+  tenPillsHeld,
   onRoundTap,
   roundShape,
   roundMedals,
@@ -948,6 +952,8 @@ const FeedCardImpl: React.FC<FeedCardProps> = ({
           shape={postRound ? (roundShape === undefined ? undefined : roundShape) : undefined}
           feedPlot={homeRoundPlot}
           feedLayout={scoreLed ? 'scoreLed' : undefined}
+          roundPending={scoreLed && !postRound && !!postRoundPending}
+          plotReserve={scoreLed && homeRoundPlot ? roundPlotReserve(postRound ?? null, !!postRoundPending, roundShape) : null}
           medals={roundMedals}
           isCompetition={roundCompetition === true}
           onTap={() => { if (postRound) onRoundTap?.(post, postRound); }}
@@ -1139,7 +1145,7 @@ const FeedCardImpl: React.FC<FeedCardProps> = ({
       )}
 
       {post.postType === 'top_ten' ? <>
-        <div className="clb-ten ten-feed-rail">{tenPostPending ? <TenRailSkeleton /> : tenPostBlock && <TenRail block={tenPostBlock.block} signedIn={!!currentUserId} pills={!tenPostBlock.block.is_owner} {...tenPostOpening(tenPostBlock)} />}</div>
+        <div className="clb-ten ten-feed-rail">{tenPostPending ? <TenRailSkeleton /> : tenPostBlock && <TenRail block={tenPostBlock.block} signedIn={!!currentUserId} pills={!tenPostBlock.block.is_owner && !tenPillsHeld} {...tenPostOpening(tenPostBlock)} />}</div>
         {renderFooter(FOOTER_GUTTER, false, { caption: null, addComment })}
       </> : detailedVideo ? <>
         <div data-feed-section="media">{renderMedia(false)}</div>
```

## src/components/feed/ScorePostBody.tsx

```diff
diff --git a/src/components/feed/ScorePostBody.tsx b/src/components/feed/ScorePostBody.tsx
index 5d9cab7b62..2002c018bc 100644
--- a/src/components/feed/ScorePostBody.tsx
+++ b/src/components/feed/ScorePostBody.tsx
@@ -29,10 +29,14 @@ import { AwardCluster } from '@/features/explore-magazine/AwardCluster';
 import type { RoundMedalCounts } from '@/features/explore-magazine/useBatchRoundMedals';
 import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
 import { RoundTilePlot } from './roundTilePlot';
+import { HoleMarks } from '@/features/tourhub/leaderboard/BoardRound';
+
+/** Eighteen blank holes: the pending body reserves the hole tiles' own height. */
+const PENDING_HOLES = Array.from({ length: 18 }, () => ({ strokes: 4, par: 4 }));
 
 const FIGS: React.CSSProperties = { fontVariantNumeric: 'tabular-nums lining-nums', fontFeatureSettings: '"kern" 1, "liga" 1' };
 
-export function ScorePostBody({ net, gross, coursePar, courseHandicap, grossToPar, shape, received, scoreId, medals, course, surfaceColor = FEED_CARD_SURFACE, showPlot = true, featCell }: {
+export function ScorePostBody({ net, gross, coursePar, courseHandicap, grossToPar, shape, received, scoreId, medals, course, surfaceColor = FEED_CARD_SURFACE, showPlot = true, featCell, pending = false, plotReserve = null }: {
   net: number | null;
   gross: number | null;
   coursePar: number | null;
@@ -50,6 +54,16 @@ export function ScorePostBody({ net, gross, coursePar, courseHandicap, grossToPa
   showPlot?: boolean;
   /** Featured figure only: replaces AWARDS without changing any score facts. */
   featCell?: { value: string; label: string };
+  /** Brief 254 §2.1 — the round has not arrived. The body keeps the SAME
+   *  boxes the resolved body draws (figure row, course line, and with showPlot
+   *  the plot, hole tiles and OUT/IN line of an eighteen-hole round), empty,
+   *  so the round landing changes no height. Never estimated: the boxes are
+   *  the resolved body's own elements. */
+  pending?: boolean;
+  /** Brief 254 §2.1 — the plot is on its way (the round, or its hole shape,
+   *  has not arrived): its space is held. `holes` 18 keeps the OUT/IN line,
+   *  `feat` the mark row above the plot. Null: nothing is held. */
+  plotReserve?: { holes: number; feat: boolean } | null;
 }) {
   const { t } = useTranslation();
   const nettable = courseHandicap != null && (shape ? received != null : true);
@@ -81,6 +95,11 @@ export function ScorePostBody({ net, gross, coursePar, courseHandicap, grossToPa
             </span>
             <span style={{ ...cellLabel, marginTop: 6 }}>{t('amateur.stream.stat.gross', 'Gross')}</span>
           </span>
+        ) : pending ? (
+          <span data-round-score-pending="true" aria-hidden style={{ minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
+            <span style={{ ...FIGS, fontSize: 46, fontWeight: 700, letterSpacing: 0, lineHeight: 1, whiteSpace: 'nowrap' }}>{'\u00A0'}</span>
+            <span style={{ ...cellLabel, marginTop: 6 }}>{'\u00A0'}</span>
+          </span>
         ) : <span />}
         <span style={{ display: 'flex', gap: hasAwards || featCell ? 18 : 22, paddingBottom: 16, flex: '0 0 auto' }}>
           {netShown && gross != null ? (
@@ -117,6 +136,16 @@ export function ScorePostBody({ net, gross, coursePar, courseHandicap, grossToPa
         </span>
       ) : null}
       {showPlot && shape && received ? <RoundTilePlot shape={shape} received={received} scoreId={scoreId} /> : null}
+      {showPlot && plotReserve && !(shape && received) ? (
+        <div data-feed-round-plot-reserve="true" aria-hidden style={{ position: 'relative', marginTop: 10 }}>
+          {plotReserve.feat ? <span style={{ display: 'flex', height: 12, marginBottom: 4 }} /> : null}
+          <div style={{ height: 80 }} />
+          <div style={{ marginTop: 12, visibility: 'hidden' }}>
+            <HoleMarks holes={plotReserve.holes === 18 ? PENDING_HOLES : PENDING_HOLES.slice(0, plotReserve.holes)} surface={FEED_CARD_SURFACE} />
+          </div>
+          {plotReserve.holes === 18 ? <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 16px 0', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em' }}><span>{'\u00A0'}</span></div> : null}
+        </div>
+      ) : null}
     </>
   );
 }
```

## src/components/feed/SettledSlot.tsx

```diff
diff --git a/src/components/feed/SettledSlot.tsx b/src/components/feed/SettledSlot.tsx
new file mode 100644
index 0000000000..58a0959488
--- /dev/null
+++ b/src/components/feed/SettledSlot.tsx
@@ -0,0 +1,86 @@
+/**
+ * SettledSlot — Brief 254 §2.6. An in-feed rail (Who to follow, Pros and
+ * Creators to follow, the Tour slot) reads its own data, so it used to render
+ * nothing and then appear at full height, pushing the cards under it down.
+ *
+ * THE RULE: content arrives into space already reserved for it, or outside the
+ * viewport. So:
+ *  - `reserve` given (a rail whose settled height is fixed and measured):
+ *    while loading, a blank block of exactly that height stands in; the rail
+ *    replaces it in place. If the rail settles EMPTY the block stays while any
+ *    part of it is in view and goes once it is fully outside.
+ *  - no `reserve` (the Tour slot, whose height depends on the tournament's
+ *    state and cannot be known before its data): the content is mounted only
+ *    while the slot is fully outside the viewport.
+ * Whenever something is added or removed above the viewport, the first card in
+ * view is held where it is (holdScrollAnchor).
+ *
+ * Rails that do not pass `state` to this wrapper are untouched.
+ */
+import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
+import { holdScrollAnchor, isOutsideViewport } from './stableDrops';
+
+export type SettledSlotState = 'loading' | 'ready' | 'empty';
+
+function scrollerOf(el: HTMLElement | null): HTMLElement | null {
+  let node = el?.parentElement ?? null;
+  while (node) {
+    const overflow = getComputedStyle(node).overflowY;
+    if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) return node;
+    node = node.parentElement;
+  }
+  return null;
+}
+
+export function SettledSlot({ state, reserve, children }: { state: SettledSlotState; reserve?: number; children: React.ReactNode }) {
+  const marker = useRef<HTMLDivElement | null>(null);
+  /** 'block' = the reserved block is standing; 'content' = children mounted; 'none' = nothing. */
+  // Mounted with its data already there: the rail is part of the card's first render, nothing moves.
+  const initial = state === 'ready' ? 'content' : state === 'loading' && reserve != null ? 'block' : 'none';
+  const [shown, setShown] = useState<'block' | 'content' | 'none'>(initial);
+  const realign = useRef<(() => void) | null>(null);
+
+  // What the slot WANTS to be, given the state.
+  const want: 'block' | 'content' | 'none' = state === 'ready' ? 'content' : state === 'loading' ? (reserve != null ? 'block' : 'none') : 'none';
+
+  useEffect(() => {
+    if (shown === want) return;
+    // In place, no movement: the block appearing before anything painted under it is the
+    // loading state itself; the rail replacing a block of its own height moves nothing.
+    if (want === 'block' && shown === 'none') { setShown('block'); return; }
+    if (want === 'content' && shown === 'block') { setShown('content'); return; }
+    // Anything else changes the slot's height: only while it is fully outside the viewport.
+    const el = marker.current;
+    const scroller = scrollerOf(el);
+    const apply = () => {
+      if (scroller) realign.current = holdScrollAnchor(scroller);
+      setShown(want);
+    };
+    if (!el || !scroller) { apply(); return; }
+    const outside = () => {
+      const box = scroller.getBoundingClientRect();
+      const top = el.getBoundingClientRect().top;
+      const height = shown === 'block' ? reserve ?? 0 : (el.nextElementSibling as HTMLElement | null)?.getBoundingClientRect().height ?? 0;
+      return isOutsideViewport({ top, bottom: top + height }, box) && !(height === 0 && top > box.top && top < box.bottom);
+    };
+    if (outside()) { apply(); return; }
+    const onScroll = () => { if (outside()) { scroller.removeEventListener('scroll', onScroll); apply(); } };
+    scroller.addEventListener('scroll', onScroll, { passive: true });
+    return () => scroller.removeEventListener('scroll', onScroll);
+  }, [shown, want, reserve]);
+
+  useLayoutEffect(() => {
+    const run = realign.current;
+    realign.current = null;
+    run?.();
+  }, [shown]);
+
+  return (
+    <>
+      <div ref={marker} data-settled-slot={shown} aria-hidden style={{ height: 0 }} />
+      {shown === 'block' ? <div data-settled-slot-reserve aria-hidden style={{ height: reserve }} /> : null}
+      {/* The rail stays mounted from the start so its own reads run; it draws nothing until it has data. */}
+      <div style={shown === 'content' ? undefined : { display: 'none' }}>{children}</div>
+    </>
+  );
+}
```

## src/components/feed/roundPostItem.ts

```diff
diff --git a/src/components/feed/roundPostItem.ts b/src/components/feed/roundPostItem.ts
index 57a67eae8b..159ad91301 100644
--- a/src/components/feed/roundPostItem.ts
+++ b/src/components/feed/roundPostItem.ts
@@ -114,3 +114,21 @@ export function roundPostItem(
     seen: false,
   };
 }
+
+/** Brief 254 §2.1 — the space a round card holds for the plot that is on its
+ *  way. No round yet: an eighteen-hole plot (what a round card settles into
+ *  when the round has hole scores and a course handicap). Round here, hole
+ *  shape still unresolved (`shape === undefined`): held only when the round
+ *  itself says a plot will come, at its own length. Otherwise nothing. */
+export function roundPlotReserve(
+  round: PostRound | null,
+  pending: boolean,
+  shape: unknown,
+): { holes: number; feat: boolean } | null {
+  if (!round) return pending ? { holes: 18, feat: false } : null;
+  if (shape !== undefined) return null;
+  const played = (round.holeShape ?? []).filter((h) => h.par != null && h.gross != null).length;
+  if (played < 2 || round.courseHandicap == null) return null;
+  const feat = (round.holesInOne ?? 0) > 0 || (round.albatrosses ?? 0) > 0 || (round.eagles ?? 0) > 0;
+  return { holes: played >= 18 ? 18 : played, feat };
+}
```

## src/components/feed/stableDrops.ts

```diff
diff --git a/src/components/feed/stableDrops.ts b/src/components/feed/stableDrops.ts
new file mode 100644
index 0000000000..77d8a064a0
--- /dev/null
+++ b/src/components/feed/stableDrops.ts
@@ -0,0 +1,121 @@
+/**
+ * stableDrops — Brief 254 §2.2. Clubhouse only (CardFeed's `stableLayout`).
+ *
+ * dropUnresolvedRounds and the Top 10 rule remove a post whose round or block
+ * the viewer cannot read. Before first paint that happens inside the gate, as
+ * always. AFTER first paint a card the member can see must not vanish and pull
+ * the cards below it up: its removal is HELD while any part of it is inside
+ * the viewport, and applied once it is fully outside (CardFeed anchors the
+ * scroll when the card sat above the viewport).
+ *
+ * A removal, once applied, is final for this list: a later page putting the
+ * round chain back in flight must not bring the card back for a moment.
+ */
+import type { FeedPost } from '@/components/media-system/types/media';
+import type { PostGolfContext } from '@/hooks/feed/usePostGolfContext';
+import { isDetailedVideo, type PostVideoDetails } from '@/features/video-details/videoDetailsModel';
+
+/** What the page-level reads say about one card (Brief 254 §2.4/§2.5). */
+export interface CardEnrichment { golf: PostGolfContext | null; video: PostVideoDetails | null; /** The Top 10 block is here. */ ten?: boolean }
+
+/** The parts of a card's enrichment that change its HEIGHT: the attached round
+ *  row, the detailed-video layout, and a Top 10 block's pill row (the rail
+ *  itself replaces its shell at the same height; the pills are extra). */
+export function cardShapeKey(post: Pick<FeedPost, 'caption' | 'mediaItems'> & Partial<Pick<FeedPost, 'actorType'>>, e: CardEnrichment): string {
+  return `${e.golf?.roundScoreId ? 'round' : '-'}|${isDetailedVideo(post, e.video, e.golf) ? 'detailed' : '-'}|${e.ten ? 'ten' : '-'}`;
+}
+
+/** A painted card may change shape only out of sight: fully outside the
+ *  viewport, or with everything under its media below the fold. */
+export function mayReshape(card: { top: number; bottom: number }, mediaBottom: number | null, viewport: { top: number; bottom: number }): boolean {
+  if (isOutsideViewport(card, viewport)) return true;
+  return mediaBottom != null && mediaBottom >= viewport.bottom;
+}
+
+export interface StableDropState {
+  /** Removed for good. */
+  gone: Set<string>;
+  /** Wanted gone, kept because the member can still see it. */
+  held: Set<string>;
+  /** Ids rendered by the previous pass. */
+  rendered: Set<string>;
+}
+
+export const newStableDropState = (): StableDropState => ({ gone: new Set(), held: new Set(), rendered: new Set() });
+
+/**
+ * @param incoming  the list before any removal
+ * @param wantGone  ids the settled rules want removed this pass
+ * @param painted   false until the skeleton has hidden
+ * Mutates `state`; returns the ids to render.
+ */
+export function applyStableDrops<T extends { id: string }>(
+  incoming: readonly T[],
+  wantGone: ReadonlySet<string>,
+  painted: boolean,
+  state: StableDropState,
+): T[] {
+  for (const id of wantGone) {
+    if (state.gone.has(id) || state.held.has(id)) continue;
+    if (painted && state.rendered.has(id)) state.held.add(id);
+    else state.gone.add(id);
+  }
+  const present = new Set(incoming.map((p) => p.id));
+  for (const id of [...state.held]) if (!present.has(id)) state.held.delete(id);
+  const out = incoming.filter((p) => !state.gone.has(p.id));
+  state.rendered = new Set(out.map((p) => p.id));
+  return out.length === incoming.length ? (incoming as T[]) : out;
+}
+
+/** Release held ids that `inView` no longer reports; true when any left. */
+export function releaseHeld(state: StableDropState, inView: (id: string) => boolean): string[] {
+  const released: string[] = [];
+  for (const id of [...state.held]) {
+    if (inView(id)) continue;
+    state.held.delete(id);
+    state.gone.add(id);
+    released.push(id);
+  }
+  return released;
+}
+
+/** Fully outside: no part of the card overlaps the scroller's box. */
+export function isOutsideViewport(card: { top: number; bottom: number }, viewport: { top: number; bottom: number }): boolean {
+  return card.bottom <= viewport.top || card.top >= viewport.bottom;
+}
+
+/** Records the first card in view; the returned function puts it back where
+ *  it was over the next frames (the list re-measures after a change). */
+export function holdScrollAnchor(scroller: HTMLElement): () => void {
+  const box = scroller.getBoundingClientRect();
+  let anchor: { el: HTMLElement; top: number } | null = null;
+  for (const el of scroller.querySelectorAll<HTMLElement>('[data-post-id]')) {
+    const rect = el.getBoundingClientRect();
+    if (!isOutsideViewport(rect, box)) { anchor = { el, top: rect.top }; break; }
+  }
+  return () => {
+    if (!anchor) return;
+    const held = anchor;
+    const fix = () => {
+      if (!held.el.isConnected) return;
+      const delta = held.el.getBoundingClientRect().top - held.top;
+      if (Math.abs(delta) >= 1) scroller.scrollTop += delta;
+    };
+    fix();
+    /* The list re-lays itself out after the change (and may correct itself
+       too): a ResizeObserver fires after that layout and BEFORE the frame is
+       painted, so the anchor is back in place in the same frame it moved. */
+    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fix);
+    if (observer) {
+      for (const el of scroller.querySelectorAll('[data-testid="virtuoso-item-list"], [data-viewport-type]')) observer.observe(el, { box: 'border-box' });
+      if (scroller.firstElementChild) observer.observe(scroller.firstElementChild, { box: 'border-box' });
+    }
+    let frames = 0;
+    const settle = () => {
+      fix();
+      if (++frames < 8) requestAnimationFrame(settle);
+      else observer?.disconnect();
+    };
+    requestAnimationFrame(settle);
+  };
+}
```

## src/features/clubhouse-tour/TourSlot.tsx

```diff
diff --git a/src/features/clubhouse-tour/TourSlot.tsx b/src/features/clubhouse-tour/TourSlot.tsx
index aca2ddd242..97856803c8 100644
--- a/src/features/clubhouse-tour/TourSlot.tsx
+++ b/src/features/clubhouse-tour/TourSlot.tsx
@@ -1,6 +1,7 @@
 /** One slab, three states. The visit is owned by Clubhouse so virtualization
  * cannot rotate its tournament or repeat shown analytics. Post controls and
  * counters use the existing post path; failed upsert hides only those doors. */
+import { SettledSlot } from '@/components/feed/SettledSlot';
 import React, { useEffect, useMemo, useRef } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { useQuery } from '@tanstack/react-query';
@@ -112,10 +113,10 @@ export function useTournamentSlotPost(id: string | null, name: string | null) {
     } });
 }
 
-export function TourSlot({ visit, onComment }: { visit: TourSlotVisit; onComment: (post: FeedPost, source: CommentOpenSource) => void }) {
+export function TourSlot({ visit, onComment, settle = false }: { visit: TourSlotVisit; onComment: (post: FeedPost, source: CommentOpenSource) => void; /** Brief 254 §2.6 — Clubhouse: arrive only while fully outside the viewport. */ settle?: boolean }) {
   const navigate = useNavigate();
   const { selectedTourSlug, selectTour } = useTourSelection();
-  const { selection, payload } = useTourSlotData(visit, selectedTourSlug);
+  const { selection, payload, settled: slotDataSettled } = useTourSlotData(visit, selectedTourSlug);
   const event = selection?.tournament;
   const { user } = useSupabaseSession();
   const { activeActor, availableActors, setActiveActor } = useActiveActor();
@@ -172,5 +173,9 @@ export function TourSlot({ visit, onComment }: { visit: TourSlotVisit; onComment
       onOpen: () => { selectTour(selection.tour, { tournamentId: event.id }); writeStoredTour(selection.tour); analyticsEvents.track('tour_slot_tapped', { state: selection.state, tour: selection.tour, tournament_id: event.id }); navigate('/tourhub'); },
     };
   }
-  return lastView.current ? <div ref={node => { root.current = node; visit.el = node; }}><TourSlotView {...lastView.current} /></div> : null;
+  const view = lastView.current ? <div ref={node => { root.current = node; visit.el = node; }}><TourSlotView {...lastView.current} /></div> : null;
+  if (!settle) return view;
+  /* The slot's height depends on the tournament's state, which only its data
+     tells, so no height is reserved: SettledSlot mounts it outside the viewport. */
+  return <SettledSlot state={view ? 'ready' : slotDataSettled && !event ? 'empty' : 'loading'}>{view}</SettledSlot>;
 }
\ No newline at end of file
```

## src/features/clubhouse-tour/useTourSlotData.ts

```diff
diff --git a/src/features/clubhouse-tour/useTourSlotData.ts b/src/features/clubhouse-tour/useTourSlotData.ts
index 7bf9b7ca41..6533a5f552 100644
--- a/src/features/clubhouse-tour/useTourSlotData.ts
+++ b/src/features/clubhouse-tour/useTourSlotData.ts
@@ -138,5 +138,5 @@ export function useTourSlotData(visit: TourSlotVisit, selectedTour: string | nul
       if (refreshed) { visit.selected = refreshed; visit.snapshot = query.data; }
     }
   }
-  return { selection: visit.selected, payload: visit.snapshot };
+  return { selection: visit.selected, payload: visit.snapshot, settled: query.isFetched };
 }
\ No newline at end of file
```

## src/features/explore-magazine/ExploreCard.tsx

```diff
diff --git a/src/features/explore-magazine/ExploreCard.tsx b/src/features/explore-magazine/ExploreCard.tsx
index ac5d240a29..a76fa314c7 100644
--- a/src/features/explore-magazine/ExploreCard.tsx
+++ b/src/features/explore-magazine/ExploreCard.tsx
@@ -946,6 +946,8 @@ export function ExploreCard({
   bleed,
   feedPlot,
   feedLayout,
+  roundPending,
+  plotReserve,
   isFollowed,
   onFollow,
   playedWithFaces,
@@ -989,6 +991,10 @@ export function ExploreCard({
    *  FeaturedRoundCard and FeedCard's standard layout render exactly as
    *  today. */
   feedLayout?: 'scoreLed';
+  /** Brief 254 §2.1 — scoreLed only: the round has not arrived; the score body reserves its boxes. */
+  roundPending?: boolean;
+  /** Brief 254 §2.1 — scoreLed only: holds the plot's space while it is on its way (ScorePostBody). */
+  plotReserve?: { holes: number; feat: boolean } | null;
   /** FeedCard round posts only (Played with Option C); see RoundAuthorRow. */
   playedWithFaces?: React.ReactNode;
   renderPlayedWithByline?: (date: React.ReactNode) => React.ReactNode;
@@ -1713,6 +1719,8 @@ export function ExploreCard({
           medals={medals}
           course={scoreLedCourse}
           showPlot={feedPlot}
+          pending={roundPending === true}
+          plotReserve={plotReserve ?? null}
         />
         {!feedPlot ? <span style={{ position: 'relative', display: 'block', marginInline: bleed != null ? -bleed : undefined }}>{photo}</span> : null}
         {sideCallout ? (
```

## src/features/find-people/WhoToFollowRail.tsx

```diff
diff --git a/src/features/find-people/WhoToFollowRail.tsx b/src/features/find-people/WhoToFollowRail.tsx
index ba7abd84d8..58531339d8 100644
--- a/src/features/find-people/WhoToFollowRail.tsx
+++ b/src/features/find-people/WhoToFollowRail.tsx
@@ -27,6 +27,7 @@
  * shares RailBody/RailCardView and the HIDDEN set; a qualifying kind rail's
  * people leave the general rail so no one appears twice.
  */
+import { SettledSlot, type SettledSlotState } from '@/components/feed/SettledSlot';
 import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
 import { followedThisSession } from '@/lib/followCache';
 import { lastRailLead, mulberry32, orderForVisit, railVisitSeed, writeRailLead } from './railOrder';
@@ -116,9 +117,17 @@ interface RailHeadSpec {
   seeAllPath: string;
 }
 
-export function WhoToFollowRail({ slot }: { slot: 1 | 2 }) {
+/** Brief 254 §2.6 — a read is settled once fetched, or when it will not run. Never isLoading. */
+const readSettled = (q: { isFetched: boolean; fetchStatus: string }) => q.isFetched || q.fetchStatus === 'idle';
+/** The rail's settled height, measured in the browser at 375px and 390px wide: 392.25px plus its 8px bottom margin (see the Brief 254 report). */
+export const FOLLOW_RAIL_RESERVE_PX = 400.25;
+/** A freshly mounted rail has not read the session yet: its reads look idle, which is not settled. */
+const slotState = (settled: boolean, count: number): SettledSlotState => (count > 0 ? 'ready' : !settled ? 'loading' : 'empty');
+
+export function WhoToFollowRail({ slot, reserve = false }: { slot: 1 | 2; reserve?: boolean }) {
   const [seed] = useState(railVisitSeed);
   const { t } = useTranslation('common');
+  const { loading: sessionLoading } = useSupabaseSession();
   const peopleQ = usePeopleSuggestions();
   const bizQ = useBusinessSuggestions();
   /* No one twice: people shown in a QUALIFYING kind rail leave this rail;
@@ -164,13 +173,16 @@ export function WhoToFollowRail({ slot }: { slot: 1 | 2 }) {
     seeAllAria: t('findPeople.rail.seeAllAria', { defaultValue: 'See all, Explore the community' }),
     seeAllPath: '/find-people',
   }), [slot, t]);
-  return <RailBody all={all} select={select} head={head} />;
+  const body = <RailBody all={all} select={select} head={head} />;
+  if (!reserve) return body;
+  return <SettledSlot state={slotState(!sessionLoading && readSettled(peopleQ) && readSettled(bizQ) && readSettled(proQ) && readSettled(creatorQ), all.length)} reserve={FOLLOW_RAIL_RESERVE_PX}>{body}</SettledSlot>;
 }
 
 /** Pros to follow / Creators to follow — the same rail frame and card. */
-export function KindRail({ kind }: { kind: FollowKind }) {
+export function KindRail({ kind, reserve = false }: { kind: FollowKind; reserve?: boolean }) {
   const [seed] = useState(railVisitSeed);
   const { t } = useTranslation('common');
+  const { loading: sessionLoading } = useSupabaseSession();
   const q = usePeopleToFollowByKind(kind);
   /** Qualifies once per data load against this session's hides (3+ cards);
    *  later hides collapse cards in place and close the rail at zero. */
@@ -209,7 +221,9 @@ export function KindRail({ kind }: { kind: FollowKind }) {
         seeAllAria: t('findPeople.kind.creator.seeAllAria', { defaultValue: 'See all, Creators to follow' }),
         seeAllPath: '/find-people?kind=creator',
       }, [kind, t]);
-  return <RailBody all={all} select={select} head={head} kind={kind} kindRows={kindRows} />;
+  const body = <RailBody all={all} select={select} head={head} kind={kind} kindRows={kindRows} />;
+  if (!reserve) return body;
+  return <SettledSlot state={slotState(!sessionLoading && readSettled(q), all.length)} reserve={FOLLOW_RAIL_RESERVE_PX}>{body}</SettledSlot>;
 }
 
 function RailBody({
```

## src/hooks/feed/firstPaintGate.ts

```diff
diff --git a/src/hooks/feed/firstPaintGate.ts b/src/hooks/feed/firstPaintGate.ts
new file mode 100644
index 0000000000..b6009f1c0d
--- /dev/null
+++ b/src/hooks/feed/firstPaintGate.ts
@@ -0,0 +1,129 @@
+/**
+ * firstPaintGate — the Clubhouse's ONE first-paint gate (Brief 254).
+ *
+ * THE RULE: once the Clubhouse skeleton hides, nothing on screen may change
+ * height or position except by the member's own scrolling. So the skeleton
+ * waits for every read that decides a first-page card's shape, not only the
+ * round chain: the round chain, the consequence sources and course meta, the
+ * week pick, the member's own posts, the Top 10 blocks, the golf context with
+ * the hole shapes it needs, and the details of single-video posts.
+ *
+ * Readiness is isFetched / settled, NEVER isLoading. A source that is
+ * disabled (signed out, no ids) counts as settled.
+ *
+ * FIRST_PAINT_CAP_MS caps the whole gate so a slow network never turns a fast
+ * feed into a blank screen; past it the feed paints and whatever is still
+ * outstanding lands in space reserved for it (pending round card, Top 10
+ * shell). It is used ONLY by the Clubhouse. The profile Posts tab and business
+ * profiles keep useRoundChainGate and its 600ms cap unchanged.
+ *
+ * Later pages (usePageRelease): a page of posts joins the rendered list only
+ * once its own enrichment has settled, under the same cap, so posts already on
+ * screen never move because a later page is loading.
+ */
+import { useEffect, useRef, useState } from 'react';
+
+export const FIRST_PAINT_CAP_MS = 1500;
+
+export interface FirstPaintSources {
+  /** Score ids -> rounds, both settled. */
+  roundChain: boolean;
+  consequence: boolean;
+  courseMeta: boolean;
+  /** Signed out counts as known. */
+  weekPick: boolean;
+  /** Signed out counts as fetched; signed in waits for the read AND its merge. */
+  ownFeed: boolean;
+  tenBlocks: boolean;
+  /** The golf context read and the hole shapes of the rounds it attaches. */
+  golfContext: boolean;
+  videoDetails: boolean;
+}
+
+export const FIRST_PAINT_SOURCE_KEYS: readonly (keyof FirstPaintSources)[] = [
+  'roundChain', 'consequence', 'courseMeta', 'weekPick', 'ownFeed', 'tenBlocks', 'golfContext', 'videoDetails',
+];
+
+export function firstPaintSettled(sources: FirstPaintSources): boolean {
+  return FIRST_PAINT_SOURCE_KEYS.every((key) => sources[key] === true);
+}
+
+/**
+ * Opens when every source has settled, or `capMs` after the feed first
+ * produced posts, whichever comes first. Once open it stays open while armed:
+ * a source that goes back to fetching (a later page) never re-closes it.
+ */
+export function useFirstPaintGate(settled: boolean, armed: boolean, capMs: number = FIRST_PAINT_CAP_MS): boolean {
+  const [capped, setCapped] = useState(false);
+  const [latched, setLatched] = useState(false);
+  const timer = useRef<number | null>(null);
+
+  useEffect(() => {
+    if (!armed) {
+      if (timer.current != null) { window.clearTimeout(timer.current); timer.current = null; }
+      setCapped(false);
+      setLatched(false);
+      return;
+    }
+    if (timer.current == null) timer.current = window.setTimeout(() => setCapped(true), capMs);
+  }, [armed, capMs]);
+  useEffect(() => () => { if (timer.current != null) window.clearTimeout(timer.current); }, []);
+  useEffect(() => {
+    if (armed && (settled || capped) && !latched) setLatched(true);
+  }, [armed, settled, capped, latched]);
+
+  return armed && (latched || settled || capped);
+}
+
+/**
+ * How many of `count` ranked posts may be rendered. Before first paint
+ * (`painted` false) every post is released: the first-paint gate covers them.
+ * After it, a growth in `count` (the next page) is held until `settled`, or
+ * `capMs` after it arrived.
+ */
+export function usePageRelease(count: number, settled: boolean, painted: boolean, capMs: number = FIRST_PAINT_CAP_MS): number {
+  const [released, setReleased] = useState(count);
+  const open = !painted || settled || count <= released;
+  useEffect(() => {
+    if (open) { setReleased(count); return; }
+    const id = window.setTimeout(() => setReleased(count), capMs);
+    return () => window.clearTimeout(id);
+  }, [open, count, capMs]);
+  return open ? count : Math.min(released, count);
+}
+
+export interface AccumulatedMap<V> { map: Map<string, V>; known: ReadonlySet<string> }
+
+/**
+ * A page-level read is keyed by its id list, so every appended page starts a
+ * NEW read and the old result disappears until it returns: attached round
+ * rows, detailed video layouts and Top 10 rails would blink out on cards
+ * already on screen. This keeps what earlier settled reads returned. An id a
+ * settled read covered and did not return is removed; `known` is every id a
+ * settled read has covered.
+ */
+export function useAccumulatedMap<V>(
+  map: ReadonlyMap<string, V> | null | undefined,
+  settled: boolean,
+  ids: readonly string[],
+  resetKey: unknown,
+): AccumulatedMap<V> {
+  const ref = useRef<{ key: unknown; src: unknown; idsKey: string; out: AccumulatedMap<V> }>({
+    key: resetKey, src: null, idsKey: '', out: { map: new Map(), known: new Set() },
+  });
+  if (ref.current.key !== resetKey) {
+    ref.current = { key: resetKey, src: null, idsKey: '', out: { map: new Map(), known: new Set() } };
+  }
+  const idsKey = ids.join(',');
+  if (settled && (ref.current.src !== (map ?? null) || ref.current.idsKey !== idsKey)) {
+    const next = new Map(ref.current.out.map);
+    const known = new Set(ref.current.out.known);
+    for (const id of ids) {
+      known.add(id);
+      const value = map?.get(id);
+      if (value !== undefined) next.set(id, value); else next.delete(id);
+    }
+    ref.current = { key: resetKey, src: map ?? null, idsKey, out: { map: next, known } };
+  }
+  return ref.current.out;
+}
```

## src/hooks/feed/usePostGolfContext.ts

```diff
diff --git a/src/hooks/feed/usePostGolfContext.ts b/src/hooks/feed/usePostGolfContext.ts
index 67f363f837..78945f48f7 100644
--- a/src/hooks/feed/usePostGolfContext.ts
+++ b/src/hooks/feed/usePostGolfContext.ts
@@ -71,8 +71,18 @@ export function usePostGolfContext(
   postIds: readonly string[],
   exclude?: ReadonlySet<string>,
 ): Map<string, PostGolfContext> | null {
+  return usePostGolfContextState(postIds, exclude).map;
+}
+
+/** Brief 254: the same read with its readiness. `settled` is isFetched, never
+ *  isLoading; a read that will not run (signed out, guest, no ids) is settled.
+ *  `ids` is the exact id list the read covers. */
+export function usePostGolfContextState(
+  postIds: readonly string[],
+  exclude?: ReadonlySet<string>,
+): { map: Map<string, PostGolfContext> | null; settled: boolean; ids: string[] } {
   const isGuest = useIsGuest();
-  const { user } = useSupabaseSession();
+  const { user, loading } = useSupabaseSession();
 
   const ids = useMemo(() => {
     const seen = new Set<string>();
@@ -80,7 +90,7 @@ export function usePostGolfContext(
     return [...seen].sort();
   }, [postIds, exclude]);
 
-  const { data } = useQuery<Map<string, PostGolfContext>>({
+  const { data, isFetched } = useQuery<Map<string, PostGolfContext>>({
     queryKey: ['post-golf-context', ids.join(',')],
     enabled: !!user && !isGuest && ids.length > 0,
     staleTime: 5 * 60_000,
@@ -103,7 +113,8 @@ export function usePostGolfContext(
     },
   });
 
-  return data ?? null;
+  const willRun = !!user && !isGuest && ids.length > 0;
+  return { map: data ?? null, settled: !loading && (!willRun || isFetched), ids };
 }
 
 /** Par/yards for the chip, from the SAME course hole source stage 1 used
```

## src/hooks/feed/usePostVideoDetails.ts

```diff
diff --git a/src/hooks/feed/usePostVideoDetails.ts b/src/hooks/feed/usePostVideoDetails.ts
index 07385daeb8..2add409dbe 100644
--- a/src/hooks/feed/usePostVideoDetails.ts
+++ b/src/hooks/feed/usePostVideoDetails.ts
@@ -9,7 +9,12 @@ import { useIsGuest } from '@/features/guest/useIsGuest';
 import { normalizeVideoDetails, type PostVideoDetails } from '@/features/video-details/videoDetailsModel';
 export const VIDEO_DETAILS_BATCH = 100;
 export function usePostVideoDetails(postIds: readonly string[]): Map<string, PostVideoDetails> {
-  const { user } = useSupabaseSession();
+  return usePostVideoDetailsState(postIds).map;
+}
+/** Brief 254: the same read with its readiness (isFetched, never isLoading); a
+ * read that will not run (signed out, guest, no ids) is settled. */
+export function usePostVideoDetailsState(postIds: readonly string[]): { map: Map<string, PostVideoDetails>; settled: boolean; ids: string[] } {
+  const { user, loading } = useSupabaseSession();
   const guest = useIsGuest();
   const client = useQueryClient();
   const ids = useMemo(() => [...new Set(postIds.filter(Boolean))].sort(), [postIds]);
@@ -36,5 +41,6 @@ export function usePostVideoDetails(postIds: readonly string[]): Map<string, Pos
       }
       return map;
     } });
-  return allowed && !query.isError ? query.data ?? new Map() : new Map();
+  const map = useMemo(() => (allowed && !query.isError ? query.data ?? new Map<string, PostVideoDetails>() : new Map<string, PostVideoDetails>()), [allowed, query.isError, query.data]);
+  return { map, settled: !loading && (!allowed || ids.length === 0 || query.isFetched), ids };
 }
\ No newline at end of file
```

## src/hooks/useClubMedia.ts

```diff
diff --git a/src/hooks/useClubMedia.ts b/src/hooks/useClubMedia.ts
index 98b619567c..020bd5442c 100644
--- a/src/hooks/useClubMedia.ts
+++ b/src/hooks/useClubMedia.ts
@@ -1,13 +1,18 @@
 import { useQuery } from '@tanstack/react-query';
 import { supabase } from '@/integrations/supabase/client';
+import { useSupabaseSession } from '@/hooks/useSupabaseSession';
 
 /**
  * Phase 1 Fix #2: Shared hook for club media to prevent triple API calls
  * Single source of truth for all media queries across CourseMediaTab and AboutMediaStrip
  */
 export const useClubMedia = (clubId: string, limit: number = 30) => {
+  /* Brief 254 §5.2 — get-club-media is members-and-guests only (Brief 228), so
+     it is only called once there is a session; signed out it would answer 401. */
+  const { user } = useSupabaseSession();
+  const userId = user?.id ?? null;
   return useQuery({
-    queryKey: ['club-media', clubId], // Unified key - limit is ignored for caching
+    queryKey: ['club-media', clubId, userId], // Unified key - limit is ignored for caching
     queryFn: async () => {
       const { data, error } = await supabase.functions.invoke('get-club-media', {
         body: { clubId, limit: 30 } // Always fetch 30, slice in component
@@ -16,7 +21,7 @@ export const useClubMedia = (clubId: string, limit: number = 30) => {
       if (error) throw error;
       return data?.edges ?? [];
     },
-    enabled: !!clubId,
+    enabled: !!clubId && !!userId,
     staleTime: 5 * 60 * 1000, // 5 minutes
     gcTime: 10 * 60 * 1000, // 10 minutes
   });
```

## src/pages/Clubhouse.tsx

```diff
diff --git a/src/pages/Clubhouse.tsx b/src/pages/Clubhouse.tsx
index 76f2074ba9..00f001181a 100644
--- a/src/pages/Clubhouse.tsx
+++ b/src/pages/Clubhouse.tsx
@@ -73,10 +73,11 @@ import { useBottomNavigation } from '@/contexts/BottomNavigationContext';
 import { useClubhouseLifecycle } from '@/components/clubhouse/hooks/useClubhouseLifecycle';
 import { usePostCourseContext, resolvePostCourseId } from '@/hooks/feed/usePostCourseContext';
 import { usePostScoreIds, usePostRounds } from '@/hooks/feed/usePostRounds';
-import { useRoundChainGate } from '@/hooks/feed/useRoundChainGate';
+import { FIRST_PAINT_CAP_MS, firstPaintSettled, useAccumulatedMap, useFirstPaintGate, usePageRelease } from '@/hooks/feed/firstPaintGate';
+import { useTenPostBlocks } from '@/components/topTen/useTenBlocks';
 import { useRoundHoleShapes } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
-import { usePostGolfContext, usePostGolfHoleMeta } from '@/hooks/feed/usePostGolfContext';
-import { usePostVideoDetails } from '@/hooks/feed/usePostVideoDetails';
+import { usePostGolfContextState, usePostGolfHoleMeta } from '@/hooks/feed/usePostGolfContext';
+import { usePostVideoDetailsState } from '@/hooks/feed/usePostVideoDetails';
 import { singleVideoPostIds } from '@/features/video-details/videoDetailsModel';
 import { useBatchRoundMedals } from '@/features/explore-magazine/useBatchRoundMedals';
 import { useBatchRoundCompetition } from '@/features/explore-magazine/useBatchRoundCompetition';
@@ -248,10 +249,16 @@ const ClubhouseContent = () => {
   const ownTarget = useOwnFeedArrival(isClubhouseRoute);
   const ownFeed = useOwnFeedPosts(user?.id, ownTarget, isClubhouseRoute);
   const [acceptedOwn, setAcceptedOwn] = useState<FeedPost[]>([]);
+  /* Brief 254 §1.4 — own posts are part of the first-paint gate, so they are
+     in the first paint. Once the feed HAS painted a newly accepted own post is
+     never inserted above the first card (it would push every card down); only
+     a receipt arrival may, because it scrolls to the top on purpose. */
+  const feedPaintedRef = useRef(false);
+  const [ownApplied, setOwnApplied] = useState(false);
   useEffect(() => {
-    // Slide in only before the member scrolls past the first card (or on a receipt arrival).
     if (!ownFeed.isFetched) return;
-    if (ownTarget || activeIndex === 0) setAcceptedOwn(ownFeed.posts);
+    if (ownTarget || !feedPaintedRef.current) setAcceptedOwn(ownFeed.posts);
+    setOwnApplied(true);
     // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [ownFeed.posts, ownFeed.isFetched]);
   /* Brief 131 — own cards render exactly as for anyone else: the enrichment
@@ -261,7 +268,10 @@ const ClubhouseContent = () => {
   const enrichPosts = useMemo(() => mergeOwnFeedPosts(acceptedOwn, posts), [acceptedOwn, posts]);
   const tourSlotVisit = useTourSlotVisit();
   const tourSlotComment = useRef<(post: FeedPost, source: import('@/types/commentOpenSource').CommentOpenSource) => void>(() => {});
-  const videoDetailsMap = usePostVideoDetails(useMemo(() => singleVideoPostIds(posts), [posts]));
+  const videoDetailsRead = usePostVideoDetailsState(useMemo(() => singleVideoPostIds(posts), [posts]));
+  /* Brief 254 — page reads are keyed by their id list, so an appended page
+     starts a new read; what earlier reads returned stays (useAccumulatedMap). */
+  const videoDetailsMap = useAccumulatedMap(videoDetailsRead.map, videoDetailsRead.settled, videoDetailsRead.ids, user?.id).map;
   // WF2 — Who to follow rail above posts 3 and 15. The callback must stay
   // identity-stable (CardFeed's itemContent depends on it), so the post count
   // reaches it through a ref and the rail fetches its own data.
@@ -273,12 +283,12 @@ const ClubhouseContent = () => {
     if (displayIndex === 0 && ownPendingRef.current) return <CardSkeleton variant="review" />;
     const postIndex = rankedIndexFor(displayIndex, ownCountRef.current);
     if (postIndex === null) return null;
-    if (tourSlotPlacement(postIndex, postsLenRef.current)) return <TourSlot visit={tourSlotVisit} onComment={(post, source) => tourSlotComment.current(post, source)} />;
+    if (tourSlotPlacement(postIndex, postsLenRef.current)) return <TourSlot settle visit={tourSlotVisit} onComment={(post, source) => tourSlotComment.current(post, source)} />;
     const slot = railSlotForPostIndex(postIndex, postsLenRef.current);
-    if (slot) return <WhoToFollowRail slot={slot} />;
+    if (slot) return <WhoToFollowRail slot={slot} reserve />;
     // Pros to follow above post 9, Creators to follow above post 21.
     const kind = kindRailForPostIndex(postIndex, postsLenRef.current);
-    return kind ? <KindRail kind={kind} /> : null;
+    return kind ? <KindRail kind={kind} reserve /> : null;
   }, []);
   // C1 — batched course data for the whole visible page. ONE rpc call for all
   // posts; never one per card. Passed down into CardFeed -> FeedCard.
@@ -303,9 +313,17 @@ const ClubhouseContent = () => {
   const enrichScoreIds = useMemo(() => Array.from(enrichScoreIdMap.values()), [enrichScoreIdMap]);
   const enrichRoundMap = usePostRounds(enrichScoreIds, FEED_SCOPE);
   const enrichSettled = enrichScoreIdMap.settled && enrichRoundMap.settled && !enrichScoreIdMap.fetching && !enrichRoundMap.fetching;
-  const roundShapeMap = useRoundHoleShapes(enrichScoreIds);
+  const roundShapeRead = useRoundHoleShapes(enrichScoreIds);
   const roundMedals = useBatchRoundMedals(enrichScoreIds);
   const roundCompetition = useBatchRoundCompetition(enrichScoreIds);
+  /* Brief 254 — the plot under a round's score is drawn from its hole shape,
+     so the shapes are part of the round chain's readiness, and what an earlier
+     page's read returned stays on screen while the next page's read runs. */
+  const roundShapesSettled = enrichScoreIds.length === 0 || roundShapeRead !== null;
+  const roundShapeAcc = useAccumulatedMap(roundShapeRead, roundShapesSettled, enrichScoreIds, user?.id);
+  const roundShapeMap = roundShapesSettled || roundShapeAcc.known.size > 0 ? roundShapeAcc.map : null;
+  const roundMedalAcc = useAccumulatedMap(roundMedals.medals, roundMedals.isSuccess, enrichScoreIds, user?.id);
+  const roundCompetitionAcc = useAccumulatedMap(roundCompetition.competition, roundCompetition.isSuccess, enrichScoreIds, user?.id);
   /* PF1B — the page's golf context (hole chip + attached round), ONE batched
      rpc per page, passed down like the round chain above. Round posts are the
      round already: once the score-id map settles their ids never reach the
@@ -315,7 +333,8 @@ const ClubhouseContent = () => {
     () => (enrichScoreIdMap.settled ? enrichIds.filter((id) => !enrichScoreIdMap.has(id)) : []),
     [enrichIds, enrichScoreIdMap],
   );
-  const golfContextMap = usePostGolfContext(golfPostIds);
+  const golfContextRead = usePostGolfContextState(golfPostIds);
+  const golfContextMap = useAccumulatedMap(golfContextRead.map, enrichScoreIdMap.settled && golfContextRead.settled, golfContextRead.ids, user?.id).map;
   const golfCourseIds = useMemo(() => {
     if (!golfContextMap) return [];
     const seen = new Set<string>();
@@ -329,7 +348,25 @@ const ClubhouseContent = () => {
     for (const ctx of golfContextMap.values()) if (ctx.roundScoreId) seen.add(ctx.roundScoreId);
     return [...seen];
   }, [golfContextMap]);
-  const golfShapeMap = useRoundHoleShapes(golfScoreIds);
+  const golfShapeRead = useRoundHoleShapes(golfScoreIds);
+  const golfShapesSettled = golfScoreIds.length === 0 || golfShapeRead !== null;
+  const golfShapeMap = useAccumulatedMap(golfShapeRead, golfShapesSettled, golfScoreIds, user?.id).map;
+  const golfSettled = enrichScoreIdMap.settled && golfContextRead.settled && golfShapesSettled;
+  /* Brief 254 §1.2 — the Top 10 blocks are read HERE and passed down, the way
+     the round chain is, so the first-paint gate can wait for them. */
+  const tenPostIds = useMemo(() => enrichPosts.filter((p) => p.postType === 'top_ten').map((p) => p.id), [enrichPosts]);
+  const tenRead = useTenPostBlocks(tenPostIds);
+  const tenAcc = useAccumulatedMap(tenRead.map, tenRead.settled, tenPostIds, user?.id);
+  const tenPosts = useMemo(() => ({ map: tenAcc.map, settled: tenRead.settled, known: tenAcc.known }), [tenAcc, tenRead.settled]);
+  /* Everything that decides a card's shape, for the first page and for every
+     later one. */
+  const enrichmentSettled = roundChainSettled && !roundChainFetching && enrichSettled && roundShapesSettled
+    && tenRead.settled && golfSettled && videoDetailsRead.settled;
+  const [feedPainted, setFeedPainted] = useState(false);
+  /* §3 — a later page joins the list only once its enrichment has settled. */
+  const releasedCount = usePageRelease(posts.length, enrichmentSettled, feedPainted, FIRST_PAINT_CAP_MS);
+  const shownPosts = useMemo(() => (releasedCount >= posts.length ? posts : posts.slice(0, releasedCount)), [posts, releasedCount]);
+  const pageHeld = releasedCount < posts.length;
   /* PHASE 2 — THE CONSEQUENCE SOURCES, assembled exactly as
      useExploreStreamClient does, ONE read each per page, never per card.
      Standing is the one-argument get_viewer_standing — the same read the
@@ -393,14 +430,14 @@ const ClubhouseContent = () => {
   }
   const feedHasNextPage = activeFeed.hasNextPage ?? false;
   const displayPosts = useMemo(
-    () => filterWeekPickRoundPost(posts, {
+    () => filterWeekPickRoundPost(shownPosts, {
       signedIn: !!user?.id,
       weekPickScoreId,
       hasNextPage: feedHasNextPage,
       postScoreIdMap,
       painted: paintedRoundPosts.current,
     }),
-    [posts, user?.id, weekPickScoreId, feedHasNextPage, postScoreIdMap],
+    [shownPosts, user?.id, weekPickScoreId, feedHasNextPage, postScoreIdMap],
   );
   postsLenRef.current = displayPosts.length;
   /* BRIEF 131 — OWN NEW POSTS. Server-owned eligibility (useOwnFeedPosts). The
@@ -461,10 +498,21 @@ const ClubhouseContent = () => {
     !activeFeed.isFetched || activeFeed.isLoading;
   const hasNextPage = activeFeed.hasNextPage ?? false;
   // The skeleton and the round chain agree: the skeleton holds until the
-  // chain settles, capped by useRoundChainGate so a slow network never
+  // chain settles, capped by the first-paint gate so a slow network never
   // turns a fast feed into a blank screen.
-  const roundsReady = useRoundChainGate(roundChainSettled && consequenceFetched && courseMetaFetched && (!user?.id || weekPickScoreId !== undefined), !isLoading && posts.length > 0);
-  
+  /* Brief 254 §1 — ONE first-paint gate: every read that decides a first-page
+     card's shape, capped at FIRST_PAINT_CAP_MS (see firstPaintGate.ts). */
+  const roundsReady = useFirstPaintGate(firstPaintSettled({
+    roundChain: roundChainSettled && roundShapesSettled,
+    consequence: consequenceFetched,
+    courseMeta: courseMetaFetched,
+    weekPick: (!user?.id || weekPickScoreId !== undefined),
+    ownFeed: !user?.id || (ownFeed.isFetched && ownApplied),
+    tenBlocks: tenRead.settled,
+    golfContext: golfSettled,
+    videoDetails: videoDetailsRead.settled,
+  }), !isLoading && posts.length > 0, FIRST_PAINT_CAP_MS);
+
   // Skeleton timing — first-content-ready contract
   const {
     skeletonVisible,
@@ -477,6 +525,8 @@ const ClubhouseContent = () => {
   // first video canplaythrough + min-hold). This is the LCP-equivalent for
   // the feed and drives the `content` settle number in nav summaries.
   usePageReady(skeletonMode === 'hidden');
+  feedPaintedRef.current = skeletonMode === 'hidden';
+  useEffect(() => { setFeedPainted(skeletonMode === 'hidden'); }, [skeletonMode]);
   /* Brief 127 latch: while the pick is still unknown, every round post that
      paints as an ordinary card is remembered, so a late pick cannot remove it. */
   useEffect(() => {
@@ -789,8 +839,11 @@ const ClubhouseContent = () => {
               postRoundsSettled={roundChainSettled && !roundChainFetching && enrichSettled}
               leadCount={acceptedOwn.length}
               roundShapeMap={roundShapeMap}
-              roundMedalMap={roundMedals.isSuccess ? roundMedals.medals : undefined}
-              roundCompetitionMap={roundCompetition.isSuccess ? roundCompetition.competition : undefined}
+              roundMedalMap={roundMedals.isSuccess || roundMedalAcc.known.size > 0 ? roundMedalAcc.map : undefined}
+              roundCompetitionMap={roundCompetition.isSuccess || roundCompetitionAcc.known.size > 0 ? roundCompetitionAcc.map : undefined}
+              tenPosts={tenPosts}
+              stableLayout
+              firstPainted={feedPainted}
               consequenceSources={consequenceSources}
               roundCourseMeta={roundCourseMeta}
               weekPickScoreId={weekPickScoreId}
@@ -805,7 +858,7 @@ const ClubhouseContent = () => {
               onNearEnd={handleNearEnd}
               hasNextPage={hasNextPage}
               fetchNextPage={activeFeed.fetchNextPage}
-              isFetchingNextPage={activeFeed.isFetchingNextPage ?? false}
+              isFetchingNextPage={(activeFeed.isFetchingNextPage ?? false) || pageHeld}
               onLike={(post) => cardEngagement.handleViewerLike(post)}
               onComment={(post, _actor, source) => openComments(post, source)}
               onShare={(post) => cardEngagement.handleViewerShare(post)}
```

## src/test/brief253Shots.browser.py

```diff
diff --git a/src/test/brief253Shots.browser.py b/src/test/brief253Shots.browser.py
deleted file mode 100644
index 1308e39f97..0000000000
--- a/src/test/brief253Shots.browser.py
+++ /dev/null
@@ -1,68 +0,0 @@
-"""Brief 253: the app's own "What do you do?" step at 375px, showing Content
-brand as the seventh Golf tile. Keep beside the Vitest tests; run a copy in its
-own /tmp/browser folder."""
-import asyncio, base64, json, re, time
-from pathlib import Path
-from urllib.request import urlopen
-from playwright.async_api import async_playwright, expect
-
-OUT = Path(__file__).parent
-expect.set_options(timeout=20000)
-BASE = 'http://localhost:8080'
-REF = 'ybxkehyomcakqjvuhnna'
-
-def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
-EXP = int(time.time()) + 36000
-USER = {'id': '00000000-0000-4000-8000-000000000253', 'aud': 'authenticated', 'role': 'authenticated', 'email': 'shots@example.test', 'app_metadata': {}, 'user_metadata': {}, 'created_at': '2026-01-01T00:00:00Z'}
-TOKEN = '.'.join([b64({'alg': 'HS256', 'typ': 'JWT'}), b64({'sub': USER['id'], 'exp': EXP, 'role': 'authenticated', 'aud': 'authenticated'}), 'stand-in'])
-SESSION = {'access_token': TOKEN, 'refresh_token': 'stand-in', 'token_type': 'bearer', 'expires_in': 36000, 'expires_at': EXP, 'user': USER}
-
-async def answer(route):
-    body = json.dumps(USER) if '/auth/v1/user' in route.request.url else '[]'
-    await route.fulfill(status=200, content_type='application/json', body=body, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})
-
-async def main():
-    index = urlopen(BASE).read().decode()
-    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
-    assert any('/src/main.tsx' in s for s in scripts)
-    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief253Shots.tsx') for s in scripts]
-    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#000"><div id="root"></div></body></html>'
-    async with async_playwright() as pw:
-        browser = await pw.chromium.launch(headless=True)
-        context = await browser.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
-        await context.add_init_script(f"localStorage.setItem('sb-{REF}-auth-token', {json.dumps(json.dumps(SESSION))});")
-        page = await context.new_page()
-        errors = []
-        page.on('pageerror', lambda e: errors.append(str(e)))
-        await page.route('**/*.supabase.co/**', answer)
-        await page.route('**/__brief253*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
-        try:
-            await page.goto(f'{BASE}/__brief253', wait_until='domcontentloaded')
-            tiles = page.locator('.bizc-tile')
-            await expect(tiles).to_have_count(15)
-            brand = page.locator('[data-value="Creator"]')
-            await expect(brand).to_have_text('Content brand')
-            got = await page.evaluate('''() => { const all = [...document.querySelectorAll('.bizc-tile')]; const i = all.findIndex(n => n.dataset.value === 'Creator');
-              const box = n => { const r = n.getBoundingClientRect(); const c = getComputedStyle(n); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), weight: c.fontWeight, size: c.fontSize, radius: c.borderRadius, bg: c.backgroundColor }; };
-              return { index: i, before: all[i - 1].dataset.value, after: all[i + 1].dataset.value, brand: box(all[i]), uni: box(all[i - 1]), first: box(all[0]), icon: !!all[i].querySelector('svg') }; }''')
-            assert got['index'] == 6 and got['before'] == 'University / College', got
-            b, u, f = got['brand'], got['uni'], got['first']
-            assert b['x'] == f['x'] and b['y'] > u['y'], got            # alone on the left of the fourth Golf row
-            assert (b['w'], b['h'], b['weight'], b['size'], b['radius'], b['bg']) == (f['w'], f['h'], f['weight'], f['size'], f['radius'], f['bg']), got
-            assert got['icon'], got
-            print('PASS seventh Golf tile, left of row four, same box as its neighbours', got)
-            await page.screenshot(path=str(OUT / 'brief253-what-do-you-do.png'))
-            await brand.click()
-            await expect(brand).to_have_attribute('aria-pressed', 'true')
-            await expect(page.get_by_test_id('bizc-continue')).to_be_enabled()
-            await page.screenshot(path=str(OUT / 'brief253-content-brand-selected.png'))
-            print('PASS selecting Content brand enables Continue')
-            assert not errors, errors
-        except Exception:
-            print(await page.locator('body').aria_snapshot())
-            print('ERRORS', errors)
-            raise
-        finally:
-            await browser.close()
-
-asyncio.run(main())
```

## src/test/brief254.test.tsx

```diff
diff --git a/src/test/brief254.test.tsx b/src/test/brief254.test.tsx
new file mode 100644
index 0000000000..7e815d0be2
--- /dev/null
+++ b/src/test/brief254.test.tsx
@@ -0,0 +1,344 @@
+/**
+ * BRIEF 254 — Clubhouse first load: nothing moves once the skeleton goes.
+ * §4.3: (a) the skeleton waits for every §1.1 source and releases at
+ * FIRST_PAINT_CAP_MS otherwise; (b) a pending round card and its resolved card
+ * draw the same boxes; (c) a card scheduled for removal stays while in view and
+ * goes once out of view; (d) the profile Posts tab keeps the 600ms cap.
+ */
+import React from 'react';
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
+import { act, render, renderHook } from '@testing-library/react';
+
+vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
+const session = vi.hoisted(() => ({ user: null as { id: string } | null, invoke: vi.fn() }));
+vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: session.user, session: null, loading: false }) }));
+vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: (...args: unknown[]) => session.invoke(...args) } } }));
+
+import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
+import {
+  FIRST_PAINT_CAP_MS, FIRST_PAINT_SOURCE_KEYS, firstPaintSettled, useAccumulatedMap, useFirstPaintGate, usePageRelease,
+  type FirstPaintSources,
+} from '@/hooks/feed/firstPaintGate';
+import { ROUND_CHAIN_CAP_MS, useRoundChainGate } from '@/hooks/feed/useRoundChainGate';
+import { applyStableDrops, cardShapeKey, isOutsideViewport, mayReshape, newStableDropState, releaseHeld } from '@/components/feed/stableDrops';
+import { ScorePostBody } from '@/components/feed/ScorePostBody';
+import { roundPlotReserve } from '@/components/feed/roundPostItem';
+import { SettledSlot } from '@/components/feed/SettledSlot';
+import { FOLLOW_RAIL_RESERVE_PX } from '@/features/find-people/WhoToFollowRail';
+import { useClubMedia } from '@/hooks/useClubMedia';
+import type { PostRound } from '@/hooks/feed/usePostRounds';
+
+const src = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
+const ALL: FirstPaintSources = { roundChain: true, consequence: true, courseMeta: true, weekPick: true, ownFeed: true, tenBlocks: true, golfContext: true, videoDetails: true };
+
+beforeEach(() => { vi.useFakeTimers(); session.user = null; session.invoke.mockReset(); });
+afterEach(() => { vi.useRealTimers(); });
+
+describe('Brief 254 §1 — one first-paint gate', () => {
+  it('names every §1.1 source and is settled only when each one is', () => {
+    expect([...FIRST_PAINT_SOURCE_KEYS].sort()).toEqual(['consequence', 'courseMeta', 'golfContext', 'ownFeed', 'roundChain', 'tenBlocks', 'videoDetails', 'weekPick']);
+    expect(firstPaintSettled(ALL)).toBe(true);
+    for (const key of FIRST_PAINT_SOURCE_KEYS) expect(firstPaintSettled({ ...ALL, [key]: false })).toBe(false);
+  });
+
+  it.each(FIRST_PAINT_SOURCE_KEYS.map((k) => [k]))('the skeleton stays up while %s is outstanding and goes when it settles', (key) => {
+    const { result, rerender } = renderHook(({ s }: { s: FirstPaintSources }) => useFirstPaintGate(firstPaintSettled(s), true), { initialProps: { s: { ...ALL, [key]: false } } });
+    expect(result.current).toBe(false);
+    act(() => { vi.advanceTimersByTime(FIRST_PAINT_CAP_MS - 1); });
+    expect(result.current).toBe(false);
+    rerender({ s: ALL });
+    expect(result.current).toBe(true);
+  });
+
+  it('releases at FIRST_PAINT_CAP_MS when a source never settles, and not before', () => {
+    expect(FIRST_PAINT_CAP_MS).toBe(1500);
+    const { result } = renderHook(() => useFirstPaintGate(false, true));
+    act(() => { vi.advanceTimersByTime(1499); });
+    expect(result.current).toBe(false);
+    act(() => { vi.advanceTimersByTime(1); });
+    expect(result.current).toBe(true);
+  });
+
+  it('the clock starts only once the feed has posts, and an open gate does not close again', () => {
+    const { result, rerender } = renderHook(({ settled, armed }: { settled: boolean; armed: boolean }) => useFirstPaintGate(settled, armed), { initialProps: { settled: false, armed: false } });
+    act(() => { vi.advanceTimersByTime(5000); });
+    expect(result.current).toBe(false);
+    rerender({ settled: true, armed: true });
+    expect(result.current).toBe(true);
+    rerender({ settled: false, armed: true });
+    expect(result.current).toBe(true);
+  });
+
+  it('the Clubhouse feeds every source into the skeleton and reads the Top 10 blocks itself', () => {
+    const club = src('src/pages/Clubhouse.tsx');
+    const start = club.indexOf('useFirstPaintGate(firstPaintSettled({');
+    // The eight sources only: the object handed to firstPaintSettled.
+    const gate = club.slice(start, club.indexOf('}),', start));
+    for (const key of FIRST_PAINT_SOURCE_KEYS) expect(gate).toContain(`${key}:`);
+    expect(gate).toContain('ownFeed.isFetched');
+    expect(gate).not.toContain('isLoading');
+    expect(club).toContain('useClubhouseSkeletonTiming(!isLoading && posts.length > 0 && roundsReady)');
+    expect(club).toContain('const tenRead = useTenPostBlocks(tenPostIds);');
+    expect(club).toContain('tenPosts={tenPosts}');
+    expect(club).not.toContain('useRoundChainGate');
+  });
+
+  it('CardFeed still reads the Top 10 blocks itself when the page passes none', () => {
+    const feed = src('src/components/feed/CardFeed.tsx');
+    expect(feed).toContain("useTenPostBlocks(tenPostsProp ? [] : incomingPosts.filter(p => p.postType === 'top_ten').map(p => p.id))");
+    expect(feed).toContain('const tenPosts = tenPostsProp ?? ownTenPosts;');
+    expect(src('src/components/posts-tab/LightCardFeed.tsx')).not.toContain('stableLayout');
+  });
+
+  it('§1.4 an own post is accepted after first paint only on a receipt arrival', () => {
+    const club = src('src/pages/Clubhouse.tsx');
+    expect(club).toContain('if (ownTarget || !feedPaintedRef.current) setAcceptedOwn(ownFeed.posts);');
+    expect(club).not.toContain('activeIndex === 0) setAcceptedOwn');
+  });
+
+  it('MIN and MAX skeleton times are untouched', () => {
+    const timing = src('src/hooks/useClubhouseSkeletonTiming.ts');
+    expect(timing).toContain('const MIN_SKELETON_MS = 150;');
+    expect(timing).toContain('const MAX_SKELETON_MS = 5000;');
+  });
+});
+
+describe('Brief 254 §4.3(d) — the profile Posts tab keeps the 600ms cap', () => {
+  it('useRoundChainGate still releases at 600ms and the Posts tab still uses it', () => {
+    expect(ROUND_CHAIN_CAP_MS).toBe(600);
+    const { result } = renderHook(() => useRoundChainGate(false, true));
+    act(() => { vi.advanceTimersByTime(599); });
+    expect(result.current).toBe(false);
+    act(() => { vi.advanceTimersByTime(1); });
+    expect(result.current).toBe(true);
+    const tab = src('src/components/posts-tab/PostsTabContent.tsx');
+    expect(tab).toContain('useRoundChainGate(roundChainSettled && courseMetaFetched, !isLoading && posts.length > 0)');
+    expect(tab).not.toContain('FIRST_PAINT_CAP_MS');
+  });
+
+  it('FIRST_PAINT_CAP_MS is used only by the Clubhouse', () => {
+    const users: string[] = [];
+    const walk = (dir: string) => {
+      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
+        const full = path.join(dir, entry.name);
+        if (entry.isDirectory()) { if (entry.name !== 'test' && entry.name !== '__tests__') walk(full); continue; }
+        if (/\.tsx?$/.test(entry.name) && fs.readFileSync(full, 'utf8').includes('FIRST_PAINT_CAP_MS')) users.push(full.replace(/\\/g, '/'));
+      }
+    };
+    walk(path.resolve(process.cwd(), 'src'));
+    expect(users.map((f) => f.slice(f.indexOf('src/'))).sort()).toEqual(['src/hooks/feed/firstPaintGate.ts', 'src/pages/Clubhouse.tsx']);
+  });
+});
+
+describe('Brief 254 §2.1 — a pending round card draws the resolved card\'s boxes', () => {
+  /** Every element that sets a height by style, top to bottom: [fontSize|height, lineHeight, marginTop, padding]. */
+  const boxes = (root: Element) => [...root.querySelectorAll<HTMLElement>('*')]
+    .filter((el) => el.style.fontSize || el.style.height || el.style.marginTop || el.style.padding)
+    .map((el) => [el.style.fontSize, el.style.height, el.style.lineHeight, el.style.marginTop, el.style.padding, el.style.paddingBottom].join('/'));
+  const body = (props: Partial<React.ComponentProps<typeof ScorePostBody>>) => render(
+    <ScorePostBody net={null} gross={null} coursePar={null} courseHandicap={null} grossToPar={null} shape={undefined} received={null} scoreId={null} course="Sundridge Park" {...props} />,
+  ).container;
+
+  it('the figure row and course line set the same heights pending as resolved', () => {
+    const pending = body({ pending: true, plotReserve: { holes: 18, feat: false } });
+    const resolved = body({ net: 68, gross: 80, coursePar: 71, courseHandicap: 12, grossToPar: 9 });
+    const block = (c: Element) => c.querySelector('[data-round-score-block]') as HTMLElement;
+    expect(block(pending).style.padding).toBe(block(resolved).style.padding);
+    const lead = (c: Element) => boxes(block(c).firstElementChild as Element);
+    // The big figure and its label: 46px at line-height 1, then the 10px label 6px under it.
+    expect(lead(pending)).toEqual(lead(resolved).filter((b) => !b.startsWith('17px')));
+    expect(lead(pending)[0]).toContain('46px//1');
+    expect((block(pending).lastElementChild as HTMLElement).style.paddingBottom).toBe((block(resolved).lastElementChild as HTMLElement).style.paddingBottom);
+    expect(boxes(pending.querySelector('[data-feed-round-course]')!.parentElement!).filter((b) => b.startsWith('14px')))
+      .toEqual(boxes(resolved.querySelector('[data-feed-round-course]')!.parentElement!).filter((b) => b.startsWith('14px')));
+  });
+
+  it('the held plot is the plot: 10px above, an 80px line, eighteen hole tiles 12px under it, the OUT/IN line', () => {
+    const plot = src('src/components/feed/roundTilePlot.tsx');
+    expect(plot).toContain("data-feed-round-plot=\"true\" style={{ position: 'relative', marginTop: 10 }}");
+    expect(plot).toContain('height={80}');
+    expect(plot).toContain('<div data-plot-marks style={{ marginTop: 12 }}>');
+    expect(plot).toContain("padding: '6px 16px 0', fontSize: 10");
+    const reserve = body({ pending: true, plotReserve: { holes: 18, feat: false } }).querySelector('[data-feed-round-plot-reserve]') as HTMLElement;
+    expect(reserve.style.marginTop).toBe('10px');
+    const [line, marks, foot] = [...reserve.children] as HTMLElement[];
+    expect(line.style.height).toBe('80px');
+    expect(marks.style.marginTop).toBe('12px');
+    expect(marks.style.visibility).toBe('hidden');
+    expect(marks.querySelectorAll('[data-hole-mark]')).toHaveLength(18);
+    expect(foot.style.padding).toBe('6px 16px 0px');
+    expect(foot.style.fontSize).toBe('10px');
+    expect(reserve.children).toHaveLength(3);
+  });
+
+  it('nine holes hold nine tiles and no OUT/IN line; a rare-hole round holds the mark row; nothing is held without a plot to come', () => {
+    const nine = body({ plotReserve: { holes: 9, feat: true } }).querySelector('[data-feed-round-plot-reserve]') as HTMLElement;
+    expect(nine.querySelectorAll('[data-hole-mark]')).toHaveLength(9);
+    expect((nine.firstElementChild as HTMLElement).style.height).toBe('12px');
+    expect((nine.firstElementChild as HTMLElement).style.marginBottom).toBe('4px');
+    expect(nine.children).toHaveLength(3);
+    expect(body({ plotReserve: null }).querySelector('[data-feed-round-plot-reserve]')).toBeNull();
+    expect(body({ pending: true, plotReserve: { holes: 18, feat: false }, showPlot: false }).querySelector('[data-feed-round-plot-reserve]')).toBeNull();
+  });
+
+  it('what is held follows the round: unknown round, shape on its way, or no plot at all', () => {
+    const holes = (n: number) => Array.from({ length: n }, (_, i) => ({ holeNo: i + 1, par: 4, gross: 5 }));
+    const round = (over: Partial<PostRound>) => ({ whsScoreId: 's', courseHandicap: 12, eagles: 0, albatrosses: 0, holesInOne: 0, holeShape: holes(18), ...over }) as unknown as PostRound;
+    expect(roundPlotReserve(null, true, undefined)).toEqual({ holes: 18, feat: false });
+    expect(roundPlotReserve(null, false, undefined)).toBeNull();
+    expect(roundPlotReserve(round({}), false, undefined)).toEqual({ holes: 18, feat: false });
+    expect(roundPlotReserve(round({ holeShape: holes(9) as never, eagles: 1 }), false, undefined)).toEqual({ holes: 9, feat: true });
+    expect(roundPlotReserve(round({ courseHandicap: null }), false, undefined)).toBeNull();
+    expect(roundPlotReserve(round({ holeShape: null }), false, undefined)).toBeNull();
+    expect(roundPlotReserve(round({}), false, null)).toBeNull();
+    expect(roundPlotReserve(round({}), false, {})).toBeNull();
+  });
+});
+
+describe('Brief 254 §2.2 — a painted card is removed only out of view', () => {
+  const posts = ['a', 'b', 'c'].map((id) => ({ id }));
+  const VIEW = { top: 0, bottom: 800 };
+
+  it('before first paint the removal is immediate, as now', () => {
+    const state = newStableDropState();
+    applyStableDrops(posts, new Set(), false, state);
+    expect(applyStableDrops(posts, new Set(['b']), false, state).map((p) => p.id)).toEqual(['a', 'c']);
+    expect(state.held.size).toBe(0);
+  });
+
+  it('after first paint a card marked in view stays, and goes once it is out of view', () => {
+    const state = newStableDropState();
+    applyStableDrops(posts, new Set(), true, state);
+    expect(applyStableDrops(posts, new Set(['b']), true, state).map((p) => p.id)).toEqual(['a', 'b', 'c']);
+    expect([...state.held]).toEqual(['b']);
+    const rects: Record<string, { top: number; bottom: number }> = { b: { top: 300, bottom: 900 } };
+    const inView = (id: string) => !isOutsideViewport(rects[id], VIEW);
+    expect(releaseHeld(state, inView)).toEqual([]);
+    expect(applyStableDrops(posts, new Set(['b']), true, state).map((p) => p.id)).toEqual(['a', 'b', 'c']);
+    rects.b = { top: 799, bottom: 1400 };
+    expect(releaseHeld(state, inView)).toEqual([]);
+    rects.b = { top: 800, bottom: 1400 };
+    expect(releaseHeld(state, inView)).toEqual(['b']);
+    expect(applyStableDrops(posts, new Set(['b']), true, state).map((p) => p.id)).toEqual(['a', 'c']);
+  });
+
+  it('a card above the viewport is out of view too, and a removal is final', () => {
+    const state = newStableDropState();
+    applyStableDrops(posts, new Set(), true, state);
+    applyStableDrops(posts, new Set(['a']), true, state);
+    expect(releaseHeld(state, () => !isOutsideViewport({ top: -700, bottom: 0 }, VIEW))).toEqual(['a']);
+    // The rules stop asking (a later page puts the round chain back in flight): the card does not come back.
+    expect(applyStableDrops(posts, new Set(), true, state).map((p) => p.id)).toEqual(['b', 'c']);
+  });
+
+  it('a post that never rendered (a later page) is removed at once after first paint', () => {
+    const state = newStableDropState();
+    applyStableDrops(posts, new Set(), true, state);
+    const more = [...posts, { id: 'd' }, { id: 'e' }];
+    expect(applyStableDrops(more, new Set(['d']), true, state).map((p) => p.id)).toEqual(['a', 'b', 'c', 'e']);
+    expect(state.held.size).toBe(0);
+  });
+
+  it('a late round row or detailed layout reshapes a painted card only out of sight', () => {
+    const post = { caption: '', mediaItems: [{ type: 'image' }] } as never;
+    const none = { golf: null, video: null };
+    expect(cardShapeKey(post, none)).toBe(cardShapeKey(post, { golf: { roundScoreId: null } as never, video: null }));
+    expect(cardShapeKey(post, none)).not.toBe(cardShapeKey(post, { golf: { roundScoreId: 's1' } as never, video: null }));
+    expect(cardShapeKey(post, none)).not.toBe(cardShapeKey(post, { ...none, ten: true }));
+    expect(mayReshape({ top: 100, bottom: 700 }, 500, VIEW)).toBe(false);
+    expect(mayReshape({ top: 700, bottom: 1400 }, 800, VIEW)).toBe(true);
+    expect(mayReshape({ top: 700, bottom: 1400 }, 799, VIEW)).toBe(false);
+    expect(mayReshape({ top: 900, bottom: 1500 }, null, VIEW)).toBe(true);
+    expect(mayReshape({ top: 100, bottom: 700 }, null, VIEW)).toBe(false);
+  });
+});
+
+describe('Brief 254 §3 — later pages', () => {
+  it('before first paint every post is released; after it a new page waits for its enrichment', () => {
+    const { result, rerender } = renderHook(({ count, settled, painted }: { count: number; settled: boolean; painted: boolean }) => usePageRelease(count, settled, painted), { initialProps: { count: 60, settled: false, painted: false } });
+    expect(result.current).toBe(60);
+    rerender({ count: 60, settled: true, painted: true });
+    expect(result.current).toBe(60);
+    rerender({ count: 120, settled: false, painted: true });
+    expect(result.current).toBe(60);
+    rerender({ count: 120, settled: true, painted: true });
+    expect(result.current).toBe(120);
+  });
+
+  it('a page whose enrichment never settles is released at the cap', () => {
+    const { result, rerender } = renderHook(({ count, settled }: { count: number; settled: boolean }) => usePageRelease(count, settled, true), { initialProps: { count: 60, settled: true } });
+    rerender({ count: 120, settled: false });
+    act(() => { vi.advanceTimersByTime(FIRST_PAINT_CAP_MS - 1); });
+    expect(result.current).toBe(60);
+    act(() => { vi.advanceTimersByTime(1); });
+    expect(result.current).toBe(120);
+  });
+
+  it('what an earlier page\'s read returned stays while the next page\'s read runs', () => {
+    const first = new Map([['p1', 'row']]);
+    const { result, rerender } = renderHook(({ map, settled, ids }: { map: Map<string, string> | null; settled: boolean; ids: string[] }) => useAccumulatedMap(map, settled, ids, 'viewer'), { initialProps: { map: first as Map<string, string> | null, settled: true, ids: ['p1', 'p2'] } });
+    expect(result.current.map.get('p1')).toBe('row');
+    expect([...result.current.known].sort()).toEqual(['p1', 'p2']);
+    rerender({ map: null, settled: false, ids: ['p1', 'p2', 'p3'] });
+    expect(result.current.map.get('p1')).toBe('row');
+    expect(result.current.known.has('p3')).toBe(false);
+    rerender({ map: new Map([['p3', 'new']]), settled: true, ids: ['p1', 'p2', 'p3'] });
+    expect(result.current.map.get('p3')).toBe('new');
+    // A settled read that covered p1 and did not return it removes it.
+    expect(result.current.map.has('p1')).toBe(false);
+  });
+});
+
+describe('Brief 254 §2.6 — in-feed rails', () => {
+  it('while loading a block of the rail\'s measured height stands in, and the rail replaces it', () => {
+    expect(FOLLOW_RAIL_RESERVE_PX).toBe(400.25);
+    const rail = <div data-rail>rail</div>;
+    const view = render(<SettledSlot state="loading" reserve={FOLLOW_RAIL_RESERVE_PX}>{null}</SettledSlot>);
+    const block = view.container.querySelector('[data-settled-slot-reserve]') as HTMLElement;
+    expect(block.style.height).toBe('400.25px');
+    view.rerender(<SettledSlot state="ready" reserve={FOLLOW_RAIL_RESERVE_PX}>{rail}</SettledSlot>);
+    expect(view.container.querySelector('[data-settled-slot-reserve]')).toBeNull();
+    expect((view.container.querySelector('[data-rail]')!.parentElement as HTMLElement).style.display).toBe('');
+  });
+
+  it('a rail mounted with its data draws at once, and one with no data draws nothing', () => {
+    const ready = render(<SettledSlot state="ready" reserve={100}><div data-rail /></SettledSlot>);
+    expect(ready.container.querySelector('[data-settled-slot]')!.getAttribute('data-settled-slot')).toBe('content');
+    const empty = render(<SettledSlot state="empty" reserve={100}>{null}</SettledSlot>);
+    expect(empty.container.querySelector('[data-settled-slot-reserve]')).toBeNull();
+  });
+
+  it('only the Clubhouse asks the rails to hold their space', () => {
+    const club = src('src/pages/Clubhouse.tsx');
+    expect(club).toContain('<WhoToFollowRail slot={slot} reserve />');
+    expect(club).toContain('<KindRail kind={kind} reserve />');
+    expect(club).toContain('<TourSlot settle visit={tourSlotVisit}');
+  });
+});
+
+describe('Brief 254 §5 — housekeeping', () => {
+  it('the Brief 253 screenshot extras are gone', () => {
+    expect(fs.existsSync(path.resolve(process.cwd(), 'src/test/fixtures/brief253Shots.tsx'))).toBe(false);
+    expect(fs.existsSync(path.resolve(process.cwd(), 'src/test/brief253Shots.browser.py'))).toBe(false);
+  });
+
+  it('club media is read only with a session, and the function itself is untouched by this hook', async () => {
+    vi.useRealTimers();
+    session.invoke.mockResolvedValue({ data: { edges: [{ id: 'm1' }] }, error: null });
+    const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;
+    const out = renderHook(() => useClubMedia('club-1'), { wrapper });
+    await act(async () => { await Promise.resolve(); });
+    expect(session.invoke).not.toHaveBeenCalled();
+    expect(out.result.current.fetchStatus).toBe('idle');
+    session.user = { id: 'member-1' };
+    const signedIn = renderHook(() => useClubMedia('club-1'), { wrapper });
+    await vi.waitFor(() => expect(signedIn.result.current.data).toEqual([{ id: 'm1' }]));
+    expect(session.invoke).toHaveBeenCalledTimes(1);
+    expect(session.invoke).toHaveBeenCalledWith('get-club-media', { body: { clubId: 'club-1', limit: 30 } });
+    const hook = src('src/hooks/useClubMedia.ts');
+    expect(hook).toContain("queryKey: ['club-media', clubId, userId]");
+    expect(hook).toContain('enabled: !!clubId && !!userId');
+  });
+});
```

## src/test/fixtures/brief253Shots.tsx

```diff
diff --git a/src/test/fixtures/brief253Shots.tsx b/src/test/fixtures/brief253Shots.tsx
deleted file mode 100644
index b6f49e9573..0000000000
--- a/src/test/fixtures/brief253Shots.tsx
+++ /dev/null
@@ -1,24 +0,0 @@
-/** Browser-only screenshot fixture for Brief 253; not imported by the app or
- * registered as a route. The runner (src/test/brief253Shots.browser.py) serves
- * its entry document locally at 375px with a stand-in session and stubbed
- * reads. The screen is the app's own "What do you do?" step. */
-import React from 'react';
-import { createRoot } from 'react-dom/client';
-import { MemoryRouter, Route, Routes } from 'react-router-dom';
-import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
-import { BottomNavigationProvider } from '@/contexts/BottomNavigationContext';
-import BusinessCreate from '@/pages/BusinessCreate';
-import '@/index.css';
-
-createRoot(document.getElementById('root')!).render(
-  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
-    <MemoryRouter initialEntries={['/business/create']}>
-      <BottomNavigationProvider>
-      <Routes>
-        <Route path="/business/create" element={<BusinessCreate />} />
-        <Route path="*" element={<p data-left-flow>left the flow</p>} />
-      </Routes>
-      </BottomNavigationProvider>
-    </MemoryRouter>
-  </QueryClientProvider>,
-);
```

