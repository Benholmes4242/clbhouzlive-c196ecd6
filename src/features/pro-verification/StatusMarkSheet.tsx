/** Brief 241 — the existing status sheet, opened from a plate beside a name.
 * Mounted only while open. The full status is read here (get_member_status),
 * and the sheet takes its "yours" or "someone else" form from that read's
 * own flag. A read with no tier to show closes without drawing anything. */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMemberStatus } from '@/features/honours/useStatus';
import { StatusSheet } from '@/features/status/StatusSheet';
import { STATUS_NEXT_LINK, holdsTier } from '@/features/status/statusRules';
import { analyticsEvents } from '@/utils/analyticsEvents';

const firstNameOf = (name: string): string => {
  const text = name.trim();
  if (!text) return 'This golfer';
  if (text.includes(',')) { const after = text.split(',')[1]?.trim(); if (after) return after.split(' ')[0]; }
  return text.split(' ')[0];
};

export default function StatusMarkSheet({ userId, name, onClose }: { userId: string; name: string; onClose: () => void }) {
  const navigate = useNavigate();
  const status = useMemberStatus(userId);
  const held = holdsTier(status.data) ? status.data : null;
  const settledEmpty = !status.isLoading && !held;
  useEffect(() => { if (settledEmpty) onClose(); }, [settledEmpty, onClose]);
  useEffect(() => { if (held) void analyticsEvents.track('status_line_tap', { own: held.own === true, tier: held.tier, surface: 'name' }); }, [held?.tier, held?.own]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!held) return null;
  return <StatusSheet status={held} own={held.own === true} firstName={firstNameOf(name)} onClose={onClose}
    onNext={() => {
      void analyticsEvents.track('status_sheet_next_tap');
      onClose();
      navigate(STATUS_NEXT_LINK);
    }} />;
}
