/**
 * Brief 158 §5 — THE MESSAGE MENU. A long-press overlay: the pressed message
 * redrawn at its exact on-screen position and size (no scaling, no movement),
 * a reaction bar 10 above it and the action menu 10 below, each flipping when
 * there is no room. Both align to the message's side; theirs inset 36.
 * Delete needs two taps (DANGER_ROW "Tap again to delete" for 3 seconds).
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Reply, Copy, Pencil, Trash2, EyeOff, Flag, Plus, RotateCw, X, type LucideIcon } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { MSG } from '@/features/messaging-dark/tokens';
import { QUICK_REACTIONS, EMOJI_GRID, type MenuItem } from './threadRules';

export interface MenuRect { top: number; left: number; width: number; height: number }

interface Props {
  rect: MenuRect;
  isOutgoing: boolean;
  items: MenuItem[];
  /** Your current reactions on this message. */
  myEmoji: string[];
  /** The pressed message, redrawn above the overlay. */
  preview: React.ReactNode;
  onClose: () => void;
  onReact: (emoji: string) => void;
  onAction: (item: MenuItem) => void;
  /** Brief 159 §1g — no reaction bar on a sending or failed message. Default true. */
  showReactions?: boolean;
}

const BAR_H = 52;
const ROW_H = 48;
const GAP = 10;
const MENU_W = 230;

const ICONS: Record<MenuItem, LucideIcon> = {
  reply: Reply, copy: Copy, edit: Pencil, delete: Trash2, hide: EyeOff, report: Flag, retry: RotateCw, remove: X,
};

export const MessageActionsMenu: React.FC<Props> = ({ rect, isOutgoing, items, myEmoji, preview, onClose, onReact, onAction, showReactions = true }) => {
  const { t } = useTranslation('messaging');
  const [armed, setArmed] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = window.setTimeout(() => setArmed(false), 3000);
    return () => window.clearTimeout(id);
  }, [armed]);

  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
  const menuH = items.length * ROW_H;
  const barAbove = !showReactions || rect.top - GAP - BAR_H >= 8;
  const menuBelow = rect.top + rect.height + GAP + menuH <= vh - 8;
  const barTop = barAbove ? rect.top - GAP - BAR_H : rect.top + rect.height + GAP;
  let menuTop = menuBelow ? rect.top + rect.height + GAP : rect.top - GAP - menuH;
  if (!barAbove && menuBelow) menuTop = barTop + BAR_H + GAP;
  if (barAbove && !menuBelow) menuTop = Math.max(8, (showReactions ? barTop : rect.top) - GAP - menuH);
  const side: React.CSSProperties = isOutgoing ? { right: Math.max(12, vw - (rect.left + rect.width)) } : { left: Math.max(12, rect.left) };

  const labels: Record<MenuItem, string> = {
    reply: t('menu.reply', { defaultValue: 'Reply' }),
    copy: t('menu.copy', { defaultValue: 'Copy' }),
    edit: t('menu.edit', { defaultValue: 'Edit' }),
    delete: armed ? t('menu.tapToDelete', { defaultValue: 'Tap again to delete' }) : t('menu.delete', { defaultValue: 'Delete' }),
    hide: t('menu.hide', { defaultValue: 'Hide for me' }),
    report: t('menu.report', { defaultValue: 'Report' }),
    retry: t('menu.retry', { defaultValue: 'Retry' }),
    remove: t('menu.remove', { defaultValue: 'Remove' }),
  };

  const overlay = (
    <div data-testid="message-menu" style={{ position: 'fixed', inset: 0, zIndex: 1600 }}>
      <div
        data-testid="message-menu-scrim"
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,12,0.7)', WebkitBackdropFilter: 'blur(8px)', backdropFilter: 'blur(8px)' }}
      />
      <div style={{ position: 'absolute', top: rect.top, left: rect.left, width: rect.width, height: rect.height, pointerEvents: 'none' }}>
        {preview}
      </div>
      {showReactions ? <div
        role="toolbar"
        aria-label={t('menu.reactions', { defaultValue: 'Reactions' })}
        style={{ position: 'absolute', top: barTop, ...side, display: 'flex', gap: 2, padding: 6, borderRadius: 28, background: MSG.RAISED, border: `1px solid ${MSG.EDGE}` }}
      >
        {QUICK_REACTIONS.map((e) => (
          <button
            key={e}
            type="button"
            aria-label={e}
            aria-pressed={myEmoji.includes(e)}
            className="active:opacity-60"
            onClick={() => onReact(e)}
            style={{ width: 40, height: 40, borderRadius: 20, border: 'none', padding: 0, fontSize: 24, lineHeight: '40px', background: myEmoji.includes(e) ? '#33333B' : 'transparent' }}
          >
            {e}
          </button>
        ))}
        <button
          type="button"
          aria-label={t('menu.moreReactions', { defaultValue: 'More reactions' })}
          className="active:opacity-60"
          onClick={() => setGridOpen(true)}
          style={{ width: 40, height: 40, borderRadius: 20, border: 'none', padding: 0, background: '#26262D', color: MSG.INK_2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Plus size={20} />
        </button>
      </div> : null}
      <div
        role="menu"
        style={{ position: 'absolute', top: menuTop, ...side, width: MENU_W, background: MSG.RAISED, border: `1px solid ${MSG.EDGE}`, borderRadius: 16, overflow: 'hidden' }}
      >
        {items.map((item, i) => {
          const Icon = ICONS[item];
          const danger = item === 'delete' || item === 'remove';
          return (
            <button
              key={item}
              type="button"
              role="menuitem"
              data-menu-item={item}
              className="active:opacity-60"
              onClick={() => {
                if (item === 'delete' && !armed) { setArmed(true); return; }
                onAction(item);
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: 14, width: '100%', height: ROW_H, padding: '0 16px', border: 'none', textAlign: 'left',
                background: danger && armed ? MSG.DANGER_ROW : 'transparent',
                color: danger ? MSG.DANGER : MSG.INK, fontSize: 16, fontWeight: 500, position: 'relative',
              }}
            >
              {i > 0 ? <span aria-hidden style={{ position: 'absolute', top: 0, left: 50, right: 0, borderTop: `0.5px solid ${MSG.RULE}` }} /> : null}
              <Icon size={20} color={danger ? MSG.DANGER : MSG.INK_2} />
              <span>{labels[item]}</span>
            </button>
          );
        })}
      </div>
      <BottomSheet open={gridOpen} onClose={() => setGridOpen(false)} zIndexBase={1700}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4, padding: '8px 16px 32px' }}>
          {EMOJI_GRID.map((e) => (
            <button key={e} type="button" aria-label={e} className="active:opacity-60" onClick={() => { setGridOpen(false); onReact(e); }} style={{ height: 44, border: 'none', background: 'transparent', fontSize: 26, padding: 0 }}>
              {e}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay;
};

export default MessageActionsMenu;
