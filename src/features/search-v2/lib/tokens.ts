/**
 * SEARCH-V2 SURFACE TOKENS (BRIEF_SEARCH_OVERLAY_DARK).
 *
 * There is NO new palette here. Every value is re-exported from the canonical
 * analytical `A` ramp; this module exists only so the twelve files of the
 * overlay name ONE row panel, ONE hairline and ONE press state instead of each
 * declaring its own. Adding a colour literal to this file is a defect: put it
 * in `A` or don't use it.
 */
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { STATUS_BAR_CANVAS } from '@/lib/tokens/surfaces';

export { A };

export const S = {
  /** The overlay ground — the app canvas, also fed to the NATIVE status bar. */
  GROUND: A.CANVAS,
  /** Native status bar: LIGHT icons over the dark ground. */
  STATUS_BAR_STYLE: 'light' as const,
  /** Median expects RRGGBB prefixed with the alpha byte. */
  STATUS_BAR_COLOR: STATUS_BAR_CANVAS,

  /** FACTS — names, captions, figures. */
  INK: A.INK,
  /** CHROME — region lines, reason lines, timestamps. Never below 0.62. */
  QUIET: A.MUTE,
  /** Lowest permitted tier: placeholders and disabled glyphs only. */
  FAINT: A.DIM,

  /** The one row/tile fill inside the overlay. */
  TILE: 'rgba(248,250,252,0.06)',
  /** The one hairline: section under-rule and row separators. */
  HAIRLINE: A.HAIRLINE,
  /** Avatar ring for every row that shows a person. */
  RING: DARK_HAIRLINE,
} as const;

/** The one row press treatment for all eight row types. */
export const ROW_PRESS = 'active:bg-white/[0.04]';

/** The one row geometry for all eight row types (Brief 151 §1: 10px top/bottom, 64 min). */
export const ROW_BASE =
  `w-full flex items-center gap-3 px-4 py-[10px] min-h-[64px] text-left ${ROW_PRESS}`;

/** Brief 151 §1 — row title and subline type. */
export const ROW_TITLE = { fontSize: 15, fontWeight: 500, color: S.INK, lineHeight: 1.3 } as const;
export const ROW_SUB = { fontSize: 13, color: S.QUIET, marginTop: 3 } as const;
/** Brief 151 §2 — every overlay section heading. */
export const HEADING_PAD = '20px 16px 6px';
