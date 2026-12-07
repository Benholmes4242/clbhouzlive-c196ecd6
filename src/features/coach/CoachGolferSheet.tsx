/** Brief 109: pro and business teams share the same action/removal sheet. The RPC owns ending the link and preserving historic totals; no local totals or notifications are written.
 * Brief 121: the coach proposes new dates (optional end); while any change waits, Change dates gives way to the waiting block. propose/cancel/respond are server-owned. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { formatHcp } from '@/lib/formatHcp';
import { toast } from '@/lib/toast';
import { coachDate, coachTargetParts, formatCoachChange, type CoachDateChange, type CoachGolfer, type CoachReadTarget } from './contracts';
import { coachChangeTone, coachVoice } from './coaching108Rules';
import { cancelCoachDates, proposeCoachDates, removeCoachGolfer, useInvalidateCoachControls } from './requestHooks';
import { coachErrorCode, coachErrorCopy, coachErrorNeedsRefresh, isMonth, latestMonth, monthLabel, rowStartLabel, startLabel, toMonth, wasLabel } from './coachPeriodRules';
import { c121, datesPhrase121, rich121, verbs121 } from './coach121Copy';
import { CoachPeriodPicker } from './CoachPeriodPicker';
import { CoachRequestActions, PeriodShell } from './CoachSheets';
import './coach.css';

const ix = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? formatHcp(v) : null;
const currentLabel = (g: CoachGolfer) => typeof g.period_set === 'boolean' && isMonth(g.started_at) ? startLabel(g.started_at, g.period_set) : coachDate(g.started_at);

/** Brief 121 "Which dates have you coached {First}?": PeriodShell and CoachPeriodPicker as AddGolferSheet uses them; no index preview for the coach. */
export function CoachDatesSheet({ golfer, linkId, business, onSent, onBack, onRefresh }: { golfer: CoachGolfer; linkId: string; business: boolean; onSent: () => void; onBack: () => void; onRefresh?: () => Promise<unknown> }) {
  const v = coachVoice(golfer.display_name); const vb = verbs121(v.he); const first = v.first;
  const now = new Date();
  const [start, setStart] = useState(() => { const m = isMonth(golfer.started_at) ? toMonth(golfer.started_at) : latestMonth(now); return m > latestMonth(now) ? latestMonth(now) : m < '2020-11-01' ? '2020-11-01' : m; });
  const [end, setEnd] = useState(latestMonth(now)); const [still, setStill] = useState(true);
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const send = async () => {
    if (busy) return; setBusy(true); setError(null);
    try {
      await proposeCoachDates(linkId, start, still ? null : end);
      toast.success(c121('sentToast', { first, period: datesPhrase121(start, still ? null : end) }));
      onSent();
    } catch (e) {
      const code = coachErrorCode(e);
      setError(coachErrorCopy(code, first, { side: 'coach', his: v.his, month: start }));
      if (coachErrorNeedsRefresh(code)) await onRefresh?.();
    } finally { setBusy(false); }
  };
  const His = v.his[0].toUpperCase() + v.his.slice(1);
  return <PeriodShell onClose={onBack} busy={busy} label="coach121-dates-title"><h3 id="coach121-dates-title">{c121('sheetTitle', { first })}</h3><p data-coach-dates-body>{rich121(c121('sheetBody', { first, he: v.he, his: v.his, ...vb, current: currentLabel(golfer) }))}</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={c121(business ? 'stillBusiness' : 'stillPro', { first })} startLabel={still ? 'Since' : 'From'} now={now} endNote={c121('endNote', { first, he: v.he, His, ...vb, start: monthLabel(start), end: monthLabel(end) })} />{error && <div className="coach113-err" data-coach-dates-error>{error}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-dates-send disabled={busy} onClick={() => void send()}>{c121('send', { first })}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onBack}>{c121('back')}</button></PeriodShell>;
}

