import { forwardRef, useImperativeHandle, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { toast } from '@/lib/toast';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { coachRpc, useInvalidateCoach, useMyCoach, useCoachHandicap, setCoachOptions, useCoachFinder, useMyPastCoaches } from './hooks';
import { useMyCoachRequests, respondCoachLink, cancelCoachRequest, respondCoachDates, proposeCoachDates, cancelCoachDates, useCoachIndexHistory } from './requestHooks';
import { CoachPeriodPicker, CoachMonthPicker } from './CoachPeriodPicker';
import { coachErrorCode, coachErrorCopy, coachErrorNeedsRefresh, indexAtMonth, indexNow, latestMonth, monthLabel, overlapCopy, periodsOverlap, shortMonth, startLabel, toMonth, periodPhrase } from './coachPeriodRules';
import { coachChangeTone, coachVoice } from './coaching108Rules';
import { c121, rich121, verbs121 } from './coach121Copy';
import { formatHcp } from '@/lib/formatHcp';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { normalizeCoachRequests, coachPeriodOf } from './readNormalization';
import { coachDate, coachId, formatCoachChange, type CoachBusiness, type CoachCandidate, type CoachTarget, type MyCoach, type PastCoach, type CoachRequest } from './contracts';
import { coachProgress } from './copy';
import { c141, golferSuggestionToast } from './coachSuggest141';
import './coach.css';
import { ChevronRight, Plus } from 'lucide-react';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { c122 } from './coach122Copy';
import { CoachPanel, CoachSearchField, CoachGroup, CoachPickerRow, CoachCard, CoachIdentity, coachCardSub } from './coach122Ui';
export function CoachSteps({ coach }: { coach?: string } = {}) {
  const { t } = useTranslation();
  return <div className="coach-steps" data-coach-steps>{[1, 2, 3, 4].map(n => <div key={n} className="coach-step" data-coach-step={n}><span>{n}</span><p><b>{t(`coach.steps.${n}.title`)}</b><span>{t(`coach.steps.${n}.body`, { coach: coach ?? "your coach" })}</span></p></div>)}</div>;
}
export function CoachOptions({ name, kind, show, disabled, onShow, share, onShare }: { name: string; kind?: CoachTarget['kind']; show: boolean; disabled?: boolean; onShow: (v: boolean) => void; share?: boolean; onShare?: (v: boolean) => void }) {
  const { t } = useTranslation();
  const shareTitle = c121('shareTitle', { first: coachFirst({ name, kind }) }, t);
  /* Brief 121: the opt-in peers switch sits under Show on my profile and starts off. */
  return <div className="coach-options"><label className="coach-option"><span><b>{t('coach.show')}</b><small>{t(kind === 'pro' ? 'coach.showSubPro' : 'coach.showSub', { name })}</small></span><Switch data-coach-option="show" variant="slate" aria-label={t('coach.show')} checked={show} onCheckedChange={onShow} disabled={disabled} /></label>{onShare && <label className="coach-option" data-coach-option-row="share"><span><b>{shareTitle}</b><small>{c121('shareSubName', {}, t)}</small></span><Switch data-coach-option="share" variant="slate" aria-label={shareTitle} checked={!!share} onCheckedChange={onShare} disabled={disabled} /></label>}</div>;
}
/** All confirmation entrypoints share success-only settlement and complete cache invalidation. */
export function CoachRequestActions({ linkId, viewerId, coachId: targetId = '', cancel = false, onSettled, outline = false, dates = false, periods = false, overlapName, start, coachTarget, errorSide = 'confirm', confirmLabel }: { confirmLabel?: string; linkId: string; viewerId: string; coachId?: string; cancel?: boolean; outline?: boolean; onSettled?: (status: string) => void; dates?: boolean; periods?: boolean; overlapName?: string; start?: string | null; coachTarget?: CoachTarget; errorSide?: 'coach' | 'confirm' }) {
  const [busy, setBusy] = useState(false); const [connect, setConnect] = useState(false); const invalidate = useInvalidateCoach(viewerId); const handicap = useCoachHandicap(errorSide === 'coach' ? undefined : viewerId);
  const answer = async (accept: boolean) => {
    if (busy) return; setBusy(true);
    try {
      const result = cancel ? await cancelCoachRequest(linkId) : dates ? await respondCoachDates(linkId, accept) : await respondCoachLink(linkId, accept);
      onSettled?.(typeof result?.status === 'string' ? result.status : accept ? 'confirmed' : 'declined'); await invalidate(targetId);
    } catch (error) {
      const code = coachErrorCode(error); const name = overlapName ?? coachTarget?.name ?? '';
      toast.error(coachErrorCopy(code, name, { side: errorSide, month: start ?? undefined, connected: handicap.current != null }));
      if (code === 'no_handicap' && errorSide !== 'coach' && handicap.current == null) setConnect(true);
      if (coachErrorNeedsRefresh(code)) await invalidate(targetId);
    } finally { setBusy(false); }
  };
  const connectSheet = connect ? <CoachConnectSheet business={coachTarget ?? { id: targetId, name: overlapName ?? '' }} open onClose={() => setConnect(false)} /> : null;
  return <>{cancel ? <div className="coach-confirm-actions"><button type="button" className="coach113-plain" data-coach-cancel disabled={busy} onClick={() => void answer(false)}>{c122('cancelRequest')}</button></div> : <div className={dates || periods ? 'coach113-acts' : 'coach-confirm-actions'} onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}><button type="button" className={dates || periods ? 'coach113-confirm' : 'coach-action coach-small'} data-coach-confirm data-coach-dates={dates ? '' : undefined} disabled={busy} onClick={() => void answer(true)}>{confirmLabel ?? (dates ? 'Confirm dates' : 'Confirm')}</button><button type="button" className={dates || periods ? 'coach113-decline' : `coach-link coach-small${outline ? ' coach-decline-outline' : ''}`} data-coach-decline disabled={busy} onClick={() => void answer(false)}>Decline</button></div>}{connectSheet}</>;
}
export function CoachConnectSheet({ business, open, onClose }: { business: CoachTarget; open: boolean; onClose: () => void }) {
  const { t } = useTranslation(); const navigate = useNavigate();
  if (!open) return null;
  return <CoachPanel onClose={onClose} label="coach122-connect-title"><div data-coach-connect><h3 id="coach122-connect-title">{t('coach.connectTitle')}</h3><CoachCard coach={business} figures={false} /><p className="coach122-dates-lead">{t('coach.connectBody', { name: business.name })}</p><button type="button" className="coach109-remove" data-coach-connect-action onClick={() => { onClose(); navigate('/manage/handicap'); }}>{t('coach.connectAction')}</button><button type="button" className="coach109-cancel" onClick={onClose}>{t('coach.notNow')}</button></div></CoachPanel>;
}
export function CoachNameSheet({ business, current, viewerId, open, onClose, onNoHandicap }: { business: CoachTarget; current: MyCoach | null; viewerId: string; open: boolean; onClose: () => void; onNoHandicap: () => void }) {
  const { t } = useTranslation(); const [show, setShow] = useState(true); const [share, setShare] = useState(false); const [step, setStep] = useState<'intro' | 'period'>('intro');
  const switching = !!current && coachId(current) !== business.id;
  if (!open) return null;
  if (step === 'period') return <CoachPeriodSheet business={business} current={current} viewerId={viewerId} show={show} share={share} onBack={() => setStep('intro')} onClose={onClose} onNoHandicap={onNoHandicap} />;
  return <CoachPanel onClose={onClose} label="coach122-name-title"><div data-coach-name><h3 id="coach122-name-title">{t(switching ? 'coach.switchTitle' : 'coach.nameTitle', { name: coachFirst(business) })}</h3><CoachCard coach={business} />{switching && <p className="coach-lead" data-coach-switch-line>{t('coach.switchLine', { name: current.name })}</p>}<CoachSteps coach={business.name} /><CoachOptions name={business.name} kind={business.kind} show={show} onShow={setShow} share={share} onShare={setShare} /><button type="button" className="coach109-remove" data-coach-name-action onClick={() => setStep('period')}>{c122('continue')}</button><button type="button" className="coach109-cancel" onClick={onClose}>{t('coach.notNow')}</button></div></CoachPanel>;
}
const coachFirst = (target: { name: string; kind?: string }) => target.kind === 'pro' ? target.name.trim().split(/\s+/)[0] || target.name : target.name;
const targetArgs = (target: CoachTarget) => target.kind === 'pro' ? { p_coach_user_id: target.id } : { p_business_id: target.id };
/** The golfer's own periods, for the client overlap check before sending. */
function ownPeriods(mine: MyCoach | null) {
  const out: Array<{ name: string; start: string; end: string | null }> = [];
  if (mine && typeof mine.started_at === 'string') out.push({ name: mine.name, start: mine.started_at, end: null });
  for (const p of coachPeriodOf(mine).past) out.push({ name: p.name, start: p.started_at, end: p.ended_at });
  return out;
}
export function PeriodShell({ children, onClose, busy, label }: { children: React.ReactNode; onClose: () => void; busy: boolean; label: string }) {
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className="coach109-sheet" ariaLabelledBy={label}><div className="coach109-sheet-body" data-coach-period-sheet>{children}</div></BottomSheet>;
}
/** Brief 121: with an end, the second figure is the index at that month, labelled with it. */
export function IndexPreview({ viewerId, start, end, className }: { viewerId: string; start: string; end?: string | null; className?: string }) {
  const history = useCoachIndexHistory(viewerId);
  const points = history.isSuccess && !history.isError && Array.isArray(history.data) ? history.data : null;
  const a = indexAtMonth(points, start); const b = end ? indexAtMonth(points, end) : indexNow(points);
  if (a == null || b == null) return null;
  const change = Math.round((b - a) * 10) / 10;
  return <div className={`coach113-prev${className ? ` ${className}` : ''}`} data-coach-preview data-coach-preview-end={end ? '' : undefined}><div><b>{formatHcp(a)}</b><span>{shortMonth(start)}</span></div><div><b>{formatHcp(b)}</b><span>{end ? shortMonth(end) : 'Now'}</span></div><div><b data-coach-preview-change className={`coach-change-${coachChangeTone(change)}`}>{formatCoachChange(change)}</b><span>Change</span></div></div>;
}
/** Brief 121 golfer toasts after answering the coach's dates; the server has already settled them. */
export function golferDatesToast(status: string, coachFirstName: string, period: { proposedStart: string | null; proposedEnd: string | null }, currentLabel: string) {
  if (status === 'declined') return c121('declinedToast', { current: currentLabel });
  return period.proposedEnd ? c121('confirmedEndToast', { first: coachFirstName }) : c121('confirmedToast', { month: monthLabel(period.proposedStart) });
}
const coachVoiceOf = (coach: Pick<MyCoach, 'name' | 'kind'>, gender?: string | null) => coachVoice(coach.name, gender, coach.kind !== 'pro');
/** Brief 121: the golfer's answer to the coach's dates, shared by Edit profile, the coach page box and the manage sheet. */
export function GolferDatesWaiting({ coach, viewerId, variant, gender, first: firstName }: { coach: MyCoach; viewerId: string; variant: 'editProfile' | 'box' | 'manage'; gender?: string | null; first?: string }) {
  const { t } = useTranslation(); const period = coachPeriodOf(coach);
  if (period.proposedBy !== 'coach' || !period.proposedStart) return null;
  const v = coachVoiceOf(coach, gender); const first = firstName ?? v.first; const vb = verbs121(v.he);
  const current = startLabel(coach.started_at, period.periodSet);
  const end = period.proposedEnd; const start = period.proposedStart;
  const vars = { first, he: v.he, ...vb, month: monthLabel(start), start: monthLabel(start), end: end ? monthLabel(end) : '', was: current, current };
  const text = variant === 'manage' ? c121(end ? 'manageEnd' : 'manageStart', vars, t) : end ? c121('editEnd', vars, t) : c121(variant === 'box' ? 'boxStart' : 'editStart', vars, t);
  const actions = <CoachRequestActions dates linkId={coach.link_id} viewerId={viewerId} coachId={coachId(coach) ?? ''} start={start} coachTarget={memberTarget(coach)} overlapName={first} onSettled={status => toast.success(golferDatesToast(status, first, period, current))} />;
  if (variant === 'box') return <div className="coach108-relationship coach121-waitcard" data-coach-relationship="coach-dates-waiting"><div className="coach108-kicker">{c121('waitingForYou', {}, t)}</div><p data-coach-waiting-text>{rich121(text)}</p><IndexPreview viewerId={viewerId} start={start} end={end} className="coach121-prev" />{actions}</div>;
  if (variant === 'manage') return <div className="coach121-wait" data-coach-golfer-waiting="manage"><div className="coach121-kick">{c121('waitingForYou', {}, t)}</div><p data-coach-waiting-text>{rich121(text)}</p>{actions}</div>;
  return <div className="coach121-ep" data-coach-golfer-waiting="editProfile"><div className="coach121-kick coach121-kick-bright">{c121('waitingForYou', {}, t)}</div><p data-coach-waiting-text>{rich121(text)}</p><IndexPreview viewerId={viewerId} start={start} end={end} className="coach121-prev" />{actions}</div>;
}
/** Brief 113 2(a): "Since when has {First} coached you?" before the final send. */
export function CoachPeriodSheet({ business, current, viewerId, show, share = false, onBack, onClose, onNoHandicap }: { business: CoachTarget; current: MyCoach | null; viewerId: string; show: boolean; share?: boolean; onBack: () => void; onClose: () => void; onNoHandicap: () => void }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const now = new Date(); const [start, setStart] = useState(business.started_at ? toMonth(business.started_at) : latestMonth(now)); const [end, setEnd] = useState(latestMonth(now));
  const handicap = useCoachHandicap(viewerId);
  const [still, setStill] = useState(true); const [busy, setBusy] = useState(false); const [overlap, setOverlap] = useState<string | null>(null);
  const first = coachFirst(business);
  const submit = async () => {
    if (busy) return; setBusy(true); setOverlap(null);
    try {
      const named = await coachRpc<MyCoach | null>('name_coach', { ...targetArgs(business), p_show_on_profile: show, p_share_name: share, p_start: start, ...(still ? {} : { p_end: end }) });
      onClose(); toast.success(t(named ? 'coach.namedToast' : 'coach.pendingToast', { name: business.name })); await invalidate(business.id, current ? coachId(current) ?? undefined : undefined);
    } catch (error) {
      const code = coachErrorCode(error);
      if (code === 'no_handicap') { toast.error(coachErrorCopy(code, first, { month: start, connected: handicap.current != null })); if (handicap.current == null) onNoHandicap(); }
      else if (code === 'overlap') { const hit = ownPeriods(current).find(p => periodsOverlap(start, still ? null : end, p.start, p.end)) ?? ownPeriods(current)[0]; setOverlap(hit ? overlapCopy(hit.name, hit.start) : coachErrorCopy('overlap', first)); }
      else { toast.error(coachErrorCopy(code, business.name, { month: start })); if (coachErrorNeedsRefresh(code)) await invalidate(business.id); }
    } finally { setBusy(false); }
  };
  return <PeriodShell onClose={onClose} busy={busy} label="coach113-name-title"><h3 id="coach113-name-title">{c121('golferSheetTitle', { first }, t)}</h3><p>Choose the month you started. {first} confirms the dates, then your results count from then.</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={`${first} still coaches me`} now={now} /><IndexPreview viewerId={viewerId} start={start} />{overlap && <div className="coach113-err" data-coach-overlap>{overlap}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-period-send disabled={busy} onClick={() => void submit()}>Send to {first}</button><button type="button" className="coach109-cancel" data-coach-period-back disabled={busy} onClick={onBack}>Back</button></PeriodShell>;
}
/** Brief 113 2(b): a past coach with From and Until; overlaps are checked here first and again by the server. */
export function PastCoachSheet({ coach, mine, viewerId, onChange, onClose }: { coach: CoachTarget; mine: MyCoach | null; viewerId: string; onChange: () => void; onClose: () => void }) {
  const invalidate = useInvalidateCoach(viewerId);
  const now = new Date(); const [start, setStart] = useState(latestMonth(now)); const [end, setEnd] = useState(latestMonth(now));
  const [busy, setBusy] = useState(false); const [serverOverlap, setServerOverlap] = useState(false); const [connect, setConnect] = useState(false); const handicap = useCoachHandicap(viewerId);
  const periods = ownPeriods(mine); const hit = periods.find(p => periodsOverlap(start, end, p.start, p.end)) ?? (serverOverlap ? periods[0] : undefined);
  const blocked = !!hit || serverOverlap;
  const submit = async () => {
    if (busy || blocked) return; setBusy(true);
    try {
      await coachRpc('name_coach', { ...targetArgs(coach), p_show_on_profile: false, p_share_name: false, p_start: start, p_end: end });
      onClose(); toast.success(`${coach.name} will be asked to confirm.`); await invalidate(coach.id);
    } catch (error) {
      const code = coachErrorCode(error);
      if (code === 'overlap') setServerOverlap(true); else { toast.error(coachErrorCopy(code, coach.name, { month: start, connected: handicap.current != null })); if (code === 'no_handicap' && handicap.current == null) setConnect(true); if (coachErrorNeedsRefresh(code)) await invalidate(coach.id); }
    } finally { setBusy(false); }
  };
  const change = (set: (v: string) => void) => (v: string) => { setServerOverlap(false); set(v); };
  if (connect) return <CoachConnectSheet business={coach} open onClose={() => setConnect(false)} />;
  return <PeriodShell onClose={onClose} busy={busy} label="coach113-past-title"><h3 id="coach113-past-title">Add a past coach</h3><p>A coach you had before. They confirm the dates too, and your time with them counts towards their results.</p><div className="coach113-plab">Coach</div><div className="coach113-pick coach113-one"><span className="coach113-select coach113-coach" data-coach-past-coach><b>{coach.name}</b><button type="button" data-coach-past-change onClick={onChange}>Change</button></span></div><CoachMonthPickerPair start={start} end={end} onStart={change(setStart)} onEnd={change(setEnd)} now={now} />{blocked && <div className="coach113-err" data-coach-overlap>{hit ? overlapCopy(hit.name, hit.start) : coachErrorCopy('overlap', coach.name)}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-period-send disabled={busy || blocked} onClick={() => void submit()}>Send to {coach.name}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Cancel</button></PeriodShell>;
}
function CoachMonthPickerPair({ start, end, onStart, onEnd, now }: { start: string; end: string; onStart: (v: string) => void; onEnd: (v: string) => void; now: Date }) {
  return <><CoachMonthPicker label="From" name="start" value={start} onChange={onStart} now={now} /><CoachMonthPicker label="Until" name="end" value={end} onChange={onEnd} now={now} /></>;
}
/** Brief 113 2(d), Brief 121: the golfer proposes new dates, optionally with an end; the coach confirms and the old dates stand meanwhile. */
export function ChangeDatesSheet({ coach, viewerId, onClose, first: firstName, gender }: { coach: MyCoach; viewerId: string; onClose: () => void; first?: string; gender?: string | null }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const now = new Date(); const [start, setStart] = useState(() => { const m = toMonth(coach.started_at); return m > latestMonth(now) ? latestMonth(now) : m < '2020-11-01' ? '2020-11-01' : m; });
  const [end, setEnd] = useState(latestMonth(now)); const [still, setStill] = useState(true);
  const [busy, setBusy] = useState(false); const [overlap, setOverlap] = useState<string | null>(null);
  const v = coachVoiceOf(coach, gender); const first = firstName ?? coachFirst(coach); const period = coachPeriodOf(coach);
  const submit = async () => {
    if (busy) return; setBusy(true); setOverlap(null);
    try { await proposeCoachDates(coach.link_id, start, still ? null : end); onClose(); await invalidate(coachId(coach) ?? ''); }
    catch (error) { const code = coachErrorCode(error); const past = coachPeriodOf(coach).past.find(p => periodsOverlap(start, still ? null : end, p.started_at, p.ended_at)); if (code === 'overlap') setOverlap(past ? overlapCopy(past.name, past.started_at) : coachErrorCopy('overlap', first)); else { setOverlap(coachErrorCopy(code, first, { month: start })); if (coachErrorNeedsRefresh(code)) await invalidate(coachId(coach) ?? ''); } }
    finally { setBusy(false); }
  };
  return <PeriodShell onClose={onClose} busy={busy} label="coach113-dates-title"><h3 id="coach113-dates-title">{c121('golferSheetTitle', { first }, t)}</h3><p data-coach-dates-body>{rich121(c121('golferSheetBody', { first, he: v.he, ...verbs121(v.he), current: startLabel(coach.started_at, period.periodSet) }, t))}</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={c121('golferStill', { first }, t)} startLabel={still ? 'Since' : 'From'} now={now} /><IndexPreview viewerId={viewerId} start={start} end={still ? null : end} className="coach121-prev16" />{overlap && <div className="coach113-err" data-coach-overlap>{overlap}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-dates-send disabled={busy} onClick={() => void submit()}>Send to {first}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Back</button></PeriodShell>;
}
export function CoachNamingFlow({ business, current, viewerId, onClose }: { business: CoachTarget; current: MyCoach | null; viewerId: string; onClose: () => void }) {
  const handicap = useCoachHandicap(viewerId); const [forceConnect, setForceConnect] = useState(false);
  if (handicap.loading) return null;
  /* Brief 140: connect only when the connection is known absent; name_coach's no_handicap stays the authority. */
  return handicap.noConnection || forceConnect
    ? <CoachConnectSheet business={business} open onClose={onClose} />
    : <CoachNameSheet business={business} current={current} viewerId={viewerId} open onClose={onClose} onNoHandicap={() => setForceConnect(true)} />;
}
/** Brief 60: one server search for coaching businesses and verified teaching pros; order is the server's. */
export async function searchCoaches(search: string): Promise<CoachCandidate[]> {
  return (await coachRpc<CoachCandidate[] | null>('search_coaches', { p_query: search })) ?? [];
}
export function CoachFindSheet({ viewerId, current, onClose, past = false }: { viewerId: string; current: MyCoach | null; onClose: () => void; past?: boolean }) {
  const { t } = useTranslation(); const navigate = useNavigate(); const [search, setSearch] = useState(''); const [selected, setSelected] = useState<CoachTarget | null>(null);
  const q = useCoachFinder(search); const pastQ = useMyPastCoaches(viewerId, !past);
  const spells = pastQ.isSuccess && !pastQ.isError ? latestPastCoaches(pastQ.data ?? []) : [];
  if (selected && past) return <PastCoachSheet key={selected.id} coach={selected} mine={current} viewerId={viewerId} onChange={() => setSelected(null)} onClose={onClose} />;
  if (selected) return <CoachNamingFlow key={selected.id} business={selected} current={current} viewerId={viewerId} onClose={onClose} />;
  const typing = !!search.trim(); const rows = q.isError ? [] : typing && q.searchQuery && !(q.isPlaceholderData && !q.data?.results.length) ? q.data?.results ?? [] : q.data?.following ?? [];
  return <CoachPanel onClose={onClose} tall label="coach122-find-title"><div data-coach-find><h3 id="coach122-find-title">{past ? c122('pastFindTitle') : t('coach.findTitle')}</h3><p className="coach122-lead">{c122(past ? 'pastFindLead' : 'findLead')}</p><CoachSearchField value={search} onChange={setSearch} testId="" label={t('coach.findTitle')} placeholder={t('coach.searchPlaceholder')} />{q.isError && <p className="coach-search-state" data-coach-search-error>{t('coach.searchError')}</p>}{!typing && !past && <CoachGroup title={c122('yourPastCoaches')} count={spells.length} marker="past">{spells.map(c => <CoachPickerRow key={c.link_id} marker={c.link_id} name={c.name} photo={c.logo_url} proId={c.kind === 'pro' ? c.coach_user_id ?? undefined : undefined} sub={<>{shortMonth(c.started_at)} – {shortMonth(c.ended_at)}{c.change != null ? <> · {rich121(pastChange(c.change, true))}</> : null}</>} action="again" onClick={() => { const target = pastTarget(c); if (target) setSelected(target); }} />)}</CoachGroup>}<CoachGroup title={c122(typing ? 'coachesHead' : 'followedCoaches')} count={rows.length} marker={typing ? 'results' : 'following'}>{rows.map(c => <CoachPickerRow key={`${c.kind}-${c.id}`} marker={c.id} name={c.name} photo={c.avatar_url} proId={c.kind === 'pro' ? c.id : undefined} sub={coachCardSub(c)} statusText={c.relation === 'current' ? c122('yourCoach') : c.relation === 'asked' ? c122('asked') : c.relation === 'invited' ? c122('invitedYou') : undefined} action="chevron" disabled={c.relation === 'current' || c.relation === 'asked'} onClick={() => c.relation === 'invited' ? navigate(c.kind === 'pro' ? `/profile/${c.slug || c.id}` : `/business/${c.slug || c.id}`) : setSelected({ ...c, logo_url: c.avatar_url, category: c.kind === 'business' ? c.subtitle : null, started_at: c.relation === 'former' ? spells.find(p => (p.business_id ?? p.coach_user_id) === c.id)?.started_at : undefined })} />)}</CoachGroup>{typing && !q.isError && !q.isPending && !q.isSearching && rows.length === 0 && <div className="coach122-empty" data-coach-search-empty><b>{t('coach.searchEmpty', { query: search.trim() })}</b>{t('coach.searchEmptyBody')}</div>}</div></CoachPanel>;
}
function CoachSwitchRow({ title, sub, checked, disabled, onChange, name }: { title: string; sub: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; name: string }) {
  return <label className="coach121-swrow" data-coach-manage-row={name}><span><b>{title}</b><small>{sub}</small></span><Switch data-coach-option={name} aria-label={title} checked={checked} disabled={disabled} onCheckedChange={onChange} /></label>;
}
function CoachManageSheet({ coach, viewerId, onClose, onChange, onDates, onPast }: { coach: MyCoach; viewerId: string; onClose: () => void; onChange: () => void; onDates: () => void; onPast: () => void }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const [options, setOptions] = useState({ show: coach.show_on_profile, share: coach.show_to_golfers === true }); const [busy, setBusy] = useState(false); const [confirmStop, setConfirmStop] = useState(false); const [selectedPast, setSelectedPast] = useState<PastCoach | null>(null); const pastQ = useMyPastCoaches(viewerId);
  const period = coachPeriodOf(coach); const first = coachFirst(coach);
  /* Brief 121: each switch flips optimistically and reverts on error; the other field is left alone. */
  const update = async (key: 'show' | 'share', value: boolean) => {
    if (busy) return; const previous = options; setOptions({ ...options, [key]: value }); setBusy(true);
    try { await setCoachOptions(key === 'show' ? value : null, key === 'share' ? value : null); await invalidate(coachId(coach) ?? ''); }
    catch (e) { setOptions(previous); const code = coachErrorCode(e); toast.error(coachErrorCopy(code, first)); if (coachErrorNeedsRefresh(code)) await invalidate(coachId(coach) ?? ''); } finally { setBusy(false); }
  };
  const stop = async () => {
    if (busy) return; setBusy(true);
    try { await coachRpc('stop_coach'); onClose(); toast.success(t('coach.stoppedToast', { name: coach.name })); await invalidate(coachId(coach) ?? ''); }
    catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, first)); if (coachErrorNeedsRefresh(code)) await invalidate(coachId(coach) ?? ''); } finally { setBusy(false); }
  };
  if (selectedPast) return <PastSpellSheet spell={selectedPast} viewerId={viewerId} onClose={() => setSelectedPast(null)} />;
  if (confirmStop) return <CoachPanel onClose={() => setConfirmStop(false)} busy={busy} label="coach122-stop-title"><h3 id="coach122-stop-title">{c122('stopTitle', { first })}</h3><p>{c122('stopBody', { first, his: 'their' })}</p><p>{c122('stopAgain', { him: 'them' })}</p><button type="button" className="coach109-remove" data-coach-stop-confirm disabled={busy} onClick={() => void stop()}>{c122('stop')}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={() => setConfirmStop(false)}>{c122('cancel')}</button></CoachPanel>;
  const waiting = period.proposedBy === 'coach' && !!period.proposedStart;
  /* Brief 113 2(c), Brief 121: Change dates (or the waiting block), Add a past coach, two switches, Change coach, Stop coaching; past coaches underneath. */
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className="coach109-sheet" ariaLabelledBy="coach113-manage-title"><div className="coach109-sheet-body" data-coach-manage><div className="coach113-who"><span className="coach109-avatar">{coach.logo_url ? <img src={coach.logo_url} alt="" /> : getInitialsFromName(coach.name)}</span><div><b id="coach113-manage-title">{coach.name}</b><span data-coach-manage-since>Your coach since {startLabel(coach.started_at, period.periodSet)}</span></div></div>
    {waiting ? <GolferDatesWaiting coach={coach} viewerId={viewerId} variant="manage" first={first} /> : <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="dates" disabled={busy} onClick={onDates}>Change dates<small aria-hidden>›</small></button>}
    <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="past" disabled={busy} onClick={onPast}>Add a past coach<small aria-hidden>›</small></button>
    <CoachSwitchRow name="show" title={t('coach.show')} sub={t(coach.kind === 'pro' ? 'coach.showSubPro' : 'coach.showSub', { name: coach.name })} checked={options.show} disabled={busy} onChange={value => void update('show', value)} />
    <CoachSwitchRow name="share" title={c121('shareTitle', { first }, t)} sub={c121('shareSubManage', {}, t)} checked={options.share} disabled={busy} onChange={value => void update('share', value)} />
    <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="change" data-coach-change disabled={busy} onClick={onChange}>Change coach<small aria-hidden>›</small></button>
    <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="stop" data-coach-stop disabled={busy} onClick={() => setConfirmStop(true)}>Stop coaching<small aria-hidden>›</small></button>
    {pastQ.isSuccess && !pastQ.isError && <PastSpellsList spells={pastQ.data ?? []} onSelect={setSelectedPast} />}
  </div></BottomSheet>;
}
export const memberTarget = (coach: { kind?: string; business_id?: string | null; coach_user_id?: string | null; name: string; logo_url?: string | null; slug?: string | null }): CoachTarget => ({ kind: coach.kind === 'pro' ? 'pro' : 'business', id: coach.business_id ?? coach.coach_user_id ?? '', name: coach.name, logo_url: coach.logo_url, slug: coach.slug });
export const pastTarget = (p: PastCoach): CoachTarget | null => { const target = memberTarget(p); return target.id ? { ...target, started_at: p.started_at } : null; };
export function latestPastCoaches(spells: PastCoach[]) { const seen = new Set<string>(); return spells.filter(p => { const id = p.business_id ?? p.coach_user_id; if (!id || seen.has(id)) return false; seen.add(id); return true; }); }
export function pastChange(value: number, you = false) { if (Math.abs(value) < .05) return you ? c122('pastYouLevel') : 'level'; return you ? c122(value < 0 ? 'pastYouDown' : 'pastYouUp', { x: Math.abs(value).toFixed(1) }) : `${value < 0 ? 'down' : 'up'} **${Math.abs(value).toFixed(1)}**`; }
export function PastSpellsList({ spells, onSelect }: { spells: PastCoach[]; onSelect: (spell: PastCoach) => void }) {
  return <CoachGroup title={c122('pastCoaches')} count={spells.length} marker="past-spells">{spells.map(p => <CoachPickerRow key={p.link_id} marker={p.link_id} name={p.name} photo={p.logo_url} sub={<>{shortMonth(p.started_at)} – {shortMonth(p.ended_at)}{p.change != null ? <> · {rich121(pastChange(p.change))}</> : null}</>} action="chevron" onClick={() => onSelect(p)} />)}</CoachGroup>;
}
export function PastSpellSheet({ spell, viewerId, onClose }: { spell: PastCoach; viewerId: string; onClose: () => void }) {
  const navigate = useNavigate(); const invalidate = useInvalidateCoach(viewerId); const [dates, setDates] = useState(false); const [busy, setBusy] = useState(false);
  const target = pastTarget(spell); const first = target ? coachFirst(target) : spell.name; const period = `${shortMonth(spell.started_at)} – ${shortMonth(spell.ended_at)}`;
  const proposed = spell.proposed_start ? periodPhrase(spell.proposed_start, spell.proposed_end) ?? '' : '';
  const cancel = async () => { if (busy) return; setBusy(true); try { await cancelCoachDates(spell.link_id); await invalidate(target?.id ?? ''); } catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, first)); if (coachErrorNeedsRefresh(code)) await invalidate(target?.id ?? ''); } finally { setBusy(false); } };
  if (dates) return <PastSpellDates spell={spell} viewerId={viewerId} onClose={onClose} />;
  return <CoachPanel onClose={onClose} busy={busy} label="coach122-past-spell-title"><div data-coach-past-spell><div className="coach109-who"><CoachIdentity size={44} name={spell.name} photo={spell.logo_url} /><div><b id="coach122-past-spell-title">{spell.name}</b><span>{c122('pastWho', { period })}</span></div><em className={`coach-change-${coachChangeTone(spell.change)}`}>{spell.change == null ? '—' : formatCoachChange(spell.change)}</em></div>{spell.proposed_by && spell.proposed_start ? <div className="coach121-wait"><div className={`coach121-kick${spell.proposed_by === 'coach' ? ' coach121-kick-bright' : ''}`}>{spell.proposed_by === 'coach' ? c121('waitingForYou') : c121('waitingFor', { first })}</div><p>{rich121(c122(spell.proposed_by === 'coach' ? 'pastTheirWait' : 'pastOwnWait', { first, period: proposed }))}</p>{spell.proposed_by === 'coach' ? <CoachRequestActions dates linkId={spell.link_id} viewerId={viewerId} coachId={target?.id} overlapName={first} start={spell.proposed_start} coachTarget={target ?? undefined} /> : <button type="button" className="coach113-plain" disabled={busy} data-coach-cancel-change onClick={() => void cancel()}>{c121('cancelChange')}</button>}</div> : <button type="button" className="coach109-sheet-row" data-coach-past-dates onClick={() => setDates(true)}>{c121('changeDates')}<small>›</small></button>}<button type="button" className="coach109-sheet-row" data-coach-past-view disabled={!target} onClick={() => { if (target) { onClose(); navigate(target.kind === 'pro' ? `/profile/${target.slug || target.id}` : `/business/${target.slug || target.id}`); } }}>{c122('viewPage')}<small>›</small></button><p>{c122('pastChangeNote', { name: spell.name })}</p></div></CoachPanel>;
}
function PastSpellDates({ spell, viewerId, onClose }: { spell: PastCoach; viewerId: string; onClose: () => void }) {
  const [start, setStart] = useState(toMonth(spell.started_at)); const [end, setEnd] = useState(toMonth(spell.ended_at)); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null); const invalidate = useInvalidateCoach(viewerId); const target = pastTarget(spell); const first = target ? coachFirst(target) : spell.name;
  const send = async () => { if (busy) return; setBusy(true); setError(null); try { await proposeCoachDates(spell.link_id, start, end); onClose(); await invalidate(target?.id ?? ''); } catch (e) { const code = coachErrorCode(e); setError(coachErrorCopy(code, first, { month: start })); if (coachErrorNeedsRefresh(code)) await invalidate(target?.id ?? ''); } finally { setBusy(false); } };
  return <CoachPanel onClose={onClose} busy={busy} label="coach122-past-dates-title"><h3 id="coach122-past-dates-title">{c122('pastDatesTitle', { first })}</h3><CoachMonthPickerPair start={start} end={end} onStart={setStart} onEnd={setEnd} now={new Date()} />{error && <div className="coach113-err">{error}</div>}<button type="button" className="coach109-remove" data-coach-dates-send disabled={busy} onClick={() => void send()}>Send to {first}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Back</button></CoachPanel>;
}
export function CoachPendingBlock({ request, viewerId, past = false }: { request: CoachRequest; viewerId: string; past?: boolean }) {
  const first = coachFirst(request); const period = periodPhrase(request.start, request.end) ?? ''; const text = past ? c122('pastPending', { period }) : request.reopen ? c122('pendingReopen', { first, month: monthLabel(request.start) }) : c122('pending', { first, month: monthLabel(request.start), he: 'they', confirms: 'confirm' });
  return <div className="coach121-ep" data-coach-pending data-coach-past-pending={past ? '' : undefined}><div className="coach121-kick">{c121('waitingFor', { first })}</div><p>{rich121(text)}</p><CoachRequestActions linkId={request.link_id} viewerId={viewerId} coachId={coachId(request) ?? ''} cancel overlapName={first} /></div>;
}
/** Brief 167 §7 (frame 24): the Edit profile look of the no-coach panel. Same
 * three doors as the panel it replaces there; behaviour is unchanged. */
