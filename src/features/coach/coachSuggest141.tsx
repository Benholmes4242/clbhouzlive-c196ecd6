/** Brief 141: the coach's three answers to a golfer's request (Confirm, Suggest dates, Decline asked once), the suggestion's waiting card,
 * and the golfer's coach_declined Name again. suggest/cancel/respond are server-owned; this module never writes notifications. */
import { useState } from 'react';
import { toast } from '@/lib/toast';
import { getInitialsFromName } from '@/lib/avatarFallback';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { useCoachActorGender, useInvalidateCoach, useMyCoach } from './hooks';
import { respondCoachLink, suggestCoachDates, cancelCoachSuggestion } from './requestHooks';
import { coachVoice } from './coaching108Rules';
import { coachErrorCode, coachErrorCopy, coachErrorNeedsRefresh, isMonth, latestMonth, monthLabel, shortMonth, toMonth } from './coachPeriodRules';
import { rich121, verbs121 } from './coach121Copy';
import { CoachPeriodPicker } from './CoachPeriodPicker';
import { CoachNamingFlow, PeriodShell } from './CoachSheets';
import type { CoachGolferRequest, CoachTarget } from './contracts';
import './coach.css';
import './coach141.css';

export const COPY141 = {
  confirm: 'Confirm',
  suggest: 'Suggest dates',
  decline: 'Decline',
  sheetTitle: 'Which dates have you coached {{first}}?',
  sheetBody: '{{first}} asked for **{{asked}}**. Pick the right dates and {{he}} {{confirms}} them.',
  stillPro: 'I still coach {{first}}',
  stillBusiness: 'We still coach {{first}}',
  send: 'Send to {{first}}',
  back: 'Back',
  sentToast: 'Sent. {{first}} will be asked to confirm {{month}}.',
  waitingFor: 'Waiting for {{first}}',
  waitingLine: 'You suggested **{{month}}** · {{he}} asked for {{asked}}',
  cancelSuggestion: 'Cancel suggestion',
  declineTitle: 'Decline {{first}}’s request?',
  declineBody: '{{first}} is told you couldn’t confirm it, and {{he}} can name you again. If only the dates are wrong, suggest the right ones instead.',
  suggestInstead: 'Suggest dates instead',
  declinedToast: 'Declined. {{first}} has been told.',
  /* Golfer side */
  golferSuggestedSince: '{{name}} suggested different dates: since {{start}}.',
  golferSuggestedRange: '{{name}} suggested different dates: {{start}} to {{end}}.',
  golferAskedMeta: 'You asked for {{asked}}.',
  golferBox: '{{first}} suggested **{{start}}** instead of {{asked}}. Confirm, and your progress counts from then.',
  waitingForYou: 'Waiting for you',
  confirmDates: 'Confirm dates',
  golferConfirmedToast: 'Confirmed. Your progress counts from {{month}}.',
  golferDeclinedToast: 'Declined. You can name {{first}} again any time.',
  golferDeclinedRow: '{{name}} couldn’t confirm you as {{his}} golfer.',
  golferDeclinedMeta: 'You asked for {{asked}}. If the dates were wrong, name {{him}} again with the right ones.',
  nameAgain: 'Name again',
  /* Coach side Activity */
  coachSuggestedMeta: 'You suggested {{month}}. Waiting for {{first}}.',
  coachSuggestedMetaNoMonth: 'You suggested different dates. Waiting for {{first}}.',
  coachDeclinedRow: '{{name}} turned down the dates you suggested.',
  coachDeclinedMeta: '{{His}} request is closed. {{He}} can name you again.',
} as const;
type Key = keyof typeof COPY141;
export function c141(key: Key, vars: Record<string, string | undefined> = {}) {
  return COPY141[key].replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? '');
}
const cap = (s: string) => s ? s[0].toUpperCase() + s.slice(1) : s;
const truthy = (v: unknown) => v === true || v === 'true';
export const isSuggested = (data: Record<string, unknown> | null | undefined) => !!data && truthy(data.suggested);

