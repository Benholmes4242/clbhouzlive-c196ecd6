/** Brief 216 §4 (mock 7d to 7g): a pro on the club's team who has no job title
 * yet names their role, and one write saves it and shows their team row. Same
 * sheet and classes as AskToBeListedSheet. Their role on the team and their
 * access never change here; the database decides every refusal.
 */
import { useEffect, useRef, useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { toast } from '@/lib/toast';
import { useProfilePersonWrite } from '@/features/business/profilePeople/hooks';
import { roleChipsFor, TEAM_JOB_TITLE_MAX, TOUR_ROLE_CHIP } from './api';
import './proClub.css';

export const shownAsProToast = (businessName: string) => `You're now shown as ${businessName}'s pro`;

export function showNote(businessName: string, courseShort?: string | null) {
  return `You'll show in ${businessName}'s Team section${courseShort ? ` and on ${courseShort}'s course page` : ''}, and your profile will say where you're the pro. Your role on the team and your access don't change. You can hide yourself again on the team page.`;
}

export function ShowOnTeamSheet({ open, onClose, businessId, businessName, courseShort, proKind }: {
  open: boolean;
  onClose: () => void;
  businessId: string;
  businessName: string;
  /** The course in view, or the club's first course; absent drops that clause. */
  courseShort?: string | null;
  proKind: string | null | undefined;
}) {
  const write = useProfilePersonWrite();
  const tour = proKind === 'tour_pro';
  const chips = roleChipsFor(proKind);
  const [role, setRole] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => { if (open) { setRole(tour ? TOUR_ROLE_CHIP : ''); setFailed(false); } }, [open, tour, businessId]);
  const title = role.trim();
  /* A second tap lands before the pending state has rendered; the ref holds it. */
  const sending = useRef(false);
  const send = async () => {
    if (!title || sending.current) return;
    sending.current = true;
    setFailed(false);
    try {
      await write.mutateAsync({ kind: 'show', businessId, title });
      onClose();
      toast.success(shownAsProToast(businessName));
    } catch {
      setFailed(true);
    } finally {
      sending.current = false;
    }
  };
  return <BottomSheet open={open} onClose={onClose} ariaLabelledBy="pc216-show-title">
    <div className="pc215-sheet" data-pro-show-sheet>
      <h2 id="pc216-show-title">Show yourself on the team</h2>
      <div className="pc215-sheet-sub">at {businessName}</div>
      <div className="pc215-label">Your role at the club</div>
      <input className="pc215-input" aria-label="Your role at the club" aria-invalid={failed ? true : undefined} maxLength={TEAM_JOB_TITLE_MAX} placeholder="e.g. Head Professional"
        value={role} onChange={event => { setRole(event.target.value.slice(0, TEAM_JOB_TITLE_MAX)); if (failed) setFailed(false); }} />
      {failed && <p className="pc215-errl" role="alert" data-pro-show-line="failed">Couldn't save that. Try again.</p>}
      <div className="pc215-chips">{chips.map(chip => <button type="button" key={chip} className="pc215-chip" aria-pressed={role === chip} onClick={() => { setRole(chip); if (failed) setFailed(false); }}>{chip}</button>)}</div>
      <p className="pc215-note">{showNote(businessName, courseShort)}</p>
      <button type="button" className="pc215-btn" data-solid="" disabled={!title || write.isPending} onClick={() => void send()}>Show me on the team</button>
    </div>
  </BottomSheet>;
}
