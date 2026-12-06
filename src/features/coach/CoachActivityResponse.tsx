/** Brief 108: settled feedback appears only after the server accepts an answer. */
import { useState } from 'react';
import { CoachRequestActions } from './CoachSheets';
export function CoachActivityResponse({ status, linkId, viewerId, coachId, dates = false, periods = false }: { status?: string; linkId?: string; viewerId?: string; coachId?: string; dates?: boolean; periods?: boolean }) {
  const [answered, setAnswered] = useState<string | null>(null);
  const settled = answered ?? status;
  if (settled === 'confirmed' || settled === 'declined') return <div className="coach108-activity-meta" data-coach-answer>{settled === 'confirmed' ? 'You confirmed.' : 'You declined.'}</div>;
  if ((settled !== 'pending' && !(dates && settled == null)) || !linkId || !viewerId) return null;
  return <CoachRequestActions linkId={linkId} viewerId={viewerId} coachId={coachId} outline onSettled={setAnswered} dates={dates} periods={periods && !dates} />;
}