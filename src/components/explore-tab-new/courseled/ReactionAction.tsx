import React from 'react';
import { ReactionGlyph, CELEBRATE_GLYPH_SIZE, celebrateFigureSize, REACTED, type ReactionKind } from '@/lib/reactionKind';

import { A, FIGS, SANS } from './tokens';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';

/**
 * REACTION ACTION (BRIEF_DISCOVER_REACTIONS, section 2).
 *
 * Reuses the app's one reaction glyph — the solid thumbs-up from
 * reactionGlyph() — so members learn one vocabulary, not two. State is
 * carried by COLOUR only (BRIEF_ONE_REACTION_GLYPH).
 *
 *   not reacted   the solid shape in MUTE / white at 72% on photography
 *   reacted       the FILL weight in white via ReactionGlyph (FOUR_FIXES §2); idle is the regular outline
 *   count         beside the glyph, tabular, HIDDEN ENTIRELY at zero
 *   own content   the count alone, no tappable glyph
 *   signed out    not rendered at all (the caller passes readOnly=false only
 *                 when a viewer exists; `hidden` short-circuits everything)
 *
 * 44px tap target via padding, cancelled with a negative margin so the control
 * never disturbs the row or tile it sits in. Always stopPropagation so the
 * card's own tap never fires.
 */

const WHITE_72 = 'rgba(255,255,255,0.72)';

interface Props {
  count: number;
  reacted: boolean;
  onToggle: () => void;
  label: string;
  /** 'ink' = light row/panel; 'glass' = over photography. */
  tone?: 'ink' | 'glass';
  /** Own content: the count renders, the glyph is not tappable. */
  readOnly?: boolean;
  /** Missing target id, signed out, or table unavailable: render nothing. */
  hidden?: boolean;
  size?: number;
  figureSize?: number;
  /**
   * RESERVES THE COUNT COLUMN whether or not a count renders, so the GLYPH
   * itself lands on the same x on every row of a column — not just the slot's
   * right edge (BRIEF_STANDOUT_TILE_MARGIN §5b). Off by default: the friends
   * rail reads in a single row and must not gain the dead width.
   */
  reserveCount?: boolean;
  /** 'celebrate' on ROUNDS (larger size, celebrate copy), 'like' elsewhere; same glyph. See lib/reactionKind. */
  kind?: ReactionKind;
  /** ASYMMETRIC HIT AREA (BRIEF_WATCH_VIDEO_ROW_REACTIONS §3).
   *  'center' (default) keeps the symmetric 44px box every card footer
   *  uses. 'down' grows the box downward instead, for a control that sits
   *  on a meta line with tappable content directly above it: a centred box
   *  there reaches into the title and steals the card's own tap. */
  hitBias?: 'center' | 'down';
  /** OPT-IN (ReviewBottomSheet footer only): a laid-out 44px box (padding 0 8,
   *  gap 6, 13.5px/600 count) in the given colours instead of the zero-footprint
   *  hit area; reacted takes reactedColor. Unset keeps every other caller as is. */
  footerBox?: { color: string; reactedColor: string };
  /** Brief 64B: labelled story-card action; absent keeps all existing output unchanged. */
  cardLabel?: string;
}

