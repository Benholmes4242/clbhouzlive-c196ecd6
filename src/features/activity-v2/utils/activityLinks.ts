import { handicapTabRoute } from '@/lib/handicap/handicapTabRoute';
/**
 * Activity V2 deep-link router.
 *
 * Extracted from the legacy `getContextUrl` in src/hooks/useActivityFeed.ts
 * plus row-level click handlers in src/pages/ActivityPage.tsx.
 * Uses only fields present on ActivityFeedRowV2 (message/title/actor_user_id
 * /entity_type/entity_id/data), no ActivityNotification dependency.
 *
 * Mapping table (verified against legacy source):
 *  like / like_post                        -> /post/:entity_id
 *  comment / comment_post                  -> /post/:post_id/comment/:comment_id
 *  comment_reply                           -> /post/:post_id/comment/:comment_id
 *  mention (post/comment/review/top_ten)   -> source-typed permalink
 *  mention_post / tag / comment_mention    -> /post/:post_id
 *  top_ten_comment / top_ten_reply         -> /profile/:target?tab=courses&...
 *  friend_course_review / course_review*   -> /courses/:course_id?tab=reviews&review=:review_id / rating_id
 *  review_response_posted                  -> /courses/:course_id?tab=reviews&review=:review_id / rating_id
 *  follow / friend_*                       -> /profile/:actor (or /business/:id when follower is business)
 *  new_post (round)                        -> /round/:whs_score_id
 *  new_post                                -> /post/:entity_id (fallback /profile/:actor)
 *  achievement / achievement_unlocked      -> /achievements
 *  crown_* / legend_*                      -> /courses/:course_id (inert if absent)
 *  (retired, Brief 224: level, streak, status, rival and badge rows have no
 *   route here; they are filtered from the feed by retiredActivityKinds.ts)
 *  business_verification_*                 -> /business/:id/verification
 *  course_claim_*                          -> /business/:id (fallback /notificationmessages, the activity list)
 *  business_member_added                   -> /business/:id
 *  admin_invite (with data.token)          -> /admin-invite/accept?token=...
 *  business_team_invited                   -> /business/invite/accept?token=... (fallback /business/:id)
 *  business_team_joined                    -> /business/:id
 *  business_team_member_joined             -> /business/:id/team
 *  club_*                                  -> /clubs/:club_id
 *  support_reply                           -> /support/thread/:ticket_id
 *  message                                 -> /messages
 *  handicap_authority_live                 -> /handicap
 *  unknown                                 -> /profile/:actor or '/'
 */

import { getActorRouteByType } from '@/types/actor';
import type { ActivityFeedRowV2 } from '../hooks/useActivityFeedV2';

/** Reaction notifications whose target can be a ROUND post. */
const ROUND_REACTION_TYPES = new Set([
  'like',
  'like_post',
  'comment',
  'comment_post',
  'comment_reply',
  'comment_mention',
  'mention',
  'mention_post',
  'tag',
]);

/** Of those, the ones that should land with the comments open. */
const COMMENT_TYPES = new Set([
  'comment',
  'comment_post',
  'comment_reply',
  'comment_mention',
]);

const FOLLOW_TYPES = new Set([
  'follow',
  'friend_request',
  'friend_request_sent',
  'friend_accept',
  'friend_accepted',
  'friend_declined',
  'friend_cancelled',
]);

/**
 * THE TAP ROUTES TO WHAT IT SHOWS. A notification sourced from a business post
 * renders the business's name and logo, so its profile destination must be the
 * BUSINESS. actor_user_id stays the person (blocking / mute / friends filter);
 * actor_route_id + actor_kind are the navigation pair. Pre-Aug-2026 rows carry
 * no actor_kind, so this collapses to /profile/:actor_user_id exactly as before.
 */
function actorProfileRoute(row: ActivityFeedRowV2): string | null {
  const id = row.actor_route_id ?? row.actor_user_id;
  if (!id) return null;
  return getActorRouteByType(row.actor_kind ?? 'personal', id);
}

