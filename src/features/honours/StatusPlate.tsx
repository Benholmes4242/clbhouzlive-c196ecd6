/** Brief 227 §2 — the status plate: the dark plate with the tier's rim and
 *  foil. Its own component; the PRO/AM plate is never changed for it. */
import React from 'react';
import { statusKind, statusPct } from '@/features/status/statusRules';
import type { StatusTier } from './statusTypes';
import './statusPlate.css';

export const StatusPlate: React.FC<{ tier: StatusTier; pct?: string | null; size?: 'small' | 'large' | 'big'; dim?: boolean }> = ({ tier, pct, size = 'small', dim = false }) => (
  <span className="st-plate" data-status-plate={tier} data-kind={statusKind(tier)} data-size={size} data-dim={dim ? 'true' : undefined} aria-hidden="true">
    <span className="st-foil">{statusPct(tier, pct)}</span>
  </span>
);

export default StatusPlate;
