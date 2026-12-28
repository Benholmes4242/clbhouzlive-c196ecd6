/** Brief 98 — golfer Overview. Brief 266: Form is gone; Honours, then Top 100
 *  courses (drawn by HonoursSection), then the unchanged Top 10 rail and Home club. */
import React from 'react';
import { Loader2 } from 'lucide-react';
import type { ProMember } from '@/features/pro-verification/proMembersCache';
import type { FriendshipStatus } from '@/hooks/useFriendship';
import { useWhsConnection, useHandicapTrend } from '@/lib/whs/hooks';
import { useHandicapChipState } from '@/lib/whs/useHandicapChipState';
import { HeadToHeadEntryRow } from '@/components/profile/handicap/whs/sections/compare/HeadToHeadEntryRow';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { ProfileTopTenRail, type TopTenShareIdentity } from '@/components/profile/hero/ProfileTopTenRail';
import ClubsCard from '@/components/profile/clubs/ClubsCard';
import { useProfileClubs } from '@/components/profile/hooks/useProfileClubs';
import { useHomeClubStatus } from '@/features/home-club/useHomeClubStatus';
import { pronounFor } from '@/lib/profile/profile98Rules';
import './profile98.css';
import { CoachingSection } from '@/features/coach/CoachingSection';
import { HonoursSection } from '@/features/honours/HonoursSection';
import type { HonourTarget } from '@/features/honours/honourRules';
import type { TitleTarget } from '@/features/titles/titleRules';

interface Props {
  userId: string;
  viewerUserId?: string | null;
  isSelf: boolean;
  indexValue: number | null;
  proMember?: ProMember | null;
  displayName: string;
  ownerFirstName: string;
  ownerGender?: string | null;
  showCompareEntry?: boolean;
  handicapVisibility?: string | null;
  friendshipStatus: FriendshipStatus;
  friendshipUpdating: boolean;
  onFriendAction: () => void | Promise<void>;
  onOpenRound: (scoreId: string) => void;
  onOpenHandicap: () => void;
  onManageTopTen?: () => void;
  onAddCourse?: () => void;
  initialCourseId?: string | null;
  initialCommentId?: string | null;
  initialParentCommentId?: string | null;
  topTenVisibility?: string | null;
  shareIdentity?: TopTenShareIdentity;
  onEditClubs: () => void;
  onSetHomeClub: () => void;
  /** Brief 225: golfer profiles only. False while pro status is unknown, and for pros. */
  showHonours?: boolean;
  /** Brief 245: a teaching pro's own Top coach checklist, and where a pro honour's sheet button goes. */
  honoursChecklist?: React.ReactNode;
  onOpenHonourCoaching?: () => void;
  onConnectHandicap?: () => void;
  honourIntent?: HonourTarget | null;
  onHonourIntentConsumed?: () => void;
  /** Brief 235: `?title=` deep link, passed straight to the Honours section. */
  titleIntent?: TitleTarget | null;
  onTitleIntentConsumed?: () => void;
}