/** Brief 141b: the coach's settled coach_request row holds suggested_start / suggested_end; rows without them use the fallback copy. */
export const suggestedMonthOf = (data: Record<string, unknown>) => isMonth(data.suggested_start) ? data.suggested_start as string : undefined;

/** Pure Activity copy for Brief 141 rows; null leaves the row to earlier rules. */
export function coachActivitySentence141(type: string, name: string, data: Record<string, unknown>, his: string) {
  if (type === 'coach_invite' && isSuggested(data) && isMonth(data.start)) return isMonth(data.end) ? c141('golferSuggestedRange', { name, start: monthLabel(data.start), end: monthLabel(data.end) }) : c141('golferSuggestedSince', { name, start: monthLabel(data.start) });
  if (type === 'coach_declined') return isSuggested(data) ? c141('coachDeclinedRow', { name }) : c141('golferDeclinedRow', { name, his });
  return null;
}
export function coachActivityMeta141(type: string, name: string, data: Record<string, unknown>, voice?: { him: string; his: string; he: string }) {
  const first = name.trim().split(/\s+/)[0] || name;
  if (type === 'coach_invite' && isSuggested(data) && isMonth(data.asked_start)) return c141('golferAskedMeta', { asked: monthLabel(data.asked_start) });
  if (type === 'coach_request' && data.status === 'suggested') { const m = suggestedMonthOf(data); return m ? c141('coachSuggestedMeta', { month: isMonth(data.suggested_end) ? `${monthLabel(m)} to ${monthLabel(data.suggested_end)}` : monthLabel(m), first }) : c141('coachSuggestedMetaNoMonth', { first }); }
  if (type === 'coach_declined') {
    const v = voice ?? { him: 'them', his: 'their', he: 'they' };
    if (isSuggested(data)) return c141('coachDeclinedMeta', { His: cap(v.his), He: cap(v.he) });
    return isMonth(data.start) ? c141('golferDeclinedMeta', { asked: monthLabel(data.start), him: v.him }) : '';
  }
  return null;
}

function GolferFace({ name, photo }: { name: string; photo?: string | null }) {
  return <span className="coach141-face">{photo ? <img src={photo} alt="" /> : getInitialsFromName(name)}</span>;
}

/** Suggest dates: the coach's Change dates sheet, starting from the golfer's asked month. */
export function SuggestDatesSheet({ linkId, golferName, golferId, viewerId, coachId, asked, askedEnd, business = false, onSent, onBack }: { linkId: string; golferName: string; golferId?: string; viewerId: string; coachId?: string; asked?: string | null; askedEnd?: string | null; business?: boolean; onSent: () => void; onBack: () => void }) {
  const gender = useCoachActorGender(golferId, viewerId);
  const v = coachVoice(golferName, gender.data ?? null); const first = v.first; const vb = verbs121(v.he);
  const now = new Date(); const clamp = (m: string) => m > latestMonth(now) ? latestMonth(now) : m < '2020-11-01' ? '2020-11-01' : m;
  const [start, setStart] = useState(() => clamp(isMonth(asked) ? toMonth(asked as string) : latestMonth(now)));
  const [end, setEnd] = useState(() => clamp(isMonth(askedEnd) ? toMonth(askedEnd as string) : latestMonth(now))); const [still, setStill] = useState(!isMonth(askedEnd));
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null); const invalidate = useInvalidateCoach(viewerId);
  const send = async () => {
    if (busy) return; setBusy(true); setError(null);
    try {
      await suggestCoachDates(linkId, start, still ? null : end);
      toast.success(c141('sentToast', { first, month: monthLabel(start) }));
      onSent(); await invalidate(coachId ?? '');
    } catch (e) {
      const code = coachErrorCode(e); setError(coachErrorCopy(code, first, { side: 'coach', his: v.his, month: start }));
      if (coachErrorNeedsRefresh(code)) await invalidate(coachId ?? '');
    } finally { setBusy(false); }
  };
  return <PeriodShell onClose={onBack} busy={busy} label="coach141-suggest-title"><div data-coach-suggest-sheet><h3 id="coach141-suggest-title">{c141('sheetTitle', { first })}</h3><p data-coach-suggest-body>{rich121(c141('sheetBody', { first, asked: monthLabel(asked), he: v.he, confirms: vb.confirms ?? v.confirms }))}</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={c141(business ? 'stillBusiness' : 'stillPro', { first })} startLabel={still ? 'Since' : 'From'} now={now} />{error && <div className="coach113-err" data-coach-suggest-error>{error}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-suggest-send disabled={busy} onClick={() => void send()}>{c141('send', { first })}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onBack}>{c141('back')}</button></div></PeriodShell>;
}

