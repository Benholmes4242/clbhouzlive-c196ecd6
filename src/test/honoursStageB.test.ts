/**
 * Brief 226, Honours Phase 1 Stage B. A static guard: once this is live the
 * old achievement tables, views and functions are dropped from the database,
 * so nothing in the app or the edge functions may name one.
 *
 * Two names on the list, "badges" and "achievements", are ordinary words
 * (locale keys, class names), so those two are matched only as a database
 * read or write: .from('badges') or .rpc('achievements').
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');

const DROPPED_TABLES = [
  'gam_user_badges', 'gam_badge_catalogue', 'gam_streaks', 'gam_user_level_events',
  'user_badges', 'badges', 'combination_achievements', 'user_achievements',
  'achievements', 'user_streaks', 'cosmetic_loadouts', 'user_cosmetic_unlocks',
  'season_shop_items', 'season_rewards', 'user_badge_pins',
];
const DROPPED_VIEWS = ['gam_friend_handicap_leaderboard_view', 'user_achievements_view', 'user_season_xp_view'];
const DROPPED_RPCS = [
  'get_gam_launch_payload', 'get_my_streaks', 'get_user_streaks', 'get_wall_medals',
  'get_user_medal_count', 'get_global_medal_rank', 'get_user_achievements_for_viewer',
  'get_user_combination_achievements', 'get_user_recent_achievements',
  'get_user_streak_achievements', 'get_friends_who_earned_badge', 'gam_mark_badge_seen',
  'gam_badge_population_share', 'log_user_achievement', 'evaluate_user_top100_badges',
];
const ORDINARY_WORDS = ['badges', 'achievements'];
const ALL = [...DROPPED_TABLES, ...DROPPED_VIEWS, ...DROPPED_RPCS];
const DISTINCT = ALL.filter((n) => !ORDINARY_WORDS.includes(n));

const isTest = (rel: string) =>
  rel.startsWith('src/test/') || /\.test\.[a-z]+$/.test(rel) || /_test\.ts$/.test(rel) || rel.includes('/__tests__/');
const SKIP = new Set(['src/integrations/supabase/types.ts']);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs|json|css|sql|md|toml|html)$/.test(name)) out.push(full);
  }
  return out;
}

const FILES = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'supabase', 'functions'))]
  .map((f) => relative(ROOT, f).split('\\').join('/'))
  .filter((rel) => !SKIP.has(rel) && !isTest(rel));

const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');

/** Table names a removal path touches, read from its source. */
function touched(src: string): string[] {
  const t = new Set<string>();
  for (const m of src.matchAll(/\.from\(\s*['"]([a-z0-9_]+)['"]/g)) t.add(m[1]);
  for (const m of src.matchAll(/delete(?:Eq|In)\(db,\s*'([a-z0-9_]+)'/g)) t.add(m[1]);
  for (const m of src.matchAll(/\[\s*'[a-z0-9_]+'\s*,\s*'([a-z0-9_]+)'\s*,\s*'[a-z0-9_]+'\s*\]/g)) t.add(m[1]);
  for (const m of src.matchAll(/for \(const table of \[([^\]]+)\]/g)) {
    for (const n of m[1].matchAll(/'([a-z0-9_]+)'/g)) t.add(n[1]);
  }
  return [...t].sort();
}

// What each path touched before Brief 226, minus the dropped tables.
// Phase 4 (31 Dec 2026) retired the two WHS invite stores. Member invites
// belong to account deletion only, never to handicap-only erasure.
const ERASURE_KEPT = [
  'comments_v2', 'course_hole_media', 'featured_rounds_history', 'friend_featured_round',
  'friend_rivalry', 'gam_course_legends', 'gam_course_legends_pre_purge', 'gam_legend_pulse_events',
  'gam_member_unit_bests', 'gam_notification_outbox', 'gam_round_awards', 'gam_round_feat_rarity',
  'gam_user_milestones', 'notifications', 'post_drafts', 'post_impressions', 'post_likes',
  'post_media', 'post_shares', 'posts', 'push_notification_queue', 'season_podium_archive',
  'second_place_user_id', 'whs_ai_insights', 'whs_connection_consents', 'whs_connections',
  'whs_friend_handicap_snapshots', 'whs_friend_leaderboard_snapshots', 'whs_friends',
];
const DELETE_ACCOUNT_KEPT = [
  'admin_audit_log', 'ai_caption_usage', 'analytics_events', 'business_accounts',
  'business_analytics_events', 'business_members', 'caddie_logs', 'comment_likes_v2', 'comments_v2',
  'course_media', 'course_ratings', 'course_review_media', 'course_review_votes', 'course_shortlists',
  'creator_profile_events', 'dismissed_user_id', 'echo_v2_rate_limits', 'event_participants',
  'follows', 'handicap_authority_waitlist', 'hidden_comments', 'leaderboard_highlights',
  'member_invites',
  'message_hidden', 'notification_preferences', 'notifications', 'post_draft_media', 'post_drafts',
  'post_impressions', 'post_likes', 'post_media', 'post_reports', 'post_shares', 'post_views',
  'posts', 'pro_ai_analyses', 'profile_analytics_events', 'profile_immersive_telemetry',
  'profile_media', 'reports', 'review_votes', 'support_messages', 'support_tickets',
  'swing_sessions', 'swing_shares', 'user_blocks', 'user_courses', 'user_deletion_asset_manifest',
  'user_followed_colleges', 'user_profiles', 'user_rival_dismissals', 'user_suggestion_dismissals',
  'user_top100_courses', 'whs_connections',
];

describe('Honours Stage B: nothing names a dropped table, view or function', () => {
  it('the scan covers the app and the edge functions', () => {
    expect(FILES.length).toBeGreaterThan(1000);
    expect(FILES.some((f) => f.startsWith('supabase/functions/'))).toBe(true);
    expect(FILES).not.toContain('src/integrations/supabase/types.ts');
  });

  it('no file names a dropped table, view or function', () => {
    const word = new RegExp(`(?<![A-Za-z0-9_])(${DISTINCT.join('|')})(?![A-Za-z0-9_])`);
    const hits: string[] = [];
    for (const rel of FILES) {
      const m = read(rel).match(word);
      if (m) hits.push(`${rel}: ${m[1]}`);
    }
    expect(hits).toEqual([]);
  });

  it('no file reads or writes the two tables with ordinary names', () => {
    const call = new RegExp(`\\.(?:from|rpc)\\(\\s*['"\`](${ORDINARY_WORDS.join('|')})['"\`]`);
    const hits: string[] = [];
    for (const rel of FILES) {
      const m = read(rel).match(call);
      if (m) hits.push(`${rel}: ${m[1]}`);
    }
    expect(hits).toEqual([]);
  });

  it('the six retired edge functions are gone, with their settings and job names', () => {
    const gone = ['gam-refresh-streaks-weekly', 'gam-weekly-digest', 'process-ended-seasons', 'process-season-pass', 'refresh-season-shop', 'calculate-streaks'];
    const toml = read('supabase/config.toml');
    for (const fn of gone) {
      expect(FILES.some((f) => f.startsWith(`supabase/functions/${fn}/`)), fn).toBe(false);
      expect(toml.includes(`[functions.${fn}]`), fn).toBe(false);
    }
    const jobs = read('src/features/admin/components/health/jobNames.ts');
    for (const job of ['gam-streaks-at-risk-friday', 'gam-streaks-weekly', 'gam-weekly-digest-sunday', 'process-ended-seasons-daily']) {
      expect(jobs.includes(`'${job}'`), job).toBe(false);
    }
  });
});

describe('Honours Stage B: the removal paths keep everything else', () => {
  it('handicap erasure touches every table it did before, minus the dropped ones', () => {
    expect(touched(read('supabase/functions/_shared/whsErasure.ts'))).toEqual(ERASURE_KEPT);
  });

  it('account deletion touches every table it did before, minus the dropped ones', () => {
    expect(touched(read('supabase/functions/delete-account/index.ts'))).toEqual(DELETE_ACCOUNT_KEPT);
  });

  it('neither kept list holds a dropped table', () => {
    for (const t of [...ERASURE_KEPT, ...DELETE_ACCOUNT_KEPT]) expect(ALL, t).not.toContain(t);
  });

  it('the kept achievement stores are still erased', () => {
    for (const t of ['gam_user_milestones', 'gam_course_legends', 'gam_round_awards', 'gam_member_unit_bests', 'gam_notification_outbox']) {
      expect(ERASURE_KEPT, t).toContain(t);
    }
  });
});
