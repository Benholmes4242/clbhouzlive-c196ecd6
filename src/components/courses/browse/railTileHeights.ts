/** The Latest holes and Latest from the courses rails share one tile height
 * (Ben, 27 Oct 2026). LatestHolesSection re-exports these so existing imports
 * keep working; LatestCoursesSection imports them here to avoid a cycle through
 * the shell file. */
export const LATEST_HOLE_W = 220;
export const LATEST_HOLE_H = 293;

/** Brief 222 §1: Picked for you and every Further afield rail draw their cards at the
 * Latest holes height. Portrait media is the Latest holes card; landscape media
 * (isWideMedia on stored geometry) is a square of that height. */
export const PLAYED_CARD_H = LATEST_HOLE_H;
export const PLAYED_CARD_W = LATEST_HOLE_W;
export const PLAYED_CARD_W_WIDE = LATEST_HOLE_H;

/** What's been played widths use stored media geometry only, never loaded
 * image/poster dimensions, so photo loading cannot shift a rail. */
export const RAIL_TILE_W_WIDE = 252;
/** Landscape by stored geometry: both finite and > 0, width ≥ 95% of height. */
export function isWideMedia(width: number | null | undefined, height: number | null | undefined): boolean {
  return typeof width === 'number' && typeof height === 'number'
    && Number.isFinite(width) && Number.isFinite(height)
    && width > 0 && height > 0 && width >= height * 0.95;
}
export function railTileWidth(width: number | null | undefined, height: number | null | undefined): number {
  return isWideMedia(width, height) ? RAIL_TILE_W_WIDE : 156;
}

/** Latest holes rail gap; matches TILE_ROW_GAP and the region rails. */
export const LATEST_HOLE_GAP = 8;
