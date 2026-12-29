import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getActivityLink } from '../activityLinks';
import { routeForNotif } from '../../../../../supabase/functions/_shared/notifRoute';
import type { ActivityFeedRowV2 } from '../../hooks/useActivityFeedV2';
import { isRemovedStatusNotice, withoutRetiredActivity } from '../../retiredActivityKinds';

/**
 * N3.5 — PARITY. The Deno push router (supabase/functions/_shared/notifRoute.ts)
 * is a port of the client link builder (activityLinks.ts). It drifted by twenty
 * types once; this test is why it cannot again.
 *
 * Each fixture is the realistic payload its trigger writes. Both routers must
 * produce the same route, EXCEPT the documented '' cases below: the client
 * returns '' to mean "inert row, do not navigate", a contract a push cannot
 * honour (the worker builds `${APP_ORIGIN}${route}`, so '' means the home
 * screen). Those return the port's /notificationmessages fallback instead.
 */
const FALLBACK = '/notificationmessages';

function row(partial: Partial<ActivityFeedRowV2>): ActivityFeedRowV2 {
  return {
    notif_id: 'n1',
    notif_type: 'like',
    created_at: '2026-09-19T10:00:00Z',
    is_read: false,
    message: null,
    title: null,
    entity_id: null,
    entity_type: null,
    data: null,
    actor_user_id: 'aaaaaaaa-0000-0000-0000-000000000001',
    actor_username: null,
    actor_display_name: null,
    actor_avatar_url: null,
    actor_kind: 'personal',
    actor_route_id: 'aaaaaaaa-0000-0000-0000-000000000001',
    liker_avatar_urls: null,
    target_course_name: null,
    target_course_image: null,
    target_poster_url: null,
    target_review_rating: null,
    ...partial,
  };
}

const POST = 'post-1';
const CID = 'course-1';
const RID = 'review-1';
const SID = 'score-1';
const ACTOR = 'aaaaaaaa-0000-0000-0000-000000000001';

type Fixture = { name: string; row: Partial<ActivityFeedRowV2> };

