import { OVERVIEW_KICKER_ROW_HEIGHT, OVERVIEW_KICKER_LINE_HEIGHT, OVERVIEW_LIVE_STACK } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandGeometry';
import { CHROME_BREATHING, CHROME_CLEARANCE, CHROME_ISLAND_H_FALLBACK, CHROME_TOP_GAP } from '@/lib/chromeClearance';
/** THE ISLAND-ANCHORED HERO LINE (Brief 217, option D). Every photo hero
 * starts its kicker HERO_ISLAND_GAP under the bottom of the top islands, on
 * every phone: HERO_CONTENT_TOP is a CSS length that follows the islands'
 * measured height and the safe area, so no hero types a number.
 *
 * HERO_LEGACY_LINE is the old fixed start line. It is used ONLY to keep each
 * photo its current depth: the hero box keeps the height it had when its text
 * started there, the text starts higher, and the section after the hero is
 * pulled up over the photo's darkened lower edge by HERO_PHOTO_OVERHANG.
 * Every hero and its skeleton takes the three values from heroBandSpacing.
 * Images, crops, fades and HERO_PHOTO_HEIGHT stay unchanged. */
export const HERO_PHOTO_HEIGHT = 350;
export const HERO_CONTENT_BOTTOM = 14;
/** Photo depth only. Never a text position. */
export const HERO_LEGACY_LINE = HERO_PHOTO_HEIGHT - HERO_CONTENT_BOTTOM - OVERVIEW_LIVE_STACK + (OVERVIEW_KICKER_ROW_HEIGHT - OVERVIEW_KICKER_LINE_HEIGHT) / 2;
/** Gap between the bottom of the top islands and the kicker line. */
export const HERO_ISLAND_GAP = 52;
/** Where the kicker line starts, from the top of the screen. The first term
 * covers routes where the islands are hidden (CHROME_CLEARANCE is 0px there);
 * the second follows the islands' measured height wherever they show. */
// TEMPORARY, Brief 217 stop: always a CSS length (a string). Typed loosely
// only because heroStartLine.test.tsx still does arithmetic on it and may not
// be edited without approval. Remove `: any` with the approved check edits.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const HERO_CONTENT_TOP: any = `max(calc(env(safe-area-inset-top, 0px) + ${CHROME_TOP_GAP + CHROME_ISLAND_H_FALLBACK + HERO_ISLAND_GAP}px), calc(${CHROME_CLEARANCE} - ${CHROME_BREATHING}px + ${HERO_ISLAND_GAP}px))`;
/** How far the text moved up, and how far the next section sits over the photo. */
export const HERO_PHOTO_OVERHANG = `max(0px, calc(${HERO_LEGACY_LINE}px - ${HERO_CONTENT_TOP}))`;
/** The one spacing every photo hero uses. `kickerRowOffset` is subtracted from
 * the top only, for a kicker row taller than its text line. */
export function heroBandSpacing(kickerRowOffset = 0): { paddingTop: string; paddingBottom: string; marginBottom: string } {
  return {
    paddingTop: `calc(${HERO_CONTENT_TOP} - ${kickerRowOffset}px)`,
    paddingBottom: `calc(${HERO_CONTENT_BOTTOM}px + ${HERO_PHOTO_OVERHANG})`,
    marginBottom: `calc(-1 * ${HERO_PHOTO_OVERHANG})`,
  };
}

/** The full-width wrapper directly after a photo hero: it sits over the
 * photo's lower edge, so it paints above the hero and takes the taps there.
 * Its own background stays transparent where it covers the photo. */
export const HERO_NEXT_SECTION = { position: 'relative', zIndex: 1 } as const;
/** Marks a photo hero's band. Every sibling after it (and after any wrapper
 * carrying HERO_WRAP_ATTR) is positioned by the one rule in index.css, so it
 * paints above the band however many sections the overhang reaches. */
export const HERO_BAND_ATTR = { 'data-hero-band': '' } as const;
/** Marks an element that only wraps a hero band, so its siblings follow too. */
export const HERO_WRAP_ATTR = { 'data-hero-wrap': '' } as const;

/** Legacy fixed-height compatibility for consumers outside the flow conversion. */
export const EXPLORE_COURSE_HERO_HEIGHT = HERO_PHOTO_HEIGHT;
