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
import { coachRpc, useInvalidateCoach, useMyCoach, useCoachHandicap } from './hooks';
import { useMyCoachRequests, respondCoachLink, cancelCoachRequest } from './requestHooks';
import { normalizeCoachRequests } from './readNormalization';
import { coachDate, coachId, type CoachBusiness, type CoachCandidate, type CoachTarget, type MyCoach } from './contracts';
import { coachProgress } from './copy';
import './coach.css';
import { ChevronRight } from 'lucide-react';
export function CoachSteps({ coach }: { coach?: string } = {}) {
  const { t } = useTranslation();
  return <div className="coach-steps" data-coach-steps>{[1, 2, 3, 4].map(n => <div key={n} className="coach-step" data-coach-step={n}><span>{n}</span><p><b>{t(`coach.steps.${n}.title`)}</b> {t(`coach.steps.${n}.body`, { coach: coach ?? "your coach" })}</p></div>)}</div>;
}
export function CoachOptions({ name, show, disabled, onShow }: { name: string; show: boolean; disabled?: boolean; onShow: (v: boolean) => void }) {
  const { t } = useTranslation();
  return <div className="coach-options"><label className="coach-option"><span><b>{t('coach.show')}</b><small>{t('coach.showSub', { name })}</small></span><Switch data-coach-option="show" variant="slate" aria-label={t('coach.show')} checked={show} onCheckedChange={onShow} disabled={disabled} /></label></div>;
}
/** All confirmation entrypoints share success-only settlement and complete cache invalidation. */
export function CoachRequestActions({ linkId, viewerId, coachId: targetId = '', cancel = false, onSettled, outline = false }: { linkId: string; viewerId: string; coachId?: string; cancel?: boolean; outline?: boolean; onSettled?: (status: string) => void }) {
  const [busy, setBusy] = useState(false); const invalidate = useInvalidateCoach(viewerId);
  const answer = async (accept: boolean) => {
    if (busy) return; setBusy(true);
    try {
      const result = cancel ? await cancelCoachRequest(linkId) : await respondCoachLink(linkId, accept);
      onSettled?.(result.status); await invalidate(targetId);
    } catch { toast.error('Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className="coach-confirm-actions" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>{cancel ? <Button variant="ghost" className="coach-link coach-small" data-coach-cancel disabled={busy} onClick={() => void answer(false)}>Cancel request</Button> : <><Button className="coach-action coach-small" data-coach-confirm disabled={busy} onClick={() => void answer(true)}>Confirm</Button><Button variant={outline ? 'outline' : 'ghost'} className={`coach-link coach-small${outline ? ' coach-decline-outline' : ''}`} data-coach-decline disabled={busy} onClick={() => void answer(false)}>Decline</Button></>}</div>;
}
export function CoachConnectSheet({ business, open, onClose }: { business: CoachBusiness; open: boolean; onClose: () => void }) {
  const { t } = useTranslation(); const navigate = useNavigate();
  return <BottomSheet open={open} onClose={onClose} scrollBody><div className="coach-sheet" data-coach-connect><h2>{t('coach.connectTitle')}</h2><p className="coach-lead">{t('coach.connectBody', { name: business.name })}</p><Button className="coach-action" data-coach-connect-action onClick={() => { onClose(); navigate('/manage/handicap'); }}>{t('coach.connectAction')}</Button><Button variant="ghost" className="coach-link" onClick={onClose}>{t('coach.notNow')}</Button></div></BottomSheet>;
}
export function CoachNameSheet({ business, current, viewerId, open, onClose, onNoHandicap }: { business: CoachTarget; current: MyCoach | null; viewerId: string; open: boolean; onClose: () => void; onNoHandicap: () => void }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const [show, setShow] = useState(true); const [busy, setBusy] = useState(false);
  const switching = !!current && coachId(current) !== business.id;
  const submit = async () => {
    if (busy) return; setBusy(true);
    try {
      const named = await coachRpc<MyCoach | null>('name_coach', { ...(business.kind === 'pro' ? { p_coach_user_id: business.id } : { p_business_id: business.id }), p_show_on_profile: show });
      onClose(); toast.success(t(named ? 'coach.namedToast' : 'coach.pendingToast', { name: business.name })); await invalidate(business.id, current ? coachId(current) ?? undefined : undefined);
    } catch (error) {
      if (String((error as { message?: string })?.message ?? error).includes('no_handicap')) { onNoHandicap(); }
      else toast.error(t('coach.error'));
    } finally { setBusy(false); }
  };
  return <BottomSheet open={open} onClose={() => { if (!busy) onClose(); }} scrollBody><div className="coach-sheet" data-coach-name><h2>{t(switching ? 'coach.switchTitle' : 'coach.nameTitle', { name: business.name })}</h2>{switching && <p className="coach-lead" data-coach-switch-line>{t('coach.switchLine', { name: current.name })}</p>}<CoachSteps coach={business.name} /><CoachOptions name={business.name} show={show} disabled={busy} onShow={setShow} /><Button className="coach-action" data-coach-name-action disabled={busy} onClick={() => void submit()}>{t(switching ? 'coach.switchAction' : 'coach.nameAction')}</Button><Button variant="ghost" className="coach-link" disabled={busy} onClick={onClose}>{t('coach.notNow')}</Button></div></BottomSheet>;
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
function CoachFindSheet({ viewerId, current, onClose }: { viewerId: string; current: MyCoach | null; onClose: () => void }) {
  const { t } = useTranslation(); const [search, setSearch] = useState(''); const [selected, setSelected] = useState<CoachTarget | null>(null);
  const q = useQuery({ queryKey: ['coach-search', search.trim()], enabled: search.trim().length > 0, retry: false, queryFn: () => searchCoaches(search.trim()) });
  if (selected) return <CoachNamingFlow key={selected.id} business={selected} current={current} viewerId={viewerId} onClose={onClose} />;
  return <BottomSheet open onClose={onClose} scrollBody><div className="coach-sheet" data-coach-find><h2>{t('coach.findTitle')}</h2><Input className="coach-search" data-coach-search aria-label={t('coach.findTitle')} value={search} placeholder={t('coach.searchPlaceholder')} onChange={e => setSearch(e.target.value)} />{search.trim().length > 0 && (q.isError ? <p className="coach-search-state" data-coach-search-error>{t('coach.searchError')}</p> : q.isPending ? <p className="coach-search-state" role="status" data-coach-search-loading>{t('coach.searching')}</p> : q.data && q.data.length === 0 ? <div className="coach-search-state" data-coach-search-empty><p>{t('coach.searchEmpty', { query: search.trim() })}</p><p>{t('coach.searchEmptyBody')}</p></div> : null)}{!q.isError && q.data?.map(b => <Button key={b.id} variant="ghost" className="coach-person-row" data-coach-search-result={b.id} data-coach-kind={b.kind} onClick={() => setSelected({ kind: b.kind, id: b.id, name: b.name, logo_url: b.avatar_url, slug: b.slug, category: b.kind === 'business' ? b.subtitle : null })}><SquircleAvatar size={36} src={b.avatar_url} alt={b.name} hairlineRing /><span className="coach-person-text"><b>{b.kind === 'pro' ? <InlineProMemberName userId={b.id}>{b.name}</InlineProMemberName> : b.name}</b><small data-coach-subtitle>{b.kind === 'pro' ? (b.subtitle ? `${t('coach.teachingPro', { defaultValue: 'Teaching pro' })} · ${b.subtitle}` : t('coach.teachingPro', { defaultValue: 'Teaching pro' })) : b.subtitle === 'Golf Academy' ? t('business.hero.word.academy', { defaultValue: 'Golf academy' }) : t('business.hero.word.coach', { defaultValue: 'Golf coach' })}</small></span><span className="coach-person-chev" aria-hidden>›</span></Button>)}</div></BottomSheet>;
}
function CoachManageSheet({ coach, viewerId, onClose, onChange }: { coach: MyCoach; viewerId: string; onClose: () => void; onChange: () => void }) {
  const { t } = useTranslation(); const invalidate = useInvalidateCoach(viewerId);
  const [options, setOptions] = useState({ show: coach.show_on_profile }); const [busy, setBusy] = useState(false);
  const update = async (key: 'show', value: boolean) => {
    if (busy) return; const previous = options; setOptions({ ...options, [key]: value }); setBusy(true);
    try { await coachRpc('set_coach_options', { p_show_on_profile: key === 'show' ? value : null, p_share_name: null }); await invalidate(coachId(coach) ?? ''); }
    catch { setOptions(previous); toast.error(t('coach.error')); } finally { setBusy(false); }
  };
  const stop = async () => {
    if (busy) return; setBusy(true);
    try { await coachRpc('stop_coach'); onClose(); toast.success(t('coach.stoppedToast', { name: coach.name })); await invalidate(coachId(coach) ?? ''); }
    catch { toast.error(t('coach.error')); } finally { setBusy(false); }
  };
  return <BottomSheet open onClose={() => { if (!busy) onClose(); }} scrollBody><div className="coach-sheet" data-coach-manage><h2>{t('coach.yourCoach')}</h2><div className="coach-pick"><SquircleAvatar size={36} src={coach.logo_url} alt={coach.name} hairlineRing /><span className="coach-person-text"><b>{coach.name}</b><small>{t('coach.sinceProgress', { date: coachDate(coach.started_at), progress: coachProgress(coach.measured ? coach.change : null, t) })}</small></span></div><CoachOptions name={coach.name} show={options.show} disabled={busy} onShow={v => void update('show', v)} /><p className="coach-lead">{t('coach.stopBody')}</p><Button variant="outline" className="coach-danger" data-coach-stop disabled={busy} onClick={() => void stop()}>{t('coach.stopAction')}</Button><Button variant="ghost" className="coach-link" data-coach-change disabled={busy} onClick={onChange}>{t('coach.changeAction')}</Button></div></BottomSheet>;
}
export interface CoachRowActions { open: () => void }
export const YourCoachRow = forwardRef<CoachRowActions, { viewerId?: string; appearance?: 'editProfile' }>(function YourCoachRow({ viewerId, appearance }, ref) {
  const { t } = useTranslation(); const q = useMyCoach(viewerId); const requests = useMyCoachRequests(viewerId); const [mode, setMode] = useState<'manage' | 'find' | null>(null);
  useImperativeHandle(ref, () => ({ open: () => { if (viewerId && q.isSuccess && !q.isError) setMode(q.data ? 'manage' : 'find'); } }));
  if (!viewerId || !q.isSuccess || q.isError) return null;
  const coach = q.data;
  const requestData = requests.isSuccess && !requests.isError ? normalizeCoachRequests(requests.data) : null;
  return <>{requestData?.pending && <div className="coach-edit-request" data-coach-pending><p>Waiting for {requestData.pending.name} to confirm</p><CoachRequestActions linkId={requestData.pending.link_id} viewerId={viewerId} coachId={coachId(requestData.pending) ?? ''} cancel /></div>}{(requestData?.invites ?? []).map(invite => <div key={invite.link_id} className="coach-edit-request" data-coach-invitation><p>{invite.name} wants to add you as one of their golfers</p><CoachRequestActions linkId={invite.link_id} viewerId={viewerId} coachId={coachId(invite) ?? ''} /></div>)}<Button variant="ghost" className={appearance ? 'ep-row' : 'coach-edit-row'} data-your-coach data-row={appearance ? 'coach' : undefined} onClick={() => setMode(coach ? 'manage' : 'find')}>{appearance ? <><span className="ep-row-label">Coach</span><span className={`ep-row-value${coach ? '' : ' ph'}`} data-testid="ep-golf-coach">{coach?.name ?? 'Name your coach'}</span><ChevronRight size={18} className="ep-row-chev" aria-hidden="true" /></> : <><span>{t('coach.yourCoach')}</span><span>{coach?.name ?? t('coach.notSet')}{coach && <small>{t('coach.since', { date: coachDate(coach.started_at) })}</small>}</span></>}</Button>{mode === 'manage' && coach && <CoachManageSheet key={coach.link_id} coach={coach} viewerId={viewerId} onClose={() => setMode(null)} onChange={() => setMode('find')} />}{mode === 'find' && <CoachFindSheet viewerId={viewerId} current={coach} onClose={() => setMode(null)} />}</>;
});