export function ReactionAction({
  count,
  reacted,
  onToggle,
  label,
  tone = 'ink',
  readOnly = false,
  hidden = false,
  size: sizeProp,
  figureSize: figureSizeProp,
  reserveCount = false,
  kind = 'like',
  hitBias = 'center',
  footerBox,
  cardLabel,
}: Props) {
  if (hidden) return null;
  if (cardLabel !== undefined) {
    const content = <><Heart size={sizeProp ?? 18} aria-hidden fill={!readOnly && reacted ? 'currentColor' : 'none'} /><span>{cardLabel}{count > 0 ? ` · ${count}` : ''}</span></>;
    return readOnly ? <span className="st64-eng-action" aria-label={label} data-story-like-readonly>{content}</span>
      : <Button type="button" variant={null} size={null} className="st64-eng-action" aria-label={label} aria-pressed={reacted} data-story-like onClick={event => { event.stopPropagation(); event.preventDefault(); onToggle(); }}>{content}</Button>;
  }
  if (footerBox && !readOnly) {
    const c = reacted ? footerBox.reactedColor : footerBox.color;
    return (
      <span
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-pressed={reacted}
        data-footer-action="like"
        onClick={(ev: React.MouseEvent) => { ev.stopPropagation(); ev.preventDefault(); onToggle(); }}
        onKeyDown={(ev: React.KeyboardEvent) => {
          if (ev.key !== 'Enter' && ev.key !== ' ') return;
          ev.stopPropagation(); ev.preventDefault(); onToggle();
        }}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxSizing: 'border-box', height: 44, minWidth: 44, padding: '0 8px', gap: 6, color: c, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
      >
        <ReactionGlyph reacted={reacted} size={sizeProp ?? 19} color={c} />
        {count > 0 && <span style={{ ...FIGS, fontSize: 13.5, fontWeight: 600, lineHeight: 1, color: c }}>{count}</span>}
      </span>
    );
  }
  // DEFAULT stays 15 for every heart; a celebrate with no explicit size takes
  // the shared constant (lib/reactionKind) and its count scales with it.
  const celebrateDefault = kind === 'celebrate' && sizeProp == null;
  const size = sizeProp ?? (celebrateDefault ? CELEBRATE_GLYPH_SIZE : 15);
  const figureSize = figureSizeProp ?? (celebrateDefault ? celebrateFigureSize(size) : 11.5);
  // 44x44 minimum hit area: horizontal padding grows for small glyphs.
  const padX = Math.max(10, Math.ceil((44 - size) / 2));
  const padY = Math.max(13, Math.ceil((44 - size) / 2));

  const glass = tone === 'glass';
  const idle = glass ? WHITE_72 : A.MUTE;
  const countColor = reacted ? REACTED : glass ? WHITE_72 : A.MUTE;

  const figure =
    count > 0 || reserveCount ? (
      <span
        style={{
          ...FIGS,
          fontSize: figureSize,
          fontWeight: 700,
          color: countColor,
          lineHeight: 1,
          ...(reserveCount ? { minWidth: 13, textAlign: 'left' as const } : null),
        }}
      >
        {count > 0 ? count : ''}
      </span>
    ) : null;

  // OWN CONTENT — the same glyph/count treatment without a tappable wrapper.
  if (readOnly) {
    return (
      <span
        aria-label={label}
        style={{
          display: 'inline-flex',
         flexDirection: reserveCount ? 'row-reverse' : 'row',
          alignItems: 'center',
          gap: count > 0 ? 5 : 0,
          fontFamily: SANS,
        }}
      >
        <ReactionGlyph reacted={false} size={size} tone={glass ? 'media' : 'panel'} />
        {figure}
      </span>
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={reacted}
      onClick={(ev: React.MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();
        onToggle();
      }}
      onKeyDown={(ev: React.KeyboardEvent) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.stopPropagation();
        ev.preventDefault();
        onToggle();
      }}
      style={{
        display: 'inline-flex',
       flexDirection: reserveCount ? 'row-reverse' : 'row',
        alignItems: 'center',
        gap: count > 0 ? 5 : 0,
        fontFamily: SANS,
        cursor: 'pointer',
        // 44px tap target without a layout footprint.
        ...(hitBias === 'down'
          ? (() => {
              const padTop = 8;
              const padBottom = Math.max(44 - size - padTop, 13);
              return { padding: `${padTop}px 8px ${padBottom}px`, margin: `-${padTop}px 0 -${padBottom}px` };
            })()
          : { padding: `${padY}px ${padX}px`, margin: `-${padY}px -${padX}px` }),
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <ReactionGlyph reacted={reacted} size={size} tone={glass ? 'media' : 'panel'} />
      {figure}
    </span>
  );
}

/**
 * REACTION SLOT — the fixed-width trailing column every row in a section
 * reserves, whether or not it renders a control.
 *
 * Rows with the heart used to eat horizontal space that rows without it kept,
 * so figures went ragged down a card. The slot is always present: an empty one
 * renders nothing but still occupies its width, so the figure axis is identical
 * on every row.
 *
 * WIDTH: 34px — the 15px glyph + 4px gap + a reserved two-digit count at
 * 11.5px/700. The count may disappear, but the glyph axis never moves.
 */
export const REACTION_SLOT_W = 34;

export function ReactionSlot({ children }: { children?: React.ReactNode }) {
  return (
    <div
      style={{
        flexShrink: 0,
        width: REACTION_SLOT_W,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      {children}
    </div>
  );
}

export default ReactionAction;
