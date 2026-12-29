/**
 * Activity V2 kind router. Maps notif_type -> visual treatment.
 * See legacy typeSpec() in src/components/activity/notifications/InboxRow.tsx
 * for the tinted-tile taxonomy this file replaces.
 */

import React from 'react';
import {
  Heart, MessageSquare, UserPlus, Users, Building2, Bell,
  Star, Reply, AtSign, BadgeCheck, XCircle, Trophy, Clock,
  MailQuestion, Ban, Flag, Crown, TrendingUp, Flame, Swords, ShieldAlert, Award,
  Video, Stamp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { A } from '@/features/courses/components/holes/analytical/tokens';

export type LeftVisualKind =
  | 'actor'              // actor_avatar_url or initials
  | 'stacked_likers'     // 2-avatar stagger for likes
  | 'tile'               // tinted icon square
  | 'honour'             // the honour medal (Brief 225)
  | 'status';            // the status plate (Brief 227)

export type RightElementKind =
  | 'none'
  | 'thumb'              // 44x44 media/course thumb
  | 'follow_back'        // ink pill (follow-state gated)
  | 'resolve'            // amber bordered pill
  | 'rating';            // review-score bold token

export interface KindSpec {
  left: LeftVisualKind;
  right: RightElementKind;
  tile?: {
    icon: LucideIcon;
    fg: string;
    bg: string;
  };
  bold?: 'course_name' | 'club_name' | 'business_name' | 'achievement_name' | 'badge_title';
  isSystem?: boolean;
  /** Brief 225: the medal an honour_earned row draws on its left. */
  honour?: { kind: string; tier: 'bronze' | 'silver' | 'gold'; locked?: boolean; text?: string };
  /** Brief 227: the plate a status_earned or status_risk row draws on its left. */
  status?: { tier: 'top1' | 'top5'; pct?: string };
  /** Brief 227: the row is its title over its message, exactly as sent. */
  titled?: boolean;
}

/**
 * ACTIVITY DARK PALETTE (BRIEF_ACTIVITY_PAGE_DARK §1).
 *
 * This object was `T`, commented "dispatch light", and every one of its
 * sixteen values was tuned for ink on white. The page now runs on the app's
 * dark canvas, so the name and the comment were the first thing to fix: an
 * object whose name contradicts its contents is exactly what produced
 * DARK_BAND_GREEN sitting beside BAND_GREEN_DARK elsewhere in this tree.
 *
 * The ink ramp is SOURCED from the analytical A ramp rather than re-derived,
 * so Activity cannot drift from the rest of the dark app:
 *   INK    -> A.INK    (#F8FAFC)      the facts: names, what they did
 *   INK_60 -> A.BODY   (white 0.72)   supporting body copy
 *   INK_45 -> A.MUTE   (white 0.62)   chrome: timestamps, eyebrows (§5.1 floor)
 *   HAIR   -> A.BORDER (white 0.10)   was a BLACK-alpha rule, invisible on dark
 *
 * The _SOFT tints are RECOMPUTED against the dark panel, not carried across:
 * a 10% tint that reads on white disappears on #15171F, so each is lifted.
 */
export const ACT = {
  INK: A.INK,
  INK_60: A.BODY,
  INK_45: A.MUTE,
  /** The tile/row rule. White-alpha, because a black-alpha rule does nothing here. */
  HAIR: A.BORDER,
  /** Label colour for anything using INK as a FILL (§2.2). */
  CANVAS: A.CANVAS,
  AMBER: '#F7931E',
  /**
   * §1.4 COLLAPSED. #C97A10 was a fourth deep amber, and it existed only to
   * survive small type ON WHITE. On dark it is the FAILING value, so it now
   * resolves to AMBER — the same call Part A made for the analytical ramp.
   * The key is kept so no consumer needs editing.
   */
  AMBER_DEEP: '#F7931E',
  AMBER_SOFT: 'rgba(247,147,30,0.16)',
  GREEN: A.GREEN,
  GREEN_SOFT: 'rgba(52,215,127,0.14)',
  /**
   * §1.6 NOT the under-par red and deliberately not becoming it. Red here means
   * DECLINE / LOSS / REMOVAL — crown lost, streak broken, request rejected,
   * blocked. That is a different meaning from "under par is good", so it stays
   * a different value: the app's failure red, which is dark-tuned already.
   */
  RED: '#F0616D',
  RED_SOFT: 'rgba(240,97,109,0.14)',
  /** §1.7 Currently unreferenced — see the report. Kept, dark-legible. */
  BLUE: '#6AA6FF',
  BLUE_SOFT: 'rgba(106,166,255,0.14)',
  /** §1.3 A tile GROUND, not an ink: the raised panel step over the canvas. */
  NEUTRAL: 'rgba(255,255,255,0.08)',
  /**
   * §1.5 #B36B00 was neither of the app's golds — a brown-gold that existed to
   * hold contrast on white. It colours crowns, badges and achievements, i.e.
   * RARE / EARNED, so it resolves to the app's achievement gold.
   */
  GOLD: '#FFB800',
  GOLD_SOFT: 'rgba(255,184,0,0.14)',
} as const;

/**
 * Crown family (Honours Phase 1, Brief 224). The server now returns these in
 * All, New and Friends; the Records chip is gone. The old game types (levels,
 * streaks, status, rivals, badges) are retired: see retiredActivityKinds.ts.
 */
export const CROWN_NOTIF_TYPES = [
  'legend_earned',
  'legend_lost',
  'crown_taken',
  'crown_lost',
] as const;

export const HONOUR_NOTIF_TYPE = 'honour_earned';
/** Brief 227: your own status rows, and a friend reaching Top 1%. Not crown types; they never fold. */
export const STATUS_NOTIF_TYPES = ['status_earned', 'status_risk'] as const;
export const FRIEND_STATUS_NOTIF_TYPE = 'friend_status_top1';
/** Brief 247: a club's course status rows, in the business's own Activity only. They draw the same plate. */
export const COURSE_STATUS_NOTIF_TYPES = ['course_status_earned', 'course_status_risk'] as const;
export const isCourseStatusNotifType = (t: string): boolean => (COURSE_STATUS_NOTIF_TYPES as readonly string[]).includes(t);
/** Brief 235: the yearly-title rows. Titled like status rows; they never fold. */
export const TITLE_NOTIF_TYPES = ['title_entered', 'title_lead', 'title_lost_lead', 'title_won', 'friend_title_won'] as const;
export const isTitleNotifType = (t: string): boolean => (TITLE_NOTIF_TYPES as readonly string[]).includes(t);
export const isStatusNotifType = (t: string): boolean => (STATUS_NOTIF_TYPES as readonly string[]).includes(t);

export function isCrownNotifType(t: string): boolean {
  return (CROWN_NOTIF_TYPES as readonly string[]).includes(t);
}

export function resolveKind(row: {
  notif_type: string;
  /** Present so the unknown fallback can tell "nobody did this" from "someone did". */
  actor_user_id?: string | null;
  liker_avatar_urls?: unknown;
  target_poster_url?: string | null;
  target_course_image?: string | null;
  target_review_rating?: number | null;
  data?: unknown;
}): KindSpec {
  const t = row.notif_type;
  /* Brief 225: a new honour tier. The medal carries data.kind's glyph in
     data.tier's tone; it is not a crown type and never folds into a burst. */
  if (t === HONOUR_NOTIF_TYPE) {
    const d = (row.data && typeof row.data === 'object' ? row.data : {}) as { kind?: unknown; tier?: unknown };
    const tier = d.tier === 'gold' || d.tier === 'silver' ? d.tier : 'bronze';
    return { left: 'honour', right: 'none', isSystem: true, honour: { kind: typeof d.kind === 'string' ? d.kind : 'courses_played', tier } };
  }
  /* Brief 235: the gold title medal. Entering a race and losing the lead draw
     the locked medal with data.position, the place when the row was sent
     (Ben's rulings, 21 Dec 2026). Without a place, entering keeps the gold
     medal and losing the lead the locked medal with no figure: a place is
     never invented. Title and message print exactly as sent. */
  if (isTitleNotifType(t)) {
    const d = (row.data && typeof row.data === 'object' ? row.data : {}) as { position?: unknown };
    const place = Number(d.position);
    const placed = t === 'title_entered' || t === 'title_lost_lead';
    const text = placed && d.position != null && Number.isInteger(place) && place > 0 ? String(place) : null;
    return { left: 'honour', right: 'none', isSystem: true, titled: true,
      honour: text ? { kind: 'title', tier: 'gold', locked: true, text }
        : t === 'title_lost_lead' ? { kind: 'title', tier: 'gold', locked: true } : { kind: 'title', tier: 'gold' } };
  }
  if (isStatusNotifType(t) || isCourseStatusNotifType(t)) {
    const d = (row.data && typeof row.data === 'object' ? row.data : {}) as { tier?: unknown; pct?: unknown };
    /* Brief 252: old tenth-tier rows never reach here (retiredActivityKinds.ts). */
    const tier = d.tier === 'top1' || d.tier === 'top5' ? d.tier : d.pct === '1%' ? 'top1' : 'top5';
    return { left: 'status', right: 'none', isSystem: true, titled: true, status: { tier, pct: typeof d.pct === 'string' ? d.pct : undefined } };
  }
  if (t === FRIEND_STATUS_NOTIF_TYPE) return { left: 'actor', right: 'none', titled: true };
  /* Brief 271: a friend collected one of your Top 100 targets - their face, the sentence, nothing on the right. */
  if (t === 'top100_target') return { left: 'actor', right: 'none' };
  /* Brief 271: your own new Top 100 stamp - a neutral stamp tile, its title over the course and list. */
  if (t === 'top100_stamp') return { left: 'tile', right: 'none', tile: { icon: Stamp, fg: ACT.INK_60, bg: ACT.NEUTRAL }, isSystem: true, titled: true };
  if (t === 'team_profile_invite') return { left: 'actor', right: 'none', bold: 'business_name' };
  /* Brief 215: pro listing notices. LedgerRow draws the sentence, the business
     logo for the two the pro receives, and the request row's Approve / Decline. */
  if (t === 'club_pro_request' || t === 'club_pro_approved' || t === 'club_pro_declined' || t === 'team_profile_accepted') return { left: 'actor', right: 'none' };

  if (t === 'coach_request' || t === 'coach_invite' || t === 'coach_confirmed' || t === 'coach_dates' || t === 'coach_declined') return { left: 'actor', right: 'none' };

  // LIKES ------------------------------------------------------------
  if (t === 'like' || t === 'like_post') {
    const likers = Array.isArray(row.liker_avatar_urls) ? row.liker_avatar_urls : [];
    return {
      left: likers.length > 1 ? 'stacked_likers' : 'actor',
      right: row.target_poster_url || row.target_course_image ? 'thumb' : 'none',
    };
  }

  // DISCOVER REACTIONS ------------------------------------------------
  // Same shape as a post like: the actor's avatar, plus a thumb when the
  // feed row carries one. Previously fell through to the generic default.
  if (t === 'reaction') {
    return {
      left: 'actor',
      right: row.target_course_image || row.target_poster_url ? 'thumb' : 'none',
    };
  }


  // COMMENTS / MENTIONS / TOP-TEN ------------------------------------
  if (
    t === 'comment' || t === 'comment_post' || t === 'comment_reply' ||
    t === 'top_ten_comment' || t === 'top_ten_reply' || t === 'top_ten_update' ||
    t === 'mention' || t === 'mention_post' || t === 'video_credit' || t === 'comment_mention' ||
    t === 'top_ten_mention' || t === 'tag'
  ) {
    return {
      left: 'actor',
      right: row.target_poster_url || row.target_course_image ? 'thumb' : 'none',
    };
  }

  // FOLLOW / FRIEND -------------------------------------------------
  if (t === 'follow') return { left: 'actor', right: 'follow_back' };
  if (t === 'friend_accept' || t === 'friend_accepted') return { left: 'actor', right: 'none' };
  if (t === 'friend_request' || t === 'friend_request_sent') return { left: 'actor', right: 'none' };
  if (t === 'friend_declined' || t === 'friend_cancelled') return { left: 'actor', right: 'none' };

  // POSTS -----------------------------------------------------------
  if (t === 'new_post') {
    return {
      left: 'actor',
      right: row.target_poster_url || row.target_course_image ? 'thumb' : 'none',
    };
  }

  // COURSE REVIEWS --------------------------------------------------
  if (
    t === 'friend_course_review' || t === 'course_review' ||
    t === 'course_review_received'
  ) {
    return {
      left: 'actor',
      // Brief 157 §3: score moves to the time line; the course photo is the right element.
      right: 'thumb',
      bold: 'course_name',
    };
  }
  if (t === 'review_response_posted') {
    return { left: 'actor', right: row.target_course_image ? 'thumb' : 'none', bold: 'course_name' };
  }

  // HANDICAP WAITLIST (Brief 77E) -----------------------------------
  if (t === 'handicap_country_live') {
    return { left: 'tile', right: 'none', tile: { icon: Flag, fg: ACT.INK_60, bg: ACT.NEUTRAL }, isSystem: true }; // Brief 77 ruling 13: amber is reserved for "you"
  }

  // STORED PASSWORD REMOVED (16 Dec 2026): a service notice, neutral like the row above.
  if (t === 'handicap_password_removed') {
    return { left: 'tile', right: 'none', tile: { icon: BadgeCheck, fg: ACT.INK_60, bg: ACT.NEUTRAL }, isSystem: true };
  }

  // GAME / CROWNS ---------------------------------------------------
  if (t === 'crown_taken' || t === 'legend_earned') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Crown, fg: ACT.GOLD, bg: ACT.GOLD_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'crown_lost' || t === 'legend_lost') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Crown, fg: ACT.RED, bg: ACT.RED_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'level_up' || t === 'level_near') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: TrendingUp, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
    };
  }
  if (t === 'streak_broken' || t === 'streak_at_risk' || t === 'streak_freeze_applied') {
    return {
      left: 'tile',
      right: 'none',
      tile: {
        icon: Flame,
        fg: t === 'streak_broken' ? ACT.RED : ACT.AMBER_DEEP,
        bg: t === 'streak_broken' ? ACT.RED_SOFT : ACT.AMBER_SOFT,
      },
      isSystem: true,
    };
  }
  if (t === 'status_at_risk' || t === 'status_reclaimed') {
    return {
      left: 'tile',
      right: 'none',
      tile: {
        icon: ShieldAlert,
        fg: t === 'status_reclaimed' ? ACT.GREEN : ACT.AMBER_DEEP,
        bg: t === 'status_reclaimed' ? ACT.GREEN_SOFT : ACT.AMBER_SOFT,
      },
      isSystem: true,
    };
  }
  // Retired (REMOVE_BADGES_1): unreachable, rows are filtered before render.
  if (t === 'badge_earned') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Award, fg: ACT.GOLD, bg: ACT.GOLD_SOFT },
      isSystem: true,
      bold: 'badge_title',
    };
  }
  if (t === 'rival_played') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Swords, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
      bold: 'course_name',
    };
  }

  // ACHIEVEMENTS ----------------------------------------------------
  if (t === 'achievement' || t === 'achievement_unlocked' || t === 'milestone_reached') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Trophy, fg: ACT.GOLD, bg: ACT.GOLD_SOFT },
      bold: 'achievement_name',
      isSystem: true,
    };
  }

  // BUSINESS VERIFICATION ------------------------------------------
  if (t === 'business_verification_approved') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: BadgeCheck, fg: ACT.GREEN, bg: ACT.GREEN_SOFT },
      isSystem: true,
      bold: 'business_name',
    };
  }
  if (t === 'business_verification_rejected') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Ban, fg: ACT.RED, bg: ACT.RED_SOFT },
      isSystem: true,
      bold: 'business_name',
    };
  }
  if (t === 'business_verification_needs_info' || t === 'business_verification_more_proof_requested') {
    return {
      left: 'tile',
      right: 'resolve',
      tile: { icon: MailQuestion, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
      bold: 'business_name',
    };
  }
  if (t === 'business_verification_submitted') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Clock, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
      bold: 'business_name',
    };
  }

  // COURSE CLAIMS --------------------------------------------------
  if (t === 'course_claim_needs_info') {
    return {
      left: 'tile',
      right: 'resolve',
      tile: { icon: MailQuestion, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'course_claim_rejected') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Ban, fg: ACT.RED, bg: ACT.RED_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'invite_joined') return { left: 'actor', right: 'none' };
  if (t === 'club_course_added' || t === 'course_request_approved') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: BadgeCheck, fg: ACT.GREEN, bg: ACT.GREEN_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'course_claim_approved') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: BadgeCheck, fg: ACT.GREEN, bg: ACT.GREEN_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'course_claim_submitted') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Clock, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
      bold: 'course_name',
    };
  }

  // BUSINESS TEAM / MEMBERSHIP -------------------------------------
  if (t === 'business_member_added' || t === 'business_access_approved') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Building2, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
      bold: 'business_name',
    };
  }
  if (t === 'business_team_invited') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Users, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
      bold: 'business_name',
    };
  }
  if (t === 'business_team_joined' || t === 'business_team_member_joined') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Building2, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
      bold: 'business_name',
    };
  }

  // CLUBS -----------------------------------------------------------
  if (t.startsWith('club_')) {
    return { left: 'actor', right: 'none', bold: 'club_name' };
  }

  // SUPPORT / SYSTEM / MESSAGE -------------------------------------
  if (t === 'support_reply') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Reply, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
    };
  }
  if (t === 'message') return { left: 'actor', right: 'none' };
  if (t === 'system' || t === 'app_update' || t === 'tip') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Bell, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
    };
  }
  if (t === 'handicap_authority_live') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Flag, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
    };
  }
  if (t === 'rounds_released') {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Clock, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  if (t === 'rate_course_prompt') {
    // System-authored, no actor avatar — render the star tile that mirrors
    // in-app "rate this course" nudges so tap target and iconography agree.
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Star, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
      bold: 'course_name',
    };
  }
  // BRIEF 1 §9 — every verification outcome (golfer or pro, approved,
  // declined or removed) renders the same system-authored amber verified
  // tile; actor_id is NULL server-side on all of them.
  if (
    t === 'golfer_verified' ||
    t === 'golfer_verification_approved' ||
    t === 'golfer_verification_rejected' ||
    t === 'golfer_verification_removed' ||
    t === 'pro_verification_requested'
  ) {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: BadgeCheck, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
    };
  }
  if (t === 'video_ready') {
    // System-authored outcome for the member (actor_id is NULL server-side),
    // so amber tile like golfer_verified / rate_course_prompt — not the
    // neutral Bell, which is reserved for announcements.
    return {
      left: 'tile',
      right: row.target_poster_url || row.target_course_image ? 'thumb' : 'none',
      tile: { icon: Video, fg: ACT.AMBER_DEEP, bg: ACT.AMBER_SOFT },
      isSystem: true,
    };
  }

  // Unknown: safe fallback ----------------------------------------
  // With no actor there is nobody to draw, and asking for one renders a
  // literal '?' via initials(). Degrade to the neutral Bell tile instead so a
  // future system-authored type is never a question mark.
  if (!row.actor_user_id) {
    return {
      left: 'tile',
      right: 'none',
      tile: { icon: Bell, fg: ACT.INK_60, bg: ACT.NEUTRAL },
      isSystem: true,
    };
  }
  return { left: 'actor', right: 'none' };
}

