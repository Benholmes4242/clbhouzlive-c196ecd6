/**
 * Brief 95: the canonical connect CTA style and decline control, shared by
 * EmptyStateScreen (which re-exports them) and ConnectGlance, so the glance
 * renders them statically without pulling the screen or its tourhub tree.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { FONT } from './designTokens';

export const SOFT_INK = '#F3F5F7';
export const GROUND = '#0A0A0C';
export const QUIET = '#9AA3AF';

const DeclineText: React.FC = () => {
  const { t } = useTranslation('handicap');
  return <>{t('whsConnect.intro.decline')}</>;
};

export const primaryCtaStyle: React.CSSProperties = {
  width: '100%',
  height: 56,
  borderRadius: 16,
  border: 'none',
  background: SOFT_INK,
  color: GROUND,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: FONT,
  fontSize: 17,
  fontWeight: 700,
  cursor: 'pointer',
};

export const declineButtonStyle: React.CSSProperties = { height: 36, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', fontFamily: FONT, fontSize: 11.5, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: QUIET, cursor: 'pointer' };

export const DeclineButton: React.FC<{ onClick: () => void; style?: React.CSSProperties; disabled?: boolean }> = ({ onClick, style, disabled }) => (
  <button type="button" disabled={disabled} onClick={onClick} style={{ ...declineButtonStyle, ...style }}>
    <DeclineText />
  </button>
);

