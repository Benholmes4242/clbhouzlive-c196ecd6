# Suite isolation audit

Input for a separate, later brief. Nothing here is fixed in Brief 222 (Ruling 4, 19 Dec 2026).

## What was measured

During Brief 222 Ruling 3, quarter 3 of the suite was run once under a temporary guard that
refused, and recorded, every request a check tried to make to the project's real database
host. Every request was blocked before it left the sandbox, so nothing was read or written
that run. The guard lived only in the sandbox's temporary folder; it was never in `src/`,
the test setup or the config, and it has been deleted. Ordinary runs have no guard, so these
requests do go out.

All of this predates Brief 222.

## Blocked requests per quarter

| Quarter | Blocked requests | Note |
|---|---:|---|
| 1 | not measured | never run under the guard |
| 2 | not measured | never run under the guard |
| 3 | 418 | 4,019 checks / 300 files / 0 failing / 0 uncaught errors |
| 4 | not measured | never run under the guard |

Only quarter 3 has a figure. The 22 call sites below are therefore a floor, not the whole list.

## The 22 source call sites (quarter 3)

21 reads, 1 write. Lines are where the request starts.

| # | File:line | Kind | What it asks for | Blocked |
|---:|---|---|---|---:|
| 1 | `src/features/amateur-ranking/amateurMembersCache.ts:40` | read | rpc `get_verified_amateurs` | 114 |
| 2 | `src/features/pro-verification/verifiedMembersCache.ts:40` | read | rpc `get_verified_members` | 84 |
| 3 | `src/features/pro-verification/proMembersCache.ts:46` | read | rpc `get_pro_members` | 73 |
| 4 | `src/utils/analyticsEvents.ts:90` | **WRITE (analytics)** | insert into `analytics_events` | 39 |
| 5 | `src/hooks/useProfileForm.ts:116` | read | select from `user_home_clubs` | 14 |
| 6 | `src/features/tourhub/_shared/retiredPlayers.ts:20` | read | select from `sr_players` | 12 |
| 7 | `src/features/explore-magazine/watch/useWatchFeatured.ts:24` | read | rpc `get_watch_featured` | 11 |
| 8 | `src/features/explore-magazine/watch/useWatchCoaching.ts:15` | read | rpc `get_watch_pros` (then `get_creator_videos` per coach) | 11 |
| 9 | `src/features/explore-magazine/watch/useWatchBusinesses.ts:16` | read | rpc `get_watch_businesses` (then `get_creator_videos` per business) | 11 |
| 10 | `src/features/tourhub/hooks/useTournamentPick.ts:20` | read | rpc `get_pick_field` | 6 |
| 11 | `src/features/tourhub/tournament-v2/data/useTournamentCourseHoles.ts:5` | read | rpc for the tournament's course holes | 6 |
| 12 | `src/components/courses/useCourseRecordHolders.ts:78` | read | rpc `get_course_record_holders` and `get_post_course_context` | 5 |
| 13 | `src/features/explore-magazine/useFeaturedRound.ts:48` | read | select from `gam_round_net` | 4 |
| 14 | `src/features/tourhub/hooks/useBatchCourseImages.ts:354` | read | select from `sr_tournaments` | 4 |
| 15 | `src/hooks/useProfileData.ts:32` | read | `readMyProfileFor` (own profile) | 4 |
| 16 | `src/features/courses/hooks/useCourseTeeSets.ts:77` | read | rpc `get_course_tee_sets` | 4 |
| 17 | `src/hooks/useCourseTop100Standing.ts:34` | read | select from `course_top100_memberships` | 4 |
| 18 | `src/hooks/played/usePlayedCourses.ts:25` | read | rpc `get_my_played_courses` | 3 |
| 19 | `src/features/pro-verification/verifiedBusinessesCache.ts:40` | read | select from `business_accounts` | 3 |
| 20 | `src/features/tourhub/tournament-v2/data/useTournamentWeekFacts.ts:22` | read | rpc `get_tournament_week_facts` | 2 |
| 21 | `src/features/tourhub/tournament-v2/data/useTeeTimesAll.ts:34` | read | select from `sr_tee_times` | 2 |
| 22 | `src/features/tourhub/leaderboard/useTournamentMeta.ts:70` | read | select from `sr_tournaments` | 2 |
| | **Total** | | | **418** |

### The one write

`analyticsEvents.track` inserts a row into `analytics_events`. 39 inserts were attempted in
quarter 3 alone. The bot and excluded-host tests in front of it did not stop them, so an
unguarded run can add rows to the real table. Its own error handling swallows any failure,
so no check notices either way. Whether those inserts are accepted by the database for a
signed-out caller was not established; nothing was run against the database.

## Test files

Confirmed by the run's own console output (the blocked request surfaced as a logged error
under the file's name):

- `src/test/tourOverviewPicksTeeLine.test.tsx` — via `useTournamentWeekFacts.ts:22`.
- `src/test/reviewComposerChrome.test.tsx`.

Neither was edited.

## Limits of this audit

- The guard recorded the worker, not the check file, so the other call sites are not
  attributed to files. The three badge caches (rows 1 to 3, 271 of the 418) are batched and
  fire from almost any check that draws a member's name, so many files are likely involved.
- Quarters 1, 2 and 4 were never measured.
- No full list of affected check files and no statement that the suite is isolated can be
  made from this run.

## Already isolated in Brief 222 (approved, applied verbatim)

- `src/test/coursesBrowseHighestRatedRemoval.test.tsx` — one stand-in for the people rail (Ruling 2).
- `src/test/whatsBeenPlayed.test.tsx` — one data-client stand-in (Ruling 3); 18/18, 0 blocked requests.
