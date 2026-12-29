// Canonical categories. `types` are the notification_preferences.muted_types
// strings — every DB `type` we emit for that category, so a single toggle
// covers all the aliases the sender may use.
export const CATEGORIES: { key: string; label: string; sub: string; types: string[] }[] = [
  /* 'reaction' is the Discover round/review reaction type. KNOWN COUPLING
     (BRIEF_DISCOVER_LOOSE_ENDS §S3.3): tg_notify_content_reaction emits ONE type
     for rounds, reviews and ratings, so muting Likes mutes review likes too.
     Separating them needs distinct types at the trigger, not here. */
  { key: 'likes',        label: 'Likes',
    sub: 'When someone likes your posts or rounds',
    types: ['like', 'like_post', 'reaction'] },
  { key: 'comments',     label: 'Comments and replies',
    sub: 'Comments on your posts and replies to you',
    types: ['comment', 'comment_post', 'comment_reply', 'top_ten_comment', 'top_ten_reply'] },
  { key: 'mentions',     label: 'Mentions and tags',
    sub: 'When someone mentions or tags you',
    types: ['mention', 'mention_post', 'comment_mention', 'tag'] },
  { key: 'posts',        label: 'New posts',
    sub: 'When golfers you follow post',
    types: ['new_post'] },
  { key: 'followers',    label: 'New followers',
    sub: 'When someone starts following you',
    types: ['follow'] },
  { key: 'friends',      label: 'Friend requests',
    sub: 'Requests and accepts',
    types: ['friend_request', 'friend_accept', 'friend_accepted'] },
  { key: 'messages',     label: 'Messages',
    sub: 'Direct and group messages',
    types: ['message', 'message_received', 'dm'] },
  { key: 'games',        label: 'Games',
    sub: 'Invites, changes and cancellations',
    types: ['game_invite', 'game_request', 'game_updated', 'game_cancelled', 'game_request_accepted', 'game_request_declined'] },
  { key: 'courses',      label: 'Course activity',
    sub: 'Friend reviews and responses to your reviews',
    types: ['friend_course_review', 'course_review', 'course_review_received', 'review_response', 'review_response_posted', 'friend_review'] },
  { key: 'topten',       label: 'Top 10s',
    sub: 'When golfers you follow change their Top 10',
    types: ['top_ten_update'] },
  { key: 'coaching',     label: 'Coaching',
    sub: 'Coach requests, invites and confirmations',
    /* Brief 215: team_profile_invite has no category of its own, so the four
       pro listing notices sit here, as that brief directs. */
    types: ['coach_request', 'coach_invite', 'coach_confirmed', 'coach_dates',
      'club_pro_request', 'club_pro_approved', 'club_pro_declined', 'team_profile_accepted'] },
  /* Honours Phase 1 (Brief 224): the key stays 'gamification' so saved
     preferences still apply; levels, streaks, status and rivals are retired. */
  /* Honours Phase 2 (Brief 225): a new honour tier joins this group. */
  { key: 'gamification', label: 'Crowns, records and honours',
    sub: 'Honours, crowns, course records and rate-a-course prompts',
    types: ['legend_earned', 'legend_lost', 'crown_taken', 'crown_lost', 'rate_course_prompt', 'rate_played_course', 'honour_earned',
      /* Honours Phase 3 (Brief 227): status marks join this group. */
      'status_earned', 'status_risk', 'friend_status_top1',
      /* Honours Phase 4 (Brief 235 follow-up): the yearly-title types join this group. */
      'title_entered', 'title_lead', 'title_lost_lead', 'title_won', 'friend_title_won',
      /* Brief 271: a friend collected one of your Top 100 targets; you collected a new stamp. */
      'top100_target', 'top100_stamp'] },
  { key: 'rounds',       label: 'Your rounds and handicap',
    sub: 'When your synced rounds or handicap arrive',
    types: ['rounds_released', 'handicap_country_live', 'handicap_authority_live'] },
  { key: 'uploads',      label: 'Your uploads',
    sub: "When a video is ready or couldn't be processed",
    types: ['video_ready', 'course_video_failed'] },
  { key: 'tour',         label: 'Tour roundups',
    sub: 'Sunday final rounds and Thursday picks',
    types: ['tour_roundup', 'tour_preview'] },
  { key: 'news',         label: 'clbhouz news',
    sub: 'App updates and getting-started tips',
    types: ['app_update', 'onboarding_nudge'] },
];

/* Brief 168: these stay switch-free on purpose (account, verification and
   safety): moderation, golfer_verification_approved, golfer_verified,
   pro_verification_requested, every business_* type, course_claim_*,
   course_request_approved. Badges are retired (Ben, Brief 168 ruling), so
   badge_earned sits in no category either; nor do the other retired
   achievement types (Brief 224). */

