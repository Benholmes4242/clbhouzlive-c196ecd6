/** Brief 227 §3 — the line under the name on a golfer's hero. Rendered only
 *  when a tier is held; the profile page owns the read and passes the status. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { MemberStatus, StatusTier } from '@/features/honours/statusTypes';
import { heroLineText } from './statusRules';
import './status.css';

export const StatusLine: React.FC<{ status: MemberStatus & { tier: StatusTier }; onOpen: () => void }> = ({ status, onOpen }) => (
  <Pressable as="button" className="st-line" innerClassName="st-line-in" innerStyle={{ display: 'flex' }}
    data-status-line={status.tier} aria-label={`${heroLineText(status)}. What this means`} onPress={onOpen}>
    <StatusPlate tier={status.tier} pct={status.pct} size="small" />
    <span className="st-line-text">{heroLineText(status)}</span>
    <span className="st-chev" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(248,250,252,0.42)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
    </span>
  </Pressable>
);

export default StatusLine;
