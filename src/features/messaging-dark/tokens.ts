/**
 * Brief 158 §1 — Messages' eleven named colours. Every hand-written colour in
 * src/pages/messaging-v2 reads from MSG.
 *
 * AMBER MEANS YOU, AND ONLY: your bubble glass, your head-to-head figure, your
 * score on a round you shared, your Playing off index, the ring on a reaction
 * you gave, the quote rule when you are quoted, and search matches.
 *
 * GLASS IS ALLOWED HERE (Brief 158 supersedes the old no-glass header): the
 * two bubble glasses are `.msg-glass-mine` / `.msg-glass-theirs` in
 * messages-dark.css. Size never drops below 11; weight never reaches 800.
 */

import type React from 'react';
import { AMBER_ON_MEDIA } from '@/lib/tokens/surfaces';

export const MSG = {
  /** The surface. */
  BLACK: '#0A0A0C',
  /** Names, message text, figures. */
  INK: '#F8FAFC',
  /** Previews, sender names in groups, record lines. */
  INK_2: '#A9B4C0',
  /** Times, dates, Seen, placeholders, labels. */
  INK_3: '#7A8591',
  /** Search, composer field, chips, sheet groups, menus. */
  RAISED: '#1E1E23',
  /** Round, course and head-to-head cards. */
  CARD: '#16161A',
  /** The 1px edge on cards. */
  EDGE: '#26262D',
  /** Row separator. */
  RULE: 'rgba(255,255,255,0.08)',
  /** YOU — see the header for the complete list of uses. */
  AMBER: '#F7931E',
  /** Amber on your own glass (quote rule/name in your bubble). */
  AMBER_SOFT: AMBER_ON_MEDIA,
  /** Not sent, failed photo, Block, Delete, Leave. */
  DANGER: '#F0616D',
  /** A destructive row armed for its second tap. */
  DANGER_ROW: '#2B1B1F',
} as const;

const FIGS: React.CSSProperties = { fontVariantNumeric: 'tabular-nums lining-nums' };

export const MT = {
  /** Screen title. */
  TITLE: {
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: MSG.INK,
  } as React.CSSProperties,

  /** Section eyebrow (shared-ground strip, compose groups). */
  EYEBROW: {
    // READ 11 floor.
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: MSG.INK_3,
  } as React.CSSProperties,

  /** Row name. */
  NAME: {
    fontSize: 15,
    fontWeight: 600,
    letterSpacing: '-0.011em',
    lineHeight: '18px',
  } as React.CSSProperties,

  /** Row preview — the entire reason a row exists (§2.1). */
  PREVIEW: {
    fontSize: 13,
    fontWeight: 500,
    letterSpacing: '-0.006em',
    lineHeight: '16px',
  } as React.CSSProperties,

  /** The context line: where and when you last played together (§2.3). */
  CONTEXT: {
    // READ 11 floor — a sentence about where and when you played.
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.01em',
    lineHeight: '13px',
    color: MSG.INK_3,
    ...FIGS,
  } as React.CSSProperties,

  /** Timestamp. */
  TIME: {
    // READ 11 floor — a word a member reads, not a coordinate.
    fontSize: 11,
    fontWeight: 600,
    lineHeight: '13px',
    color: MSG.INK_3,
    ...FIGS,
  } as React.CSSProperties,

  /** Unread count. WHITE, never amber (§2.2). */
  BADGE: {
    // READ 11 floor — an unread count is read, not plotted.
    fontSize: 11,
    fontWeight: 700,
    ...FIGS,
  } as React.CSSProperties,

  /** Bubble body. */
  BUBBLE: {
    fontSize: 14.5,
    fontWeight: 500,
    lineHeight: 1.38,
    letterSpacing: '-0.008em',
  } as React.CSSProperties,

  /** Shared-round card figure. The member's own score is AMBER. */
  SCORE: {
    fontSize: 19,
    fontWeight: 700,
    letterSpacing: '-0.03em',
    ...FIGS,
  } as React.CSSProperties,

  /** Smallest type on the surface. READ 11 — it captions scores in words. */
  MICRO: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: MSG.INK_3,
  } as React.CSSProperties,
} as const;

export { FIGS };
