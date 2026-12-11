/**
 * Brief 158 §7 — the Messages sheet header: title 20/700 -0.02em on the left,
 * a 32px #26262D close circle with X 16 INK_2 on the right, padding 8 16 14.
 */
import React from 'react';
import { X } from 'lucide-react';
import { MSG } from '@/features/messaging-dark/tokens';

export const MsgSheetHeader: React.FC<{ title: React.ReactNode; onClose: () => void; closeLabel?: string }> = ({ title, onClose, closeLabel = 'Close' }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '8px 16px 14px' }}>
    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', color: MSG.INK, minWidth: 0 }}>{title}</h2>
    <button
      type="button"
      aria-label={closeLabel}
      onClick={onClose}
      className="active:opacity-60"
      style={{ width: 32, height: 32, borderRadius: 16, border: 'none', background: '#26262D', color: MSG.INK_2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0 }}
    >
      <X size={16} />
    </button>
  </div>
);

export default MsgSheetHeader;
