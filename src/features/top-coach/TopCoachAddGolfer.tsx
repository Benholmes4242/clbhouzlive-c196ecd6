/** Brief 245 §7 — "Add a golfer" under the Top coach checklist opens the
 *  existing add-a-golfer sheet, on the coach module's own read and writes. */
import React from 'react';
import { AddGolferSheet } from '@/features/coach/AddGolferSheet';
import { useCoachGolfers } from '@/features/coach/hooks';

export const TopCoachAddGolfer: React.FC<{ coachUserId: string; onClose: () => void }> = ({ coachUserId, onClose }) => {
  const target = React.useMemo(() => ({ coachUserId }), [coachUserId]);
  const golfers = useCoachGolfers(target, coachUserId, true);
  return <AddGolferSheet target={target} viewerId={coachUserId} golfers={golfers.isSuccess && !golfers.isError ? golfers.data ?? null : null} onClose={onClose} />;
};

export default TopCoachAddGolfer;
