/**
 * LedgerRow — universal Activity V2 row.
 * Flex, gap 12, padding '12px 16px' (Brief 157 §1: the round row's grammar). Left visual (40px squircle) ->
 * body column -> optional right element -> unread dot.
 */

import React, { useEffect, useRef } from 'react';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { ChevronRight } from 'lucide-react';
import TrophyIcon from '@/components/icons/TrophyIcon';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { useFollowState } from '@/hooks/useFollowState';
import { useToggleFollow } from '@/hooks/useToggleFollow';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useActiveActor } from '@/context/ActiveActorContext';
import { FIGURE } from '@/lib/tokens/type';
import { reviewLabelColor } from '@/components/shared/ReviewGhostScore';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { useSharePromptFor, type SharePromptCandidate } from '../hooks/useSharePrompt';
import type { ActivityFeedRowV2 } from '../hooks/useActivityFeedV2';
import { getActivityLink } from '../utils/activityLinks';
import { getActorRouteByType } from '@/types/actor';
import { resolveKind, composeCommentBody, ACT, CROWN_NOTIF_TYPES, type KindSpec } from './ledgerKinds';
import { HonourMedal } from '@/features/honours/HonourMedal';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { TopCoachSquare } from '@/features/top-coach/TopCoachPlate';
import { TOP_COACH_KIND } from '@/features/top-coach/topCoachRules';
import '@/features/status/status.css';
const GAME_TYPES = new Set<string>(CROWN_NOTIF_TYPES);
import { activityRoundId, type ActivityRoundSummary } from '../hooks/useActivityRoundSummaries';
import { ActivityRoundContent, ActivityRoundTile } from './ActivityRoundContent';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import '../activity-rounds.css';
import { CoachActivityResponse } from '@/features/coach/CoachActivityResponse';
import { CoachDeclinedMeta, CoachDeclinedNameAgain, coachActivityMeta141 } from '@/features/coach/coachSuggest141';
import { CoachActivityBody } from '@/features/coach/CoachActivityBody';
import { coachActivityMeta113 } from '@/features/coach/coaching108Rules';
import { streakLabel } from '@/lib/gam/visuals';
import { reviewScore, rowCourseId } from '../activityFoldRules';
import { ProfileInviteActivity, ProfileInviteBody, ProfileInviteLogo } from '@/features/business/profilePeople/ProfileInviteActivity';
import { ClubProBody, ClubProRequestActivity, clubProMeta, clubProUsesLogo, isClubProType } from '@/features/business/proClub/ClubProActivity';

/** AC2 §3: crown and legend rows show the shortened course name (bolded);
 * every other kind keeps the full server name. */
const CROWN_LEGEND_TYPES = new Set(['crown_taken', 'crown_lost', 'legend_earned', 'legend_lost']);


const SF_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

interface Props {
  row: ActivityFeedRowV2;
  roundSummary?: ActivityRoundSummary;
  onMarkRead: (id: string) => void;
  onLongPress: (row: ActivityFeedRowV2) => void;
  /** Brief 157 §3/§4: the page's one useCourseThumbnails read. */
  courseThumbs?: Map<string, string | null> | null;
}

/** Brief 157 §3: review kinds that show score + course photo. */
export const REVIEW_SCORE_TYPES = new Set(['friend_course_review', 'course_review', 'course_review_received']);
const STREAK_TYPES = new Set(['streak_broken', 'streak_at_risk', 'streak_freeze_applied']);

/** Brief 157 §4: "{key} streak" → streakLabel[key] in lower case, at display time. */
export function revoiceStreak(body: string, key: unknown): string {
  if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(streakLabel, key)) return body;
  const label = (streakLabel as Record<string, string>)[key].toLowerCase();
  return body.split(`${key} streak`).join(label);
}


/** Bold the leading actor_display_name in a raw body string (prefix match). */
function renderBody(text: string, actorName: string | null | undefined, actorId?: string | null, businessId?: string | null): React.ReactNode {
  if (!actorName || !text.startsWith(actorName)) return text;
  const rest = text.slice(actorName.length);
  return (
    <>
      <ProMemberName businessId={businessId} userId={actorId}><span style={{ fontWeight: 600 }}>{actorName}</span></ProMemberName>
      {rest}
    </>
  );
}

