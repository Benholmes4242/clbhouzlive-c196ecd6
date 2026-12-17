import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, Mail, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BusinessInvite, BusinessMember, BusinessRole } from '@/hooks/useBusinessTeam';
import type { AccessRequest } from '@/hooks/useBusinessAccessRequests';
import { useBusinessTeamActivity } from '@/hooks/useBusinessTeamActivity';
import type { AccessDecisionApi } from './AccessRequestsSection';
import { useResendInvite } from './useResendInvite';
import { inviteName, requestPlaysHere, requestWhen, teamInitials } from './teamSummary';
import { agoBucket } from './teamInvites';
import { memberFirstName } from './teamList';
import { needRows, sinceMonth } from './teamOverview';

/** Brief 188 §2: "Needs you" (owners and admins). One list of the things only they
 * can settle, in a fixed order (rules in teamOverview.ts). It owns no write of its
 * own: Approve/Decline open AccessRequestsSection's sheet (`decision`, handed in by
 * that section's `render`), Resend is the invites
 * card's resend, Review/Choose ask the People list to open a member's menu, and
 * Invite navigates exactly as the Invite someone row does. Not drawn when empty. */

const N = 'business.team.needs';
const S1 = 'business.team.sectionOne';
const S3 = 'business.team.sectionThree';

interface Props {
  businessId: string; businessName: string; clubId?: string | null;
  team: BusinessMember[]; invites: BusinessInvite[]; requests: AccessRequest[];
  viewerRole: BusinessRole | null | undefined; viewerId: string | null | undefined;
  inviteLocked: boolean; onOpenMenu: (userId: string) => void;
  /** AccessRequestsSection's sheet controls; without them request rows are not drawn. */
  decision?: AccessDecisionApi;
  /** Brief 215: pro listing requests, drawn first and for any team member. */
  lead?: { count: number; rows: ReactNode } | null;
}

export function TeamNeedsYouCard({ businessId, businessName, clubId, team, invites, requests, viewerRole, viewerId, inviteLocked, onOpenMenu, decision, lead }: Props) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const canManage = viewerRole === 'owner' || viewerRole === 'admin';
  const activity = useBusinessTeamActivity(businessId, !!viewerRole);
  const { resend, resending } = useResendInvite(businessId);
  const leadCount = lead?.count ?? 0;
  if (!canManage && !leadCount) return null;
  const now = new Date();
  /* Everything below the pro requests stays owners and admins only. */
  const rows = !canManage ? [] : needRows({ requests: decision ? requests : [], invites, team, activity: activity.isSuccess ? activity.data : null, viewerRole, viewerId, inviteLocked, now });
  if (!rows.length && !leadCount) return null;

  const roleText = (r: BusinessRole) => t(`business.team.sectionTwo.roles.${r}`);
  const pill = (label: string, attrs: Record<string, string>, onClick: () => void, opts: { solid?: boolean; disabled?: boolean } = {}) =>
    <Button variant="ghost" className={opts.solid ? 'team-request-pill team-request-pill--approve' : 'team-request-pill'} {...attrs} disabled={opts.disabled} onClick={onClick}>{label}</Button>;
  const avatar = (name: string, url: string | null | undefined) => <div className="team-need-tile">{url ? <img src={url} alt={name} /> : teamInitials(name)}</div>;
  const icon = (node: ReactNode) => <div className="team-need-tile team-need-tile--icon" aria-hidden="true">{node}</div>;
  const row = (key: string, kind: string, tile: ReactNode, title: string, sub: ReactNode, actions: ReactNode, quote?: string | null) =>
    <div key={key} className="team-need-row" data-need-row={kind} data-need-key={key} data-has-message={quote ? '' : undefined}>
      {tile}
      <div className="team-need-text">
        <div className="team-need-title" data-need-title>{title}</div>
        <div className="team-need-sub" data-need-sub>{sub}</div>
        {quote && <blockquote className="team-request-quote">{quote}</blockquote>}
      </div>
      <div className="team-need-actions">{actions}</div>
    </div>;

  return <section className="team-list team-needs" data-team-needs>
      <div className="team-request-kicker"><span>{t(`${N}.kicker`)}</span><span className="team-list-window tabular-nums" data-need-count>{rows.length + leadCount}</span></div>
      {leadCount > 0 && lead?.rows}
      {rows.map(r => {
        if (r.kind === 'request' && decision) {
          const request = r.request;
          const name = decision.nameOf(request);
          const date = requestWhen(request.created_at, now);
          const when = date.key === 'date' ? date.value : t(`${S1}.${date.key}`);
          const meta = requestPlaysHere(clubId, request.requester) ? t(`${S1}.playsHere`, { when })
            : request.requester.username ? t(`${S1}.usernameAsked`, { username: request.requester.username, when }) : t(`${S1}.asked`, { when });
          const locked = decision.pending.has(request.id);
          return row(r.key, 'request', avatar(name, request.requester.profile_photo_url), t(`${N}.askedToJoin`, { name }), meta, <>
            {pill(t(`${S1}.decline`), { 'data-need-action': 'decline' }, () => decision.open(request, 'decline'), { disabled: locked })}
            {pill(t(`${S1}.approve`), { 'data-need-action': 'approve' }, () => decision.open(request, 'approve'), { solid: true, disabled: locked })}
          </>, request.message);
        }
        if (r.kind === 'request') return null;
        if (r.kind === 'expired') {
          const invite = r.invite;
          const ago = agoBucket(invite.expires_at, now);
          const agoText = 'count' in ago ? t(`${S3}.ago.${ago.key}`, { count: ago.count }) : t(`${S3}.ago.${ago.key}`);
          return row(r.key, 'expired', icon(<Mail size={17} strokeWidth={1.9} />), t(`${S1}.expired`, { count: 1, name: inviteName(invite) }),
            t(`${N}.expiredSub`, { role: roleText(invite.role), ago: agoText }),
            pill(t(`${S3}.resend`), { 'data-need-action': 'resend' }, () => void resend(invite), { disabled: !!resending[invite.id] }));
        }
        if (r.kind === 'idle') {
          const m = r.member;
          const first = memberFirstName(m);
          const name = m.user_profile?.display_name || m.user_profile?.username || '';
          const month = sinceMonth(m.created_at, now);
          return row(r.key, 'idle', avatar(name, m.user_profile?.profile_photo_url),
            r.weeks === null ? t(`${N}.idleNever`, { first, business: businessName }) : t(`${N}.idleInactive`, { first, count: r.weeks }),
            month ? t(`${N}.idleSub`, { role: roleText(m.role), month }) : t(`${N}.idleSubNoDate`, { role: roleText(m.role) }),
            pill(t(`${N}.review`), { 'data-need-action': 'review' }, () => onOpenMenu(m.user_profile_id)));
        }
        if (r.kind === 'profile') {
          const target = r.member;
          return row(r.key, 'profile', icon(<Eye size={17} strokeWidth={1.9} />), t(`${N}.nobodyTitle`), t(`${N}.nobodySub`, { business: businessName }),
            target ? pill(t(`${N}.choose`), { 'data-need-action': 'choose' }, () => onOpenMenu(target.user_profile_id)) : null);
        }
        return row(r.key, 'invite', icon(<Plus size={18} strokeWidth={1.9} />), t(`${N}.soloTitle`, { business: businessName }), t(`${N}.soloSub`),
          pill(t(`${N}.invite`), { 'data-need-action': 'invite' }, () => navigate(`/business/${businessId}/team/invite`, { state: { fromTeam: true } })));
      })}
  </section>;
}
