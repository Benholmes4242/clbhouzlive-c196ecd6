import { Switch } from '@/components/ui/switch';
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Lock, MoreHorizontal, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import type { AssignableBusinessRole, BusinessMember, BusinessRole } from '@/hooks/useBusinessTeam';
import { useBusinessTeamActivity } from '@/hooks/useBusinessTeamActivity';
import { peopleKeys } from '@/features/business/profilePeople/hooks';
import { SHEET_FIELD_GROUND, SHEET_TILE } from './teamSheet';
import { teamInitials, teamTitleFirst } from './teamSummary';
import { activityLine, memberFirstName, memberMenu, sortTeam, type ActivityLine, type MenuItem, type TeamActivity, type When } from './teamList';

/** CB76 section two: the team list, its activity line and each person's menu.
 * Writes call the deployed RPCs directly; a refusal toasts the server message and
 * leaves the sheet open with nothing changed locally. Sheet chrome is BottomSheet's.
 * Brief 188 §3: no Hidden badge, "@handle · job title" meta, one badge style, a wrapping
 * activity line; `menuRequest` lets the Needs you card open a member's menu here, so
 * the menu and its sheets have one owner.
 * Brief 216: a shown team row is what lists a verified pro at a golf club, so the
 * viewer's own visibility line says so (proAtClub) and every refresh reaches the pros reads. */

const P = 'business.team.sectionTwo';
/** Supabase errors are plain objects; Error instances and both carry `message`. */
const errorMessage = (error: unknown) => (error && typeof error === 'object' && 'message' in error ? String((error as { message: unknown }).message || '') : '');
const ASSIGNABLE: AssignableBusinessRole[] = ['admin', 'editor', 'analyst'];
type SheetKind = 'menu' | 'role' | 'jobTitle' | 'makeOwner' | 'remove' | 'leave';

interface Props {
  businessId: string; businessName: string; team: BusinessMember[];
  viewerRole: BusinessRole | null | undefined; viewerId: string | null | undefined;
  loading: boolean; failed: boolean; onRetry: () => void;
  /** Brief 188 §2: open this member's menu; `seq` changes on every request. */
  menuRequest?: { userId: string; seq: number } | null;
  /** Brief 216: the viewer is a verified pro and this business is a golf club. */
  proAtClub?: boolean;
}

function Avatar({ m, name, small }: { m: BusinessMember; name: string; small?: boolean }) {
  const url = m.user_profile?.profile_photo_url;
  return <div className={small ? 'team-list-avatar team-list-avatar--sheet' : 'team-list-avatar'}>
    {url ? <img src={url} alt={name} /> : teamInitials(name)}
  </div>;
}