/**
 * For comment/reply kinds where `message` holds the raw comment body,
 * compose `<b>{actor}</b> replied: "…"` (or `commented:` for non-replies).
 * Returns null when the row should render via the default body path
 * (i.e. plain comments whose message already starts with the actor name).
 */
export function composeCommentBody(row: {
  notif_type: string;
  message?: string | null;
  actor_display_name?: string | null;
}, wrapActor?: (name: React.ReactElement) => React.ReactNode): React.ReactNode | null {
  const t = row.notif_type;
  const isReply = t === 'comment_reply' || t === 'top_ten_reply';
  const isComment = t === 'comment' || t === 'comment_post' || t === 'top_ten_comment';
  if (!isReply && !isComment) return null;
  const msg = (row.message ?? '').trim();
  if (!msg) return null;
  const actor = row.actor_display_name ?? '';
  // Plain comments whose message already leads with the actor name are
  // rendered by the default bold-prefix path — untouched.
  if (isComment && actor && msg.startsWith(actor)) return null;
  const verb = isReply ? ' replied: ' : ' commented: ';
  const name = <span style={{ fontWeight: 600 }}>{actor || 'Someone'}</span>;
  return (
    <>
      {wrapActor ? wrapActor(name) : name}
      {verb}
      <span style={{ color: ACT.INK_45, fontStyle: 'italic' }}>{`\u201C${msg}\u201D`}</span>
    </>
  );
}

// icons that some rows expose to callers (e.g. verification tiles)
export const KindIcons = {
  Heart, MessageSquare, UserPlus, Users, Building2, Bell, Star, Reply, AtSign,
  BadgeCheck, XCircle, Trophy, Clock, MailQuestion, Ban, Flag,
  Crown, TrendingUp, Flame, Swords, ShieldAlert, Award,
};
