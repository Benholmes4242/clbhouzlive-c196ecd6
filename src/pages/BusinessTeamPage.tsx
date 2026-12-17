import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { isListingLive } from '@/features/business-listing/listingStatus';
import { motion } from 'framer-motion';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useBusinessTeam, useBusinessInvites } from '@/hooks/useBusinessTeam';
import { AccessRequestsSection } from '@/components/business/AccessRequestsSection';
import { TeamSubtitle } from '@/components/business/TeamSummary';
import { TeamOverviewCard } from '@/components/business/TeamOverviewCard';
import { TeamNeedsYouCard } from '@/components/business/TeamNeedsYouCard';
import { TeamListSection } from '@/components/business/TeamListSection';
import { ProfileOnlySection } from '@/features/business/profilePeople/ProfileOnlySection';
import { useProfilePeopleAdmin } from '@/features/business/profilePeople/hooks';
import { ProRequestRows, isProRequest } from '@/features/business/proClub/ProRequestRows';
import { TeamInvitesSection } from '@/components/business/TeamInvitesSection';
import { TeamRoleTable, TeamActivityCard } from '@/components/business/TeamRolesActivity';
import { useBusinessAccessRequests } from '@/hooks/useBusinessAccessRequests';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useTranslation } from 'react-i18next';
import { useClubProAskState } from '@/features/business/proClub/hooks';

export default function BusinessTeamPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const [menuRequest, setMenuRequest] = useState<{ userId: string; seq: number } | null>(null);

  useHideBottomNav();

  const membershipQuery = useBusinessMembership(businessId);
  const { data: membership } = membershipQuery;
  const { data: business } = useBusinessProfile(businessId);
  /* Brief 216: a verified pro on a golf club's team is told what showing themselves does. */
  const proAsk = useClubProAskState(businessId, !!business?.club_id);
  const { data: team, isLoading: teamLoading, isError: teamError, refetch: refetchTeam } = useBusinessTeam(businessId);
  const invitesQuery = useBusinessInvites(businessId);
  const { data: invites } = invitesQuery;
  const { user } = useSupabaseSession();
  const { t } = useTranslation('common');
  const currentUserId = user?.id;

  const canManage = !!membership?.canManage;
  const requestsQuery = useBusinessAccessRequests(businessId, canManage);
  /* Brief 215: any team member may answer a pro's request to be listed. The
     RPC gives owners and admins every profile-only row and everyone else the
     pro rows only; access requests above stay owners and admins only. */
  const isTeam = !!membership && !membershipQuery.isError;
  const profilePeople = useProfilePeopleAdmin(businessId, isTeam);
  const proRequests = profilePeople.isError || !Array.isArray(profilePeople.data) ? [] : profilePeople.data.filter(isProRequest);

  if (!businessId) return null;
  const ready = !teamLoading && !teamError;
  const inviteLocked = !!business && !isListingLive(business as { listing_status?: string | null });

  return (
    <ManagePageShell
      title={t('business.team.sectionOne.title')}
      subtitle={business?.name ? <TeamSubtitle name={business.name} /> : undefined}
    >
      {/* CB75: shell owns the normal safe-area+32 bottom; no duplicate CTA clearance.
          Brief 188 order (Ben's ruling: the mock's): Your team, Needs you, People, Invites
          waiting, On your profile only, What each role can do, Recent team activity. A failed team read
          draws only the overview's error; the cards that need the team wait for it. */}
      <main className="px-4 pb-0 max-w-lg mx-auto">
        <TeamOverviewCard
          businessId={businessId}
          businessName={business?.name || ''}
          team={team || []}
          viewerRole={membership?.role}
          viewerId={currentUserId}
          hasClub={!!business?.club_id}
          loading={teamLoading}
          failed={teamError}
          onRetry={() => { void refetchTeam(); }}
          membershipSettled={!membershipQuery.isPending}
        />
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {/* Brief 188 §2: Needs you. AccessRequestsSection keeps the approve/decline sheet
              and draws the card through `render`, so the decision path is unchanged. */}
          {ready && (
            <AccessRequestsSection
              businessId={businessId}
              businessName={business?.name || 'Business'}
              businessAvatarUrl={business?.logo_url}
              canManage={canManage}
              clubId={business?.club_id}
              requestsQuery={requestsQuery}
              render={(decision) => (
                <TeamNeedsYouCard
                  businessId={businessId}
                  businessName={business?.name || ''}
                  clubId={business?.club_id}
                  team={team || []}
                  invites={invitesQuery.isError ? [] : invites || []}
                  requests={requestsQuery.isError ? [] : requestsQuery.data || []}
                  viewerRole={membership?.role}
                  viewerId={currentUserId}
                  inviteLocked={inviteLocked}
                  onOpenMenu={(userId) => setMenuRequest(prev => ({ userId, seq: (prev?.seq ?? 0) + 1 }))}
                  decision={decision}
                  lead={proRequests.length ? { count: proRequests.length, rows: <ProRequestRows requests={proRequests} /> } : null}
                />
              )}
            />
          )}

          {/* CB76: the team list (rules in teamList.ts). */}
          {!teamError && (
            <TeamListSection
              businessId={businessId}
              businessName={business?.name || ''}
              team={team || []}
              viewerRole={membership?.role}
              viewerId={currentUserId}
              loading={teamLoading}
              failed={false}
              onRetry={() => { void refetchTeam(); }}
              inviteLocked={inviteLocked}
              menuRequest={menuRequest}
              proAtClub={proAsk.data?.is_pro === true}
            />
          )}

          {/* CB77: invites (rules in teamInvites.ts). Draws nothing until invites load. */}
          {ready && (
            <TeamInvitesSection
              businessId={businessId}
              businessName={business?.name || ''}
              team={team || []}
              invites={invitesQuery.isError ? undefined : invites}
              canManage={canManage}
              viewerId={currentUserId}
            />
          )}

          <ProfileOnlySection businessId={businessId} businessName={business?.name || ''} canManage={canManage && !membershipQuery.isError} isTeam={isTeam} />

          {/* CB78: the roles row and recent team activity (rules in teamFeed.ts). */}
          {ready && <TeamRoleTable businessName={business?.name || ''} viewerRole={membership?.role} />}
          {ready && <TeamActivityCard businessId={businessId} businessName={business?.name || ''} canManage={canManage} viewerId={currentUserId} />}
        </motion.div>
      </main>

    </ManagePageShell>
  );
}