/**
 * Stacked likers. The liker payload is URLS ONLY (`liker_avatar_urls`) — no ids
 * or names — so a liker avatar can only ever be a PHOTO here. When the list is
 * empty we fall back to the actor, and only then do we pass actor identity, so
 * the initials can never belong to somebody other than the face they replace.
 */
const StackedLikers: React.FC<{
  urls: string[];
  actorUrl?: string | null;
  actorName?: string | null;
  actorUserId?: string | null;
  /** Where the ACTOR face goes when it is the front avatar. */
  onActorPress?: () => void;
}> = ({ urls, actorUrl, actorName, actorUserId, onActorPress }) => {
  const list = urls.filter(Boolean).slice(0, 2);
  const frontIsLiker = !!list[0];
  const front = list[0] ?? actorUrl ?? null;
  const back = list[1] ?? null;
  return (
    <div style={{ position: 'relative', width: 46, height: 40, flexShrink: 0 }}>
      {back && (
        <div style={{ position: 'absolute', left: 12, top: 3 }}>
          <SquircleAvatar
            size={34}
            src={back}
            alt=""
            hairlineRing
          />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, top: 6 }}>
        <SquircleAvatar
          size={34}
          src={front}
          alt={frontIsLiker ? '' : (actorName ?? '')}
          /* userId here is NOT a route — it only seeds the deterministic
             fallback colour. Navigation comes from onActorPress. */
          userId={frontIsLiker ? null : actorUserId}
          onClick={frontIsLiker ? undefined : onActorPress}
          hairlineRing
        />
      </div>
    </div>
  );
};


const IconTile: React.FC<{ spec: NonNullable<KindSpec['tile']> }> = ({ spec }) => {
  const Icon = spec.icon;
  return (
    <div
      style={{
        width: 40,
        height: 40,
        borderRadius: 12,
        background: spec.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={18} color={spec.fg} strokeWidth={2.2} />
    </div>
  );
};

// -- Follow-back pill (reuses useFollowState / useToggleFollow) --------
const FollowBackPill: React.FC<{ targetUserId: string; name: string }> = ({
  targetUserId,
  name,
}) => {
  const { user } = useSupabaseSession();
  const { activeActor } = useActiveActor();
  const viewerActorType: 'personal' | 'business' = activeActor?.type ?? 'personal';
  const viewerActorId = activeActor?.id ?? user?.id;
  const toggle = useToggleFollow();
  const { isFollowing: cached } = useFollowState({
    targetActorType: 'personal',
    targetActorId: targetUserId,
    viewerActorType,
    viewerActorId,
  });
  if (cached) return null;
  return (
    <button
      onClick={async (e) => {
        e.stopPropagation();
        if (!user?.id || !viewerActorId) return;
        try {
          await toggle.mutateAsync({
            targetActorType: 'personal',
            targetActorId: targetUserId,
            targetUserId,
            viewerActorType,
            viewerActorId,
            viewerUserId: user.id,
            isFollowing: false,
          });
        } catch {
          /* swallow */
        }
      }}
      disabled={toggle.isPending}
      style={{
        padding: '7px 12px',
        borderRadius: 20,
        background: ACT.INK,
        // §2.2: the label follows the inverted fill, or it is white on white.
        color: ACT.CANVAS,
        fontSize: 12,
        fontWeight: 700,
        border: 'none',
        cursor: 'pointer',
        fontFamily: SF_STACK,
        opacity: toggle.isPending ? 0.6 : 1,
      }}
      aria-label={`Follow back ${name}`}
    >
      {toggle.isPending ? '…' : 'Follow back'}
    </button>
  );
};

const ResolvePill: React.FC = () => (
  <span
    style={{
      padding: '6px 10px',
      borderRadius: 20,
      border: `1px solid ${ACT.AMBER}`,
      color: ACT.AMBER_DEEP,
      fontSize: 11.5,
      fontWeight: 700,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 3,
      fontFamily: SF_STACK,
    }}
  >
    Resolve <ChevronRight size={12} strokeWidth={2.5} />
  </span>
);

// -- C4 share prompt action ------------------------------------------
// Reuses the RoundDetailSheet path: openPostStudioForCourse. Never posts.
const SharePromptAction: React.FC<{ candidate: SharePromptCandidate }> = ({ candidate }) => {
  const { t } = useTranslation('common');
  const openPostStudioForCourse = usePostStudioStore((st) => st.openPostStudioForCourse);
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    analyticsEvents.track('share_prompt_shown', {
      notif_id: candidate.notif_id,
      notif_type: candidate.notif_type,
      category: candidate.category,
      course_id: candidate.course_id,
      whs_score_id: candidate.whs_score_id,
    });
  }, [candidate]);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        analyticsEvents.track('share_prompt_tapped', {
          notif_id: candidate.notif_id,
          notif_type: candidate.notif_type,
          category: candidate.category,
          course_id: candidate.course_id,
          whs_score_id: candidate.whs_score_id,
        });
        analyticsEvents.track('round_share_opened', {
          whs_score_id: candidate.whs_score_id,
          course_id: candidate.course_id,
          source: 'share_prompt',
        });
        openPostStudioForCourse({
          course: {
            id: candidate.course_id,
            name: candidate.course_name ?? '',
            country: candidate.course_country,
          },
        });
      }}
      style={{
        marginTop: 7,
        padding: '6px 11px',
        borderRadius: 20,
        border: `1px solid ${ACT.AMBER}`,
        background: 'transparent',
        color: ACT.AMBER_DEEP,
        fontSize: 11.5,
        fontWeight: 700,
        fontFamily: SF_STACK,
        cursor: 'pointer',
      }}
    >
      {t('sharePrompt.action')}
    </button>
  );
};