/** Decline asks once and points to Suggest dates when only the dates are wrong. */
export function DeclineRequestSheet({ golferName, he, busy, onSuggest, onDecline, onBack }: { golferName: string; he: string; busy: boolean; onSuggest: () => void; onDecline: () => void; onBack: () => void }) {
  const first = coachVoice(golferName).first;
  return <PeriodShell onClose={onBack} busy={busy} label="coach141-decline-title"><div data-coach-decline-sheet><h3 id="coach141-decline-title">{c141('declineTitle', { first })}</h3><p>{c141('declineBody', { first, he })}</p><button type="button" className="coach109-remove" data-coach-decline-suggest disabled={busy} onClick={onSuggest}>{c141('suggestInstead')}</button><button type="button" className="coach141-outline-wide" data-coach-decline-confirm disabled={busy} onClick={onDecline}>{c141('decline')}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onBack}>{c141('back')}</button></div></PeriodShell>;
}

/** Confirm · Suggest dates · Decline, on the Activity coach_request row and the coaching page request card. */
export function CoachRequestAnswers({ linkId, viewerId, coachId, golferName, golferId, asked, askedEnd, business = false, onSettled }: { linkId: string; viewerId: string; coachId?: string; golferName: string; golferId?: string; asked?: string | null; askedEnd?: string | null; business?: boolean; onSettled?: (status: string) => void }) {
  const [busy, setBusy] = useState(false); const [sheet, setSheet] = useState<'suggest' | 'decline' | null>(null);
  const invalidate = useInvalidateCoach(viewerId); const gender = useCoachActorGender(sheet ? golferId : undefined, viewerId);
  const v = coachVoice(golferName, gender.data ?? null);
  const answer = async (accept: boolean) => {
    if (busy) return; setBusy(true);
    try {
      const result = await respondCoachLink(linkId, accept);
      const status = typeof result?.status === 'string' ? result.status : accept ? 'confirmed' : 'declined';
      if (!accept) { setSheet(null); toast.success(c141('declinedToast', { first: v.first })); }
      onSettled?.(status); await invalidate(coachId ?? '');
    } catch (error) {
      const code = coachErrorCode(error); toast.error(coachErrorCopy(code, golferName, { side: 'coach', month: asked ?? undefined }));
      if (coachErrorNeedsRefresh(code)) await invalidate(coachId ?? '');
    } finally { setBusy(false); }
  };
  return <><div className="coach141-acts" data-coach-answers onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}><button type="button" className="coach141-confirm" data-coach-confirm disabled={busy} onClick={() => void answer(true)}>{c141('confirm')}</button><button type="button" className="coach141-suggest" data-coach-suggest disabled={busy} onClick={() => setSheet('suggest')}>{c141('suggest')}</button><button type="button" className="coach141-decline" data-coach-decline disabled={busy} onClick={() => setSheet('decline')}>{c141('decline')}</button></div>
    {sheet === 'suggest' && <SuggestDatesSheet linkId={linkId} golferName={golferName} golferId={golferId} viewerId={viewerId} coachId={coachId} asked={asked} askedEnd={askedEnd} business={business} onBack={() => setSheet(null)} onSent={() => { setSheet(null); onSettled?.('suggested'); }} />}
    {sheet === 'decline' && <DeclineRequestSheet golferName={golferName} he={v.he} busy={busy} onSuggest={() => setSheet('suggest')} onDecline={() => void answer(false)} onBack={() => setSheet(null)} />}</>;
}

