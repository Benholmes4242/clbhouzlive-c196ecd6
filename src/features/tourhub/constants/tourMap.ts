import { NEAR_BLACK_CONTROL_SURFACE } from '@/lib/tokens/surfaces';
import {
  activeTourCodes, isRetiredOnlyPlayer, isRetiredTourJob, isRetiredTourName, retiredTourCodes, retiredTourSlug, withoutRetiredTours,
} from '../../../../supabase/functions/_shared/tourRetirement';

/** Brief 212: retirement has ONE owner, the shared rule re-exported here. No
 *  retired tour is named in this registry or on any surface. */
export { activeTourCodes, isRetiredOnlyPlayer, isRetiredTourJob, retiredTourCodes, retiredTourSlug, withoutRetiredTours };

/**
 * tourMap — central source of truth for tour metadata.
 *
 * Keyed by DB code (as stored on `sr_tournaments.tour_code`). The DB casing
 * is a historical artifact (`pga` is lowercase, others uppercase) — internal
 * logic uses these codes verbatim, but `pillCode` translates to clean uppercase
 * display codes for user-facing TourPill rendering.
 *
 *   label     — full tour name (e.g. "DP World Tour")
 *   short     — short label for menus (e.g. "Champions")
 *   pillCode  — clean uppercase code shown inside TourPill (e.g. "DPWT")
 *   bg / fg   — TourPill colors (brand)
 */
export type TourCode = 'pga' | 'EURO' | 'LPGA' | 'CHAMP' | 'PGAD';

export interface TourMeta {
  /** TEMPORARY with the string index below: read by one stale check only. */
  retired?: boolean;
  label: string;
  short: string;
  pillCode: string;
  bg: string;
  fg: string;
}

/* TEMPORARY (Brief 212): the string index only keeps two existing checks that
 * still read a removed entry compiling until Ben approves their replacement;
 * it adds no tour. Tighten back to Record<TourCode, TourMeta> afterwards. */
export const TOUR_MAP: Record<TourCode, TourMeta> & Record<string, TourMeta> = {
  pga: {
    label: 'PGA Tour',
    short: 'PGA Tour',
    pillCode: 'PGA Tour',
    bg: '#003C80',
    fg: '#FFFFFF',
  },
  EURO: {
    label: 'DP World Tour',
    short: 'DP World Tour',
    pillCode: 'DP World Tour',
    bg: NEAR_BLACK_CONTROL_SURFACE,
    fg: '#FFFFFF',
  },
  LPGA: {
    label: 'LPGA Tour',
    short: 'LPGA',
    pillCode: 'LPGA Tour',
    bg: '#00518A',
    fg: '#FFFFFF',
  },
  CHAMP: {
    label: 'Champions Tour',
    short: 'Champions',
    pillCode: 'Champions Tour',
    bg: '#C5A561',
    fg: '#000000',
  },
  PGAD: {
    label: 'Korn Ferry Tour',
    short: 'Korn Ferry',
    pillCode: 'Korn Ferry Tour',
    bg: '#1E7F4D',
    fg: '#FFFFFF',
  },
};

/** The tours the app shows. Retirement is asked of the shared rule, never listed here. */
export const TOUR_SLUGS = ['pga', 'lpga', 'euro', 'pgad', 'champ'] as const;
export type RegistryTourSlug = typeof TOUR_SLUGS[number];
const SLUG_CODE: Record<RegistryTourSlug, TourCode> = { pga: 'pga', lpga: 'LPGA', euro: 'EURO', pgad: 'PGAD', champ: 'CHAMP' };
export function isRetiredTour(value: string | null | undefined): boolean {
  return isRetiredTourName(value);
}
export function isActiveTour(value: string): boolean {
  return (TOUR_SLUGS as readonly string[]).includes(value) && !isRetiredTour(value);
}
export const ACTIVE_TOUR_SLUGS = TOUR_SLUGS.filter(isActiveTour);
export function activeTourList<T extends string>(values: readonly T[]): T[] {
  return values.filter(value => !isRetiredTour(value));
}
export const REGISTRY_TOUR_DISPLAY = Object.fromEntries(TOUR_SLUGS.map(slug => [slug, TOUR_MAP[SLUG_CODE[slug]].short]));

/** Lookup helper — never throws; returns undefined if code is unknown. */
export function getTourMeta(code: string | null | undefined): TourMeta | undefined {
  if (!code) return undefined;
  return TOUR_MAP[code as TourCode];
}

/** Convenience — returns label or the raw code as fallback. */
export function getTourLabel(code: string | null | undefined): string {
  return getTourMeta(code)?.label ?? code ?? 'Tour';
}

/** Convenience — returns short label or the raw code. */
export function getTourShort(code: string | null | undefined): string {
  return getTourMeta(code)?.short ?? code ?? 'Tour';
}