export const ProfileOverviewTab: React.FC<Props> = ({
  userId, viewerUserId, isSelf, indexValue, proMember, displayName, ownerFirstName,
  ownerGender, showCompareEntry = false, handicapVisibility, friendshipStatus,
  friendshipUpdating, onFriendAction, onOpenRound, onOpenHandicap, onManageTopTen,
  onAddCourse, initialCourseId, initialCommentId, initialParentCommentId,
  topTenVisibility, shareIdentity, onEditClubs, onSetHomeClub,
  showHonours = false, honoursChecklist, onOpenHonourCoaching, onConnectHandicap, honourIntent, onHonourIntentConsumed, titleIntent, onTitleIntentConsumed,
}) => {
  const { data: connection } = useWhsConnection(userId);
  const { data: trend } = useHandicapTrend(connection?.id);
  const chip = useHandicapChipState(userId);
  const viewerChip = useHandicapChipState(!isSelf && viewerUserId ? viewerUserId : undefined);
  const { homeClub, secondaryClubs, isLoading: clubsLoading, isPrivate } = useProfileClubs(userId, viewerUserId ?? undefined);
  const homeClubStatus = useHomeClubStatus(isSelf ? userId : undefined);

  const showIndex = !proMember && chip.settled && chip.connected;
  const shownIndex = indexValue ?? trend?.current ?? null;
  const friendsOnly = !isSelf && !showIndex && handicapVisibility === 'friends' && friendshipStatus !== 'friends';
  const pronoun = pronounFor(ownerGender);
  const friendLabel = friendshipUpdating
    ? friendshipStatus === 'request_sent' ? 'Cancelling…' : friendshipStatus === 'request_received' ? 'Accepting…' : 'Sending…'
    : friendshipStatus === 'request_sent' ? 'Requested' : friendshipStatus === 'request_received' ? 'Accept' : 'Add friend';

  return (
    <div className="pf98" data-profile-overview>
      {/* Brief 113: guests see coaching results too. */}{proMember?.pro_kind === 'teaching_pro' && <CoachingSection target={{ coachUserId: userId }} name={displayName} gender={ownerGender} viewerId={viewerUserId ?? undefined} isSelf={isSelf && !!viewerUserId} />}
      {/* Brief 266: Form is gone (the hero's index tile carries it); the compare row it held moves to the top. */}
      {showIndex && showCompareEntry && !isSelf && viewerUserId && <Section86 testId="compare"><div className="pf98-compare"><HeadToHeadEntryRow
        viewerUserId={viewerUserId} memberUserId={userId} memberFirstName={ownerFirstName}
        viewerIndex={viewerChip.connected ? viewerChip.trend?.current ?? null : null} memberIndex={shownIndex} /></div></Section86>}

      {friendsOnly && <Section86 testId="form-friends">
        <Head86 kicker="Handicap" title={`${ownerFirstName} shares ${pronoun} handicap with friends`} />
        <div className="pf98-card">
          <b className="pf98-card-title">Add {ownerFirstName} to see {pronoun} game</b>
          <p className="pf98-card-copy">{pronoun[0].toUpperCase() + pronoun.slice(1)} index, form and rounds show to friends only. Everything else on {pronoun} profile is open to you.</p>
          <button type="button" className="pf98-card-button" disabled={friendshipUpdating} onClick={() => void onFriendAction()}>
            {friendshipUpdating && <Loader2 size={15} className="animate-spin" />}{friendLabel}
          </button>
        </div>
      </Section86>}

      {showHonours && <HonoursSection userId={userId} isSelf={isSelf} onConnect={onConnectHandicap ?? (() => {})}
        pro={proMember?.pro_kind ?? null} checklist={honoursChecklist} onOpenCoaching={onOpenHonourCoaching}
        intent={honourIntent} onIntentConsumed={onHonourIntentConsumed}
        titleIntent={titleIntent} onTitleIntentConsumed={onTitleIntentConsumed} />}

      <ProfileTopTenRail userId={userId} isOwnProfile={isSelf} onManage={onManageTopTen} onAddCourse={onAddCourse}
        initialCourseId={initialCourseId} initialCommentId={initialCommentId} initialParentCommentId={initialParentCommentId}
        topTenVisibility={topTenVisibility} ownerName={ownerFirstName} shareIdentity={shareIdentity} />

      {!clubsLoading && <ClubsCard homeClub={homeClub} secondaryClubs={secondaryClubs} isOwner={isSelf} isPrivate={isPrivate}
        profileId={userId} viewerId={viewerUserId ?? undefined} onEditClick={onEditClubs} onSetHomeClub={onSetHomeClub}
        ownerFirstName={ownerFirstName}
        pendingClubName={isSelf && !homeClubStatus.isLoading && homeClubStatus.state === 'pending' ? homeClubStatus.pendingName : null} />}
    </div>
  );
};

export default ProfileOverviewTab;
