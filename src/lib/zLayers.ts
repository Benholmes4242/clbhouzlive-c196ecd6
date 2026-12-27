/**
 * Central z-index registry for full-viewport overlays.
 *
 * Keep every overlay's stacking value here. Do NOT hardcode a magic
 * z-index in an overlay component — import a constant from this file
 * so ordering stays reviewable in one place.
 *
 * Order (higher = on top):
 *   FS_OVERLAY_Z      fullscreen feed viewer (FullscreenFeedOverlay)
 *   MORE_SHEET_Z      more-options sheet opened FROM the viewer — above it
 *   REVIEW_SHEET_Z    read-review sheet opened FROM the viewer — above it
 *   MEDIA_PREVIEW_Z   read-only media viewer (MediaPreviewViewer) opened FROM a
 *                     sheet — must sit above every sheet listed here
 *   COMMENTS_SHEET_Z / LIKES_SHEET_Z — leaf sheets that sit ABOVE EVERY SHEET
 *                     (12100+), not just above the viewer; see their block below
 *
 * DIRECTION, NOT HIERARCHY: ranking follows "who opened whom". Everything the
 * feed viewer opens ranks above the feed viewer; anything a sheet opens ranks
 * above that sheet. Because the review sheet is opened BY the feed viewer and
 * itself opens MediaPreviewViewer, the sheet-vs-viewer relationship cannot be
 * inverted — the photo strip uses MEDIA_PREVIEW_Z instead.
 *
 * CLAIM RULE (BRIEF 20 D1, src/lib/overlayLayers.ts): the constants here are
 * FLOORS. An overlay claims a layer when it opens — z = max(floor, highest
 * claimed z + 10) — and releases it on close, so whatever opens last is on
 * top, whoever opened it. The review sheet re-claims (same instance) when its
 * REVIEW pill is tapped while it is already open beneath a lifted viewer.
 *
 * The +1 offsets on scrim vs panel are handled inside each overlay.
 *
 * INVARIANT — PORTAL TO BODY:
 *   Every overlay listed here MUST render through a portal to document.body.
 *   A z-index in this registry is meaningless for any overlay that renders
 *   in place, because an ancestor stacking context clamps it regardless of
 *   its value. If you add an overlay here, portal it.
 */


export const FS_OVERLAY_Z     = 200;   // FullscreenFeedOverlay root

/** Brief 259: GB&I collection passport, above app chrome and below sheets. */
export const TOP100_COLLECTION_Z = 1300;

/**
 * ABOVE EVERY SHEET (12100+). CommentsSheetV2 and LikesSheet are LEAF
 * overlays: both are opened FROM the fullscreen viewer (200), the review
 * card (REVIEW_SHEET_Z + 1 = 241) AND the scorecard card (Z.sheet = 12003),
 * and neither opens anything itself. A value that ranks correctly against
 * one host cannot rank correctly against all three — LIKES_SHEET_Z was 220,
 * chosen when the viewer was its only caller, and it has been rendering
 * BEHIND both cards ever since they started using LikedByRow.
 * These sit above Z.sheet (12003, src/config/zIndex.ts) deliberately.
 */
export const COMMENTS_SHEET_Z = 12100;  // CommentsSheetV2 (panel = +1)
export const LIKES_SHEET_Z    = 12110;  // LikesSheet     (panel = +1)

/**
 * The canonical viewer OPENED FROM A SHEET. FS_OVERLAY_Z (200) is the
 * value for the viewer opened from a feed or a page, where it is the
 * top surface. When a SHEET opens it, it must clear that sheet — and
 * the review sheet is at REVIEW_SHEET_Z + 1 (241) while the scorecard
 * card is at Z.sheet (12003), so no single constant serves both.
 * Passed per-open via fullscreenFeedStore.open({ zIndex }).
 * Above LIKES_SHEET_Z deliberately: a photo opened from a sheet also
 * clears a likers sheet left open behind it.
 */
export const VIEWER_ABOVE_SHEETS_Z = 12200;
export const MORE_SHEET_Z     = 230;   // MoreOptions sheet scrim (panel = +1)
export const REVIEW_SHEET_Z   = 240;   // ReviewBottomSheet scrim (panel = +1)
/** MediaPreviewViewer's own `z-[9999]` class. Mirrored here so the ordering is
 *  reviewable in one place; change both together. */
export const MEDIA_PREVIEW_Z  = 9999;  // MediaPreviewViewer (portals to body)

/**
 * Post composer (StageComposer, portalled to body by GlobalPostComposer).
 *
 * Sits above the fullscreen viewer and every bottom sheet because it is reached
 * FROM them (MoreOptionsDrawer at MORE_SHEET_Z opens it) — RANKING FOLLOWS WHO
 * OPENED WHOM. The value 12000 is unchanged from the previously hardcoded one;
 * it is registered here so the rest of the app can reason about it. All six of
 * StageComposer's root states share it and must never drift apart.
 */
export const POST_COMPOSER_Z  = 12000;

/** Brief 175: MediaPreviewViewer opened from a post wizard shot tile. Its usual
 *  floor (MEDIA_PREVIEW_Z) is below the composer, so the composer passes this
 *  one: above the composer and its media sheet (POST_COMPOSER_Z + 1). */
export const POST_COMPOSER_VIEWER_Z = POST_COMPOSER_Z + 2;

/** Brief 176: MediaPreviewViewer opened from a post confirmation tile. It sits
 *  above the confirmation's 12500 overlay (PostSuccessV2), which is itself above
 *  the composer, so a tapped shot is never painted under the page it came from. */
export const POST_OUTCOME_VIEWER_Z = 12501;

/** Wizard keyboard accessory, portalled to body; below sheet backdrop 12002. */
export const KEYBOARD_DONE_Z = POST_COMPOSER_Z + 1;

/**
 * BRIEF_DISCOVER_STICKY_FILTER_BAR G1.6 — Discover's sticky filter bar.
 *
 * IN-PAGE CHROME, NOT AN OVERLAY. It is deliberately the LOWEST entry here: it
 * must sit below the fixed app chrome (ShellSlot, z 29), below every bottom
 * sheet (Z.sheetBackdrop 12002 / Z.sheet 12003), below the board's filter panel
 * and the scorecard sheet (both bottom sheets), and below the fullscreen media
 * viewer (FS_OVERLAY_Z 200, portalled to body). Its only job is to out-rank the
 * page rows it scrolls over.
 */
export const DISCOVER_STICKY_FILTER_Z = 20;

/**
 * BRIEF_GALLERY_TO_WATCH S2 — Discover's fixed header + tab strip.
 *
 * WHY THIS EXISTS: the header shipped on Z.header (1000, src/config/zIndex.ts),
 * which sits ABOVE the portalled fullscreen viewer (FS_OVERLAY_Z 200) — so the
 * header and tab strip stayed painted over an open viewer. Nothing about the
 * viewer changed; the header's value overtook it. Discover's header is IN-PAGE
 * CHROME, not an overlay: it belongs just above ShellSlot (29) and above the
 * sticky filter bar (20), and BELOW every overlay registered here.
 *
 * Do not raise this above FS_OVERLAY_Z. If a future surface needs chrome above
 * the viewer, it is an overlay and gets its own entry.
 */
export const DISCOVER_HEADER_Z = 30;