export function TeamListSection({ businessId, businessName, team, viewerRole, viewerId, loading, failed, onRetry, inviteLocked, menuRequest, proAtClub = false }: Props & { /** Brief 24B C3: business not live yet. */ inviteLocked?: boolean }) {
  const { t } = useTranslation('common');
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const activity = useBusinessTeamActivity(businessId, !!viewerRole);
  const [sheet, setSheet] = useState<{ kind: SheetKind; member: BusinessMember } | null>(null);
  const [busy, setBusy] = useState(false);
  const [visOverride, setVisOverride] = useState<Record<string, boolean>>({});
  const [visSaving, setVisSaving] = useState(false);
  const [pickedRole, setPickedRole] = useState<AssignableBusinessRole | null>(null);
  const [titleDraft, setTitleDraft] = useState('');

  const rows = sortTeam(team);
  const byUser = new Map<string, TeamActivity>((activity.isSuccess ? activity.data : []).map(a => [a.user_id, a]));
  const now = new Date();
  const isSelf = (m: BusinessMember) => !!viewerId && m.user_profile_id === viewerId;
  const nameOf = (m: BusinessMember) => m.user_profile?.display_name || (m.user_profile?.username ? `@${m.user_profile.username}` : t('business.team.member'));
  const roleText = (r: BusinessRole) => t(`${P}.roles.${r}`);
  const isPublic = (m: BusinessMember) => visOverride[m.user_profile_id] ?? m.is_public === true;

  const refresh = (extra: string[] = []) => Promise.allSettled([
    queryClient.invalidateQueries({ queryKey: ['business-team', businessId] }),
    queryClient.invalidateQueries({ queryKey: ['business-team-activity', businessId] }),
    queryClient.invalidateQueries({ queryKey: ['business-team-feed', businessId] }),
    ...extra.map(key => queryClient.invalidateQueries({ queryKey: [key, businessId] })),
    ...Object.values(peopleKeys).map(queryKey => queryClient.invalidateQueries({ queryKey })),
  ]);

  const run = async (fn: string, args: Record<string, unknown>, jsonResult: boolean) => {
    const { data, error } = await (supabase.rpc as any)(fn, args);
    if (error) throw error;
    const result = data as { success?: boolean; error?: string } | null;
    if (jsonResult && result?.success === false) throw new Error(result.error || t(`${P}.failed`));
  };
  const write = async (fn: string, args: Record<string, unknown>, jsonResult: boolean, after: () => void | Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await run(fn, args, jsonResult);
      await after();
    } catch (error) {
      toast.error(errorMessage(error) || t(`${P}.failed`));
    } finally {
      setBusy(false);
    }
  };

  const openSheet = (kind: SheetKind, member: BusinessMember) => {
    if (kind === 'role') setPickedRole(member.role === 'owner' ? null : member.role);
    if (kind === 'jobTitle') setTitleDraft(member.job_title?.trim() || '');
    setSheet({ kind, member });
  };

  const requestSeq = menuRequest?.seq;
  useEffect(() => {
    if (!menuRequest) return;
    const member = team.find(m => m.user_profile_id === menuRequest.userId);
    if (member) setSheet({ kind: 'menu', member });
    // Only a new request opens the menu; a refetched team must not reopen it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestSeq]);

  const toggleVisibility = async (m: BusinessMember) => {
    if (visSaving) return;
    const next = !isPublic(m);
    setVisOverride(o => ({ ...o, [m.user_profile_id]: next }));
    setVisSaving(true);
    try {
      await run('set_member_public_visibility', { _business_id: businessId, _member_user_id: m.user_profile_id, _is_public: next }, false);
      await refresh();
    } catch (error) {
      setVisOverride(o => ({ ...o, [m.user_profile_id]: !next }));
      toast.error(errorMessage(error) || t(`${P}.failed`));
    } finally {
      setVisSaving(false);
    }
  };

  const whenText = (w: When) => w.key === 'weekday' ? w.day : w.key === 'weeksAgo' ? t(`${P}.when.weeksAgo`, { count: w.count }) : t(`${P}.when.${w.key}`);

  const renderLine3 = (m: BusinessMember, line: ActivityLine, items: MenuItem[]) => {
    const self = isSelf(m);
    const prefix = self ? t(`${P}.youPrefix`) : '';
    // Brief 186 §4: after "You · " the last-active and never-posted lines read in the second person.
    const neverKey = self ? `${P}.neverPostedSelf` : `${P}.neverPosted`;
    if (line.kind === 'counts') {
      const parts: ReactNode[] = [];
      if (line.posts > 0) parts.push(<span key="p"><b>{line.posts}</b> {t(`${P}.posts`, { count: line.posts })}</span>);
      if (line.replies > 0) parts.push(<span key="r"><b>{line.replies}</b> {t(`${P}.replies`, { count: line.replies })}</span>);
      const joined = (list: ReactNode[]) => list.flatMap((p, i) => (i ? [' · ', p] : [p]));
      // Brief 188 §3: the line wraps instead of being cut, so it always carries the full text.
      return <p className="team-list-activity team-list-activity--wrap" data-team-activity="counts">{prefix}{joined(parts)}{line.when ? <> · {t(`${P}.activeWhen`, { when: whenText(line.when) })}</> : null}</p>;
    }
    if (line.kind === 'neverPosted') {
      // Brief 187 §2: a stale never-posted line ends with the same Review access link as the inactive line.
      return <p className="team-list-activity team-list-activity--wrap" data-team-activity="never">{prefix}{t(neverKey, { business: businessName })}{line.stale && items.length > 0 && <> · <button type="button" className="team-list-link" data-team-review-access onClick={() => openSheet('menu', m)}>{t(`${P}.reviewAccess`)}</button></>}</p>;
    }
    if (line.kind === 'inactive') {
      const text = <>{prefix}{t(`${P}.inactive`, { count: line.weeks })}</>;
      return <p className="team-list-activity team-list-activity--wrap" data-team-activity="inactive">{text}{items.length > 0 && <> · <button type="button" className="team-list-link" data-team-review-access onClick={() => openSheet('menu', m)}>{t(`${P}.reviewAccess`)}</button></>}</p>;
    }
    return <p className="team-list-activity team-list-activity--wrap" data-team-activity="last">{prefix}{t(self ? `${P}.lastActiveSelf` : `${P}.lastActive`, { when: whenText(line.when) })}</p>;
  };

  const s = sheet?.member;
  const sName = s ? (isSelf(s) ? t(`${P}.you`) : nameOf(s)) : '';
  const sFirst = s ? memberFirstName(s) : '';
  // Close-out 2: sheet titles carry the first name only; no display name → the NoName title.
  const sTitleFirst = s ? (isSelf(s) ? sName : teamTitleFirst(s.user_profile?.display_name)) : '';
  const titled = (key: string) => s && isSelf(s) ? t(`${key}Self`) : sTitleFirst ? t(key, { name: sTitleFirst }) : t(`${key}NoName`);
  const sItems = s ? memberMenu(viewerRole, viewerId, s, team) : [];
  const joined = s?.created_at ? new Date(s.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : null;
  const currentTitle = s?.job_title?.trim() || '';

  const bullets = (list: string[]) => <ul className="team-list-bullets">{list.map(b => <li key={b}>{b}</li>)}</ul>;
  const buttons = (label: string, onConfirm: () => void, disabled: boolean, extra?: ReactNode) => <div className="team-sheet-buttons">
    <Button variant="ghost" className={sheet?.kind === 'remove' || sheet?.kind === 'leave' ? 'team-sheet-confirm team-list-confirm team-sheet-confirm--danger' : 'team-sheet-confirm team-list-confirm'} data-team-list-confirm={sheet?.kind} disabled={disabled || busy} onClick={onConfirm}>{label}</Button>
    {extra}
    <Button variant="ghost" className="team-sheet-cancel" onClick={() => setSheet(null)}>{t('action.cancel')}</Button>
  </div>;

  const sheetBody = () => {
    if (!sheet || !s) return null;
    switch (sheet.kind) {
      case 'menu': return <div data-team-menu>
        <div className="team-list-sheet-head">
          <Avatar m={s} name={nameOf(s)} small />
          <div className="min-w-0"><b id="team-list-sheet-title">{sName}</b><span>{joined ? t(`${P}.menu.joined`, { role: roleText(s.role), date: joined }) : roleText(s.role)}</span></div>
        </div>
        <div className="team-menu-tile" data-team-menu-tile style={SHEET_TILE}>
        {sItems.map(item => {
          if (item === 'role') return <button key={item} type="button" className="team-list-item" data-menu-item={item} onClick={() => openSheet('role', s)}>{t(`${P}.menu.role`)}<span className="team-list-item-value">{roleText(s.role)}<ChevronRight size={14} /></span></button>;
          if (item === 'jobTitle') return <button key={item} type="button" className="team-list-item" data-menu-item={item} onClick={() => openSheet('jobTitle', s)}>{t(`${P}.menu.jobTitle`)}<span className="team-list-item-value"><span className="team-list-item-title">{currentTitle}</span><ChevronRight size={14} /></span></button>;
          if (item === 'visibility') {
            const on = isPublic(s);
            const ownPro = proAtClub && isSelf(s);
            const sub = on ? (ownPro ? 'shownAsPro' : null) : ownPro ? 'hiddenFromPro' : 'hiddenFrom';
            // Brief 137: the shared Switch replaces the hand-built toggle.
            return <div key={item} className="team-list-item">
              <span className="team-list-item-label" id={`team-vis-${s.user_profile_id}`}>{t(`${P}.menu.visibility`)}{sub && <span className="team-list-item-sub" data-team-vis-sub={sub}>{t(`${P}.menu.${sub}`, { business: businessName })}</span>}</span>
              <Switch checked={on} data-menu-item={item} aria-labelledby={`team-vis-${s.user_profile_id}`} disabled={visSaving} onCheckedChange={() => void toggleVisibility(s)} />
            </div>;
          }
          if (item === 'makeOwner') return <button key={item} type="button" className="team-list-item" data-menu-item={item} onClick={() => openSheet('makeOwner', s)}>{t(`${P}.menu.makeOwner`)}</button>;
          if (item === 'remove') return <button key={item} type="button" className="team-list-item team-list-item--quiet" data-menu-item={item} onClick={() => openSheet('remove', s)}>{t(`${P}.menu.remove`)}</button>;
          return <button key={item} type="button" className="team-list-item team-list-item--quiet" data-menu-item={item} onClick={() => openSheet('leave', s)}>{t(`${P}.menu.leave`, { business: businessName })}</button>;
        })}
        </div>
      </div>;
      case 'role': return <div data-team-role-sheet>
        <h2 id="team-list-sheet-title" className="team-sheet-title team-list-title">{titled(`${P}.roleSheet.title`)}</h2>
        <p className="team-sheet-line">{t(`${P}.roleSheet.line`)}</p>
        <div className="team-request-kicker team-sheet-kicker">{t(`${P}.roleSheet.kicker`)}</div>
        <div role="radiogroup" aria-label={t(`${P}.roleSheet.kicker`)} className="team-role-cards">
          {ASSIGNABLE.map(role => <Button variant="ghost" role="radio" aria-checked={pickedRole === role} key={role} className="team-role-card" onClick={() => setPickedRole(role)}>
            <span className="team-role-radio" aria-hidden="true" />
            <span className="team-role-content"><span className="team-role-title">{t(`business.team.sectionOne.roles.${role}`)}{s.role === role && <span className="team-role-asked" data-current-role={role}>{t(`${P}.roleSheet.current`)}</span>}</span><span className="team-role-description">{t(`business.team.sectionOne.descriptions.${role}`, { business: businessName })}</span></span>
          </Button>)}
        </div>
        {buttons(pickedRole && pickedRole !== s.role ? t(`${P}.roleSheet.make.${pickedRole}`, { first: sFirst }) : t(`${P}.roleSheet.chooseNew`), () => {
          if (!pickedRole) return;
          const role = pickedRole;
          void write('update_business_member_role', { p_business_id: businessId, p_member_user_id: s.user_profile_id, p_new_role: role }, true, async () => {
            toast.success(t(`${P}.roleSheet.done`, { first: sFirst, role: roleText(role) }));
            setSheet(null); await refresh(['business-membership']);
          });
        }, !pickedRole || pickedRole === s.role)}
      </div>;
      case 'jobTitle': {
        const next = titleDraft.trim();
        const saveTitle = (value: string) => write('set_member_job_title', { _business_id: businessId, _member_user_id: s.user_profile_id, _job_title: value }, false, async () => {
          toast.success(t(`${P}.jobSheet.${value ? 'saved' : 'removed'}`));
          setSheet(null); await refresh();
        });
        return <div data-team-job-sheet>
          <h2 id="team-list-sheet-title" className="team-sheet-title team-list-title">{titled(`${P}.jobSheet.title`)}</h2>
          <p className="team-sheet-line">{t(`${P}.jobSheet.${isSelf(s) ? 'lineSelf' : 'line'}`)}</p>
          <input className="team-list-field team-list-field--canon" style={SHEET_FIELD_GROUND} aria-label={t(`${P}.menu.jobTitle`)} maxLength={40} value={titleDraft} onChange={e => setTitleDraft(e.target.value.slice(0, 40))} />
          <div className="team-list-count"><span>{t(`${P}.jobSheet.hint`)}</span><span className="tabular-nums" data-team-title-count>{titleDraft.length}/40</span></div>
          {buttons(t(`${P}.jobSheet.save`), () => void saveTitle(next), next === currentTitle,
            currentTitle ? <Button variant="ghost" className="team-sheet-cancel" data-team-title-remove disabled={busy} onClick={() => void saveTitle('')}>{t(`${P}.jobSheet.remove`)}</Button> : undefined)}
        </div>;
      }
      case 'makeOwner': return <div data-team-owner-sheet>
        <h2 id="team-list-sheet-title" className="team-sheet-title team-list-title">{titled(`${P}.ownerSheet.title`)}</h2>
        {bullets([t(`${P}.ownerSheet.b1`, { first: sFirst, business: businessName }), t(`${P}.ownerSheet.b2`, { first: sFirst })])}
        {buttons(t(`${P}.ownerSheet.confirm`, { first: sFirst }), () => void write('transfer_business_ownership', { p_business_id: businessId, p_new_owner_user_id: s.user_profile_id }, true, async () => {
          toast.success(t(`${P}.ownerSheet.done`, { first: sFirst }));
          setSheet(null); await refresh(['business-membership']);
        }), false)}
      </div>;
      case 'remove': return <div data-team-remove-sheet>
        <h2 id="team-list-sheet-title" className="team-sheet-title team-list-title">{titled(`${P}.removeSheet.title`)}</h2>
        {bullets([t(`${P}.removeSheet.b1`, { first: sFirst, business: businessName }), t(`${P}.removeSheet.b2`, { first: sFirst, business: businessName }), t(`${P}.removeSheet.b3`, { first: sFirst })])}
        {buttons(t(`${P}.removeSheet.confirm`, { first: sFirst }), () => void write('remove_business_member', { p_business_id: businessId, p_member_user_id: s.user_profile_id }, true, async () => {
          toast.success(t(`${P}.removeSheet.done`, { first: sFirst }));
          setSheet(null); await refresh();
        }), false)}
      </div>;
      case 'leave': return <div data-team-leave-sheet>
        <h2 id="team-list-sheet-title" className="team-sheet-title team-list-title">{t(`${P}.leaveSheet.title`, { business: businessName })}</h2>
        {bullets([t(`${P}.leaveSheet.b1`), t(`${P}.leaveSheet.b2`, { business: businessName })])}
        {buttons(t(`${P}.leaveSheet.confirm`), () => void write('remove_business_member', { p_business_id: businessId, p_member_user_id: s.user_profile_id }, true, async () => {
          toast.success(t(`${P}.leaveSheet.done`, { business: businessName }));
          setSheet(null);
          void refresh(['business-membership']);
          void queryClient.invalidateQueries({ queryKey: ['my-businesses'] });
          navigate('/businesses/manage', { replace: true });
        }), false)}
      </div>;
    }
  };

  return <section className="team-list" data-team-list>
    <div className="team-request-kicker"><span>{t(`${P}.kicker`)}</span></div>
    {loading ? [0, 1, 2].map(i => <div key={i} className="team-list-row" data-team-row-skeleton><div className="team-list-avatar" /><div className="team-list-person"><div className="team-list-skeleton team-list-skeleton--name" /><div className="team-list-skeleton team-list-skeleton--meta" /></div></div>)
      : failed ? <div className="team-list-error">
        <p className="team-list-error-title">{t(`${P}.loadFailed`)}</p>
        <p className="team-list-error-line">{t(`${P}.loadFailedLine`)}</p>
        <Button variant="ghost" className="team-request-pill team-request-pill--approve team-list-retry" onClick={onRetry}>{t(`${P}.retry`)}</Button>
      </div>
      : rows.map(m => {
        const items = memberMenu(viewerRole, viewerId, m, team);
        const name = nameOf(m);
        const title = m.job_title?.trim();
        const meta = [m.user_profile?.username ? `@${m.user_profile.username}` : '', title || ''].filter(Boolean).join(' · ');
        const line = activity.isSuccess ? activityLine(m, byUser.get(m.user_profile_id), now) : null;
        return <div key={m.id} className="team-list-row" data-member-row={m.user_profile_id}>
          <Avatar m={m} name={name} />
          <div className="team-list-person">
            <div className="team-list-name"><span>{name}</span>
              <span className="team-list-role" data-role-badge={m.role}>{roleText(m.role)}</span>
            </div>
            {meta && <p className="team-list-meta" data-team-meta>{meta}</p>}
            {line && renderLine3(m, line, items)}
          </div>
          {items.length > 0 && <button type="button" className="team-list-more" data-team-more aria-label={t(`${P}.menu.actions`, { name })} onClick={() => openSheet('menu', m)}><MoreHorizontal size={18} /></button>}
        </div>;
      })}
    {!loading && !failed && (viewerRole === 'owner' || viewerRole === 'admin') && (
      /* Brief 24B C2/C3: Invite moved from the header into the team card. */
      <div className="team-list-row team-list-invite" data-team-invite-row="" data-locked={inviteLocked || undefined}
        role="button" tabIndex={inviteLocked ? -1 : 0} aria-disabled={inviteLocked || undefined}
        onClick={inviteLocked ? undefined : () => navigate(`/business/${businessId}/team/invite`, { state: { fromTeam: true } })}
        onKeyDown={inviteLocked ? undefined : (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/business/${businessId}/team/invite`, { state: { fromTeam: true } }); } }}>
        <span className="team-list-invite-tile" aria-hidden="true"><Plus size={18} strokeWidth={1.9} /></span>
        <div className="team-list-person">
          <div className="team-list-invite-title">{t('business.team.inviteRow.title', { defaultValue: 'Invite someone' })}</div>
          <p className="team-list-invite-sub">{inviteLocked ? t('business.team.inviteRow.locked', { defaultValue: 'Unlocks when your claim is approved' }) : t('business.team.inviteRow.sub', { defaultValue: 'Admin, editor, analyst or profile only' })}</p>
        </div>
        {inviteLocked ? <Lock className="team-list-invite-end" size={16} aria-hidden="true" /> : <ChevronRight className="team-list-invite-end" size={18} aria-hidden="true" />}
      </div>
    )}
    <BottomSheet open={!!sheet} onClose={() => setSheet(null)} ariaLabelledBy="team-list-sheet-title" className="team-decision-sheet" scrollBody>
      <div className="team-list-sheet">{sheetBody()}</div>
    </BottomSheet>
  </section>;
}