/** The coach's suggestion, waiting for the golfer; Cancel suggestion restores the original request. */
export function SuggestionWaitingCard({ invite, viewerId, coachId, onCancelled }: { invite: CoachGolferRequest; viewerId: string; coachId?: string; onCancelled?: () => void }) {
  const gender = useCoachActorGender(invite.user_id, viewerId); const v = coachVoice(invite.display_name, gender.data ?? null);
  const [busy, setBusy] = useState(false); const invalidate = useInvalidateCoach(viewerId);
  const cancel = async () => {
    if (busy) return; setBusy(true);
    try { await cancelCoachSuggestion(invite.link_id); onCancelled?.(); await invalidate(coachId ?? ''); }
    catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, v.first, { side: 'coach' })); if (coachErrorNeedsRefresh(code)) await invalidate(coachId ?? ''); }
    finally { setBusy(false); }
  };
  return <div className="coach141-card" data-coach-suggestion-waiting={invite.link_id}><div className="coach141-kick">{c141('waitingFor', { first: v.first })}</div><div className="coach141-row"><GolferFace name={invite.display_name} photo={invite.profile_photo_url} /><div><b>{invite.display_name}</b><span>{rich121(c141('waitingLine', { month: monthLabel(invite.start), he: v.he, asked: shortMonth(invite.asked_start) }))}</span></div></div><div className="coach141-acts"><button type="button" className="coach141-decline" data-coach-cancel-suggestion disabled={busy} onClick={() => void cancel()}>{c141('cancelSuggestion')}</button></div></div>;
}

/** The golfer's coach_declined row: Name again opens the naming flow for that coach. */
export function CoachDeclinedNameAgain({ row, viewerId }: { row: ActivityFeedRowV2; viewerId?: string }) {
  const [open, setOpen] = useState(false); const mine = useMyCoach(open ? viewerId : undefined);
  const data = (row.data && typeof row.data === 'object' ? row.data : {}) as Record<string, string | undefined>;
  const business = !!data.business_id || row.actor_kind === 'business';
  const id = data.business_id ?? data.coach_user_id ?? row.actor_user_id ?? '';
  if (!viewerId || !id || isSuggested(data)) return null;
  const target: CoachTarget = { id, kind: business ? 'business' : 'pro', name: row.actor_display_name?.trim() || 'this coach', slug: row.actor_username ?? null };
  return <><div className="coach141-acts" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}><button type="button" className="coach141-confirm" data-coach-name-again-activity onClick={() => setOpen(true)}>{c141('nameAgain')}</button></div>{open && mine.isFetched && <CoachNamingFlow business={target} current={mine.isSuccess ? mine.data ?? null : null} viewerId={viewerId} onClose={() => setOpen(false)} />}</>;
}
/** The golfer's toast after answering a coach's suggestion. */
export const golferSuggestionToast = (status: string, coachFirst: string, start?: string | null) => status === 'declined' ? c141('golferDeclinedToast', { first: coachFirst }) : c141('golferConfirmedToast', { month: monthLabel(start) });
/** coach_declined sub line; both sides speak of the actor (the coach to the golfer, the golfer to the coach). */
export function CoachDeclinedMeta({ row, viewerId }: { row: ActivityFeedRowV2; viewerId?: string }) {
  const data = (row.data && typeof row.data === 'object' ? row.data : {}) as Record<string, unknown>;
  const business = row.actor_kind === 'business' || !!data.business_id;
  const gender = useCoachActorGender(business ? undefined : row.actor_user_id ?? undefined, viewerId);
  if (!business && gender.isPending && !!row.actor_user_id && !!viewerId) return null;
  const text = coachActivityMeta141('coach_declined', row.actor_display_name?.trim() || 'this coach', data, coachVoice(row.actor_display_name, gender.data ?? null, business));
  return text ? <span data-coach-declined-meta>{text} </span> : null;
}
