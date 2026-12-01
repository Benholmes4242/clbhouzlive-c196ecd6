/**
 * WHS connect flow - DARK surface tokens (BRIEF_SETTINGS_AND_MANAGE_DARK).
 * Values mirror the analytical ramp; chrome never drops below the 0.62 floor.
 * Presentation only. No business logic here.
 * ASCII only.
 */

import { MEMBER_PANEL, PAGE_CANVAS } from '@/lib/tokens/surfaces';
export const CANVAS = PAGE_CANVAS;
export const PANEL = MEMBER_PANEL;
export const BORDER = 'rgba(255,255,255,0.10)';
export const INK = '#F8FAFC';
export const MUTE = 'rgba(248,250,252,0.72)';
export const DIM = 'rgba(248,250,252,0.62)';
export const AMBER = '#F7931E';
export const GOOD = '#2FA35A';
/** Bespoke destructive red - NOT the under-par red. */
export const BAD = '#FF5A5A';
export const TRACK = 'rgba(255,255,255,0.08)';

export const FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/**
 * Connect-surface base. Matches the host page (ManagePageShell) and the notch
 * shield exactly, so there is no seam or bright strip under the header.
 */
export const SURFACE = PAGE_CANVAS;

/**
 * Amber wash. Runs edge to edge, sits behind the content, never a top bar.
 * CURRENTLY UNUSED: the done stage dropped it (BRIEF_CONNECT_DONE_CHROME), so
 * every connect stage paints SURFACE flat. Kept as a token, not deleted.
 * The intro dropped the wash when it became a chart screen (CE). The wash marks a moment; on every
 * screen it would be wallpaper and stop meaning anything. On a light canvas an amber radial read as a soft
 * consumer gradient and was cut; on near-black the same radial reads as
 * stadium light. It is the brand colour used as LIGHT, not as ink, so it does
 * not compete with amber's meaning elsewhere - the viewing member's own data.
 */
export const WASH =
  `radial-gradient(118% 56% at 50% -8%, rgba(247,147,30,0.30) 0%, rgba(247,147,30,0.10) 34%, rgba(247,147,30,0) 62%), ` +
  `radial-gradient(80% 40% at 88% 4%, rgba(255,205,140,0.14) 0%, transparent 58%), ` +
  `${SURFACE}`;

/** Every figure on this surface. */
export const NUM: React.CSSProperties = {
  fontVariantNumeric: 'tabular-nums lining-nums',
};

export const KICKER: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: INK,
};

export const LABEL: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.13em',
  textTransform: 'uppercase',
  color: DIM,
};

export const H1: React.CSSProperties = {
  fontSize: 23,
  fontWeight: 700,
  letterSpacing: '-0.02em',
  lineHeight: 1.13,
  color: INK,
  margin: 0,
};

export const H1_SUB: React.CSSProperties = {
  fontSize: 13.5,
  fontWeight: 400,
  lineHeight: 1.52,
  color: MUTE,
  margin: '10px 0 0',
};

export const ROW_TITLE: React.CSSProperties = {
  fontSize: 13.5,
  fontWeight: 700,
  color: INK,
};

export const ROW_SUB: React.CSSProperties = {
  fontSize: 11.5,
  fontWeight: 400,
  color: MUTE,
};

export const CAPTION: React.CSSProperties = {
  fontSize: 11.5,
  lineHeight: 1.52,
  color: MUTE,
};

/* ── DISPLAY SCALE (BRIEF_WHS_CONNECT_FLOW_CINEMATIC) ──────────────────────
   The flow is read at arm's length, one idea per screen, so the headline and
   the figure are the structure - not decoration inside a card. This scale
   governs HEADLINES AND FIGURES only (DISPLAY, DISPLAY_SM, HERO_FIG, LEAD) and
   is deliberately larger than the app scale. INPUTS are not part of it: every
   field in the flow takes the app field canon (lib/tokens/field.ts). */

/** Stage headline. Three lines maximum, always left aligned. */
export const DISPLAY: React.CSSProperties = {
  fontSize: 42,
  fontWeight: 700,
  letterSpacing: '-0.04em',
  lineHeight: 1.03,
  color: INK,
  margin: 0,
};

/** Stage headline where the copy runs longer (country, form, coming soon). */
export const DISPLAY_SM: React.CSSProperties = {
  fontSize: 38,
  fontWeight: 700,
  letterSpacing: '-0.038em',
  lineHeight: 1.06,
  color: INK,
  margin: 0,
};

/** The one figure that IS the screen. Tabular by construction. */
export const HERO_FIG: React.CSSProperties = {
  fontSize: 68,
  fontWeight: 700,
  letterSpacing: '-0.05em',
  lineHeight: 1,
  color: INK,
  fontVariantNumeric: 'tabular-nums lining-nums',
};

/** The sentence under a DISPLAY headline. */
export const LEAD: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 400,
  lineHeight: 1.5,
  color: MUTE,
};

/** Stage eyebrow, one per screen, above the headline. */
export const KICKER_LG: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  /* INK ON EVERY STAGE (BRIEF_COUNTRY_SCREEN_WAITLIST, replacing the amber
     rule). Amber on this flow now marks the MEMBER - the intro's chart and the
     member's own figures - so it can no longer also mark wayfinding chrome.
     One meaning per colour. Answered once, here in the token, for every stage:
     there is still no colour override on StageHead and there must not be one. */
  color: INK,
};

/** Syncing step not yet reached: ring and label. */
export const STEP_WAIT_RING = 'rgba(255,255,255,0.14)';
export const STEP_WAIT_INK = 'rgba(248,250,252,0.38)';

/** Names a value on the display surface. */
export const LABEL_LG: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: DIM,
};

/** Brief 77A: connect-flow band wash. Same value as PLAYERS_HERO_WASH (tourhub players front page). */
export const CONNECT_BAND_WASH = 'linear-gradient(180deg,#59606B 0%,#2A2D33 55%,#0A0A0C 100%)';
