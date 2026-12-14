/**
 * Brief 191 — the Reviews page's paint, the signed-off mock's values. Where a
 * value is the analytical ramp's it is taken from there; the rest are the
 * mock's own and live only here, so the page and its parts declare no colours.
 */
import type { CSSProperties } from 'react';
import { A } from '@/features/courses/components/holes/analytical/tokens';

export const R = {
  ink: A.INK,
  body: A.BODY,
  mute: A.MUTE,
  dim: A.DIM,
  half: 'rgba(248,250,252,0.5)',
  text: 'rgba(248,250,252,0.78)',
  card: '#17171B',
  edge: 'rgba(255,255,255,0.08)',
  hair: 'rgba(255,255,255,0.06)',
  wash: 'rgba(255,255,255,0.05)',
  fill: 'rgba(255,255,255,0.07)',
  axis: 'rgba(255,255,255,0.14)',
  badge: 'rgba(255,255,255,0.16)',
  avgLine: 'rgba(248,250,252,0.55)',
  onInk: '#0B0B0D',
  up: '#34D399',
  danger: '#FF6B6B',
} as const;

export const CARD: CSSProperties = { margin: '12px 16px 0', background: R.card, border: `1px solid ${R.edge}`, borderRadius: 18, padding: 16 };
export const REVIEW_CARD: CSSProperties = { ...CARD, borderRadius: 16, padding: 14 };
export const KICKER: CSSProperties = {
  display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em',
  textTransform: 'uppercase', lineHeight: 1, color: R.ink,
};
export const KICKER_RIGHT: CSSProperties = { color: R.dim, letterSpacing: '0.12em' };
export const CARD_LINE: CSSProperties = {
  margin: '14px 0 0', paddingTop: 12, borderTop: `1px solid ${R.hair}`, fontSize: 12.5, lineHeight: 1.45, color: R.body,
};
export const NUM: CSSProperties = { fontVariantNumeric: 'tabular-nums' };
