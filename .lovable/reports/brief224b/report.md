# Brief 224b verification

## Applied rulings

Approved test diff byte-compared against a scratch application to 248e41ca67: all six paths match verbatim. The additional changes in honoursPhase1.test.tsx are expressly authorised by clauses 4 and 5. Friend-sheet optional achievement fields removed. Sunday all-time top100 editorial and its exclusive helpers removed. Retired outbox outcome remains bundled without sent_at. Crown figures sum record counts; the grouping threshold remains two rows on one London day. Seven unused achievement files deleted after importer searches.

## Verification

Required project command: `oj typecheck -b --noEmit`, exit 0. Focused six-file run: 165 checks passed. Independent review: clean, zero findings. Quarters 1–4: 3,777/301, 3,852/301, 4,051/301 and 4,008/299, zero failures and no uncaught errors; each report committed separately before the next quarter. Final total: 15,688 passed / 15,688 checks / 1,202 files / 0 failing / 0 uncaught.

Suite command (N = 1, 2, 3, 4): `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile.json=/tmp/q224b/shardN.json`.

No running-app check or live editorial execution was attempted. Whole-suite isolation from live database requests is not established; the pre-existing isolation audit remains outside this brief.

## Preserved code

Four Tour recap files (useSeasonRecap, OverviewHero, OverviewHybridRecap, SeasonRecapSections) have no diff and their imports remain. Fourteen retained editorial helper bodies plus global, courses and handicap write blocks are byte-identical against 248e41ca67. No database statements, migrations or deployments; feed_config and get_suggested_feed_v3 untouched.

## Test reconciliation

Before: 15,694 checks / 1,202 files / 15 failing / 0 uncaught. Verified after: 15,688 / 1,202 / 0 failing / 0 uncaught. Delta: ten approved generated parity assertions deleted, four new assertions in honoursPhase1.test.tsx (three record-count cases plus the extended deleted-import guard). No test file deleted.

Added in honoursPhase1.test.tsx:
- "a legend_earned row with record_count 3 plus a legend_lost row reads 4 crown changes, took 3 and lost 1 (Brief 224b)" — ruled record-weighted heading and second line.
- "a missing or zero record_count counts as 1 (Brief 224b)" — ruled minimum contribution.
- "a lone row with record_count 3 is not folded (Brief 224b)" — threshold still counts rows.
- "no file under src imports a hook deleted by Brief 224b, and the Tour Hub season recap is still there" — authorised extension of static guard (g).


Deleted assertions in notifRoute.parity.test.ts (approved diff):
- "notifRoute parity with activityLinks 'rival_played' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'streak_broken' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'streak_at_risk' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'streak_freeze_applied' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'level_up' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'level_near' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'status_at_risk' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'status_reclaimed' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'badge_earned' resolves identically in both routers" — retired kinds no longer have client/push parity; removed exactly as approved.
- "notifRoute parity with activityLinks 'rival_played without a course id' is inert on the client and falls back on push" — retired kinds no longer have client/push parity; removed exactly as approved.

Renamed in removeBadges1.test.tsx: "activity: badge_earned rows are dropped and do not count as unread" → "activity: badge_earned and streak rows are dropped and do not count as unread" — approved diff adds streak retirement to the same assertion.

Rewritten assertions (approved diff): "friend sheet: no badges or streaks text" removes the two deleted props and expects no flame; "activity: badge_earned and streak rows are dropped and do not count as unread" now keeps only crown_taken and has zero unread; "every added type sits in exactly its one category" excludes retired level/status kinds; "every Part 1 eyebrow declaration computes to rgb(248, 250, 252)" removes the deleted StreaksSheet fixture and expects 83 sites; "shows Mark all read only when unread and preserves writes/invalidation/toast" excludes the retired records-unread-count invalidation. No other existing test file change.

## Deleted files
- `src/config/achievementTaglines.ts`
- `src/hooks/gam/useUnseenLevelUps.ts`
- `src/hooks/gam/useUserAchievements.ts`
- `src/hooks/useAchievementToasts.ts`
- `src/hooks/useSeasonRecap.ts`
- `src/hooks/useSeasonWrap.ts`
- `src/hooks/useUserAchievements.ts`

## Changed application, test and server files
- `src/components/friend-sheet/parts/TheirFormSection.tsx`
- `src/features/activity-v2/activityFoldRules.ts`
- `src/features/activity-v2/components/ActivityBurstRow.tsx`
- `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts`
- `src/test/brief168.test.tsx`
- `src/test/brief18EyebrowInk.test.tsx`
- `src/test/fixtures/brief18EyebrowSites.json`
- `src/test/g2fActivityHeader.test.tsx`
- `src/test/honoursPhase1.test.tsx`
- `src/test/removeBadges1.test.tsx`
- `supabase/functions/daily-editorial-generation/index.ts`