// ---------------------------------------------------------------------

export const LedgerRow: React.FC<Props> = ({ row, roundSummary, onMarkRead, onLongPress, courseThumbs }) => {

  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const location = useLocation();
  const spec = resolveKind(row);
  const isRound = !!activityRoundId(row);
  const isTour = spec.isSystem && (row.notif_type === 'tour_preview' || row.notif_type === 'tour_roundup');
  const tourShortName = typeof row.data?.tour_short_name === 'string' && row.data.tour_short_name.trim() ? row.data.tour_short_name : 'Tour';
  // C4 — only the daily-cap winner returns a candidate; RPC does all gating.
  const sharePrompt = useSharePromptFor(row.notif_id);

  /* Brief 225: an honour row is its title over its message, with the time on the right. */
  const isTitleRow = spec.left === 'honour' && !!spec.titled;
  const isHonour = spec.left === 'honour' && !isTitleRow;
  /* Brief 227: status rows and a friend's Top 1% read the same way. */
  const isTitled = isHonour || !!spec.titled;
  const isUnread = !row.is_read;
  const rawBody = row.message ?? row.title ?? '';
  /* CELEBRATE ON ROUNDS (lib/reactionKind). The trigger still writes
     "{name} liked your round"; a round's reaction reads as "celebrated", so
     the sentence is re-voiced here at display time. The SQL copy is Ben's to
     change; until then this keeps old and new rows speaking one language. */
  const likedRound = /^(.+) liked your round$/.exec(rawBody);
  const data = (row.data && typeof row.data === 'object' ? row.data : {}) as Record<string, string | undefined>;
  const isReview = REVIEW_SCORE_TYPES.has(row.notif_type);
  const isStreak = STREAK_TYPES.has(row.notif_type);
  const voiced = likedRound ? t('reactions.celebratedYourRound', { names: likedRound[1] }) : rawBody;
  const streakVoiced = isStreak ? revoiceStreak(voiced, data.streak_type) : voiced;
  // §3: the review sentence drops its trailing full stop.
  const body = isReview ? streakVoiced.replace(/\.\s*$/, '') : streakVoiced;
  const score = isReview ? reviewScore(row) : null;
  const isGame = GAME_TYPES.has(row.notif_type);
  const courseId = isReview ? rowCourseId(row) : isGame && typeof data.course_id === 'string' && data.course_id ? data.course_id : null;
  // §3/§4: the page's thumbnail read first, then the feed's own course image.
  const coursePhoto = isReview || courseId ? (courseId ? courseThumbs?.get(courseId) : null) || row.target_course_image || null : null;
  const coachRequest = row.notif_type === 'coach_request';
  const coachInvite = row.notif_type === 'coach_invite';
  const coachDates = row.notif_type === 'coach_dates';
  const coachDeclined = row.notif_type === 'coach_declined';
  const isCoach = coachRequest || coachInvite || coachDates || coachDeclined || row.notif_type === 'coach_confirmed';
  /* Brief 113: dated coach rows carry their own sub line; null keeps the 108 line. Brief 141 rows come first. */
  const coachMeta = isCoach ? coachDeclined ? '' : coachActivityMeta141(row.notif_type, row.actor_display_name?.trim() || 'this coach', data) ?? coachActivityMeta113(row.notif_type, row.actor_display_name?.trim() || 'this coach', data, row.actor_kind === 'business' || !!data.business_id) : null;
  const coachFirst = row.actor_display_name?.trim().split(/\s+/)[0] || 'this coach';
  const isProfileInvite = row.notif_type === 'team_profile_invite';
  /* Brief 215: the four pro listing notices. */
  const clubProType = isClubProType(row.notif_type) ? row.notif_type : null;

  const holdTimer = useRef<number | null>(null);
  const heldRef = useRef(false);

  const startHold = () => {
    heldRef.current = false;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      heldRef.current = true;
      onLongPress(row);
    }, 500);
  };
  const cancelHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };

  /* AN INERT ROW LOOKS INERT. A notification that resolves to no route (an
     announcement that is the whole message) must not present as a link: no
     button role, no pointer cursor, no navigation. Long-press (mute) still
     works — that is a row action, not a destination. */
  const isInert = !getActivityLink(row);

  const handleClick = () => {
    if (heldRef.current) return;
    {
      const et = row.entity_type;
      const targetType = et === 'profile' || et === 'post' || et === 'course' || et === 'message' ? et : undefined;
      analyticsEvents.notifications.clicked({
        id: row.notif_id,
        type: row.notif_type,
        source: 'notifications_page',
        targetType,
        targetId: row.entity_id ?? undefined,
      });
    }
    if (isHonour) void analyticsEvents.track('honour_activity_tap');
    if (isTitleRow) void analyticsEvents.track('title_activity_tap', { type: row.notif_type });
    else if (spec.titled) void analyticsEvents.track('status_activity_tap', { type: row.notif_type });
    if (isUnread) onMarkRead(row.notif_id);
    const url = getActivityLink(row);
    if (!url) return;
    const opensReviewWizard = url.startsWith('/rate-course-v2/') || /^\/courses\/[^/]+\/rate\/?$/.test(url.split('?')[0]);
    /* A ROUND OPENS OVER THE LIST, NOT INSTEAD OF IT. Every round
       destination in activityLinks — new_post, and a like / comment /
       mention on a round — resolves to /round/:id, so one test covers
       them all. The URL still changes, so the back gesture closes the
       card and Activity is never re-fetched or re-scrolled. A cold
       arrival at the same URL (shared link, push into a cold app) has
       no backgroundLocation and still gets the full page. */
    const opensOverList = opensReviewWizard || url.startsWith('/round/');
    if (opensOverList) {
      navigate(url, { state: { backgroundLocation: location } });
      return;
    }
    navigate(url);
  };


  /* THE ACTOR'S DESTINATION IS THE ACTOR THAT IS SHOWN. A business-sourced
     notification renders the business logo and name, so its avatar opens the
     BUSINESS profile. actor_user_id remains the person for blocking, muting and
     the friends filter; actor_kind + actor_route_id are navigation only. */
  const actorRoute = (() => {
    const id = row.actor_route_id ?? row.actor_user_id;
    if (!id) return null;
    return getActorRouteByType(row.actor_kind ?? 'personal', id);
  })();
  /* stopPropagation: the row itself is tappable, so an avatar tap must not also
     fire the row's own destination. */
  const goToActor = actorRoute
    ? (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (heldRef.current) return;
        navigate(actorRoute, row.actor_kind === 'business' ? { state: { source: 'activity' } } : undefined);
      }
    : undefined;

  // ------- Left visual -------
  let leftVisual: React.ReactNode = null;
  if (isProfileInvite || (clubProType && clubProUsesLogo(clubProType))) {
    leftVisual = <ProfileInviteLogo name={data.business_name || 'Business'} url={data.business_logo_url} businessId={data.business_id} />;
  } else if (isTour) {
    leftVisual = <div data-testid="activity-tour-tile" style={{width:40,height:40,borderRadius:12,background:ACT.GREEN_SOFT,color:ACT.GREEN,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><TrophyIcon width={18} height={18} aria-hidden /></div>;
  } else if (spec.left === 'honour' && spec.honour) {
    /* Brief 245: becoming Top coach draws the squared plate, not a medal. */
    leftVisual = spec.honour.kind === TOP_COACH_KIND ? <TopCoachSquare />
      : <HonourMedal kind={spec.honour.kind} tier={spec.honour.tier} size={40} locked={spec.honour.locked} text={spec.honour.text} />;
  } else if (spec.left === 'status' && spec.status) {
    leftVisual = <span className="st-aplate" data-status-activity-plate><StatusPlate tier={spec.status.tier} pct={spec.status.pct} size="large" /></span>;
  } else if (spec.left === 'tile' && spec.tile) {
    leftVisual = <IconTile spec={spec.tile} />;
  } else if (spec.left === 'stacked_likers') {
    const urls = Array.isArray(row.liker_avatar_urls) ? (row.liker_avatar_urls as string[]) : [];
    leftVisual = (
      <StackedLikers
        urls={urls}
        actorUrl={row.actor_avatar_url}
        actorName={row.actor_display_name}
        actorUserId={row.actor_user_id}
        onActorPress={goToActor}
      />
    );
  } else {
    leftVisual = (
      <SquircleAvatar
        size={40}
        src={row.actor_avatar_url}
        alt={row.actor_display_name ?? ''}
        /* userId seeds the fallback colour only — see goToActor for routing. */
        userId={row.actor_user_id}
        onClick={goToActor}
        hairlineRing
      />
    );
  }


  // ------- Right element -------
  let rightEl: React.ReactNode = null;
  if (isTitled) {
    rightEl = <span className="hon-atime" data-activity-time>{relativeTime(row.created_at)}</span>;
  } else if (isRound) {
    rightEl = roundSummary ? <ActivityRoundTile summary={roundSummary} /> : null;
  } else if (coursePhoto) {
    rightEl = <div data-activity-course-photo style={{ width: 44, height: 44, borderRadius: 10, backgroundImage: `url(${coursePhoto})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: ACT.NEUTRAL, border: `1px solid ${ACT.HAIR}`, flexShrink: 0 }} />;
  } else if (isReview) {
    rightEl = null;
  } else if (spec.right === 'thumb') {
    const src = row.target_poster_url || row.target_course_image || null;
    if (src) {
      rightEl = (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            // §4.3 The fallback shows while loading and forever on a 404, so it
            // is a dark placeholder, not a light one.
            background: `url(${src}) center/cover, ${ACT.NEUTRAL}`,
            border: `1px solid ${ACT.HAIR}`,
            flexShrink: 0,
          }}
        />
      );
    }
  } else if (spec.right === 'follow_back' && row.actor_user_id) {
    rightEl = <FollowBackPill targetUserId={row.actor_user_id} name={row.actor_display_name || 'them'} />;
  } else if (spec.right === 'resolve') {
    rightEl = <ResolvePill />;
  } else if (spec.right === 'rating' && row.target_review_rating != null) {
    rightEl = (
      <span
        style={{
          ...FIGURE,
          fontSize: 15,
          color: reviewLabelColor(row.target_review_rating, 'dark'),
          fontFamily: SF_STACK,
        }}
      >
        {row.target_review_rating.toFixed(1)}
      </span>
    );
  }

  // ------- Body text rendering with bold accents -------
  const proActorId = row.actor_kind === 'business' || spec.isSystem ? null : row.actor_route_id ?? row.actor_user_id;
  const businessActorId = !spec.isSystem && row.actor_kind === 'business' ? row.actor_route_id : null;
  const wrapActor = (name: React.ReactElement) => <ProMemberName businessId={businessActorId} userId={proActorId}>{name}</ProMemberName>;
  const quoted = composeCommentBody(row, wrapActor);
  let bodyNode: React.ReactNode = quoted ?? renderBody(body, row.actor_display_name, proActorId, businessActorId);
  if (isCoach) {
    bodyNode = <CoachActivityBody row={row} viewerId={user?.id} />;
  }
  if (isProfileInvite) bodyNode = <ProfileInviteBody name={data.business_name || 'Business'} title={data.job_title} pro={String(data.pro) === 'true'} />;
  if (clubProType) bodyNode = <ClubProBody type={clubProType} data={data} actorName={row.actor_display_name?.trim() || row.actor_username || 'A pro'} wrapActor={wrapActor} />;
  if (spec.bold === 'badge_title' && data.badge_title) {
    bodyNode = (
      <>
        {bodyNode}{' '}
        <span style={{ fontWeight: 600, color: ACT.GOLD }}>{data.badge_title}</span>.
      </>
    );
  } else if (spec.bold === 'achievement_name' && data.achievement_name) {
    bodyNode = (
      <>
        {bodyNode}{' '}
        <span style={{ fontWeight: 600, color: ACT.GOLD }}>{data.achievement_name}</span>
      </>
    );
  } else if (spec.bold === 'course_name' && data.course_name) {
    const fullName = data.course_name;
    const isCrownLegend = CROWN_LEGEND_TYPES.has(row.notif_type);
    if (isCrownLegend && body.includes(fullName)) {
      // Crown/legend copy names the full course; swap in the bolded short
      // name in place so the rest of the sentence stays exactly as served.
      const at = body.indexOf(fullName);
      bodyNode = (
        <>
          {renderBody(body.slice(0, at), row.actor_display_name, proActorId, businessActorId)}
          <span style={{ fontWeight: 600 }}>{shortCourseName(fullName)}</span>
          {body.slice(at + fullName.length)}
        </>
      );
    } else if (isReview && body.includes(fullName)) {
      // §3: the course is bold in place.
      const at = body.indexOf(fullName);
      bodyNode = (
        <>
          {renderBody(body.slice(0, at), row.actor_display_name, proActorId, businessActorId)}
          <span style={{ fontWeight: 600 }}>{fullName}</span>
          {body.slice(at + fullName.length)}
        </>
      );
    } else if (!body.includes(fullName)) {
      bodyNode = (
        <>
          {bodyNode} <span style={{ fontWeight: 600 }}>{isCrownLegend ? shortCourseName(fullName) : fullName}</span>
        </>
      );
    }
  }

  return (
    <div
      className={`${isUnread ? 'activity-unread' : ''} ${isRound || isTour ? 'activity-round-row' : ''}`}
      role={isInert ? undefined : 'button'}
      tabIndex={isInert ? undefined : 0}
      onClick={isInert ? undefined : handleClick}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      style={{
        display: 'flex',
        alignItems: isTitled ? 'center' : 'flex-start',
        gap: 12,
        padding: '12px 16px',
        // AC1: neutral unread ground and a left-edge white pseudo-element.
        position: 'relative',
        opacity: 1,
        cursor: isInert ? 'default' : 'pointer',

        fontFamily: SF_STACK,
        borderBottom: `0.5px solid ${ACT.HAIR}`,
        userSelect: 'none',
      }}
    >
      {leftVisual}
      <div style={{ flex: 1, minWidth: 0 }}>
        {isRound ? <ActivityRoundContent actor={row.actor_display_name ?? row.actor_username ?? 'Someone'} wrapActor={wrapActor} summary={roundSummary} time={relativeTime(row.created_at)} /> : isTitled ? <div className="hon-arow" {...(isHonour ? { 'data-honour-activity': true } : isTitleRow ? { 'data-title-activity': row.notif_type } : { 'data-status-activity': row.notif_type })}><b>{row.title ?? ''}</b>{row.message ? <span>{row.message}</span> : null}</div> : <>
        <div
          data-activity-sentence
          style={{
            // BODY. The action sentence is prose, so it reads at the body tier (14),
            // not the READ floor (11). A floor is a minimum, never a target.
            fontSize: 14.5,
            fontWeight: 400,
            color: ACT.INK,
            lineHeight: 1.4,
            wordBreak: 'break-word',
          }}
        >
          {bodyNode}
        </div>
        {isProfileInvite ? <ProfileInviteActivity personId={data.person_id} time={relativeTime(row.created_at)} pro={String(data.pro) === 'true'} />
          : clubProType === 'club_pro_request' ? <ClubProRequestActivity businessId={data.business_id} personId={data.person_id} time={relativeTime(row.created_at)} />
          : clubProType ? <div data-activity-time style={{ fontSize: 12.5, fontWeight: 400, lineHeight: 1.4, color: ACT.INK_45, marginTop: 3 }}>{clubProMeta(clubProType, data, relativeTime(row.created_at))}</div>
          : <div className={isCoach ? 'coach108-activity-meta' : isTour ? 'activity-round-meta' : undefined} data-activity-time style={isTour || isCoach ? undefined : { fontSize: 12.5, fontWeight: 400, lineHeight: 1.4, color: ACT.INK_45, marginTop: 3 }}>
          {isReview && score != null && <>Rated <span data-activity-rating style={{ fontWeight: 700, color: ACT.INK }}>{score.toFixed(1)}</span> · </>}
          {coachDeclined && <CoachDeclinedMeta row={row} viewerId={user?.id} />}{coachMeta != null ? (coachMeta && `${coachMeta}${row.notif_type === 'coach_confirmed' ? '' : ' '}`) : data.status === 'pending' && (coachRequest || coachInvite) && `${coachRequest ? `Confirm if you coach ${coachFirst}.` : `Confirm if ${coachFirst} coaches you.`} · `}{isTour && `${tourShortName} · `}{!(coachMeta && row.notif_type === 'coach_confirmed') && relativeTime(row.created_at)}
        </div>}
        {(coachRequest || coachInvite || coachDates) && <CoachActivityResponse key={row.notif_id} status={data.status} linkId={data.link_id} viewerId={user?.id} coachId={data.coach_user_id ?? data.business_id} start={data.start} name={row.actor_kind === 'business' ? row.actor_display_name ?? undefined : coachFirst} coachTarget={{ id: data.coach_user_id ?? data.business_id ?? '', kind: data.business_id ? 'business' : 'pro', name: row.actor_display_name ?? '', slug: row.actor_username }} errorSide={coachRequest || (coachDates && data.proposed_by !== 'coach') ? 'coach' : 'confirm'} dates={coachDates} periods={coachMeta != null} quiet={coachDates && data.proposed_by === 'coach' && data.status === 'confirmed'} golferName={row.actor_display_name ?? undefined} golferId={row.actor_user_id ?? undefined} end={data.end} suggested={coachInvite && String(data.suggested) === 'true'} answers={coachRequest && coachMeta != null} />}{coachDeclined && <CoachDeclinedNameAgain row={row} viewerId={user?.id} />}
        </>}
        {sharePrompt && <SharePromptAction candidate={sharePrompt} />}

      </div>
      {rightEl && <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{rightEl}</div>}
    </div>
  );
};

export default LedgerRow;
