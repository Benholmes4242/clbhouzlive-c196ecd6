/**
 * Viewer fixes §3 — the collapsed "Last {n} rounds together" row in the
 * head-to-head card's foot. The thread owns the open state (collapsed every
 * time a thread opens); this row only toggles it. Press feedback is opacity.
 */
import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { MSG } from '@/features/messaging-dark/tokens';

const MUTE = MSG.INK_2;

export const RoundsTogetherToggle: React.FC<{ count: number; open: boolean; onToggle: () => void; controlsId?: string }> = ({ count, open, onToggle, controlsId }) => {
  const { t } = useTranslation('messaging');
  return (
    <button
      type="button"
      data-testid="rounds-together-toggle"
      aria-expanded={open}
      aria-controls={controlsId}
      onClick={onToggle}
      className="active:opacity-60"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        width: '100%', marginTop: 12, paddingTop: 10, paddingBottom: 0, paddingLeft: 0, paddingRight: 0,
        background: 'transparent', border: 'none', borderTop: `0.5px solid ${MSG.RULE}`,
        color: MUTE, fontSize: 12.5, fontWeight: 600, textAlign: 'left',
      }}
    >
      <span>{t('shared.lastNTogether', { count, defaultValue: `Last ${count} rounds together` })}</span>
      <ChevronDown size={16} aria-hidden style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease' }} />
    </button>
  );
};

export default RoundsTogetherToggle;