function EditProfileCoachSheet({ spells, onClose, onFind, onPast, onSelect }: { spells: PastCoach[]; onClose: () => void; onFind: () => void; onPast: () => void; onSelect: (spell: PastCoach) => void }) {
  return <BizcSheet appearance="ep167" title={c122('coachRowTitle')} testId="ep-sheet-coach" onDone={onClose}>
    <div className="ep7-tile">
      <button type="button" className="ep7-lrow" data-coach-find-action onClick={onFind}><span className="ep7-lrow-lb" data-add="true"><Plus size={16} aria-hidden="true" />{c122('nameYourCoach')}</span><ChevronRight size={16} aria-hidden="true" /></button>
      <button type="button" className="ep7-lrow" data-coach-add-past onClick={onPast}><span className="ep7-lrow-lb" data-add="true"><Plus size={16} aria-hidden="true" />{c122('pastFindTitle')}</span><ChevronRight size={16} aria-hidden="true" /></button>
    </div>
    {spells.length > 0 && <><div className="ep7-seb">{c122('pastCoaches')}</div><div className="ep7-tile" data-coach-group="past-spells">{spells.map(p => <button key={p.link_id} type="button" className="ep7-coach" data-coach-picker-row={p.link_id} onClick={() => onSelect(p)}>
      <span className="ep7-coach-a" aria-hidden="true">{p.logo_url ? <img src={p.logo_url} alt="" /> : getInitialsFromName(p.name)}</span>
      <span className="ep7-coach-lb"><b>{p.name}</b><small>{shortMonth(p.started_at)} – {shortMonth(p.ended_at)}{p.change != null ? <> · {rich121(pastChange(p.change))}</> : null}</small></span>
      <ChevronRight size={16} aria-hidden="true" />
    </button>)}</div></>}
    <p className="ep7-note">Your coach confirms before the link shows on either profile.</p>
  </BizcSheet>;
}
export interface CoachRowActions { open: () => void }
export const YourCoachRow = forwardRef<CoachRowActions, { viewerId?: string; appearance?: 'editProfile' }>(function YourCoachRow({ viewerId, appearance }, ref) {
  const { t } = useTranslation(); const q = useMyCoach(viewerId); const requests = useMyCoachRequests(viewerId); const pastQ = useMyPastCoaches(viewerId); const [selectedPast, setSelectedPast] = useState<PastCoach | null>(null); const [mode, setMode] = useState<'manage' | 'empty' | 'find' | 'past' | 'dates' | null>(null);
  useImperativeHandle(ref, () => ({ open: () => { if (viewerId && q.isSuccess && !q.isError) setMode(q.data ? 'manage' : 'empty'); } }));
  if (!viewerId || !q.isSuccess || q.isError) return null;
  const coach = q.data; const spells = pastQ.isSuccess && !pastQ.isError ? pastQ.data ?? [] : [];
  const requestData = requests.isSuccess && !requests.isError ? normalizeCoachRequests(requests.data) : null;
  return <>{requestData?.pending && <CoachPendingBlock request={requestData.pending} viewerId={viewerId} />}{requestData?.past_pending?.map(r => <CoachPendingBlock key={r.link_id} request={r} viewerId={viewerId} past />)}{(requestData?.invites ?? []).map(invite => invite.suggested && invite.start ? <div key={invite.link_id} className="coach121-ep" data-coach-invitation data-coach-suggested><div className="coach121-kick coach121-kick-bright">{c141('waitingForYou')}</div><p>{rich121(c141('golferBox', { first: coachFirst(invite), start: monthLabel(invite.start), asked: monthLabel(invite.asked_start) }))}</p><IndexPreview viewerId={viewerId} start={invite.start} end={invite.end ?? null} className="coach121-prev" /><CoachRequestActions periods confirmLabel={c141('confirmDates')} linkId={invite.link_id} viewerId={viewerId} coachId={coachId(invite) ?? ''} coachTarget={memberTarget(invite)} overlapName={coachFirst(invite)} start={invite.start} onSettled={status => toast.success(golferSuggestionToast(status, coachFirst(invite), invite.start))} /></div> : <div key={invite.link_id} className="coach121-ep" data-coach-invitation><div className="coach121-kick coach121-kick-bright">{c121('waitingForYou')}</div><p>{rich121(c122(invite.reopen ? 'inviteReopen' : 'invite', { name: invite.name, his: 'their', dates: invite.start ? `, ${invite.end ? `**${periodPhrase(invite.start, invite.end)}**` : `since **${monthLabel(invite.start)}**`}` : '' }))}</p><CoachRequestActions periods linkId={invite.link_id} viewerId={viewerId} coachId={coachId(invite) ?? ''} coachTarget={memberTarget(invite)} overlapName={coachFirst(invite)} start={invite.start} /></div>)}{appearance === 'editProfile' && coach && <GolferDatesWaiting coach={coach} viewerId={viewerId} variant="editProfile" first={coachFirst(coach)} />}<Button variant="ghost" className={appearance ? 'ep-row ep7-row' : 'coach-edit-row'} data-your-coach data-row={appearance ? 'coach' : undefined} onClick={() => setMode(coach ? 'manage' : 'empty')}>{appearance ? <><span className="ep-row-label ep7-l">Coach</span><span className="ep7-v"><span className={`ep-row-value ep7-t${coach ? '' : ' ph'}`} data-testid="ep-golf-coach">{coach?.name ?? 'Name your coach'}</span></span><ChevronRight size={16} className="ep-row-chev ep7-cv" aria-hidden="true" /></> : <><span>{t('coach.yourCoach')}</span><span>{coach?.name ?? t('coach.notSet')}{coach && <small>{t('coach.since', { date: coachDate(coach.started_at) })}</small>}</span></>}</Button>{selectedPast ? <PastSpellSheet spell={selectedPast} viewerId={viewerId} onClose={() => setSelectedPast(null)} /> : mode === 'empty' && appearance === 'editProfile' ? <EditProfileCoachSheet spells={spells} onClose={() => setMode(null)} onFind={() => setMode('find')} onPast={() => setMode('past')} onSelect={setSelectedPast} /> : mode === 'empty' ? <CoachPanel onClose={() => setMode(null)} label="coach122-row-title"><h3 id="coach122-row-title">{c122('coachRowTitle')}</h3><button type="button" className="coach109-sheet-row" data-coach-find-action onClick={() => setMode('find')}>{c122('nameYourCoach')}<small>›</small></button><button type="button" className="coach109-sheet-row" data-coach-add-past onClick={() => setMode('past')}>{c122('pastFindTitle')}<small>›</small></button><PastSpellsList spells={spells} onSelect={setSelectedPast} /></CoachPanel> : <>{mode === 'manage' && coach && <CoachManageSheet key={coach.link_id} coach={coach} viewerId={viewerId} onClose={() => setMode(null)} onChange={() => setMode('find')} onDates={() => setMode('dates')} onPast={() => setMode('past')} />}{mode === 'dates' && coach && <ChangeDatesSheet coach={coach} viewerId={viewerId} onClose={() => setMode(null)} />}{mode === 'past' && <CoachFindSheet past viewerId={viewerId} current={coach} onClose={() => setMode(null)} />}{mode === 'find' && <CoachFindSheet viewerId={viewerId} current={coach} onClose={() => setMode(null)} />}</>}</>;
});
