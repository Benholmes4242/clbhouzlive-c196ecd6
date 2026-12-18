// Shared sheet chrome. Bottom sheet with hairline grabber, 17/800 title.
// Aligned to messaging-v2 sheet polish.

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { useTranslation } from 'react-i18next';
import { Z } from '@/config/zIndex';
import { CT } from '@/features/_shared/composerTokens';
import { SECTION_TITLE as TITLE } from '@/lib/tokens/type';
import { SHEET_CANVAS, SHEET_EDGE } from '@/lib/tokens/surfaces';

interface Props {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  fullHeight?: boolean;
  /** Fixed height (e.g. '75dvh'). Sheet won't grow/shrink with content. */
  fixedHeight?: string;
  /** Extra bottom padding on the backdrop; lifts the sheet above the iOS keyboard. */
  bottomOffset?: number;
  /** Opt-in entry-sheet material/geometry; default composer sheets unchanged. */
  surfaceClassName?: string;
  /** Brief 220, opt-in: the sheet's top sits this many px below the screen top
   *  (full-height sheet). Default sheets keep their capped heights. */
  topInset?: number;
  /** Brief 220, opt-in: a downward swipe that starts outside a
   *  [data-sheet-no-swipe] region closes the sheet. */
  swipeDownToClose?: boolean;
  /** Brief 220, opt-in: the dim behind the sheet. */
  backdrop?: string;
}

/** A downward swipe closes: 72px or more, and more down than across. */
export const SHEET_SWIPE_CLOSE_PX = 72;

export default function BottomSheet({ open, title, onClose, children, fullHeight, fixedHeight, bottomOffset, surfaceClassName, topInset, swipeDownToClose, backdrop }: Props) {
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const { t } = useTranslation('common');

  /* BRIEF_SHEET_BACK_BEHAVIOUR §2 — THE SECOND PRIMITIVE.
     The post composer does not use ui/BottomSheet; it has its own sheet chrome
     (this file), which automatic registration in the shared primitive would
     have missed entirely. It registers with the SAME stack, so a composer
     stage sheet and a sheet opened over it pop in order. Reported as the one
     mounting pattern that defeated a single-primitive default.
     NOTE: this primitive still has no escape-key handling — backdrop tap and
     the X are its only dismiss paths. Back now joins them, unchanged. */
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const entry = pushSheetEntry(() => closeRef.current());
    return () => releaseSheetEntry(entry);
  }, [open]);

  if (!open) return null;

  /* BRIEF_CHOOSE_A_COURSE §B — THE HEAD IS ALWAYS BELOW THE STATUS BAR.
     This sheet's height was read straight from `fixedHeight` while the backdrop
     was ALSO padded by the keyboard height, so with the keyboard up a 60dvh
     sheet was pushed above the top of the screen and its title and close button
     rendered under the clock. The height is now capped to what is actually free
     between the safe-area inset and the keyboard, so the head stays put and the
     body scrolls beneath it. With no keyboard the cap is above every existing
     value, so closed-keyboard geometry is unchanged. */
  const headroom = `calc(100dvh - max(env(safe-area-inset-top, 0px), 47px) - 12px${bottomOffset ? ` - ${bottomOffset}px` : ''})`;
  const cap = (v: string) => `min(${v}, ${headroom})`;
  const inset = topInset != null ? `calc(100dvh - ${topInset}px${bottomOffset ? ` - ${bottomOffset}px` : ''})` : null;
  const swipeHandlers = swipeDownToClose ? {
    onPointerDown: (e: React.PointerEvent) => { swipe.current = (e.target as HTMLElement).closest?.('[data-sheet-no-swipe]') ? null : { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e: React.PointerEvent) => {
      const from = swipe.current; swipe.current = null;
      if (!from) return;
      const dy = e.clientY - from.y;
      if (dy >= SHEET_SWIPE_CLOSE_PX && dy > Math.abs(e.clientX - from.x)) onClose();
    },
    onPointerCancel: () => { swipe.current = null; },
  } : {};

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: Z.sheet ?? 12003,
        display: 'flex',
        alignItems: 'flex-end',
        background: backdrop ?? 'linear-gradient(to bottom, rgba(15,17,23,0.62) 0px, rgba(15,17,23,0.45) calc(env(safe-area-inset-top, 47px) + 8px), rgba(15,17,23,0.45) 100%)',
        paddingBottom: bottomOffset ? `${bottomOffset}px` : undefined,
        transition: 'padding-bottom 180ms cubic-bezier(.2,.8,.2,1)',
      }}
      data-sheet-backdrop=""
      onClick={onClose}
    >
      <div
        data-sheet-canon=""
        className={`post-v2-sheet ${surfaceClassName ?? ''}`}
        onClick={(e) => e.stopPropagation()}
        {...swipeHandlers}
        style={{
          width: '100%',
          maxHeight: inset ?? cap(fixedHeight ?? '85dvh'),
          height: inset ?? (fixedHeight ? cap(fixedHeight) : (fullHeight ? cap('85dvh') : 'auto')),
          background: SHEET_CANVAS,
          borderTop: `1px solid ${SHEET_EDGE}`,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 -8px 24px rgba(15,17,23,0.18)',
          paddingBottom: (fullHeight || fixedHeight || inset) ? undefined : 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div data-sheet-grab="" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0 4px' }}>
          <div style={{ width: 36, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.18)' }} />
        </div>
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px 12px' }}>
            <div className="pw128-sheet-title" style={{ ...TITLE, color: CT.ink }}>{title}</div>
            <button
              onClick={onClose}
              aria-label={t('action.close')}
              className="pw-close"
            >
              <X size={14} />
            </button>
          </div>
        )}
        <div style={{ flex: (fullHeight || fixedHeight || inset) ? 1 : '0 1 auto', overflow: 'auto', minHeight: 0 }}>{children}</div>
      </div>
    </div>
  );
}