Reporting files: roadmap.md, .lovable/reports/brief224b/s1.json, .lovable/reports/brief224b/report.md and .lovable/reports/brief224b/shard1.json through shard4.json; each shard JSON is committed separately.

## Separate Deno check: unresolved

`deno check supabase/functions/daily-editorial-generation/index.ts` exits 1 with 13 existing client-inference errors (the pre-edit comparison had 16). Retained helper and handler bodies are unchanged; no edit is made to suppress these diagnostics. This is not the passing project typecheck.

- `TS2345 [ERROR]: Argument of type '{ p_scope: string; p_metric: string; p_current_user_id: null; p_club_id: null; p_limit: number; p_offset: number; p_country: null; }' is not assignable to parameter of type 'undefined'.`
  `at supabase/functions/daily-editorial-generation/index.ts:76:5`

- `TS2345 [ERROR]: Argument of type '{ p_sort_by: string; p_sort_order: string; p_time_period: string; p_current_user_id: null; p_limit: number; p_offset: number; p_country: null; p_sub_country: null; p_exclude_countries: null; }' is not assignable to parameter of type 'undefined'.`
  `at supabase/functions/daily-editorial-generation/index.ts:253:78`

- `TS2345 [ERROR]: Argument of type '{ p_scope: string; p_current_user_id: null; p_club_id: null; p_country: null; p_limit: number; p_offset: number; }' is not assignable to parameter of type 'undefined'.`
  `at supabase/functions/daily-editorial-generation/index.ts:426:81`

- `TS2339 [ERROR]: Property 'user_id' does not exist on type 'never'.`
  `at supabase/functions/daily-editorial-generation/index.ts:484:27`

- `TS2339 [ERROR]: Property 'user_id' does not exist on type 'never'.`
  `at supabase/functions/daily-editorial-generation/index.ts:485:24`

- `TS2339 [ERROR]: Property 'handicap_value' does not exist on type 'never'.`
  `at supabase/functions/daily-editorial-generation/index.ts:485:44`

- `TS2345 [ERROR]: Argument of type '{ surface: Surface; season_id: string | null; time_filter: TimeFilter; date: string; story_type: string; eyebrow: string; headline: string; headline_two: string; standfirst: string; generated_by: "template"; snapshot_data: unknown; }' is not assignable to parameter of type 'never[]'.`
  `at supabase/functions/daily-editorial-generation/index.ts:597:13`

- `TS2345 [ERROR]: Argument of type 'SupabaseClient<any, "public", "public", any, any>' is not assignable to parameter of type 'SupabaseClient<unknown, { PostgrestVersion: string; }, never, never, { PostgrestVersion: string; }>'.`
  `at supabase/functions/daily-editorial-generation/index.ts:636:56`

- `TS2345 [ERROR]: Argument of type 'SupabaseClient<any, "public", "public", any, any>' is not assignable to parameter of type 'SupabaseClient<unknown, { PostgrestVersion: string; }, never, never, { PostgrestVersion: string; }>'.`
  `at supabase/functions/daily-editorial-generation/index.ts:639:28`

- `TS2345 [ERROR]: Argument of type 'SupabaseClient<any, "public", "public", any, any>' is not assignable to parameter of type 'SupabaseClient<unknown, { PostgrestVersion: string; }, never, never, { PostgrestVersion: string; }>'.`
  `at supabase/functions/daily-editorial-generation/index.ts:665:58`

- `TS2345 [ERROR]: Argument of type 'SupabaseClient<any, "public", "public", any, any>' is not assignable to parameter of type 'SupabaseClient<unknown, { PostgrestVersion: string; }, never, never, { PostgrestVersion: string; }>'.`
  `at supabase/functions/daily-editorial-generation/index.ts:668:28`

- `TS2345 [ERROR]: Argument of type 'SupabaseClient<any, "public", "public", any, any>' is not assignable to parameter of type 'SupabaseClient<unknown, { PostgrestVersion: string; }, never, never, { PostgrestVersion: string; }>'.`
  `at supabase/functions/daily-editorial-generation/index.ts:702:60`

- `TS2345 [ERROR]: Argument of type 'SupabaseClient<any, "public", "public", any, any>' is not assignable to parameter of type 'SupabaseClient<unknown, { PostgrestVersion: string; }, never, never, { PostgrestVersion: string; }>'.`
  `at supabase/functions/daily-editorial-generation/index.ts:705:28`
