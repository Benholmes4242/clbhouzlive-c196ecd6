# Brief 226: Honours Phase 1 Stage B

Suite: `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2`
Before 15,784 / 1,203. After 15,785 / 1,204 (3,782 + 3,835 + 4,138 + 4,030), 0 failing.
Delta +1: +8 honoursStageB.test.ts, -7 pushTitleLength.test.ts.
TypeScript: `oj typecheck -b --noEmit` exit 0. `deno check` crashed in the sandbox (not run).

## Deleted
- supabase/functions: gam-refresh-streaks-weekly, gam-weekly-digest, process-ended-seasons, process-season-pass, refresh-season-shop, calculate-streaks (index.ts each); undeployed from the live project. No caller found.
- src/components/profile/ProfileAchievementsRail.tsx, src/hooks/useProfileAchievements.ts, src/lib/achievements/nextBadgeNudge.ts, src/lib/achievementDefinitions.ts

## Changed
- _shared/whsErasure.ts: three tables out of the list (badges, streaks, level events)
- delete-account/index.ts: three steps out (level events, user badges, cosmetic loadouts)
- gam-notifications-dispatcher/index.ts: catalogue preload, badgeMap, nine retired templates, streak labels
- _shared/pushCopy.ts: badgeEarned, rivalPlayed, streakAtRisk, statusAtRisk, statusReclaimed
- supabase/config.toml: five entries (gam-weekly-digest had none)
- admin health jobNames.ts: four stopped jobs
- ProfilePageV2.tsx: import, hook call, unlockedAchievements
- src/lib/gam/types.ts: unused BadgeCategory, BadgeDefinition, UserBadge, StreakUnit, StreakRow, UnlockKind, RecentUnlock
- Comment wording only: useCircleLatestRounds.ts, useFriendHybridSnapshot.ts, gam/visuals.ts, gam/seasonClock.ts, config/achievements.ts

## Step 4, gam-evaluator
No table or function from the list remains. gam_reset_user call unchanged.

## Tests
- whsErasure.test.ts: two names out of two lists; level events out of the second (authorised by answer); failTables points at gam_user_milestones; "rest continue" assertion now names gam_round_awards instead of the removed streaks table.
- pushTitleLength.test.ts: cases badge earned, rival played, streak at risk, status at risk, status reclaimed; its "rival played with name only..." and "rival played without a name...".
- New honoursStageB.test.ts (8).

## Left as found, reported
- Dispatcher weekly_digest case and the four digest templates in pushCopy: their producer is deleted; not on the removal list.
- gam-evaluator/legendTitleTrigger_test.ts (Deno) looks for a function removed in Brief 224.
- jobNames descriptions for gam-dispatcher-1m and gam-evaluator-1m still mention streaks and badges.
- src/lib/gam/seasonClock.ts has no importer.

## Deployed
gam-notifications-dispatcher, delete-account, disconnect-whs, delete-whs-data, gam-evaluator, sync-whs-due.
