import { forwardRef, useImperativeHandle, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { toast } from '@/lib/toast';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { coachRpc, useInvalidateCoach, useMyCoach, useCoachHandicap, setCoachOptions } from './hooks';
import { useMyCoachRequests, respondCoachLink, cancelCoachRequest, respondCoachDates, proposeCoachDates, useCoachIndexHistory } from './requestHooks';
import { CoachPeriodPicker, CoachMonthPicker } from './CoachPeriodPicker';
import { coachErrorCode, coachErrorCopy, indexAtMonth, indexNow, latestMonth, monthLabel, overlapCopy, periodsOverlap, shortMonth, startLabel, toMonth, periodPhrase } from './coachPeriodRules';
import { coachChangeTone, coachVoice } from './coaching108Rules';
import { c121, rich121, verbs121 } from './coach121Copy';
import { formatHcp } from '@/lib/formatHcp';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { normalizeCoachRequests, coachPeriodOf } from './readNormalization';
import { coachDate, coachId, formatCoachChange, type CoachBusiness, type CoachCandidate, type CoachTarget, type MyCoach } from './contracts';
import { coachProgress } from './copy';
import './coach.css';
import { ChevronRight } from 'lucide-react';
export function CoachSteps({ coach }: { coach?: string } = {}) {
  const { t } = useTranslation();
  return <div className="coach-steps" data-coach-steps>{[1, 2, 3, 4].map(n => <div key={n} className="coach-step" data-coach-step={n}><span>{n}</span><p><b>{t(`coach.steps.${n}.title`)}</b> {t(`coach.steps.${n}.body`, { coach: coach ?? "your coach" })}</p></div>)}</div>;
}
export function CoachOptions({ name, kind, show, disabled, onShow, share, onShare }: { name: string; kind?: CoachTarget['kind']; show: boolean; disabled?: boolean; onShow: (v: boolean) => void; share?: boolean; onShare?: (v: boolean) => void }) {
  const { t } = useTranslation();
  const shareTitle = c121('shareTitle', { first: coachFirst({ name, kind }) }, t);
  /* Brief 121: the opt-in peers switch sits under Show on my profile and starts off. */
  return <div className="coach-options"><label className="coach-option"><span><b>{t('coach.show')}</b><small>{t(kind === 'pro' ? 'coach.showSubPro' : 'coach.showSub', { name })}</small></span><Switch data-coach-option="show" variant="slate" aria-label={t('coach.show')} checked={show} onCheckedChange={onShow} disabled={disabled} /></label>{onShare && <label className="coach-option" data-coach-option-row="share"><span><b>{shareTitle}</b><small>{c121('shareSubName', {}, t)}</small></span><Switch data-coach-option="share" variant="slate" aria-label={shareTitle} checked={!!share} onCheckedChange={onShare} disabled={disabled} /></label>}</div>;
}
/** All confirmation entrypoints share success-only settlement and complete cache invalidation. */
export function CoachRequestActions({ linkId, viewerId, coachId: targetId = '', cancel = false, onSettled, outline = false, dates = false, periods = false, overlapName }: { linkId: string; viewerId: string; coachId?: string; cancel?: boolean; outline?: boolean; onSettled?: (status: string) => void; dates?: boolean; periods?: boolean; overlapName?: string }) {
  const [busy, setBusy] = useState(false); const invalidate = useInvalidateCoach(viewerId);
  const answer = async (accept: boolean) => {
    if (busy) return; setBusy(true);
    try {
      const result = cancel ? await cancelCoachRequest(linkId) : dates ? await respondCoachDates(linkId, accept) : await respondCoachLink(linkId, accept);
      onSettled?.(typeof result?.status === 'string' ? result.status : accept ? 'confirmed' : 'declined'); await invalidate(targetId);
    } catch (error) { toast.error(dates && overlapName && accept && coachErrorCode(error) === 'overlap' ? c121('respondOverlap', { first: overlapName }) : 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  /* Brief 113 dated rows: native mock113 buttons; Confirm dates answers a date change. */
  if ((dates || periods) && !cancel) return <div className="coach113-acts" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}><button type="button" className="coach113-confirm" data-coach-confirm data-coach-dates={dates ? '' : undefined} disabled={busy} onClick={() => void answer(true)}>{dates ? 'Confirm dates' : 'Confirm'}</button><button type="button" className="coach113-decline" data-coach-decline disabled={busy} onClick={() => void answer(false)}>Decline</button></div>;
  return <div className="coach-confirm-actions" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>{cancel ? <Button variant="ghost" className="coach-link coach-small" data-coach-cancel disabled={busy} onClick={() => void answer(false)}>Cancel request</Button> : <><Button className="coach-action coach-small" data-coach-confirm disabled={busy} onClick={() => void answer(true)}>Confirm</Button><Button variant={outline ? 'outline' : 'ghost'} className={`coach-link coach-small${outline ? ' coach-decline-outline' : ''}`} data-coach-decline disabled={busy} onClick={() => void answer(false)}>Decline</Button></>}</div>;
}
export function CoachConnectSheet({ business, open, onClose }: { business: CoachBusiness; open: boolean; onClose: () => void }) {
  const { t } = useTranslation(); const navigate = useNavigate();
  return <BottomSheet open={open} onClose={onClose} scrollBody><div className="coach-sheet" data-coach-connect><h2>{t('coach.connectTitle')}</h2><p className="coach-lead">{t('coach.connectBody', { name: business.name })}</p><Button className="coach-action" data-coach-connect-action onClick={() => { onClose(); navigate('/manage/handicap'); }}>{t('coach.connectAction')}</Button><Button variant="ghost" className="coach-link" onClick={onClose}>{t('coach.notNow')}</Button></div></BottomSheet>;
}
export function CoachNameSheet({ business, current, viewerId, open, onClose, onNoHandicap }: { business: CoachTarget; current: MyCoach | null; viewerId: string; open: boolean; onClose: () => void; onNoHandicap: () => void }) {
  const { t } = useTranslation();
  const [show, setShow] = useState(true); const [share, setShare] = useState(false); const [step, setStep] = useState<'intro' | 'period'>('intro');
  const switching = !!current && coachId(current) !== business.id;
  if (step === 'period') return <CoachPeriodSheet business={business} current={current} viewerId={viewerId} show={show} share={share} onBack={() => setStep('intro')} onClose={onClose} onNoHandicap={onNoHandicap} />;
  return <BottomSheet open={open} onClose={onClose} scrollBody><div className="coach-sheet" data-coach-name><h2>{t(switching ? 'coach.switchTitle' : 'coach.nameTitle', { name: business.name })}</h2>{switching && <p className="coach-lead" data-coach-switch-line>{t('coach.switchLine', { name: current.name })}</p>}<CoachSteps coach={business.name} /><CoachOptions name={business.name} kind={business.kind} show={show} onShow={setShow} share={share} onShare={setShare} /><Button className="coach-action" data-coach-name-action onClick={() => setStep('period')}>{t(switching ? 'coach.switchAction' : 'coach.nameAction')}</Button><Button variant="ghost" className="coach-link" onClick={onClose}>{t('coach.notNow')}</Button></div></BottomSheet>;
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
  const actions = <CoachRequestActions dates linkId={coach.link_id} viewerId={viewerId} coachId={coachId(coach) ?? ''} overlapName={first} onSettled={status => toast.success(golferDatesToast(status, first, period, current))} />;
  if (variant === 'box') return <div className="coach108-relationship coach121-waitcard" data-coach-relationship="coach-dates-waiting"><div className="coach108-kicker">{c121('waitingForYou', {}, t)}</div><p data-coach-waiting-text>{rich121(text)}</p><IndexPreview viewerId={viewerId} start={start} end={end} className="coach121-prev" />{actions}</div>;
  if (variant === 'manage') return <div className="coach121-wait" data-coach-golfer-waiting="manage"><div className="coach121-kick">{c121('waitingForYou', {}, t)}</div><p data-coach-waiting-text>{rich121(text)}</p>{actions}</div>;
  return <div className="coach121-ep" data-coach-golfer-waiting="editProfile"><div className="coach121-kick coach121-kick-bright">{c121('waitingForYou', {}, t)}</div><p data-coach-waiting-text>{rich121(text)}</p><IndexPreview viewerId={viewerId} start={start} end={end} className="coach121-prev" />{actions}</div>;
}
/** Brief 113 2(a): "Since when has {First} coached you?" before the final send. */
export function CoachPeriodSheet({ business, current, viewerId, show, share = false, onBack, onClose, onNoHandicap }: { business: CoachTarget; current: MyCoach | null; viewerId: string; show: boolean; share?: boolean; onBack: () => void; onClose: () => void; onNoHandicap: () => void }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const now = new Date(); const [start, setStart] = useState(latestMonth(now)); const [end, setEnd] = useState(latestMonth(now));
  const [still, setStill] = useState(true); const [busy, setBusy] = useState(false); const [overlap, setOverlap] = useState<string | null>(null);
  const first = coachFirst(business);
  const submit = async () => {
    if (busy) return; setBusy(true); setOverlap(null);
    try {
      const named = await coachRpc<MyCoach | null>('name_coach', { ...targetArgs(business), p_show_on_profile: show, p_share_name: share, p_start: start, ...(still ? {} : { p_end: end }) });
      onClose(); toast.success(t(named ? 'coach.namedToast' : 'coach.pendingToast', { name: business.name })); await invalidate(business.id, current ? coachId(current) ?? undefined : undefined);
    } catch (error) {
      const code = coachErrorCode(error);
      if (code === 'no_handicap') onNoHandicap();
      else if (code === 'overlap') { const hit = ownPeriods(current).find(p => periodsOverlap(start, still ? null : end, p.start, p.end)) ?? ownPeriods(current)[0]; setOverlap(hit ? overlapCopy(hit.name, hit.start) : coachErrorCopy('unknown')); }
      else toast.error(coachErrorCopy(code, business.name));
    } finally { setBusy(false); }
  };
  return <PeriodShell onClose={onClose} busy={busy} label="coach113-name-title"><h3 id="coach113-name-title">Since when has {first} coached you?</h3><p>Choose the month you started. {first} confirms the dates, then your results count from then.</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={`${first} still coaches me`} now={now} /><IndexPreview viewerId={viewerId} start={start} />{overlap && <div className="coach113-err" data-coach-overlap>{overlap}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-period-send disabled={busy} onClick={() => void submit()}>Send to {first}</button><button type="button" className="coach109-cancel" data-coach-period-back disabled={busy} onClick={onBack}>Back</button></PeriodShell>;
}
/** Brief 113 2(b): a past coach with From and Until; overlaps are checked here first and again by the server. */
export function PastCoachSheet({ coach, mine, viewerId, onChange, onClose }: { coach: CoachTarget; mine: MyCoach | null; viewerId: string; onChange: () => void; onClose: () => void }) {
  const invalidate = useInvalidateCoach(viewerId);
  const now = new Date(); const [start, setStart] = useState(latestMonth(now)); const [end, setEnd] = useState(latestMonth(now));
  const [busy, setBusy] = useState(false); const [serverOverlap, setServerOverlap] = useState(false);
  const periods = ownPeriods(mine); const hit = periods.find(p => periodsOverlap(start, end, p.start, p.end)) ?? (serverOverlap ? periods[0] : undefined);
  const blocked = !!hit || serverOverlap;
  const submit = async () => {
    if (busy || blocked) return; setBusy(true);
    try {
      await coachRpc('name_coach', { ...targetArgs(coach), p_show_on_profile: false, p_share_name: false, p_start: start, p_end: end });
      onClose(); toast.success(`${coach.name} will be asked to confirm.`); await invalidate(coach.id);
    } catch (error) {
      const code = coachErrorCode(error);
      if (code === 'overlap') setServerOverlap(true); else toast.error(coachErrorCopy(code, coach.name));
    } finally { setBusy(false); }
  };
  const change = (set: (v: string) => void) => (v: string) => { setServerOverlap(false); set(v); };
  return <PeriodShell onClose={onClose} busy={busy} label="coach113-past-title"><h3 id="coach113-past-title">Add a past coach</h3><p>A coach you had before. They confirm the dates too, and your time with them counts towards their results.</p><div className="coach113-plab">Coach</div><div className="coach113-pick coach113-one"><span className="coach113-select coach113-coach" data-coach-past-coach><b>{coach.name}</b><button type="button" data-coach-past-change onClick={onChange}>Change</button></span></div><CoachMonthPickerPair start={start} end={end} onStart={change(setStart)} onEnd={change(setEnd)} now={now} />{blocked && <div className="coach113-err" data-coach-overlap>{hit ? overlapCopy(hit.name, hit.start) : coachErrorCopy('unknown')}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-period-send disabled={busy || blocked} onClick={() => void submit()}>Send to {coach.name}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Cancel</button></PeriodShell>;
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
    catch (error) { const code = coachErrorCode(error); const past = coachPeriodOf(coach).past.find(p => periodsOverlap(start, still ? null : end, p.started_at, p.ended_at)); if (code === 'overlap') setOverlap(past ? overlapCopy(past.name, past.started_at) : coachErrorCopy('unknown')); else toast.error(coachErrorCopy(code, coach.name)); }
    finally { setBusy(false); }
  };
  return <PeriodShell onClose={onClose} busy={busy} label="coach113-dates-title"><h3 id="coach113-dates-title">{c121('golferSheetTitle', { first }, t)}</h3><p data-coach-dates-body>{rich121(c121('golferSheetBody', { first, he: v.he, ...verbs121(v.he), current: startLabel(coach.started_at, period.periodSet) }, t))}</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={c121('golferStill', { first }, t)} startLabel={still ? 'Since' : 'From'} now={now} /><IndexPreview viewerId={viewerId} start={start} end={still ? null : end} className="coach121-prev16" />{overlap && <div className="coach113-err" data-coach-overlap>{overlap}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-dates-send disabled={busy} onClick={() => void submit()}>Send to {first}</button><button type="button" className="coach109-cancel" disabled={busy} onClick={onClose}>Back</button></PeriodShell>;
}
export function CoachNamingFlow({ business, current, viewerId, onClose }: { business: CoachTarget; current: MyCoach | null; viewerId: string; onClose: () => void }) {
  const handicap = useCoachHandicap(viewerId); const [forceConnect, setForceConnect] = useState(false);
  if (handicap.loading) return null;
  return handicap.current == null || forceConnect
    ? <CoachConnectSheet business={business} open onClose={onClose} />
    : <CoachNameSheet business={business} current={current} viewerId={viewerId} open onClose={onClose} onNoHandicap={() => setForceConnect(true)} />;
}
/** Brief 60: one server search for coaching businesses and verified teaching pros; order is the server's. */
export async function searchCoaches(search: string): Promise<CoachCandidate[]> {
  return (await coachRpc<CoachCandidate[] | null>('search_coaches', { p_query: search })) ?? [];
}
function CoachFindSheet({ viewerId, current, onClose, past = false }: { viewerId: string; current: MyCoach | null; onClose: () => void; past?: boolean }) {
  const { t } = useTranslation(); const [search, setSearch] = useState(''); const [selected, setSelected] = useState<CoachTarget | null>(null);
  const q = useQuery({ queryKey: ['coach-search', search.trim()], enabled: search.trim().length > 0, retry: false, queryFn: () => searchCoaches(search.trim()) });
  if (selected && past) return <PastCoachSheet key={selected.id} coach={selected} mine={current} viewerId={viewerId} onChange={() => setSelected(null)} onClose={onClose} />;
  if (selected) return <CoachNamingFlow key={selected.id} business={selected} current={current} viewerId={viewerId} onClose={onClose} />;
  return <BottomSheet open onClose={onClose} scrollBody><div className="coach-sheet" data-coach-find><h2>{t('coach.findTitle')}</h2><Input className="coach-search" data-coach-search aria-label={t('coach.findTitle')} value={search} placeholder={t('coach.searchPlaceholder')} onChange={e => setSearch(e.target.value)} />{search.trim().length > 0 && (q.isError ? <p className="coach-search-state" data-coach-search-error>{t('coach.searchError')}</p> : q.isPending ? <p className="coach-search-state" role="status" data-coach-search-loading>{t('coach.searching')}</p> : q.data && q.data.length === 0 ? <div className="coach-search-state" data-coach-search-empty><p>{t('coach.searchEmpty', { query: search.trim() })}</p><p>{t('coach.searchEmptyBody')}</p></div> : null)}{!q.isError && q.data?.map(b => <Button key={b.id} variant="ghost" className="coach-person-row" data-coach-search-result={b.id} data-coach-kind={b.kind} onClick={() => setSelected({ kind: b.kind, id: b.id, name: b.name, logo_url: b.avatar_url, slug: b.slug, category: b.kind === 'business' ? b.subtitle : null })}><SquircleAvatar size={36} src={b.avatar_url} alt={b.name} hairlineRing /><span className="coach-person-text"><b>{b.kind === 'pro' ? <InlineProMemberName userId={b.id}>{b.name}</InlineProMemberName> : b.name}</b><small data-coach-subtitle>{b.kind === 'pro' ? (b.subtitle ? `${t('coach.teachingPro', { defaultValue: 'Teaching pro' })} · ${b.subtitle}` : t('coach.teachingPro', { defaultValue: 'Teaching pro' })) : b.subtitle === 'Golf Academy' ? t('business.hero.word.academy', { defaultValue: 'Golf academy' }) : t('business.hero.word.coach', { defaultValue: 'Golf coach' })}</small></span><span className="coach-person-chev" aria-hidden>›</span></Button>)}</div></BottomSheet>;
}
function CoachSwitchRow({ title, sub, checked, disabled, onChange, name }: { title: string; sub: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; name: string }) {
  return <label className="coach121-swrow" data-coach-manage-row={name}><span><b>{title}</b><small>{sub}</small></span><Switch data-coach-option={name} aria-label={title} checked={checked} disabled={disabled} onCheckedChange={onChange} /></label>;
}
function CoachManageSheet({ coach, viewerId, onClose, onChange, onDates, onPast }: { coach: MyCoach; viewerId: string; onClose: () => void; onChange: () => void; onDates: () => void; onPast: () => void }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const [options, setOptions] = useState({ show: coach.show_on_profile, share: coach.show_to_golfers === true }); const [busy, setBusy] = useState(false);
  const period = coachPeriodOf(coach); const first = coachFirst(coach);
  /* Brief 121: each switch flips optimistically and reverts on error; the other field is left alone. */
  const update = async (key: 'show' | 'share', value: boolean) => {
    if (busy) return; const previous = options; setOptions({ ...options, [key]: value }); setBusy(true);
    try { await setCoachOptions(key === 'show' ? value : null, key === 'share' ? value : null); await invalidate(coachId(coach) ?? ''); }
    catch { setOptions(previous); toast.error(t('coach.error')); } finally { setBusy(false); }
  };
  const stop = async () => {
    if (busy) return; setBusy(true);
    try { await coachRpc('stop_coach'); onClose(); toast.success(t('coach.stoppedToast', { name: coach.name })); await invalidate(coachId(coach) ?? ''); }
    catch { toast.error(t('coach.error')); } finally { setBusy(false); }
  };
  const waiting = period.proposedBy === 'coach' && !!period.proposedStart;
  /* Brief 113 2(c), Brief 121: Change dates (or the waiting block), Add a past coach, two switches, Change coach, Stop coaching; past coaches underneath. */
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className="coach109-sheet" ariaLabelledBy="coach113-manage-title"><div className="coach109-sheet-body" data-coach-manage><div className="coach113-who"><span className="coach109-avatar">{coach.logo_url ? <img src={coach.logo_url} alt="" /> : getInitialsFromName(coach.name)}</span><div><b id="coach113-manage-title">{coach.name}</b><span data-coach-manage-since>Your coach since {startLabel(coach.started_at, period.periodSet)}</span></div></div>
    {waiting ? <GolferDatesWaiting coach={coach} viewerId={viewerId} variant="manage" first={first} /> : <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="dates" disabled={busy} onClick={onDates}>Change dates<small aria-hidden>›</small></button>}
    <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="past" disabled={busy} onClick={onPast}>Add a past coach<small aria-hidden>›</small></button>
    <CoachSwitchRow name="show" title={t('coach.show')} sub={t(coach.kind === 'pro' ? 'coach.showSubPro' : 'coach.showSub', { name: coach.name })} checked={options.show} disabled={busy} onChange={value => void update('show', value)} />
    <CoachSwitchRow name="share" title={c121('shareTitle', { first }, t)} sub={c121('shareSubManage', {}, t)} checked={options.share} disabled={busy} onChange={value => void update('share', value)} />
    <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="change" data-coach-change disabled={busy} onClick={onChange}>Change coach<small aria-hidden>›</small></button>
    <button type="button" className="coach109-sheet-row coach113-row" data-coach-manage-row="stop" data-coach-stop disabled={busy} onClick={() => void stop()}>Stop coaching<small aria-hidden>›</small></button>
    {period.past.length > 0 && <p className="coach113-past" data-coach-past-list>Past coaches: {period.past.map(p => `${p.name}, ${shortMonth(p.started_at)} – ${shortMonth(p.ended_at)}`).join('; ')}.</p>}
  </div></BottomSheet>;
}
export interface CoachRowActions { open: () => void }
export const YourCoachRow = forwardRef<CoachRowActions, { viewerId?: string; appearance?: 'editProfile' }>(function YourCoachRow({ viewerId, appearance }, ref) {
  const { t } = useTranslation(); const q = useMyCoach(viewerId); const requests = useMyCoachRequests(viewerId); const [mode, setMode] = useState<'manage' | 'find' | 'past' | 'dates' | null>(null);
  useImperativeHandle(ref, () => ({ open: () => { if (viewerId && q.isSuccess && !q.isError) setMode(q.data ? 'manage' : 'find'); } }));
  if (!viewerId || !q.isSuccess || q.isError) return null;
  const coach = q.data;
  const requestData = requests.isSuccess && !requests.isError ? normalizeCoachRequests(requests.data) : null;
  return <>{requestData?.pending && <div className="coach-edit-request" data-coach-pending><p>Waiting for {requestData.pending.name} to confirm</p><CoachRequestActions linkId={requestData.pending.link_id} viewerId={viewerId} coachId={coachId(requestData.pending) ?? ''} cancel /></div>}{(requestData?.invites ?? []).map(invite => <div key={invite.link_id} className="coach-edit-request" data-coach-invitation><p>{invite.name} wants to add you as one of their golfers{periodPhrase(invite.start, invite.end) ? `, ${isPastPhrase(invite) ? '' : 'since '}${periodPhrase(invite.start, invite.end)}` : ''}</p><CoachRequestActions linkId={invite.link_id} viewerId={viewerId} coachId={coachId(invite) ?? ''} /></div>)}{appearance === 'editProfile' && coach && <GolferDatesWaiting coach={coach} viewerId={viewerId} variant="editProfile" first={coachFirst(coach)} />}<Button variant="ghost" className={appearance ? 'ep-row' : 'coach-edit-row'} data-your-coach data-row={appearance ? 'coach' : undefined} onClick={() => setMode(coach ? 'manage' : 'find')}>{appearance ? <><span className="ep-row-label">Coach</span><span className={`ep-row-value${coach ? '' : ' ph'}`} data-testid="ep-golf-coach">{coach?.name ?? 'Name your coach'}</span><ChevronRight size={18} className="ep-row-chev" aria-hidden="true" /></> : <><span>{t('coach.yourCoach')}</span><span>{coach?.name ?? t('coach.notSet')}{coach && <small>{t('coach.since', { date: coachDate(coach.started_at) })}</small>}</span></>}</Button>{mode === 'manage' && coach && <CoachManageSheet key={coach.link_id} coach={coach} viewerId={viewerId} onClose={() => setMode(null)} onChange={() => setMode('find')} onDates={() => setMode('dates')} onPast={() => setMode('past')} />}{mode === 'dates' && coach && <ChangeDatesSheet coach={coach} viewerId={viewerId} onClose={() => setMode(null)} />}{mode === 'past' && <CoachFindSheet past viewerId={viewerId} current={coach} onClose={() => setMode(null)} />}{mode === 'find' && <CoachFindSheet viewerId={viewerId} current={coach} onClose={() => setMode(null)} />}</>;
});

const isPastPhrase = (r: { end?: string | null }) => typeof r.end === 'string' && /^\d{4}-\d{2}-\d{2}/.test(r.end);
