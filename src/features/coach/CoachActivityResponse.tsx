/** Brief 108: settled feedback appears only after the server accepts an answer. */
import { useState } from 'react';
import type { CoachTarget } from './contracts';
import { CoachRequestActions } from './CoachSheets';
export function CoachActivityResponse({ status, linkId, viewerId, coachId, dates = false, periods = false, quiet = false, start, name, coachTarget, errorSide }: { start?: string; name?: string; coachTarget?: CoachTarget; errorSide?: 'coach' | 'confirm'; quiet?: boolean; status?: string; linkId?: string; viewerId?: string; coachId?: string; dates?: boolean; periods?: boolean }) {
  const [answered, setAnswered] = useState<string | null>(null);
  const settled = answered ?? status;
  /* Brief 121: a coach-proposed dates row already says "You confirmed." in its meta once the server settles it. */
  if (quiet && !answered && (status === 'confirmed' || status === 'declined')) return null;
  if (settled === 'confirmed' || settled === 'declined') return <div className="coach108-activity-meta" data-coach-answer>{settled === 'confirmed' ? 'You confirmed.' : 'You declined.'}</div>;
  if ((settled !== 'pending' && !(dates && settled == null)) || !linkId || !viewerId) return null;
  return <CoachRequestActions linkId={linkId} viewerId={viewerId} coachId={coachId} start={start} overlapName={name} coachTarget={coachTarget} errorSide={errorSide} outline onSettled={setAnswered} dates={dates} periods={periods && !dates} />;
}