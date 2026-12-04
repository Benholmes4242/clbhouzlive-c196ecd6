/**
 * HeadToHeadFace - the one 30x32 squircle face (34% radius, 2px canvas border,
 * cover photo or initials on the fallback gradient). Owned here so the
 * head-to-head entry row and the profile coach row (Brief 104) cannot drift.
 * Callers tag the element through `dataAttrs`.
 */
import React from 'react';
import { getInitialsFromName, getAvatarFallbackGradient } from '@/lib/avatarFallback';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { HH_INK } from './headToHeadRules';

export const HeadToHeadFace: React.FC<{ id: string; name: string | null; src: string | null; overlap?: boolean; dataAttrs?: Record<string, string> }> = ({ id, name, src, overlap, dataAttrs }) => (
  <span
    {...dataAttrs}
    style={{
      width: 30, height: 32, borderRadius: '34%', border: `2px solid ${A.CANVAS}`, marginLeft: overlap ? -8 : 0,
      overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: src ? 'rgba(255,255,255,0.06)' : getAvatarFallbackGradient(id), color: HH_INK, fontSize: 11, fontWeight: 700,
      boxSizing: 'border-box',
    }}
  >
    {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : name ? getInitialsFromName(name) : null}
  </span>
);

export default HeadToHeadFace;
