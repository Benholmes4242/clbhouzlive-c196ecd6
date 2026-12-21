/** Brief 241 — the status plate beside a member's name, in the PRO label's
 * slot and at its height. The plate itself is the honours StatusPlate,
 * unchanged; this file adds only the tap target. Like ProLabel it is a span
 * with role=button (it often sits inside a tile that is already a button or
 * link) that stops the event, so the row behind it never opens, and it opens
 * the existing status sheet for that member. Order of marks is owned here:
 * a pro shows PRO only, an elite amateur AM only, anyone else their plate. */
import { lazy, Suspense, useState } from 'react';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { StatusTier } from '@/features/honours/statusTypes';
import { useAmateurMembers } from '@/features/amateur-ranking/useAmateurMembers';
import { useProMembers } from './useProMembers';
import { useStatusMembers } from './useStatusMembers';
import './status-mark.css';

const StatusMarkSheet = lazy(() => import('./StatusMarkSheet'));
const PCT: Record<StatusTier, string> = { top1: '1%', top5: '5%', top10: '10%' };
export const statusMarkLabel = (tier: StatusTier) => `Top ${PCT[tier]} on clbhouz, what this means`;

export function StatusMark({ tier, userId, name, size = 'small' }: { tier: StatusTier; userId: string; name?: string; size?: 'small' | 'large' }) {
  const [open, setOpen] = useState(false);
  const stopOnly = (event: { stopPropagation(): void }) => { event.stopPropagation(); };
  const show = (event: { preventDefault(): void; stopPropagation(): void }) => {
    event.preventDefault();
    event.stopPropagation();
    if (!open) setOpen(true);
  };
  return <>
    <span className="st-mark" data-status-mark={tier} data-size={size} data-open={open ? '' : undefined}
      role="button" tabIndex={0} aria-label={statusMarkLabel(tier)} aria-haspopup="dialog" aria-expanded={open}
      onPointerDown={stopOnly} onPointerUp={stopOnly} onTouchStart={stopOnly} onTouchEnd={stopOnly} onMouseDown={stopOnly} onMouseUp={stopOnly}
      onClick={show}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') show(event); }}>
      <StatusPlate tier={tier} size="small" />
    </span>
    {/* The sheet portals to <body>, but React still bubbles its events through
        this tree into the tile around the plate; this wrapper is the wall. */}
    {open && <span style={{ display: 'contents' }} onClick={stopOnly} onPointerDown={stopOnly} onPointerUp={stopOnly} onTouchStart={stopOnly} onTouchEnd={stopOnly} onMouseDown={stopOnly} onMouseUp={stopOnly} onKeyDown={stopOnly}>
      <Suspense fallback={null}><StatusMarkSheet userId={userId} name={name ?? ''} onClose={() => setOpen(false)} /></Suspense>
    </span>}
  </>;
}

/** The plate for a member id, or nothing: nothing for a pro or an elite
 * amateur, nothing while either of those reads is still out, nothing when
 * no tier is held or the status read failed. */
export function MemberStatusMark({ userId, name, size }: { userId?: string | null; name?: string; size?: 'small' | 'large' }) {
  const { members: pros, isLoading: proLoading } = useProMembers([userId]);
  const { members: amateurs, isLoading: amLoading } = useAmateurMembers([userId]);
  const { members: tiers } = useStatusMembers([userId]);
  if (!userId || proLoading || amLoading || pros.has(userId) || amateurs.has(userId)) return null;
  const tier = tiers.get(userId);
  return tier ? <StatusMark tier={tier} userId={userId} name={name} size={size} /> : null;
}
