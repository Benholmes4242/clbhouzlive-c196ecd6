/** BE1 Settings owns only presentation and entrypoints. Verification state
 * stays in deriveVerificationState; notification writes stay in the shared
 * NotificationsSection; deletion retains the canonical hoisted dialog.
 * Brief 204: the signed-off redesign. The verification card adds the status
 * pill and the detail the tab's own reads already hold (verified_at on the
 * business row; created_at, review_reason and admin_note on the request); the
 * team row draws from useBusinessTeam and useBusinessInvites; the team's ids
 * are handed to NotificationsSection, which owns the 30-day counts. Wording
 * rules live in settingsTabRules.ts. Ben's ruling: the managers' faces are the
 * app's squircles with the 1px hairline ring (not the mock's circles), at the
 * mock's 28px and -8px overlap; the 2px card-colour edge is the facepile
 * separation the avatar canon allows, drawn outside the avatar's own bounds. */
import { useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { DeleteBusinessDialog } from '@/components/business/DeleteBusinessDialog';
import { useBusinessInvites, useBusinessTeam, type BusinessMember, type BusinessRole } from '@/hooks/useBusinessTeam';
import { deriveVerificationState, useBusinessVerificationRequest } from '@/hooks/useBusinessVerificationRequest';
import { NotificationsSection } from './NotificationsSection';
import { canDeleteBusiness } from '@/lib/business/clbhouzAccount';
import { AVATAR_CAP, declineReason, invitesLabel, peopleLabel, roleMix, sentOn, verifiedSince } from './settingsTabRules';

const VERIFICATION_COPY = {
  none: ['Not verified yet', 'Verified businesses carry the badge next to their name and unlock Insights.', 'Start verification', null],
  pending: ['Verification in review', "We're checking your details. Nothing else is needed from you right now.", 'See your request', 'In review'],
  needs_more_info: ['We need a bit more', "Add what's missing to finish verification.", 'Add details', 'Action needed'],
  rejected: ['Not approved', "Your last request wasn't approved. You can see why and apply again.", 'See why', 'Not approved'],
  verified: ['Verified', 'Your badge shows next to the business name across clbhouz.', null, null],
} as const;

const block = (width: string | number, height: number, marginTop = 0, borderRadius = 8): CSSProperties => ({ width, height, marginTop, borderRadius });
const Sk = ({ style }: { style: CSSProperties }) => <span className="be-sk" style={style} />;

/** Brief 204 §5: the tab's own loading shapes, under the real header and tabs. No spinner. */
export function BusinessEditSettingsLoading() {
  return <div className="be1-settings ep-settings" data-testid="bs-loading" aria-busy="true" aria-label="Loading">
    <div className="ep-group"><Sk style={block('28%', 9, 0, 4)} /></div>
    <div className="be1-verification" data-sk="verification"><Sk style={block('45%', 20)} /><Sk style={block('85%', 13, 10)} /><Sk style={block('40%', 30, 14)} /></div>
    <div className="ep-group"><Sk style={block('30%', 9, 0, 4)} /></div>
    <div className="ep-rows" data-sk="switches">{[0, 1, 2, 3].map(index => <div key={index} className="ep-row be-sk-row"><Sk style={block('40%', 14)} /><span className="bs-grow" /><Sk style={block(44, 26, 0, 13)} /></div>)}</div>
    <div className="ep-group"><Sk style={block('16%', 9, 0, 4)} /></div>
    <div className="ep-rows" data-sk="team"><div className="ep-row be-sk-row"><Sk style={block('26%', 13)} /><Sk style={block('40%', 13)} /></div></div>
  </div>;
}

const memberName = (member: BusinessMember) => member?.user_profile?.display_name || member?.user_profile?.username || '';

export function BusinessEditSettings({ business, role, userId }: {
  business: { id: string; name: string; is_verified?: boolean | null; verified_at?: string | null }; role?: BusinessRole; userId: string;
}) {
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const request = useBusinessVerificationRequest(business.id);
  const team = useBusinessTeam(business.id);
  const invites = useBusinessInvites(business.id);
  const state = deriveVerificationState(business.is_verified, request.data);
  const [title, body, action, pill] = VERIFICATION_COPY[state];
  const canManage = role === 'owner' || role === 'admin';
  const members: BusinessMember[] | null = !team.isLoading && !team.isError && Array.isArray(team.data) ? team.data as BusinessMember[] : null;
  const count = members ? members.length : null;
  const teamIds = members ? members.map(member => member?.user_profile_id).filter((id): id is string => typeof id === 'string') : null;
  const pendingInvites = Array.isArray(invites?.data) ? invites.data.filter(invite => invite?.status === 'pending').length : 0;
  const goTeam = () => navigate(`/business/${business.id}/team`);

  if (request.isLoading) return <BusinessEditSettingsLoading />;

  const since = state === 'verified' ? verifiedSince(business.verified_at) : null;
  const sent = state === 'pending' ? sentOn(request.data?.created_at) : null;
  const reason = state === 'rejected' ? declineReason(request.data?.review_reason, request.data?.admin_note) : null;
  const note = state === 'needs_more_info' ? request.data?.admin_note?.trim() || null : null;
  const detail = since ? ['Verified since', since] : sent ? ['Sent', sent] : reason ? ['Reason', reason] : null;

  return <div className="be1-settings ep-settings">
    <h2 className="ep-group">Verification</h2>
    <div className="be1-verification" data-state={state}>
      <div className="bs-vhead">
        <h2 className="be1-verification-title">{title}{state === 'verified' ? <span className="be1-verification-tick" aria-hidden="true"><VerifiedBadge size="sm" /></span> : null}</h2>
        {pill ? <span className="bs-vtone" data-testid="bs-status-pill">{pill}</span> : null}
      </div>
      <p>{body}</p>
      {detail ? <div className="bs-vmeta" data-testid="bs-detail"><div><span>{detail[0]}</span><b>{detail[1]}</b></div></div> : null}
      {note ? <blockquote className="bs-quote" data-testid="bs-note">{`\u201C${note}\u201D`}<cite>From the clbhouz team</cite></blockquote> : null}
      {action && !canManage ? <p className="be1-verification-locked">Only owners and admins can do this.</p> : null}
      {action && canManage ? <Button type="button" variant="ghost" className="be1-pill" onClick={() => navigate(`/business/${business.id}/verification`)}>{action}</Button> : null}
    </div>
    <NotificationsSection businessId={business.id} settingsAppearance canManage={canManage} teamIds={teamIds} />
    <h2 className="ep-group">Team</h2>
    <div className="ep-rows">
      <Button type="button" variant="ghost" className="ep-row bs-team" onClick={goTeam}>
        <span className="ep-row-label">Managers</span>
        <span className="bs-tm">
          {members && members.length > 0 ? <span className="bs-avs" data-testid="bs-avatars" aria-hidden="true">
            {members.slice(0, AVATAR_CAP).map((member, index) => <span key={member?.id ?? index} className="bs-av" data-avatar="member">
              <SquircleAvatar size={28} src={member?.user_profile?.profile_photo_url} alt={memberName(member)} userId={member?.user_profile_id} hairlineRing ringWidth={1} />
            </span>)}
            {members.length > AVATAR_CAP ? <span className="bs-av bs-av-more" data-avatar="more"><i>+{members.length - AVATAR_CAP}</i><b aria-hidden="true" /></span> : null}
          </span> : null}
          <span className="bs-tm-text"><b className="ep-row-value">{count == null ? '' : peopleLabel(count)}</b>{members ? <small data-testid="bs-role-mix">{roleMix(members.map(member => member?.role))}</small> : null}</span>
        </span>
        <ChevronRight className="ep-row-chev" size={16} />
      </Button>
      {pendingInvites > 0 ? <Button type="button" variant="ghost" className="ep-row" data-testid="bs-invites" onClick={goTeam}>
        <span className="ep-row-label">Invites</span><span className="ep-row-value">{invitesLabel(pendingInvites)}</span><ChevronRight className="ep-row-chev" size={16} />
      </Button> : null}
    </div>
    {canDeleteBusiness(role, business.id) ? <>
      <h2 className="ep-group">Delete</h2>
      <div className="ep-rows"><Button type="button" variant="ghost" className="ep-row bs-del" aria-label="Delete business" aria-describedby="bs-del-help" onClick={() => setDeleteOpen(true)}>
        <span className="bs-del-text"><b className="be1-delete">Delete business</b><small id="bs-del-help">Removes the profile with its posts, followers, likes and team. It can{"'"}t be undone.</small></span>
      </Button></div>
      <DeleteBusinessDialog open={deleteOpen} onOpenChange={setDeleteOpen} businessId={business.id} businessName={business.name} userId={userId} />
    </> : null}
  </div>;
}
