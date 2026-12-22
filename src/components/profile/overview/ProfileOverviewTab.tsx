/** Brief 98 — golfer Overview: Form, the unchanged Top 10 rail, and Home club.
 *  Brief 225 adds Honours between Form and the Top 10, on golfer profiles only. */
import React from 'react';
import { Loader2 } from 'lucide-react';
import type { ProMember } from '@/features/pro-verification/proMembersCache';
import type { FriendshipStatus } from '@/hooks/useFriendship';
import { useWhsConnection, useHandicapTrend, useHandicapHistory } from '@/lib/whs/hooks';
import { useHandicapTrend12mo } from '@/hooks/useHandicapTrend12mo';
import { useHandicapChipState } from '@/lib/whs/useHandicapChipState';
import { indexWindow, windowSpanLabel } from '@/lib/whs/indexWindow';
import { lastFiveRounds } from '@/lib/whs/lastFive';
import { useProfileRounds } from '@/components/profile/rounds/useProfileRounds';
import { IndexWindowChart } from '@/components/handicap/IndexWindowChart';
import { HeadToHeadEntryRow } from '@/components/profile/handicap/whs/sections/compare/HeadToHeadEntryRow';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { ProfileTopTenRail, type TopTenShareIdentity } from '@/components/profile/hero/ProfileTopTenRail';
import ClubsCard from '@/components/profile/clubs/ClubsCard';
import { useProfileClubs } from '@/components/profile/hooks/useProfileClubs';
import { useHomeClubStatus } from '@/features/home-club/useHomeClubStatus';
import { formTitle, pronounFor } from '@/lib/profile/profile98Rules';
import { numberWord } from '@/lib/text/numbers';
import { fmtSigned } from '@/features/profile-sheet-v2/sheetState';
import { analyticsEvents } from '@/utils/analyticsEvents';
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

const windowMonths = (oldestMs: number) => Math.max(1, Math.round((Date.now() - oldestMs) / (86_400_000 * 30.4375)));

