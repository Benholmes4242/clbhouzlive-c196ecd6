/** Brief 108: settled feedback appears only after the server accepts an answer.
 * Brief 141: a golfer's dated request gets the coach's three answers; a coach's suggestion shows the golfer's index preview and toasts. */
import { useState } from 'react';
import { toast } from '@/lib/toast';
import type { CoachTarget } from './contracts';
import { CoachRequestActions, IndexPreview } from './CoachSheets';
import { CoachRequestAnswers, c141, golferSuggestionToast } from './coachSuggest141';
export function CoachActivityResponse({ status, linkId, viewerId, coachId, dates = false, periods = false, quiet = false, start, end, name, coachTarget, errorSide, golferName, golferId, suggested = false, answers = false }: { start?: string; end?: string; name?: string; coachTarget?: CoachTarget; errorSide?: 'coach' | 'confirm'; quiet?: boolean; status?: string; linkId?: string; viewerId?: string; coachId?: string; dates?: boolean; periods?: boolean; golferName?: string; golferId?: string; suggested?: boolean; answers?: boolean }) {
  const [answered, setAnswered] = useState<string | null>(null);
  const settled = answered ?? status;
  /* Brief 121: a coach-proposed dates row already says "You confirmed." in its meta once the server settles it. */
  if (quiet && !answered && (status === 'confirmed' || status === 'declined')) return null;
  if (settled === 'confirmed' || settled === 'declined') return <div className="coach108-activity-meta" data-coach-answer>{settled === 'confirmed' ? 'You confirmed.' : 'You declined.'}</div>;
  if ((settled !== 'pending' && !(dates && settled == null)) || !linkId || !viewerId) return null;
  if (answers) return <CoachRequestAnswers linkId={linkId} viewerId={viewerId} coachId={coachId} golferName={golferName ?? name ?? ''} golferId={golferId} asked={start} askedEnd={end} business={coachTarget?.kind === 'business'} onSettled={s => s !== 'suggested' ? setAnswered(s) : setAnswered('suggested')} />;
  if (suggested && start) return <><IndexPreview viewerId={viewerId} start={start} end={end ?? null} className="coach121-prev" /><CoachRequestActions linkId={linkId} viewerId={viewerId} coachId={coachId} start={start} overlapName={name} coachTarget={coachTarget} errorSide="confirm" periods confirmLabel={c141('confirmDates')} onSettled={s => { toast.success(golferSuggestionToast(s, name ?? '', start)); setAnswered(s); }} /></>;
  return <CoachRequestActions linkId={linkId} viewerId={viewerId} coachId={coachId} start={start} overlapName={name} coachTarget={coachTarget} errorSide={errorSide} outline onSettled={setAnswered} dates={dates} periods={periods && !dates} />;
}
