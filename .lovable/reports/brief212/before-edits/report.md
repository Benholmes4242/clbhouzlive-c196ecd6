# Brief 212 — remove LIV from the app

Command: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`

| Quarter | Checks | Files | Failing |
|---|---|---|---|
| 1 | 3,561 | 295 | 2 |
| 2 | 3,745 | 295 | 2 |
| 3 | 3,817 | 295 | 1 |
| 4 | 3,898 | 293 | 0 |
| Total | 15,021 | 1,178 | 5 |

Baseline: Brief 211 final, 14,995 / 1,177, 0 failing. Delta +26 checks, +1 file:
+27 in the new `src/test/brief212.test.tsx`; -1 generated check
(`overviewNewsRebuild.test.tsx` › "liv uses its signed-off tour label"), which
disappears because that file loops over the News tour labels. No test file edited.
The 5 failures and their proposed replacements: `.lovable/reviews/brief212-stop.md`.

## Files changed
- public/tour-logos/liv-golf.svg
- public/tour-logos/liv-golf.webp
- src/features/admin/components/health/healthLog.ts
- src/features/admin/components/health/jobNames.ts
- src/features/admin/components/wire/WireStoryEditor.tsx
- src/features/admin/hooks/useHealthLenses.ts
- src/features/admin/lib/tourDataDisplay.ts
- src/features/admin/pages/ContentPage.tsx
- src/features/pro-verification/proRules.ts
- src/features/search-v2/hooks/useGlobalSearchV2.ts
- src/features/search-v2/hooks/useSearchEmptyStateV2.ts
- src/features/tourhub/_shared/retiredPlayers.ts
- src/features/tourhub/_shared/stats/useLeaderCategories.ts
- src/features/tourhub/_shared/tourOrder.ts
- src/features/tourhub/components/PlayerAvatar.tsx
- src/features/tourhub/components/TourPickerSheet.tsx
- src/features/tourhub/components/TourSideMenu.tsx
- src/features/tourhub/components/overview-v3/HybridHero.utils.ts
- src/features/tourhub/components/overview-v3/HybridHeroBands/OurRecordSheet.tsx
- src/features/tourhub/components/overview-v3/OverviewHero.tsx
- src/features/tourhub/components/overview-v3/seasonRecapRules.ts
- src/features/tourhub/constants/tourMap.ts
- src/features/tourhub/hooks/useElitePlayers.ts
- src/features/tourhub/hooks/useHeroCarouselData.ts
- src/features/tourhub/hooks/useOverviewData.ts
- src/features/tourhub/hooks/useSeasonTournaments.ts
- src/features/tourhub/hooks/useTourHubData.ts
- src/features/tourhub/hooks/useTourLensFromPicker.ts
- src/features/tourhub/hooks/useTourSelection.ts
- src/features/tourhub/hooks/useTournamentLeadersWinners.ts
- src/features/tourhub/hooks/useUpcomingTournaments.ts
- src/features/tourhub/leaderboard/ScorecardSheet.tsx
- src/features/tourhub/news/StoryBody.tsx
- src/features/tourhub/news/StoryPage.tsx
- src/features/tourhub/news/useTourStories.ts
- src/features/tourhub/overview/data/useFollowedBoardRows.ts
- src/features/tourhub/overview/data/useRankingsBoards.ts
- src/features/tourhub/overview/sections/OnTheCourse.tsx
- src/features/tourhub/overview/sections/overviewNewsRules.ts
- src/features/tourhub/overview/tokens.ts
- src/features/tourhub/player-v2/PlayerPage.tsx
- src/features/tourhub/player-v2/playerRules.ts
- src/features/tourhub/players-v2/data/usePlayersRanking.ts
- src/features/tourhub/schedule-v2/scheduleRules.ts
- src/features/tourhub/schedule-v2/useSeasonTimeline.ts
- src/features/tourhub/tournament-v2/sections/AllTeeTimesSheet.tsx
- src/features/tourhub/tournament-v2/sections/MomentsSection.tsx
- src/features/tourhub/utils/formatThruDisplay.ts
- src/features/tourhub/utils/tourLogos.ts
- src/features/tourhub/utils/tournamentClassification.ts
- src/locales/de/tourhub.json
- src/locales/en-XA/tourhub.json
- src/locales/en/tourhub.json
- src/locales/es/tourhub.json
- src/locales/ja/tourhub.json
- src/locales/ko/tourhub.json
- src/test/brief212.test.tsx
- src/utils/playerHeadshot.ts
- supabase/functions/_shared/tourRetirement.ts
- supabase/functions/_shared/tourSlug.ts
- supabase/functions/daily-schedule-sync/index.ts
- supabase/functions/echo-intelligence-v2/index.ts
- supabase/functions/echo-intelligence-v2/router.ts
- supabase/functions/generate-predictions/index.ts
- supabase/functions/manage-player-headshot/index.ts
- supabase/functions/schedule-predictions/index.ts
- supabase/functions/scrape-season-rankings/index.ts
- supabase/functions/scrape-tour-rankings/index.ts
- supabase/functions/sportradar-sync/index.ts
- supabase/functions/tourhub-livegolf/index.ts
- supabase/functions/tourhub-map-slashgolf/index.ts
- supabase/functions/tournament-live-sync/index.ts
- supabase/functions/tournament-round-complete/index.ts
- supabase/functions/upload-player-headshot/index.ts

## §3.4 Scheduled jobs known to fetch LIV
- `sync-player-stats-liv-2026` (calls sportradar-sync for LIV player statistics; now answered 410 with one log line). It is the only job named for LIV in the project's history.
- `daily-multi-tour-schedule-sync`, the live-sync and predictions jobs are all-tour jobs; they skip LIV through the shared rule and need no pause.
- Job schedules live in the database, which I cannot read; a job created by hand would not show here.
- No script in `scripts/` or `.github/` fetches LIV. `scripts/scrape-r2d-rankings.cjs` is not in the project; its comment is removed.

## Left in place, and why
- `tourhub-livegolf`: not LIV (a provider called Live Golf API); kept on Ben's ruling. Nothing in the app calls it.
- `docs/verification/current-season-gate/data.json` and the migration files: history, not read by the app.
- Stored rows: untouched.
- The one word `liv` in `_shared/tourRetirement.ts`: the rule has to name what it retires.
- Admin player directory: LIV-only players stay listed for admins, with no LIV label.

## Not proved in a running app
Server refusals are proved by the shared rule's behaviour and each function's source order, not by calling the deployed functions. The player page and story page not-found states are proved at rule and source level; no signed-in browser pass was run.