export function CoachGolferSheet({ golfer, target, onClose, dateChange = null, viewerId }: { golfer: CoachGolfer; target: CoachReadTarget; onClose: () => void; dateChange?: CoachDateChange | null; viewerId?: string }) {
  const navigate = useNavigate(); const invalidate = useInvalidateCoachControls(target);
  const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [dates, setDates] = useState(false);
  const voice = coachVoice(golfer.display_name); const first = voice.first; const vb = verbs121(voice.he);
  const business = 'businessId' in target; const { id } = coachTargetParts(target);
  const linkId = typeof golfer.link_id === 'string' && golfer.link_id.trim() ? golfer.link_id : null;
  const remove = async () => {
    if (busy || !linkId) return; setBusy(true);
    try {
      const result = await removeCoachGolfer(linkId);
      if (!result) throw new Error('invalid_remove_response');
      onClose(); toast.success(`${first} removed from your golfers.`);
      await invalidate(golfer.user_id);
    } catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, first, { side: 'coach' })); if (coachErrorNeedsRefresh(code)) await invalidate(golfer.user_id); }
    finally { setBusy(false); }
  };
  const cancelChange = async () => {
    if (busy || !linkId) return; setBusy(true);
    try { await cancelCoachDates(linkId); await invalidate(golfer.user_id); }
    catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, first, { side: 'coach' })); if (coachErrorNeedsRefresh(code)) await invalidate(golfer.user_id); } finally { setBusy(false); }
  };
  if (dates && linkId) return <CoachDatesSheet golfer={golfer} linkId={linkId} business={business} onRefresh={() => invalidate(golfer.user_id)} onBack={() => setDates(false)} onSent={() => { onClose(); void invalidate(golfer.user_id); }} />;
  const coachWaiting = golfer.proposed_by === 'coach' && isMonth(golfer.proposed_start);
  const golferWaiting = !coachWaiting && (golfer.proposed_by === 'golfer' || !!dateChange);
  const proposedEnd = isMonth(golfer.proposed_end) ? golfer.proposed_end : null;
  const a = ix(dateChange?.start_index), b = ix(dateChange?.end_index);
  const waitingBlock = coachWaiting
    ? <div className="coach121-wait" data-coach-golfer-waiting="coach"><div className="coach121-kick">{c121('waitingFor', { first })}</div><p>{rich121(proposedEnd ? c121('coachSentEnd', { his: voice.his, he: voice.he, ...vb, start: monthLabel(golfer.proposed_start), end: monthLabel(proposedEnd) }) : c121('coachSentStart', { his: voice.his, he: voice.he, ...vb, month: monthLabel(golfer.proposed_start), current: currentLabel(golfer) }))}</p><button type="button" className="coach113-plain coach121-cancel" data-coach-cancel-change disabled={busy || !linkId} onClick={() => void cancelChange()}>{c121('cancelChange')}</button></div>
    : golferWaiting && dateChange ? <div className="coach121-wait" data-coach-golfer-waiting="golfer"><div className="coach121-kick">{c121('askedFirst', { first })}</div><p>{rich121(isMonth(dateChange.end) ? c121('golferAskedEnd', { first, start: monthLabel(dateChange.start), end: monthLabel(dateChange.end), was: wasLabel(dateChange.was_start) }) : c121('golferAskedStart', { first, him: voice.him, month: monthLabel(dateChange.start), was: wasLabel(dateChange.was_start) }))}{a && b ? ` ${c121(isMonth(dateChange.end) ? 'indexRange' : 'indexThenNow', { a, b })}` : ''}</p>{viewerId && <CoachRequestActions dates errorSide="coach" overlapName={first} start={dateChange.start} linkId={dateChange.link_id} viewerId={viewerId} coachId={id} onSettled={() => void invalidate(golfer.user_id)} />}</div>
    : null;
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className="coach109-sheet" ariaLabelledBy="coach109-golfer-title"><div className="coach109-sheet-body" data-coach-golfer-sheet>
    {confirm ? <><h3 id="coach109-golfer-title">Remove {golfer.display_name} from your golfers?</h3><p>From today {first} stops counting towards your results. Their time with you so far stays in your totals, so results can’t be tidied up by removing someone.</p><p>{first} isn’t told. The “Coached by” line just disappears from their profile, and they can name you again later.</p><button type="button" className="coach109-remove" disabled={busy || !linkId} onClick={() => void remove()}>Remove</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Cancel</button></> : <>
      <div className="coach109-who"><span className="coach109-avatar">{golfer.profile_photo_url ? <img src={golfer.profile_photo_url} alt="" /> : getInitialsFromName(golfer.display_name)}</span><div><b id="coach109-golfer-title">{golfer.display_name}</b><span>Your golfer since {typeof golfer.period_set === 'boolean' && isMonth(golfer.started_at) ? rowStartLabel(golfer.started_at, golfer.period_set) : coachDate(golfer.started_at)}</span></div><em className={golfer.change == null ? 'coach108-next' : `coach-change-${coachChangeTone(golfer.change)}`}>{golfer.change == null ? 'Next round' : Math.abs(golfer.change) < .05 ? 'Level' : formatCoachChange(golfer.change)}</em></div>
      {waitingBlock ?? (!golferWaiting && <button type="button" className="coach109-sheet-row" data-coach-golfer-dates disabled={!linkId} onClick={() => setDates(true)}>{c121('changeDates')}<span aria-hidden>›</span></button>)}
      <button type="button" className="coach109-sheet-row" data-coach-golfer-view onClick={() => { onClose(); navigate(`/profile/${golfer.user_id}`); }}>View profile<span aria-hidden>›</span></button><button type="button" className="coach109-sheet-row" data-coach-golfer-remove disabled={!linkId} onClick={() => setConfirm(true)}>Remove from your golfers<span aria-hidden>›</span></button>
    </>}
  </div></BottomSheet>;
}