/** One fixture per handled notification type (realistic trigger payloads). */
const FIXTURES: Fixture[] = [
  // rounds win outright
  { name: 'new_post (round)', row: { notif_type: 'new_post', entity_type: 'post', entity_id: POST, data: { post_id: POST, is_round: true, whs_score_id: SID, post_type: 'round' } } },
  { name: 'new_post (post)', row: { notif_type: 'new_post', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },
  { name: 'like on a round post', row: { notif_type: 'like', entity_type: 'post', entity_id: POST, data: { post_id: POST, post_type: 'round', whs_score_id: SID } } },
  { name: 'comment on a round post', row: { notif_type: 'comment', entity_type: 'post', entity_id: POST, data: { post_id: POST, comment_id: 'c1', post_type: 'round', whs_score_id: SID } } },

  // game family
  { name: 'crown_taken', row: { notif_type: 'crown_taken', entity_type: 'course', entity_id: CID, data: { course_id: CID, category: 'gross' } } },
  { name: 'crown_lost', row: { notif_type: 'crown_lost', data: { course_id: CID } } },
  { name: 'legend_earned', row: { notif_type: 'legend_earned', data: { course_id: CID } } },
  { name: 'honour_earned', row: { notif_type: 'honour_earned', data: { kind: 'top100', scope_key: 'gb-i', tier: 'bronze', value: 27, honour_event_id: 7 } } },
  /* Brief 271 */
  { name: 'top100_stamp', row: { notif_type: 'top100_stamp', entity_type: 'course', entity_id: 'c1', data: { course_id: 'c1', how: 'rated', list_slug: 'usa' } } },
  { name: 'top100_target', row: { notif_type: 'top100_target', entity_type: 'course', entity_id: 'c1', data: { course_id: 'c1', friend_id: 'f1', how: 'played', list_slug: 'europe', route: '/profile?tab=overview&honour=top100:europe' } } },
  { name: 'status_earned', row: { notif_type: 'status_earned', data: { tier: 'top5', pct: '5%', index: -3.1 } } },
  { name: 'status_risk', row: { notif_type: 'status_risk', data: { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 } } },
  { name: 'friend_status_top1', row: { notif_type: 'friend_status_top1', data: { friend_id: 'u2', index: -4.6 } } },
  { name: 'legend_lost', row: { notif_type: 'legend_lost', data: { course_id: CID } } },
  { name: 'course_record_beaten', row: { notif_type: 'course_record_beaten', data: { course_id: CID } } },

  // reactions
  { name: 'reaction on a round', row: { notif_type: 'reaction', entity_type: 'score', entity_id: SID, data: { target_type: 'round', target_id: SID, score_id: SID, course_id: CID } } },
  { name: 'reaction on a review', row: { notif_type: 'reaction', entity_type: 'review', entity_id: RID, data: { target_type: 'review', target_id: RID, course_id: CID } } },

  // likes
  { name: 'like on a post', row: { notif_type: 'like', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },
  { name: 'like_post', row: { notif_type: 'like_post', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },
  { name: 'like on a review (R3.3)', row: { notif_type: 'like', entity_type: 'post', entity_id: POST, data: { post_id: POST, target_type: 'review', review_id: RID, course_id: CID } } },

  // comments
  { name: 'comment', row: { notif_type: 'comment', entity_type: 'post', entity_id: POST, data: { post_id: POST, comment_id: 'c1' } } },
  { name: 'comment_post (no comment id)', row: { notif_type: 'comment_post', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },
  { name: 'comment_reply', row: { notif_type: 'comment_reply', entity_type: 'comment', entity_id: 'c1', data: { post_id: POST, comment_id: 'c1' } } },
  { name: 'comment on a round (G7.2e)', row: { notif_type: 'comment', data: { target_type: 'round', target_id: SID, score_id: SID } } },
  { name: 'comment on a review (G7.2e)', row: { notif_type: 'comment', data: { target_type: 'review', review_id: RID, course_id: CID } } },

  // mentions
  { name: 'mention (post)', row: { notif_type: 'mention', entity_type: 'post', entity_id: POST, data: { source_type: 'post', post_id: POST } } },
  { name: 'mention (comment)', row: { notif_type: 'mention', entity_type: 'comment', entity_id: 'c1', data: { source_type: 'comment', post_id: POST, comment_id: 'c1' } } },
  { name: 'mention (review)', row: { notif_type: 'mention', entity_type: 'review', entity_id: RID, data: { source_type: 'review', course_id: CID, review_id: RID } } },
  { name: 'mention (legacy rating_id)', row: { notif_type: 'mention', entity_type: 'review', entity_id: RID, data: { source_type: 'review', course_id: CID, rating_id: RID } } },
  { name: 'mention (top ten comment)', row: { notif_type: 'mention', data: { source_type: 'top_ten_comment', target_user_id: 'u2', top_ten_comment_id: 'tc1', course_id: CID } } },
  { name: 'mention_post', row: { notif_type: 'mention_post', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },
  { name: 'tag', row: { notif_type: 'tag', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },
  { name: 'comment_mention', row: { notif_type: 'comment_mention', entity_type: 'post', entity_id: POST, data: { post_id: POST } } },

  // top ten
  { name: 'top_ten_comment', row: { notif_type: 'top_ten_comment', entity_type: 'top_ten', data: { target_user_id: 'u2', top_ten_comment_id: 'tc1', course_id: CID } } },
  { name: 'top_ten_reply', row: { notif_type: 'top_ten_reply', entity_type: 'top_ten', data: { target_user_id: 'u2', top_ten_comment_id: 'tc1', parent_comment_id: 'tc0' } } },
  { name: 'top_ten_update', row: { notif_type: 'top_ten_update', entity_type: 'top_ten', data: { target_user_id: 'u2', post_id: POST } } },

  // course surfaces
  { name: 'rate_course_prompt', row: { notif_type: 'rate_course_prompt', entity_id: CID, data: { course_id: CID } } },
  { name: 'rounds_released (several)', row: { notif_type: 'rounds_released', data: { rounds_new: 3, course_id: CID } } },
  { name: 'rounds_released (one)', row: { notif_type: 'rounds_released', entity_type: 'score', entity_id: SID, data: { whs_score_id: SID, course_id: CID } } },
  { name: 'friend_course_review', row: { notif_type: 'friend_course_review', entity_type: 'course', entity_id: CID, data: { course_id: CID, review_id: RID } } },
  { name: 'course_review', row: { notif_type: 'course_review', data: { course_id: CID, rating_id: RID } } },
  { name: 'course_review_received', row: { notif_type: 'course_review_received', data: { course_id: CID, review_id: RID } } },
  { name: 'review_response_posted', row: { notif_type: 'review_response_posted', data: { course_id: CID, review_id: RID } } },

  // system-authored
  { name: 'video_ready', row: { notif_type: 'video_ready', entity_type: 'post', entity_id: POST, data: { post_id: POST, stream_id: 'st1' } } },
  { name: 'service_announcement (route)', row: { notif_type: 'service_announcement', data: { campaign: 'c', route: '/amateur' } } },
  { name: 'golfer_verified', row: { notif_type: 'golfer_verified', data: {} } },
  { name: 'pro_question_asked', row: { notif_type: 'pro_question_asked', data: { question_id: 'question-1', pro_id: ACTOR } } },
  { name: 'pro_question_answered', row: { notif_type: 'pro_question_answered', data: { question_id: 'question-1', pro_id: ACTOR } } },
  { name: 'pro_round_posted', row: { notif_type: 'pro_round_posted', data: { pro_id: ACTOR, event_id: 'event-1', round_no: 2, to_par: -3, holes_played: 18 } } },
  { name: 'onboarding_nudge (whs)', row: { notif_type: 'onboarding_nudge', data: { gap: 'whs' } } },
  { name: 'onboarding_nudge (club)', row: { notif_type: 'onboarding_nudge', data: { gap: 'club' } } },
  { name: 'onboarding_nudge (username)', row: { notif_type: 'onboarding_nudge', data: { gap: 'username' } } },
  { name: 'onboarding_nudge (no gap)', row: { notif_type: 'onboarding_nudge', data: {} } },

  // social / business / clubs / support
  { name: 'follow (personal)', row: { notif_type: 'follow', data: { follower_actor_type: 'personal', follower_actor_id: ACTOR } } },
  { name: 'follow (business)', row: { notif_type: 'follow', data: { follower_actor_type: 'business', follower_actor_id: 'biz-1' } } },
  { name: 'friend_request', row: { notif_type: 'friend_request', data: {} } },
  { name: 'friend_accepted', row: { notif_type: 'friend_accepted', data: {} } },
  { name: 'achievement_unlocked', row: { notif_type: 'achievement_unlocked', data: {} } },
  { name: 'milestone_reached', row: { notif_type: 'milestone_reached', data: {} } },
  { name: 'business_verification_approved', row: { notif_type: 'business_verification_approved', data: { business_slug: 'biz' } } },
  { name: 'course_claim_approved', row: { notif_type: 'course_claim_approved', data: { course_id: CID } } },
  { name: 'business_member_added', row: { notif_type: 'business_member_added', data: { business_id: 'biz-1' } } },
  { name: 'business_team_invited', row: { notif_type: 'business_team_invited', data: { token: 'tok 1' } } },
  { name: 'business_team_joined', row: { notif_type: 'business_team_joined', data: { business_id: 'biz-1' } } },
  { name: 'business_team_member_joined', row: { notif_type: 'business_team_member_joined', data: { business_id: 'biz-1' } } },
  { name: 'club_invite', row: { notif_type: 'club_invite', data: { club_id: 'club-1' } } },
  { name: 'support_reply', row: { notif_type: 'support_reply', data: { ticket_id: 't1' } } },
  { name: 'message', row: { notif_type: 'message', data: {} } },
  { name: 'handicap_authority_live', row: { notif_type: 'handicap_authority_live', data: {} } },
];

/**
 * TRAP 1 — the '' contract. Each entry: the client returns '' (inert row) and
 * the port must return the activity-list fallback, because an empty route in
 * the worker resolves to the bare origin (the home screen).
 */
const INERT_EXCEPTIONS: Fixture[] = [
  // Champions family with no course id: nothing to open, so the in-app row is
  // non-tappable. A push is already delivered, so it lands on the activity list.
  { name: 'crown_taken without a course id', row: { notif_type: 'crown_taken', data: {} } },
  // A reaction on a review whose course is unknown: no review permalink exists.
  { name: 'reaction on a review without a course id', row: { notif_type: 'reaction', data: { target_type: 'review', target_id: RID } } },
  // Same for a comment on a review (G7.2e uses the same two destinations).
  { name: 'comment on a review without a course id', row: { notif_type: 'comment', data: { target_type: 'review', review_id: RID } } },
  // A service announcement is the whole message; '/' is Clubhouse, not a target.
  { name: 'service_announcement with no route', row: { notif_type: 'service_announcement', data: { campaign: 'c' } } },
  { name: 'service_announcement routed at /', row: { notif_type: 'service_announcement', data: { campaign: 'c', route: '/' } } },
];

// Client overview destination, pending a separate push-router change Ben will approve.
const TOUR_EXCEPTIONS: Fixture[] = ['tour_preview','tour_roundup'].map(notif_type => ({name:notif_type,row:{notif_type,data:{}}}));

describe('notifRoute parity with activityLinks', () => {
  it('top_ten_update with a post id opens the post', () => {
    expect(getActivityLink(row({ notif_type: 'top_ten_update', data: { target_user_id: 'u2', post_id: POST } }))).toBe(`/?post=${POST}`);
  });
  it('pro_round_posted opens the pro profile on the client', () => {
    expect(getActivityLink(row({ notif_type: 'pro_round_posted', data: { pro_id: ACTOR, event_id: 'event-1', round_no: 2, to_par: -3, holes_played: 18 } }))).toBe(`/profile/${ACTOR}`);
  });
  it.each(TOUR_EXCEPTIONS)('$name opens overview on client and wire on push pending a separate push-router change Ben will approve', ({row:partial}) => {
    const r=row(partial);
    expect(getActivityLink(r)).toBe('/tourhub');
    expect(routeForNotif({notif_type:r.notif_type,entity_type:r.entity_type,entity_id:r.entity_id,data:r.data as Record<string,unknown> | null,actor_user_id:r.actor_user_id})).toBe('/tour/news');
  });
  it.each(FIXTURES)('$name resolves identically in both routers', ({ row: partial }) => {
    const r = row(partial);
    expect(
      routeForNotif({
        notif_type: r.notif_type,
        entity_type: r.entity_type,
        entity_id: r.entity_id,
        data: r.data as Record<string, unknown> | null,
        actor_user_id: r.actor_user_id,
      }),
    ).toBe(getActivityLink(r));
  });

  it.each(INERT_EXCEPTIONS)('$name is inert on the client and falls back on push', ({ row: partial }) => {
    const r = row(partial);
    expect(getActivityLink(r)).toBe('');
    expect(
      routeForNotif({
        notif_type: r.notif_type,
        entity_type: r.entity_type,
        entity_id: r.entity_id,
        data: r.data as Record<string, unknown> | null,
        actor_user_id: r.actor_user_id,
      }),
    ).toBe(FALLBACK);
  });
});

/**
 * N4 — THE ENTITY FALLBACKS MUST NOT SHADOW A TYPE BRANCH. These rows carry an
 * entity_type that matches a generic fallback; their type branch must win in
 * BOTH routers. Before the client fix, all three failed: the client returned
 * the entity fallback (/courses/:id) while the port returned the deep link.
 * The claim fixture gives entity_id and data.course_id DIFFERENT values so the
 * assertion can tell "claim branch read data.course_id" apart from "fallback
 * read entity_id".
 */
const N4_SHADOW_FIXTURES: Array<Fixture & { route: string }> = [
  {
    // All 35 live rate_course_prompt rows carry entity_type 'course',
    // entity_id = the course id AND data.course_id — this is that shape.
    name: 'rate_course_prompt with entity_type course',
    row: { notif_type: 'rate_course_prompt', entity_type: 'course', entity_id: CID, data: { course_id: CID } },
    route: `/rate-course-v2/${CID}`,
  },
  {
    // entity_id differs from data.course_id so the assertion can tell
    // "claim branch read data.course_id" apart from "fallback read entity_id".
    // N5 moved the port's fallback block below its course_claim branch, so
    // both routers now reach the claim destination.
    name: 'course_claim_approved with entity_type course',
    row: { notif_type: 'course_claim_approved', entity_type: 'course', entity_id: 'course-shadow', data: { course_id: CID, business_id: 'biz-1' } },
    route: '/business/biz-1',
  },
];

describe('entity fallbacks never shadow a type branch (N4/N5)', () => {
  it.each(N4_SHADOW_FIXTURES)('$name resolves to its type-branch route in both routers', ({ row: partial, route }) => {
    const r = row(partial);
    expect(getActivityLink(r)).toBe(route);
    expect(
      routeForNotif({
        notif_type: r.notif_type,
        entity_type: r.entity_type,
        entity_id: r.entity_id,
        data: r.data as Record<string, unknown> | null,
        actor_user_id: r.actor_user_id,
      }),
    ).toBe(route);
  });

  /**
   * N5 — the fallback block goes LAST in both routers. The same position
   * check runs over each file from one table; a file added here with its
   * block in the wrong place fails. `(?<!entity_)` stops the block's own
   * `entity_type === '...'` lines self-matching as type branches.
   */
  const ROUTER_SOURCES = [
    { file: 'src/features/activity-v2/utils/activityLinks.ts', marker: '// --- entity fallbacks' },
    { file: 'supabase/functions/_shared/notifRoute.ts', marker: '// --- entity fallbacks' },
  ];

  it.each(ROUTER_SOURCES)('$file: the entity-fallback block sits BELOW every type branch', ({ file, marker }) => {
    const src = readFileSync(path.join(ROOT, file), 'utf8');
    const blockPos = src.indexOf(marker);
    expect(blockPos).toBeGreaterThan(-1);
    const branchPositions = [
      ...src.matchAll(/(?<!entity_)type === '|(?<!entity_)type\.startsWith\('/g),
    ].map((m) => m.index as number);
    expect(branchPositions.length).toBeGreaterThan(0);
    expect(Math.max(...branchPositions)).toBeLessThan(blockPos);
  });
});

/**
 * A type handled by one file and not the other must fail. Both files name their
 * handled types the same way (`type === '...'` / `type.startsWith('...')`), so
 * the two sets are compared directly.
 */
const ROOT = path.resolve(__dirname, '../../../../..');

function handledTypes(file: string): Set<string> {
  const src = readFileSync(path.join(ROOT, file), 'utf8');
  const out = new Set<string>();
  for (const m of src.matchAll(/type === '([^']+)'/g)) out.add(m[1]);
  for (const m of src.matchAll(/type\.startsWith\('([^']+)'\)/g)) out.add(`${m[1]}*`);
  for (const m of src.matchAll(/^\s+'([a-z_]+)',$/gm)) out.add(m[1]); // set literals
  return out;
}

/** Types the port knowingly handles beyond the client, each with its reason. */
const PORT_ONLY = new Set<string>([
  // Legacy record type kept in the port's own record family; the client resolves
  // it through its /courses entity fallback, so no push lands wrong.
  'top_100_record_beaten',
  'record_*',
  // The port matches the whole legend_ family by prefix; the client names its two
  // members (legend_earned, legend_lost) explicitly. Same destination either way.
  'legend_*',
  // Direct-message pushes are addressed by thread; the in-app list has no DM row.
  'dm_*',
]);

/** Types the client handles beyond the port, each with its reason. */
// 77 rulings item 14: push taps for handicap_country_live stay on the default route on purpose.
const CLIENT_ONLY = new Set<string>(['handicap_country_live']);

describe('notifRoute handled-type coverage', () => {
  it('handles the same notification types in both files', () => {
    const client = handledTypes('src/features/activity-v2/utils/activityLinks.ts');
    const port = handledTypes('supabase/functions/_shared/notifRoute.ts');
    const missingFromPort = [...client].filter((t) => !port.has(t) && !CLIENT_ONLY.has(t));
    const extraInPort = [...port].filter((t) => !client.has(t) && !PORT_ONLY.has(t));
    expect({ missingFromPort, extraInPort }).toEqual({ missingFromPort: [], extraInPort: [] });
  });
});

// Brief 24A C2: the live claim shape — no course_id, entity_id is the claim id.
const LIVE_CLAIM = { business_id: 'biz-9', club_id: 'club-9', source_course_id: null, status: 'pending', entity_name: 'Kent GC' };
describe('Brief 24A claim notifications open the business', () => {
  it.each(['course_claim_submitted', 'course_claim_approved', 'course_claim_rejected', 'course_claim_needs_info'])('%s opens /business/:id in both routers', (notif_type) => {
    const r = row({ notif_type, entity_type: 'course_claim_request', entity_id: 'claim-1', data: LIVE_CLAIM });
    expect(getActivityLink(r)).toBe('/business/biz-9');
    expect(routeForNotif({ notif_type, entity_type: r.entity_type, entity_id: r.entity_id, data: r.data as Record<string, unknown>, actor_user_id: r.actor_user_id })).toBe('/business/biz-9');
  });
  it('prefers business_slug and falls back to the activity list without a business id', () => {
    expect(getActivityLink(row({ notif_type: 'course_claim_approved', data: { ...LIVE_CLAIM, business_slug: 'kent-gc' } }))).toBe('/business/kent-gc');
    expect(getActivityLink(row({ notif_type: 'course_claim_rejected', entity_id: 'claim-1', data: { source_course_id: null, status: 'rejected' } }))).toBe('/notificationmessages');
  });
});

describe('Brief 252: a Top 10% status notice is hidden', () => {
  it('a top10 status_risk row is left out of Activity; a top5 one stays', () => {
    const gone = row({ notif_id: 'gone', notif_type: 'status_risk', data: { tier: 'top10', pct: '10%', index: -0.3, line: -0.2 } });
    const kept = row({ notif_id: 'kept', notif_type: 'status_risk', data: { tier: 'top5', pct: '5%', index: -2.7, line: -2.6 } });
    expect(isRemovedStatusNotice(gone)).toBe(true);
    expect(isRemovedStatusNotice(kept)).toBe(false);
    expect(withoutRetiredActivity([gone, kept]).map((r) => r.notif_id)).toEqual(['kept']);
  });
});