function CountingCaption({ total, counting, known, isSelf, firstName }: { total: number; counting: number; known: boolean; isSelf: boolean; firstName: string }) {
  if (!known || total === 0) return null;
  const whose = isSelf ? 'your' : `${firstName}'s`;
  let text: React.ReactNode;
  if (total < 5) {
    const rounds = `${numberWord(total)} ${total === 1 ? 'round' : 'rounds'} so far`;
    text = counting === total
      ? <>{rounds}, and {total === 1 ? 'it counts' : total === 2 ? 'both count' : 'they all count'}.</>
      : counting === 0
        ? <>{rounds}, and {total === 1 ? 'it does not count' : 'none count'}.</>
        : <><b>{numberWord(counting)}</b> of these {total} count towards {whose} index: the <span className="pf98-caption-green">green</span> {counting === 1 ? 'one' : 'ones'}.</>;
  } else if (counting === 0) {
    text = <>None of {isSelf ? 'your' : `${firstName}'s`} last five count towards {whose} index.</>;
  } else if (counting === total) {
    text = <>All {numberWord(total, false)} of {isSelf ? 'your' : `${firstName}'s`} last five count towards {whose} index.</>;
  } else {
    text = <><b>{numberWord(counting)}</b> of {isSelf ? 'your' : `${firstName}'s`} last five count towards {whose} index: the <span className="pf98-caption-green">green</span> {counting === 1 ? 'one' : 'ones'}.</>;
  }
  return <p className="pf98-caption" data-counting-sentence>{text}{isSelf && ' Tap a round for its card.'}</p>;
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
  const trend12 = useHandicapTrend12mo(connection?.id);
  const { data: history } = useHandicapHistory(connection?.id, 'all');
  const chip = useHandicapChipState(userId);
  const viewerChip = useHandicapChipState(!isSelf && viewerUserId ? viewerUserId : undefined);
  const roundsQ = useProfileRounds(userId);
  const { homeClub, secondaryClubs, isLoading: clubsLoading, isPrivate } = useProfileClubs(userId, viewerUserId ?? undefined);
  const homeClubStatus = useHomeClubStatus(isSelf ? userId : undefined);

  const showIndex = !proMember && chip.settled && chip.connected;
  const shownIndex = indexValue ?? trend?.current ?? null;
  const rows = roundsQ.isSuccess ? roundsQ.data ?? [] : [];
  const win90 = React.useMemo(() => indexWindow(history, 90), [history]);
  const span90 = windowSpanLabel(win90);
  const shortDelta = win90.pts.length >= 2 ? Math.round(win90.net * 10) / 10 : null;
  const allPoints = React.useMemo(() => (history ?? []).filter((point) => Number.isFinite(Number(point.handicap_index))), [history]);
  const lowestPoint = allPoints.length ? allPoints.reduce((low, point) => Number(point.handicap_index) < Number(low.handicap_index) ? point : low, allPoints[0]) : null;
  const oldestMs = allPoints.length ? Math.min(...allPoints.map((point) => new Date(point.observed_at).getTime()).filter(Number.isFinite)) : null;
  const title = formTitle({
    isSelf, firstName: ownerFirstName, gender: ownerGender, currentIndex: shownIndex,
    lowestIndex: lowestPoint ? Number(lowestPoint.handicap_index) : null,
    historyMonths: oldestMs != null ? windowMonths(oldestMs) : null,
    longDelta: trend12.delta, longDirection: trend12.direction,
    shortDelta, shortDirection: win90.direction, shortSpan: span90,
  });
  const series = React.useMemo(() => win90.pts.map((point) => ({ value: point.v, observed_at: new Date(point.ts).toISOString() })), [win90]);
  const { bars, byId, countingKnown, countingN, countingIds } = lastFiveRounds(rows, shownIndex);
  const friendsOnly = !isSelf && !showIndex && handicapVisibility === 'friends' && friendshipStatus !== 'friends';
  const pronoun = pronounFor(ownerGender);
  const friendLabel = friendshipUpdating
    ? friendshipStatus === 'request_sent' ? 'Cancelling…' : friendshipStatus === 'request_received' ? 'Accepting…' : 'Sending…'
    : friendshipStatus === 'request_sent' ? 'Requested' : friendshipStatus === 'request_received' ? 'Accept' : 'Add friend';

  return (
    <div className="pf98" data-profile-overview>
      {/* Brief 113: guests see coaching results too. */}{proMember?.pro_kind === 'teaching_pro' && <CoachingSection target={{ coachUserId: userId }} name={displayName} gender={ownerGender} viewerId={viewerUserId ?? undefined} isSelf={isSelf && !!viewerUserId} />}
      {showIndex && title && <Section86 testId="form">
        <Head86 kicker="Form" title={title} meta={<button type="button" className="pf98-head-meta" onClick={onOpenHandicap}>Handicap ›</button>} />
        {series.length >= 2 && <button type="button" className="pf98-chart-card" data-pf98-form-chart onClick={() => { analyticsEvents.track('profile_index_chart_tap', { window_days: 90 }); onOpenHandicap(); }}>
          <IndexWindowChart points={series} windowDays={90} spanLabel={span90} height={96}
            rounds={bars.map((bar) => ({ id: bar.id, date: bar.date, counts: countingKnown && countingIds.has(bar.id) }))} />
        </button>}
        {bars.length > 0 && <>
          <div className="pf98-last-five" aria-label="Last five rounds">
            {[...bars].reverse().map((bar, index) => {
              const round = byId.get(bar.id);
              const date = new Date(bar.date);
              const dateText = Number.isFinite(date.getTime()) ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }) : '';
              const formValue = round?.handicap_differential != null && round.handicap_index_at_time != null
                ? round.handicap_differential - round.handicap_index_at_time : null;
              return <button type="button" key={bar.id} className="pf98-round" data-form-round={bar.id}
                onClick={() => { analyticsEvents.track('profile_form_tile_tap', { whs_score_id: bar.id, position: index + 1 }); onOpenRound(bar.id); }}>
                <span className="pf98-round-gross"><b>{round?.gross_score ?? '—'}</b><i className="pf98-round-dot" data-counts={countingKnown && countingIds.has(bar.id) ? 'true' : 'false'} /></span>
                <span className="pf98-round-form">{formValue != null ? `${fmtSigned(formValue)} on index` : ''}</span>
                <span className="pf98-round-course">{round?.course_name ?? ''}</span>
                <span className="pf98-round-date">{dateText}</span>
              </button>;
            })}
          </div>
          <CountingCaption total={bars.length} counting={countingN} known={countingKnown} isSelf={isSelf} firstName={ownerFirstName} />
        </>}
        {showCompareEntry && !isSelf && viewerUserId && <div className="pf98-compare"><HeadToHeadEntryRow
          viewerUserId={viewerUserId} memberUserId={userId} memberFirstName={ownerFirstName}
          viewerIndex={viewerChip.connected ? viewerChip.trend?.current ?? null : null} memberIndex={shownIndex} /></div>}
      </Section86>}

      {friendsOnly && <Section86 testId="form-friends">
        <Head86 kicker="Form" title={`${ownerFirstName} shares ${pronoun} handicap with friends`} />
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
