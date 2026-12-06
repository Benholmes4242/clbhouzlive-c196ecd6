/** Brief 109: pro and business teams share the same action/removal sheet. The RPC owns ending the link and preserving historic totals; no local totals or notifications are written. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { toast } from '@/lib/toast';
import { coachDate, formatCoachChange, type CoachGolfer, type CoachReadTarget } from './contracts';
import { coachChangeTone, coachVoice } from './coaching108Rules';
import { removeCoachGolfer, useInvalidateCoachControls } from './requestHooks';
import { isMonth, rowStartLabel } from './coachPeriodRules';
import './coach.css';

export function CoachGolferSheet({ golfer, target, onClose }: { golfer: CoachGolfer; target: CoachReadTarget; onClose: () => void }) {
  const navigate = useNavigate(); const invalidate = useInvalidateCoachControls(target);
  const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false);
  const first = coachVoice(golfer.display_name).first;
  const linkId = typeof golfer.link_id === 'string' && golfer.link_id.trim() ? golfer.link_id : null;
  const remove = async () => {
    if (busy || !linkId) return; setBusy(true);
    try {
      const result = await removeCoachGolfer(linkId);
      if (!result) throw new Error('invalid_remove_response');
      onClose(); toast.success(`${first} removed from your golfers.`);
      await invalidate(golfer.user_id);
    } catch { toast.error('Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className="coach109-sheet" ariaLabelledBy="coach109-golfer-title"><div className="coach109-sheet-body" data-coach-golfer-sheet>
    {confirm ? <><h3 id="coach109-golfer-title">Remove {golfer.display_name} from your golfers?</h3><p>From today {first} stops counting towards your results. Their time with you so far stays in your totals, so results can’t be tidied up by removing someone.</p><p>{first} isn’t told. The “Coached by” line just disappears from their profile, and they can name you again later.</p><button type="button" className="coach109-remove" disabled={busy || !linkId} onClick={() => void remove()}>Remove</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Cancel</button></> : <>
      <div className="coach109-who"><span className="coach109-avatar">{golfer.profile_photo_url ? <img src={golfer.profile_photo_url} alt="" /> : getInitialsFromName(golfer.display_name)}</span><div><b id="coach109-golfer-title">{golfer.display_name}</b><span>Your golfer since {typeof golfer.period_set === 'boolean' && isMonth(golfer.started_at) ? rowStartLabel(golfer.started_at, golfer.period_set) : coachDate(golfer.started_at)}</span></div><em className={golfer.change == null ? 'coach108-next' : `coach-change-${coachChangeTone(golfer.change)}`}>{golfer.change == null ? 'Next round' : Math.abs(golfer.change) < .05 ? 'Level' : formatCoachChange(golfer.change)}</em></div>
      <button type="button" className="coach109-sheet-row" data-coach-golfer-view onClick={() => { onClose(); navigate(`/profile/${golfer.user_id}`); }}>View profile<span aria-hidden>›</span></button><button type="button" className="coach109-sheet-row" data-coach-golfer-remove disabled={!linkId} onClick={() => setConfirm(true)}>Remove from your golfers<span aria-hidden>›</span></button>
    </>}
  </div></BottomSheet>;
}