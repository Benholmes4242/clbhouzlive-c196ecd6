/** Brief 215 §3: the ask sheet (mock group 2). One required role, no dates.
 * The database decides every refusal; this sheet only maps each one to its
 * line or closes. Opened from the course page, the club page and Settings.
 */
import { useEffect, useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { toast } from '@/lib/toast';
import { useProfilePersonWrite } from '@/features/business/profilePeople/hooks';
import { PROFILE_TITLE_MAX } from '@/features/business/profilePeople/rules';
import { askAgainDetail, proClubErrorCode, roleChipsFor, TOUR_ROLE_CHIP, type ClubProRequestResult } from './api';
import { askAgainDay } from './dates';
import './proClub.css';

export function askNote(businessName: string, courseShort?: string | null) {
  return `Anyone on ${businessName}'s team can approve it. Once they do, you show on the club page${courseShort ? ` and on ${courseShort}'s course page` : ''}, and your profile says where you're the pro. You get no access to the club's account, and you can remove yourself any time in Settings.`;
}

export function AskToBeListedSheet({ open, onClose, businessId, businessName, courseShort, proKind }: {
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
  const [line, setLine] = useState<{ text: string; failed: boolean } | null>(null);
  useEffect(() => { if (open) { setRole(tour ? TOUR_ROLE_CHIP : ''); setLine(null); } }, [open, tour, businessId]);
  const ready = role.trim().length > 0;
  const send = async () => {
    if (!ready || write.isPending) return;
    setLine(null);
    try {
      const result = await write.mutateAsync({ kind: 'ask', businessId, title: role }) as ClubProRequestResult | null;
      onClose();
      toast.success(result?.status === 'accepted' ? `You're on ${businessName}'s page` : `Request sent to ${businessName}`);
    } catch (error) {
      const code = proClubErrorCode(error);
      if (code === 'already_asked' || code === 'already_listed') { onClose(); return; }
      const day = code === 'ask_again_later' ? askAgainDay(askAgainDetail(error)) : '';
      setLine(day ? { text: `You can ask again from ${day}`, failed: false } : { text: "Couldn't send that. Try again.", failed: true });
    }
  };
  return <BottomSheet open={open} onClose={onClose} ariaLabelledBy="pc215-ask-title">
    <div className="pc215-sheet" data-pro-ask-sheet>
      <h2 id="pc215-ask-title">Ask to be listed</h2>
      <div className="pc215-sheet-sub">at {businessName}</div>
      <div className="pc215-label">Your role at the club</div>
      <input className="pc215-input" aria-label="Your role at the club" aria-invalid={line?.failed ? true : undefined} maxLength={PROFILE_TITLE_MAX} placeholder="e.g. Head Professional"
        value={role} onChange={event => { setRole(event.target.value); if (line?.failed) setLine(null); }} />
      {line && <p className="pc215-errl" role="alert" data-pro-ask-line={line.failed ? 'failed' : 'later'}>{line.text}</p>}
      <div className="pc215-chips">{chips.map(chip => <button type="button" key={chip} className="pc215-chip" aria-pressed={role === chip} onClick={() => setRole(chip)}>{chip}</button>)}</div>
      <p className="pc215-note">{askNote(businessName, courseShort)}</p>
      <button type="button" className="pc215-btn" data-solid="" disabled={!ready || write.isPending} onClick={() => void send()}>Send request</button>
    </div>
  </BottomSheet>;
}