export function getActivityLink(row: ActivityFeedRowV2): string {
  const {
    notif_type: type,
    entity_type,
    entity_id,
    data: rawData,
  } = row;
  const data = (rawData && typeof rawData === 'object' ? rawData : {}) as Record<string, string | undefined>;
  if (type === 'team_profile_invite') return data.business_slug || data.business_id ? `/business/${data.business_slug || data.business_id}` : '';
  // Brief 215: the club's team answers on the team page; the pro lands on the club page.
  if (type === 'club_pro_request' || type === 'team_profile_accepted') return data.business_id ? `/business/${data.business_id}/team` : '';
  if (type === 'club_pro_approved' || type === 'club_pro_declined') return data.business_slug || data.business_id ? `/business/${data.business_slug || data.business_id}` : '';

  // Brief 108: confirmations return to whichever side originally asked.
  if (type === 'coach_request' || type === 'coach_invite' || type === 'coach_confirmed' || type === 'coach_dates' || type === 'coach_declined') {
    const coachSide = type === 'coach_request' || (type === 'coach_dates' && data.proposed_by !== 'coach') || (type === 'coach_confirmed' && data.requested_by === 'coach') || (type === 'coach_declined' && String(data.suggested) === 'true');
    if (coachSide) return data.business_id ? `/business/${data.business_id}?coaching=1` : '/profile?tab=overview&coaching=1';
    if (data.business_id) return `/business/${data.business_id}`;
    const id = data.coach_user_id ?? row.actor_user_id;
    return id ? `/profile/${id}?tab=overview&coaching=1` : '/profile';
  }

  // Review tags and mentions prefer their actual feed post; without one the
  // course Reviews tab consumes the exact review target. Never infer a post id.
  if ((type === 'tag' || type === 'mention') && data.source_type === 'review') {
    if (data.post_id) return `/post/${data.post_id}`;
    const cid = data.course_id;
    const rid = data.review_id ?? data.source_id ?? data.rating_id ?? (entity_type === 'review' ? entity_id : null);
    if (cid && rid) return `/courses/${cid}?tab=reviews&review=${rid}`;
    if (cid) return `/courses/${cid}?tab=reviews`;
    return '';
  }

  // --- rounds win outright (MICRO_BRIEF_ROUND_LINK_FLASH S1.2) -----------
  // This check USED to live in the `new_post` case at the bottom of the
  // resolver, where it never ran: a round notification carries
  // entity_type 'post', so the GENERIC ENTITY FALLBACK below
  // (`entity_type === 'post' -> /post/:id`) returned first. That sent the tap
  // through PostDeepLinkPage, which flashed its unavailable state before
  // redirecting here anyway. Resolved first, so no ordering change downstream
  // can shadow it again. is_round is only true when the trigger also wrote a
  // score id; a legacy row without one still falls through to /post/.
  if (type === 'new_post' && (rawData as Record<string, unknown> | null)?.is_round === true && data.whs_score_id) {
    return `/round/${encodeURIComponent(data.whs_score_id)}`;
  }

  // A LIKE, COMMENT OR MENTION ON A ROUND OPENS THE ROUND. Same reasoning as
  // the new_post branch above: a round post has no feed home and no media, so
  // /post/:id can only redirect, flashing its own unavailable state on the way.
  // Resolved here, ahead of every /post/ branch below, so no ordering change
  // downstream can shadow it.
  //
  // DEPLOYED-PAYLOAD LIMIT (reported, not hidden): only the new_post trigger
  // writes post_type / whs_score_id / is_round onto the notification. The like,
  // comment and mention triggers write neither, so TODAY those rows still fall
  // through to /post/:id and PostDeepLinkPage redirects them (now before its
  // guest preview, so no empty card). This branch fires the moment the like /
  // comment / mention triggers carry post_type + whs_score_id, which is a
  // server change awaiting a separate ruling.
  if (ROUND_REACTION_TYPES.has(type)) {
    const scoreId = data.whs_score_id ?? null;
    const isRound =
      (rawData as Record<string, unknown> | null)?.is_round === true ||
      data.post_type === 'round';
    if (scoreId && isRound) {
      const base = `/round/${encodeURIComponent(scoreId)}`;
      // A comment notification opens the round WITH ITS COMMENTS, exactly as a
      // comment on a normal post opens them (PostDeepLinkPage reads the same
      // ?openComments=1 marker).
      if (!COMMENT_TYPES.has(type)) return base;
      // Brief 180: the carried comment rides along so the sheet lands on it.
      const roundCommentId = data.comment_id;
      return roundCommentId
        ? `${base}?openComments=1&comment=${encodeURIComponent(roundCommentId)}`
        : `${base}?openComments=1`;
    }
  }



  // --- honours (Brief 225) ----------------------------------------------
  // A new tier opens your own profile with that honour's sheet open. Not a
  // crown type: it never joins a crown burst.
  if (type === 'honour_earned') {
    const kind = data.kind;
    if (!kind) return '/profile?tab=overview&honours=1';
    return `/profile?tab=overview&honour=${kind}${data.scope_key ? `:${data.scope_key}` : ''}`;
  }

  // --- Top 100 targets (Brief 271) --------------------------------------
  // A friend collected one of your targets, or you collected a new stamp:
  // open that list's collection.
  if (type === 'top100_target' || type === 'top100_stamp') {
    return `/profile?tab=overview&honour=top100:${data.list_slug || 'gb-i'}`;
  }

  // --- yearly titles (Brief 235) -----------------------------------------
  // Your own row opens your profile with that title's sheet; a friend's win
  // opens the friend's profile and the same sheet.
  if (type === 'title_entered' || type === 'title_lead' || type === 'title_lost_lead' || type === 'title_won' || type === 'friend_title_won') {
    const friend = type === 'friend_title_won' ? (data.friend_id ?? row.actor_user_id) : null;
    if (type === 'friend_title_won' && !friend) return '';
    const base = friend ? `/profile/${friend}` : '/profile';
    if (!data.kind || !data.scope_key || !data.year) return friend ? base : '/profile?tab=overview&honours=1';
    return `${base}?tab=overview&title=${encodeURIComponent(`${data.kind}:${data.scope_key}:${data.year}`)}`;
  }

  // --- status marks (Brief 227) ------------------------------------------
  // Your own tier or at-risk row opens Your next line on your Handicap tab;
  // a friend reaching Top 1% opens that friend's profile. Never a crown type.
  if (type === 'status_earned' || type === 'status_risk') return '/profile?tab=handicap&status=next';
  // Brief 247: a club's course status rows open that club's Insights.
  if (type === 'course_status_earned' || type === 'course_status_risk') {
    return data.business_id ? `/business/${data.business_id}/insights` : '';
  }
  if (type === 'friend_status_top1') {
    const friend = data.friend_id ?? row.actor_user_id;
    return friend ? `/profile/${friend}` : '';
  }

  // --- crown family -----------------------------------------------------
  if (
    type === 'crown_taken' || type === 'crown_lost' ||
    type === 'legend_earned' || type === 'legend_lost' ||
    type === 'course_record_beaten'
  ) {
    const courseId = data.course_id ?? (entity_type === 'course' ? entity_id : null);
    // No course id -> inert row (return '' so handleClick's !url guard fires).
    if (!courseId) return '';
    // Champions tab, deep-linked to the exact crown section when known.
    const cat = data.category;
    return `/courses/${courseId}?tab=legends${cat ? `&cat=${encodeURIComponent(cat)}` : ''}`;
  }

  // --- discover reactions ---------------------------------------------
  // The trigger writes { actor_id, target_type, target_id } plus course_id
  // (both types, ABSENT when the round's course is unmapped) and score_id
  // (rounds only). A round opens the scorecard over /handicap; a review opens
  // the course review permalink, and is inert without a course id.
  if (type === 'reaction') {
    const targetType = data.target_type;
    const targetId = data.target_id ?? entity_id ?? null;
    if (targetType === 'round') {
      const scoreId = data.score_id ?? (entity_type === 'score' ? entity_id : null) ?? targetId;
      return scoreId ? `/handicap?score=${encodeURIComponent(scoreId)}` : '/handicap';
    }
    if (targetType === 'review') {
      const cid = data.course_id;
      if (cid && targetId) return `/courses/${cid}?tab=reviews&review=${targetId}`;
      if (cid) return `/courses/${cid}?tab=reviews`;
      return '';
    }
  }


  // --- like ------------------------------------------------------------
  if (type === 'like' || type === 'like_post') {
    /* R3.3 — A LIKE ON A REVIEW GOES WHERE ITS COMMENT GOES. After R3.1 a
       PERSONAL like on a review-backed post writes content_reactions and
       arrives as `reaction` (resolved above); a BUSINESS like still writes
       post_likes and arrives as `like`, now carrying target_type 'review' plus
       the review and course ids. Same destination, same payload keys as the
       comment branch below. No new routes. Rows predating R3.3 carry no
       target_type and fall through to /post/:id exactly as before. */
    const targetType = data.target_type;
    if (targetType === 'review') {
      const cid = data.course_id;
      const rid = data.review_id ?? data.target_id ?? null;
      if (cid && rid) return `/courses/${cid}?tab=reviews&review=${rid}`;
      if (cid) return `/courses/${cid}?tab=reviews`;
    }
    const postId = data.post_id ?? (entity_type === 'post' ? entity_id : null);
    if (postId) return `/post/${postId}`;
  }

  // --- comment / reply -------------------------------------------------
  if (type === 'comment' || type === 'comment_post' || type === 'comment_reply') {
    /* G7.2(e) — A COMMENT ON A ROUND OR A REVIEW GOES WHERE ITS LIKE GOES. The
       same two destinations the `reaction` branch above resolves, from the same
       payload keys the widened comments_v2_notify writes. No new routes. */
    const targetType = data.target_type;
    const targetId = data.target_id ?? null;
    if (targetType === 'round') {
      const scoreId = data.score_id ?? data.whs_score_id ?? targetId;
      return scoreId ? `/handicap?score=${encodeURIComponent(scoreId)}` : '/handicap';
    }
    if (targetType === 'review') {
      const cid = data.course_id;
      const rid = data.review_id ?? targetId;
      // Brief 180: with the comment id the review card opens on that comment.
      const reviewCommentId = data.comment_id;
      if (cid && rid && reviewCommentId) return `/courses/${cid}?tab=reviews&review=${rid}&comment=${encodeURIComponent(reviewCommentId)}`;
      if (cid && rid) return `/courses/${cid}?tab=reviews&review=${rid}`;
      if (cid) return `/courses/${cid}?tab=reviews`;
      return '';
    }
    const postId = data.post_id ?? (entity_type === 'post' ? entity_id : null);
    const commentId = data.comment_id ?? (entity_type === 'comment' ? entity_id : null);
    if (postId && commentId) return `/post/${postId}/comment/${commentId}`;
    if (postId) return `/post/${postId}?openComments=1`;
  }

  // --- mention (source-typed) -----------------------------------------
  if (type === 'mention') {
    const src = data.source_type ?? entity_type;
    if (src === 'post') {
      const pid = data.post_id ?? (entity_type === 'post' ? entity_id : null);
      if (pid) return `/post/${pid}`;
    }
    if (src === 'comment') {
      // Brief 129: comments_v2's server trigger owns mention synchronization;
      // resolve its carried target before legacy post fallbacks. Round mentions
      // retain the earlier ROUND_REACTION_TYPES destination unchanged.
      if (data.target_type === 'review') {
        const courseId = data.course_id;
        const reviewId = data.review_id ?? data.target_id;
        if (courseId && reviewId) return `/courses/${courseId}?tab=reviews&review=${reviewId}`;
        if (courseId) return `/courses/${courseId}?tab=reviews`;
        return '';
      }
      if (data.target_type === 'top_ten') return buildTopTenLink(row, data);
      const pid = data.post_id;
      const cid = data.comment_id ?? (entity_type === 'comment' ? entity_id : null);
      if (pid && cid) return `/post/${pid}/comment/${cid}`;
      if (pid) return `/post/${pid}?openComments=1`;
    }
    if (src === 'review') {
      const cid = data.course_id;
      // rating_id is the legacy key notify_friends_on_course_review() wrote, kept
      // as a fallback so notifications already in the table resolve without a
      // backfill. This branch guards on entity_type, so it was never wrong here,
      // only incomplete.
      const rid = data.review_id ?? data.rating_id ?? (entity_type === 'review' ? entity_id : null);
      if (cid && rid) return `/courses/${cid}?tab=reviews&review=${rid}`;
      if (cid) return `/courses/${cid}?tab=reviews`;
    }
    if (src === 'top_ten_comment') {
      return buildTopTenLink(row, data);
    }
  }

  // Brief 77E: a waitlisted country opening lands on the connect flow.
  if (type === 'handicap_country_live') return '/manage/handicap';

  // A stored handicap password confirmed removed (mirrors _shared/notifRoute.ts).
  if (type === 'handicap_password_removed') return '/manage/handicap';

  // Brief 50: a played-course rating reminder opens the rating flow.
  if (type === 'rate_played_course') {
    const cid = data.course_id ?? (entity_type === 'course' ? entity_id : null);
    if (cid) return `/courses/${cid}/rate`;
  }

  if (type === 'mention_post' || type === 'video_credit' || type === 'tag' || type === 'comment_mention') {
    const pid = data.post_id ?? (entity_type === 'post' ? entity_id : null);
    if (pid) return `/post/${pid}`;
  }

  // --- top-ten comments and updates -----------------------------------
  // Brief 49: post-bearing ten/course alerts land in the Clubhouse feed.
  // Shared /post/ links and profile/comment fallbacks remain independent.
  if (type === 'top_ten_update' || type === 'new_course') {
    const pid = data.post_id ?? (entity_type === 'post' ? entity_id : null);
    if (pid) return `/?post=${encodeURIComponent(pid)}`;
  }
  if (type === 'top_ten_comment' || type === 'top_ten_reply' || type === 'top_ten_update' || entity_type === 'top_ten') {
    return buildTopTenLink(row, data);
  }

  // --- course reviews --------------------------------------------------
  if (
    type === 'friend_course_review' ||
    type === 'course_review' ||
    type === 'course_review_received' ||
    type === 'review_response_posted'
  ) {
    const cid = data.course_id;
    // entity_id on these rows is the COURSE, never the review. Falling back to it
    // built /courses/{cid}?tab=reviews&review={cid} — an id that can never match,
    // so the tab opened and nothing happened. rating_id is kept as a fallback so
    // notifications ALREADY in the table resolve correctly without a backfill.
    const rid =
      data.review_id ??
      data.rating_id ??
      (entity_type === 'review' ? entity_id : null);
    if (cid && rid) return `/courses/${cid}?tab=reviews&review=${rid}`;
    if (cid) return `/courses/${cid}?tab=reviews`;
  }

  // --- video ready (system-authored) -----------------------------------
  // Payload carries { post_id, stream_id } and entity_type 'post' /
  // entity_id = the post id, so the video's own post is the destination.
  // No usable target -> the member's OWN profile, never Clubhouse.
  if (type === 'video_ready') {
    const pid = data.post_id ?? (entity_type === 'post' ? entity_id : null);
    if (pid) return `/post/${pid}`;
    return '/profile';
  }

  // --- service announcement (app-wide, from clbhouz) -------------------
  // These carry { campaign, route } and nothing else. A route of '/' is
  // Clubhouse, i.e. NOT a destination — the announcement is the whole
  // message. Route only to a REAL carried target; otherwise return '' so the
  // row is INERT (LedgerRow's !url guard + non-tappable presentation).
  if (type === 'service_announcement') {
    const target = data.route ?? data.url ?? null;
    if (target && target !== '/' && target.startsWith('/')) return target;
    return '';
  }

  // --- follow / friend -------------------------------------------------
  if (FOLLOW_TYPES.has(type)) {
    if (type === 'follow') {
      const fType = data.follower_actor_type;
      const fId = data.follower_actor_id;
      if (fType === 'business' && fId) return `/business/${fId}`;
      if (fType === 'personal' && fId) return `/profile/${fId}`;
    }
    return actorProfileRoute(row) ?? '/';
  }

  // --- new_post --------------------------------------------------------
  if (type === 'new_post') {
    // ROUND NOTIFICATIONS ROUTE TO THE ROUND, AT LINK TIME (Aug 2026).
    // create_new_post_notifications now writes post_type / whs_score_id /
    // is_round onto the notification, so a round no longer has to be
    // discovered by fetching the post. is_round is only true when the post is
    // a round AND carries a score id; a legacy/hand-written row missing the
    // score id falls through to the post branch below.
    // BRIEF_ROUND_PAGE §3.1/§3.2 — the destination is now the round's OWN page
    // (/round/:whsScoreId). This SUPERSEDES /handicap/:userId?score=, which
    // borrowed the viewer's handicap surface to host someone else's card.
    const isRound = (data as Record<string, unknown>).is_round === true;
    const scoreId = data.whs_score_id;
    if (isRound && scoreId) {
      return `/round/${encodeURIComponent(scoreId)}`;
    }

    const pid = data.post_id ?? (entity_type === 'post' ? entity_id : null);
    if (pid) return `/post/${pid}`;
    const actorRoute = actorProfileRoute(row);
    if (actorRoute) return actorRoute;
  }


  // --- achievements ----------------------------------------------------
  if (type === 'achievement' || type === 'achievement_unlocked' || type === 'milestone_reached') {
    return '/achievements';
  }

  // --- business verification / claims ---------------------------------
  if (
    type === 'business_verification_approved' ||
    type === 'business_verification_rejected' ||
    type === 'business_verification_needs_info' ||
    type === 'business_verification_submitted' ||
    type === 'business_verification_more_proof_requested'
  ) {
    const bizId = data.business_slug || data.business_id || entity_id;
    if (bizId) return `/business/${bizId}/verification`;
  }

  // BRIEF_CLUB_REQUEST_ANOTHER_COURSE — above the entity_type 'course' fallback.
  if (type === 'invite_joined') return data.route || (row.actor_user_id ? `/profile/${row.actor_user_id}` : '');
  if (type === 'club_course_added' || type === 'course_request_approved') {
    const cid = data.course_id || entity_id;
    if (cid) return `/courses/${cid}`;
  }

  if (
    type === 'course_claim_submitted' ||
    type === 'course_claim_approved' ||
    type === 'course_claim_rejected' ||
    type === 'course_claim_needs_info'
  ) {
    // Brief 24A C1: a claim belongs to a business; never route to a course.
    const bid = data.business_slug || data.business_id;
    return bid ? `/business/${bid}` : '/notificationmessages';
  }

  // --- business membership / team -------------------------------------
  if (type === 'business_member_added' || type === 'business_access_approved') {
    const id = data.business_slug || data.business_id || entity_id;
    if (id) return `/business/${id}`;
  }
  if (type === 'admin_invite' && data.token) {
    return `/admin-invite/accept?token=${encodeURIComponent(data.token)}`;
  }
  if (type === 'business_team_invited') {
    if (data.token) return `/business/invite/accept?token=${encodeURIComponent(data.token)}`;
    const id = data.business_slug || data.business_id || entity_id;
    if (id) return `/business/${id}`;
  }
  if (type === 'business_team_joined') {
    const id = data.business_slug || data.business_id || entity_id;
    if (id) return `/business/${id}`;
  }
  if (type === 'business_team_member_joined') {
    const id = data.business_id || entity_id;
    if (id) return `/business/${id}/team`;
  }

  // --- clubs -----------------------------------------------------------
  if (type.startsWith('club_')) {
    const id = data.club_id || entity_id;
    if (id) return `/clubs/${id}`;
  }

  // --- support / message / handicap -----------------------------------
  if (type === 'support_reply') {
    const tid = data.ticket_id ?? entity_id;
    if (tid) return `/support/thread/${tid}`;
  }
  if (type === 'message') return '/messages';

  // Onboarding nudge: the row's whole job is the setup step it names, so it
  // routes to that step's own screen, carrying the ?src marker the arrival
  // tracker reads. The gap is authoritative; data.link is only a display echo.
  if (type === 'onboarding_nudge') {
    const gap = data.gap;
    if (gap === 'whs') return handicapTabRoute({ src: 'nudge_whs' });
    if (gap === 'club') return '/edit-profile?src=nudge_club';
    if (gap === 'username') return '/edit-profile?src=nudge_username';
    return '/edit-profile';
  }
  if (type === 'handicap_authority_live') return '/handicap';

  // --- rate-a-course prompt ------------------------------------------
  // System-authored nudge; entity_id is the course_id. Deep-link matches
  // the push payload's route so in-app tap and push tap behave identically.
  if (type === 'rate_course_prompt') {
    const cid = (data.course_id as string | undefined) ?? entity_id;
    if (cid) return `/rate-course-v2/${cid}`;
  }
  // --- WHS release ---------------------------------------------------
  // One new round opens its scorecard; several open the member's own Rounds.
  if (type === 'rounds_released') {
    const scoreId = data.whs_score_id ?? (entity_type === 'score' ? entity_id : null);
    return scoreId ? `/round/${encodeURIComponent(scoreId)}` : '/profile?tab=rounds';
  }
  // --- golfer verified (system-authored) -----------------------------
  // BRIEF 1 §9 — approved opens the profile; declined and removed open Edit
  // profile, where the member reads the reason and can re-request.
  if (type === 'golfer_verified' || type === 'golfer_verification_approved') {
    return '/profile';
  }
  if (type === 'golfer_verification_rejected' || type === 'golfer_verification_removed' || type === 'pro_verification_requested') {
    return '/edit-profile';
  }

  // --- pro Ask (build 3) ------------------------------------------------
  // A new question for the pro opens his OWN profile with the questions
  // sheet on Waiting; an answer opens that pro's profile scrolled to ASK.
  if (type === 'pro_question_asked') return '/profile?ask=inbox';
  if (type === 'pro_question_answered') {
    const proId = data.pro_id;
    return proId ? `/profile/${proId}?ask=section` : '/profile';
  }
  if (type === 'pro_round_posted') {
    const proId = data.pro_id;
    return proId ? `/profile/${proId}` : '/profile';
  }

  // --- tour digests (system-authored, NO actor, NO target) ------------
  // These digests announce the week's tournaments; the overview is where
  // those tournaments live. Push remains on the wire pending Ben's separate
  // push-router change; the parity test documents this client-only exception.
  if (type === 'tour_preview' || type === 'tour_roundup') {
    return '/tourhub';
  }

  // --- entity fallbacks ------------------------------------------------
  // LAST RESORT ONLY. These match on entity_type alone, so any type branch
  // below them would be unreachable for a row carrying a matching entity_type
  // (all 35 live rate_course_prompt rows carried entity_type 'course' and
  // opened the course page instead of /rate-course-v2/:id — N4). The block
  // stays immediately above the unknown-type fallback, after EVERY type
  // branch; the parity test asserts that ordering structurally.
  if (entity_type === 'post' && entity_id) return `/post/${entity_id}`;
  if (entity_type === 'comment' && data.post_id) {
    const cid = data.comment_id;
    return cid ? `/post/${data.post_id}/comment/${cid}` : `/post/${data.post_id}`;
  }
  if (entity_type === 'course' && entity_id) return `/courses/${entity_id}`;
  if (entity_type === 'club' && entity_id) return `/clubs/${entity_id}`;

  // --- unknown ---------------------------------------------------------
  if (import.meta.env.DEV) {
    // An unhandled type still returns a valid route, so it fails SILENTLY on
    // Clubhouse. Log it so the next one is found in a console, not a
    // screenshot.
    console.warn('[activityLinks] unhandled notification type:', type, row);
  }
  return actorProfileRoute(row) ?? '/';

}

function buildTopTenLink(row: ActivityFeedRowV2, data: Record<string, string | undefined>): string {
  const targetId = data.target_user_id ?? row.actor_user_id;
  const commentId = data.top_ten_comment_id ?? data.comment_id;
  const courseId = data.course_id;
  const parentId = data.parent_comment_id;
  const parts = ['tab=courses'];
  if (courseId) parts.push(`course=${courseId}`);
  if (commentId) parts.push(`top_ten_comment=${commentId}`);
  if (parentId) parts.push(`top_ten_parent=${parentId}`);
  return `/profile/${targetId}?${parts.join('&')}`;
}
