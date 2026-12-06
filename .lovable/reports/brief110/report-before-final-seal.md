# Brief 110 — current report: full scope executed, stopped at shard 4

**Full passing-suite completion is NOT claimed.** Shard 4 completed with one unexpected verification-icon failure; work stopped with no further app/test changes or rerun. All 1,059 files are now reconciled by name, and the exact error/proposed correction are below. Nothing published or deployed; no SQL/migration, `feed_config` change or buttonBaseClassGuard KNOWN addition; `round_pool_cap` remains 30.

## Baseline and complete executed totals

Baseline is the latest committed full run, Brief 109 report `d56659bfa3`: **12,055 tests / 1,058 files**. No intervening baseline adopted. The complete after scope is **12,181 tests / 1,059 files**, with **12,180 passed / 1 failed**. Sole delta: `src/test/businessProfile110.test.tsx` **+126 tests / +1 file**. All 1,058 existing files retain their case counts; no file or case deleted. Every file appears below and in `per-file-reconciliation.csv`.

Each focused file ran alone with:
```text
bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/<file>.json
```
Earlier focused coverage **781/781 in 43 files**, plus the exact authorised final heading files **1/1 and 11/11** = **793/793 in 45 distinct files**. They are not added to the suite count. `brief18EyebrowInk` remains 1 case; `businessHeadingCanon` remains 11. The inventory changed 101→99, not the number of tests. Correction evidence: `5c21e9e796`.

Accepted full commands (four sequential shards, no parallel test work):
```text
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-1.json
bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-2.json
bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-3.json
bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-4.json
```

| Shard | Passed | Failed | Executed | Files | Evidence commit |
|---|---:|---:|---:|---:|---|
| 1 | 2,934 | 0 | 2,934 | 265 | `c1b7440426` |
| 2 | 2,981 | 0 | 2,981 | 265 | JSON `c1b7440426`; log `ec3550bee2` |
| 3 | 3,102 | 0 | 3,102 | 265 | `d9b0ae07f5` |
| 4 | 3,163 | 1 | 3,164 | 264 | `06678fec1f` |

**Executed total: 2,934 + 2,981 + 3,102 + 3,164 = 12,181 tests; 265 + 265 + 265 + 264 = 1,059 files.** Zero missing or duplicate paths in accepted JSON results. One actual failing test remains, as detailed next.

## Final heading ruling applied exactly

- Correction 2 rejected: no app/colour change. Head86 `.ov48-kicker` keeps `color:var(--ov48-soft)` = `rgba(248,250,252,.7)`, matching Tour, golfer, handicap and mock110. No business-only override.
- Correction 1: only Followers/Nearby local eyebrow inventory entries removed; length 101→99 and one-line Brief 110/Head86 comment. All other sites, exactly-once/resolved-colour/RGB checks unchanged; case name/count unchanged.
- Correction 3: only the old Followers inline-span regex replaced by Head86 use and kicker 11px/700/.16em ownership assertions. `[11, '0.16em']` token assertion retained. Old name `a remaining card eyebrow (followers) takes SECTION_EYEBROW at 11px / 0.16em`; new name `the followers kicker uses shared Head86 at 11px / 700 / 0.16em`; all 11 cases retained. Exact old assertions/reasons appear in the complete ledger appendix.
- Both corrected files passed alone before shard 3, which passed 3,102/3,102. Shards 1–2 stand under Ben's ruling because the app is unchanged. No app/test edits in the shard-4 continuation.

## Orchestration and archived attempts

The original run used one sequential loop and stopped after original shard 3's two failures; its disclosure is retained historically. After the ruling, corrected focused files, shard 3 and shard 4 ran separately, one call per shard, never a loop/concurrently. Shard 3's first rerun hit the 600-second environment waiting limit without a completed JSON result; its log is preserved as `shard-3-wait-limit.log`. A fresh long-timeout run passed and is the accepted shard-3 evidence. Original failed JSON/log are archived as `shard-3-original-stop.*`, excluded from final counts. The shard-4 run completed once; it was not rerun. Full logs preserve jsdom CSS/media implementation warnings; the one failed test is not concealed among those warnings.

## Current unexpected stop

# Brief 110 — shard 4 stop report

**Stopped on one unexpected failure.** Shard 4 completed: **3,163 passed / 1 failed / 3,164 executed in 264 files**. No app/test edit or rerun followed this failure. Shard-4 evidence commit: `06678fec1f`.

## Exact failure

- File and line: `src/test/brief53VerifiedTick.test.tsx:120:17`.
- Case: `Brief 53 verification contract > no account-name file imports a local outline verification icon`.
- Failed assertion: `expect(bad).toEqual([]);`.

```text
AssertionError: expected [ Array(1) ] to deeply equal []
    at /dev-server/src/test/brief53VerifiedTick.test.tsx:120:17
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runFiles (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1787:3)
```
Runner diff (ANSI removed):
```text
- Expected
+ Received
- []
+ [
+   "src/components/business/ClubVisiting.tsx",
+ ]
```

## Trace and proposed change — NOT applied

`ClubVisiting.tsx:30` imports `BadgeCheck` from lucide-react; its only use is at line 169 in the separate `BusinessVerifiedRow` action leading to `/legal/business-verification`, not beside an account name. Brief 110 section 6 explicitly says:

> Verified business (data-visiting-row="verified"): only when is_verified.
> BadgeCheck icon.
> Tapping it opens /legal/business-verification.

The Brief 53 case says:
> no account-name file imports a local outline verification icon

But its source scan bans any `BadgeCheck` import across src except two existing event/action files. The section-6 specified action icon therefore triggers the broader scan even though the business name already uses the canonical shared seal. These requirements cannot both pass unchanged; no silent choice or app change was made.

**Proposed test-only correction, requiring Ben's exact ruling:** recognise only the section-6 `BusinessVerifiedRow` action-icon use as an action exception. Pin its `data-visiting-row="verified"` and legal destination; reject any `BadgeCheck` occurrence outside that child. Do not broadly exempt the whole module, add an account-name icon, change the canonical seal, relax other scanned files, or alter other assertions/case counts. Keep the failing case's name and all file cases. No correction has been applied and no rerun has occurred.

## Totals and next authorised work

Baseline `d56659bfa3`: **12,055 tests / 1,058 files**. All four shards now executed the full scope **12,181 tests / 1,059 files**: **12,180 passed / 1 failed**. Sole count delta is `businessProfile110.test.tsx` **+126 / +1**; all 1,058 existing file counts are unchanged. Full per-file reconciliation is complete; a fully passing suite is NOT claimed.

Await the exact ruling; then apply only the authorised correction, run its focused file alone and rerun the affected shard as directed. Shards 1–3 remain passing evidence. Signed-in preview/live readback remains unavailable; no SQL/migrations, publication or deployment.

## Preview and remaining verification limitation

Earlier 320×844/390×844 captures show the new skeleton; fresh final captures show settled `/business/mastergolf` business-not-found, with no page errors or horizontal overflow. They are not signed-in content verification. Session minting was refused for this user-managed Supabase backend, so signed-in layout, under-360 Message menu, bio expansion, Follow/Message, team controls and live readback remain unverified; no fabricated fixture is represented as real preview evidence.

Latest harness entry: **build OK, 2026-12-06 12:38:16 UTC**, preserved in `final-build-status.txt`. No manual app build/typecheck run. Pending Brief 110 work: Ben's ruling on the single shard-four failure, then authorised correction/verification and final passing report; signed-in real-page checks remain environmentally unavailable. No publication/deployment.

## Evidence and appendices

`before-manifest.json`, `after-manifest.json`, `per-file-reconciliation.csv` and `reconciliation-summary.json` now cover the complete executed scope. `focused-summary.csv` names 45 distinct passing focused files. All four JSON/log pairs, original stops/partial reconciliation and screenshots are retained. `authorised-heading-test-diff.patch` records the exact final test-only patch; earlier authorised diffs remain separate. The complete ledger below names every earlier rewritten/renamed case, quotes old assertions and reasons; historical pending language in that ledger is superseded by this current status.

## Every-file count reconciliation

| File | Before | Executed after | Delta | Status |
|---|---:|---:|---:|---|
| `src/components/courses/Top100CoursesHubPanel.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/components/courses/browse/__tests__/byRegionRotation.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/components/courses/browse/__tests__/rotation.test.ts` | 4 | 4 | 0 | unchanged |
| `src/components/courses/browse/__tests__/toughTracks.test.ts` | 5 | 5 | 0 | unchanged |
| `src/components/courses/course-detail/__tests__/categoryScoresSplit.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/components/courses/top100/__tests__/TheArgumentSection.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/components/courses/top100/__tests__/communityOrder.test.ts` | 9 | 9 | 0 | unchanged |
| `src/components/explore-tab-new/courseled/__tests__/CourseImageFallback.pending.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/components/explore-tab-new/courseled/__tests__/LatestReviews.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/components/explore-tab-new/courseled/__tests__/boardFloors.test.ts` | 3 | 3 | 0 | unchanged |
| `src/components/explore-tab-new/courseled/__tests__/dayLadder.test.ts` | 1 | 1 | 0 | unchanged |
| `src/components/explore-tab-new/courseled/stableMasonry.test.ts` | 4 | 4 | 0 | unchanged |
| `src/components/feed/FeedCommentPreview.mention.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/components/feed/injectWireStories.test.ts` | 6 | 6 | 0 | unchanged |
| `src/components/fullscreen-feed/__tests__/scrubberMath.test.ts` | 16 | 16 | 0 | unchanged |
| `src/components/media-system/hooks/__tests__/useSuggestedFeed.paging.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/components/media-system/hooks/__tests__/useSuggestedFeed.refetch.test.ts` | 1 | 1 | 0 | unchanged |
| `src/components/media-system/utils/feedMapper.streamId.test.ts` | 3 | 3 | 0 | unchanged |
| `src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/components/profile/courses/DossierCard.metaLines.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/components/profile/handicap/whs/sections/__tests__/IndexSection.window.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/components/profile/handicap/whs/sections/__tests__/LockedCard.test.ts` | 3 | 3 | 0 | unchanged |
| `src/components/profile/handicap/whs/sections/__tests__/PersonalBestsSection.tap.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/components/profile/handicap/whs/sections/__tests__/RoundsThatCountSection.pairing.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder.test.ts` | 4 | 4 | 0 | unchanged |
| `src/components/profile/rounds/roundsDerivations.test.ts` | 12 | 12 | 0 | unchanged |
| `src/components/profile/rounds/sections/splitClubCourse.test.ts` | 1 | 1 | 0 | unchanged |
| `src/components/ui/SquircleAvatar.cachedPhoto.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/components/ui/SquircleAvatar.initials.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/components/ui/SquircleAvatar.ringWidth.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/features/activity-v2/utils/__tests__/activityLinks.reviewLike.test.ts` | 6 | 6 | 0 | unchanged |
| `src/features/activity-v2/utils/__tests__/activityLinks.round.test.ts` | 5 | 5 | 0 | unchanged |
| `src/features/activity-v2/utils/__tests__/activityLinks.roundLike.test.ts` | 6 | 6 | 0 | unchanged |
| `src/features/activity-v2/utils/__tests__/activityLinks.roundReactions.test.ts` | 15 | 15 | 0 | unchanged |
| `src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts` | 92 | 92 | 0 | unchanged |
| `src/features/admin/AdminDrawer.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/features/admin/AdminShell.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/features/admin/components/analytics/analytics.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/features/admin/components/content/CoursesSection.gapChips.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/features/admin/components/content/TourDataSection.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/features/admin/components/content/faultChip.test.ts` | 3 | 3 | 0 | unchanged |
| `src/features/admin/components/health/health.test.ts` | 21 | 21 | 0 | unchanged |
| `src/features/admin/lib/caribbeanVocabulary.test.ts` | 3 | 3 | 0 | unchanged |
| `src/features/admin/lib/courseTypes.test.ts` | 1 | 1 | 0 | unchanged |
| `src/features/admin/lib/tourDataDisplay.test.ts` | 15 | 15 | 0 | unchanged |
| `src/features/admin/pages/SettingsPage.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/features/admin/pages/TourSection.nameFallback.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/features/admin/pages/TourSection.nameMatch.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/features/admin/pages/TourSection.openPlayer.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/features/admin/pages/rankingEventRules.test.ts` | 5 | 5 | 0 | unchanged |
| `src/features/amateur/__tests__/circleRungSkip.test.ts` | 3 | 3 | 0 | unchanged |
| `src/features/amateur/__tests__/entryBoard.test.ts` | 1 | 1 | 0 | unchanged |
| `src/features/amateur/__tests__/gateScopeMin.test.ts` | 7 | 7 | 0 | unchanged |
| `src/features/business/__tests__/claimClub.test.ts` | 4 | 4 | 0 | unchanged |
| `src/features/business/clubAnalytics/courseLead.test.ts` | 22 | 22 | 0 | unchanged |
| `src/features/comments-v2/components/ReplyRow.mention.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/features/composer-flow/__tests__/handoffRules.test.ts` | 11 | 11 | 0 | unchanged |
| `src/features/composer-flow/__tests__/postLeadingControl.test.ts` | 4 | 4 | 0 | unchanged |
| `src/features/courses/_shared/ScoreMark.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/features/courses/_shared/courseLabel.test.ts` | 14 | 14 | 0 | unchanged |
| `src/features/courses/_shared/courseRankLabels.test.ts` | 5 | 5 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/gateScopeSwitch.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/momentViewerPosts.test.ts` | 4 | 4 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/rareAir.test.ts` | 5 | 5 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/rareAirBadge.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/rareAirKeys.test.ts` | 3 | 3 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/rareAirOrder.test.ts` | 3 | 3 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/roundsPageHold.test.ts` | 6 | 6 | 0 | unchanged |
| `src/features/explore-magazine/__tests__/scoresLeadBoard.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/features/find-people/__tests__/followTileRules.test.ts` | 15 | 15 | 0 | unchanged |
| `src/features/post-v2/__tests__/postCardCaption.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/features/post-v2/__tests__/postPhase3.test.ts` | 9 | 9 | 0 | unchanged |
| `src/features/review-v2/__tests__/reviewDraftFallback.test.ts` | 10 | 10 | 0 | unchanged |
| `src/features/review-v2/__tests__/reviewPhase2.test.ts` | 10 | 10 | 0 | unchanged |
| `src/features/review-v2/components/__tests__/scrubberEmptyState.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/features/tourhub/hooks/useTourSelection.test.ts` | 3 | 3 | 0 | unchanged |
| `src/features/tourhub/overview/sections/__tests__/ComingUp.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/hooks/__tests__/useNudgeArrival.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/hooks/top100/hundredRaceRules.test.ts` | 8 | 8 | 0 | unchanged |
| `src/lib/auth/isNewSignup.test.ts` | 16 | 16 | 0 | unchanged |
| `src/lib/courses/listRank.test.ts` | 5 | 5 | 0 | unchanged |
| `src/lib/media/__tests__/fullscreenBand.test.ts` | 19 | 19 | 0 | unchanged |
| `src/lib/mentions/__tests__/format.test.ts` | 11 | 11 | 0 | unchanged |
| `src/lib/posts/__tests__/isRoundPost.test.ts` | 3 | 3 | 0 | unchanged |
| `src/lib/storeLinks.test.ts` | 6 | 6 | 0 | unchanged |
| `src/lib/whs/__tests__/connectReach.test.ts` | 6 | 6 | 0 | unchanged |
| `src/lib/whs/ageingOut.test.ts` | 12 | 12 | 0 | unchanged |
| `src/lib/whs/countryVocabulary.test.ts` | 7 | 7 | 0 | unchanged |
| `src/lib/whs/coursePlay.test.ts` | 14 | 14 | 0 | unchanged |
| `src/lib/whs/handicapMath.test.ts` | 2 | 2 | 0 | unchanged |
| `src/lib/whs/strokesGo.test.ts` | 10 | 10 | 0 | unchanged |
| `src/pages/gate/gateRoutes.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/aboutStripViewerFit.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/ac1ActivityRounds.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/ac2ActivityFold.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/accountDoorFit.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/accountGlance.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/accountGlanceWiring.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/activeRing.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/adminAddCourseClub.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/adminAnalyticsV3Behaviour.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/adminAnalyticsV3Health.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/adminAnalyticsV3Journeys.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/adminAnalyticsV3Screens.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/adminCommandCentreV3.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/adminContentV3Courses.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/adminContentV3Newsroom.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/adminContentV3Pages.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/adminContentV3TourData.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/adminCoursePhotoR2.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/adminCourseSearchFold.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/adminCreateClub.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/adminHealthRoleLoading.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/adminHoleTagging.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/adminInboxV3.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/adminMembersV3.test.tsx` | 37 | 37 | 0 | unchanged |
| `src/test/adminSettingsV3.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/allHeroesMatch.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/alsoWeekReads.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/alsoWeekRebuild.test.tsx` | 64 | 64 | 0 | unchanged |
| `src/test/alsoWeekSection.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/alsoWeekSpacing.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/amateurMembersCache.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/appDownloadGateBadges.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/authCodeStep.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/authHeroKeyboard.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/authLogoTransition.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/authSquircles.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/avatarFallbackCanonical.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/bc1BusinessCreate.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/bc2BusinessCreate.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/bc3BusinessCreate.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/bc4BusinessCreate.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/bc5BusinessFinish.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/bc5BusinessFlow.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/bc5CreateBusiness.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/be1BusinessEditSettings.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/be2BusinessPreview.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/be3BusinessWhereContact.test.tsx` | 41 | 41 | 0 | unchanged |
| `src/test/be4BusinessProfileLinks.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/bizcSheetRoot.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/boardCompetitionChip.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/boardHeadersNoPosPlayer.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/boardRowFlush.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brandCase.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/brief12CloseOut2.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/brief13HeadingCanon.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief16LevelFallback.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief18EyebrowInk.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/brief20Engagement.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief20OverlayLayers.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/brief20OverlayRendered.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief20ReviewTapDismiss.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief20TileSources.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief20WhoToFollow.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief21BoardHoles.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief21HomeClubButtons.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/brief21PlayerEyebrows.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/brief21VideoStills.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/brief21VideosGrid.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief21ViewerChrome.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief21bRoundCompleteBody.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/brief21bScorecardIntegrity.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/brief21bScorecardWrites.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/brief22SecondPass.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/brief23PostStrip.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/brief24aSetupFixes.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/brief24bPendingClub.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/brief25Geocode.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/brief25PendingFollowUps.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/brief26Search.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/brief28Geocode.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/brief29Geocode.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/brief30Geocode.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/brief31ResolvedTopTen.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief31TopTen.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/brief32ClbhouzTen.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/brief33CourseTopTen.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/brief34ProfileTenRail.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/brief35ShareCard.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/brief36OneReviewRail.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief37ProfileSectionTitles.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief37aProPronouns.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief38FeedTenRail.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief39TopTenAlertPost.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/brief40VerifiedTick.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief41Geocode.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/brief42WatchForYou.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/brief42aTop100Redirect.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/brief43CoachingEveryCoach.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief44TourFlags.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/brief44aRaceLabels.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/brief45TenOwnerScore.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief46ClubsBrands.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief47Continue.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief47SkinsGame.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/brief47aSkinsFinal.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief49ClubhousePostArrival.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/brief49TopTenAlertsPills.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief50NullLastPlayed.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/brief50Played.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/brief50ProfileCourses.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief50Reminders.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/brief51EveryPlayedCourse.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/brief51PlayedReads.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief52MessageActions.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/brief53VerifiedTick.test.tsx` | 34 | 34 | 0 | unchanged |
| `src/test/brief54PlayedTickPin.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/brief55FreshGate.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief55Top100Progress.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief56PressFeedback.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/brief57Rulings.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/brief57TournamentLive.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief57aTournamentFinal.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/brief57bTournamentUpcoming.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief57cTournamentSkins.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/brief57dTournamentCup.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/brief57eHolesSheet.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/brief58AvatarPinch.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief58CompareTop100.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/brief58HeadToHeadGross.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief58Profile.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief58PushQueueGuard.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/brief59ClubConfirmation.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/brief59EditProfile.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/brief60CoachPros.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/brief62AddendumMedia.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief62CoachRowMedia.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief62RulingsDuration.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief63CutBoundary.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/brief63LiveTab.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/brief63Rulings.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/brief63aBetween.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief63bStartsToday.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/brief63cSuspended.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief63dSearch.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/brief64News.test.tsx` | 36 | 36 | 0 | unchanged |
| `src/test/brief64Story.test.tsx` | 39 | 39 | 0 | unchanged |
| `src/test/brief65Overview.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/brief66Schedule.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/brief67Players.test.tsx` | 32 | 32 | 0 | unchanged |
| `src/test/brief68News.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/brief69Player.test.tsx` | 36 | 36 | 0 | unchanged |
| `src/test/brief70TenMedia.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief71PlayerImmersive.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/brief71aPlayerSkeleton.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/brief73Top100OneChart.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief74SameWeek.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief75EventSwitcher.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief77bWaitlist.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/brief77cSignIn.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/brief77dPayoff.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/brief77eWaitlistNotify.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/brief77fBandAlignment.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/brief78PlayedRails.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/businessAuthorAppWide.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/businessHeadingCanon.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/businessPostsAlwaysEveryone.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/businessProfile110.test.tsx` | 0 | 126 | 126 | added |
| `src/test/buttonBaseClassGuard.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/canonicalFullscreenViewer.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/canonicalGalleryChrome.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/canonicalHeadingFollowups.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/canonicalSectionHeading.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/canonicalSharedHeads.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/canvasSurfaceToken.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/cardOpenGate.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/caseInsensitivePaths.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/categoryBarGrid.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/cb100CoursesRowCaption.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/cb101ReplySheetLine.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/cb102BusinessWelcome.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/cb103ClubHero.test.tsx` | 24 | 24 | 0 | unchanged |
| `src/test/cb104ClubYou.test.tsx` | 31 | 31 | 0 | unchanged |
| `src/test/cb105ClubHowItPlays.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/cb106ClubWhatGolfersSay.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/cb107ClubVisiting.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/cb108ClubFeed.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/cb109MediaFirstEverywhere.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/cb110CourseReviewsLanding.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/cb111RoundScoreLed.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/cb112BusinessHero.test.tsx` | 38 | 38 | 0 | unchanged |
| `src/test/cb113BusinessYouCard.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/cb114BusinessNearby.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/cb115BusinessFollowers.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/cb116NameCoach.test.tsx` | 44 | 44 | 0 | unchanged |
| `src/test/cb117BusinessMentions.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/cb118BusinessVisiting.test.tsx` | 37 | 37 | 0 | unchanged |
| `src/test/cb119BusinessPosts.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/cb49FullscreenGestures.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/cb49VideoWakeLock.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/cb50Buffering.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/cb50BufferingEngine.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/cb52VideoTimings.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/cb531WarmQuality.test.ts` | 11 | 11 | 0 | unchanged |
| `src/test/cb53VerticalWarm.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/cb56LikedByReserve.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/cb57HeroBoardRemovals.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/cb58LeadersGroup.test.tsx` | 49 | 49 | 0 | unchanged |
| `src/test/cb60RoundTileCourseLine.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/cb61SheetDoors.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/cb65BusinessFixes.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/cb66BusinessHomeHeader.test.tsx` | 34 | 34 | 0 | unchanged |
| `src/test/cb67BusinessWeek.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/cb67BusinessWeekPlacement.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/cb68DoNext.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/cb68DoNextPlacement.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/cb69CourseNameLink.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/cb70CourseMediaOpensTapped.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/cb71ImageUploadName.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/cb74TeamFixes.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/cb75DotOneNoticeDot.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/cb75TeamSectionOne.test.tsx` | 35 | 35 | 0 | unchanged |
| `src/test/cb76TeamSectionTwo.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/cb77TeamInvites.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/cb78PartC.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/cb78TeamSectionFour.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/cb792InviteHistory.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/cb79InvitePage.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/cb80BusinessPosts.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/cb82InsightsFunnel.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/cb831InsightsPostCount.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/cb83InsightsLoading.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/cb83InsightsVisits.test.tsx` | 35 | 35 | 0 | unchanged |
| `src/test/cb84InsightsAudience.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/cb85InsightsPosts.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/cb86InsightsFollowers.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/cb87SignupAnalytics.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/cb88InsightsEngagement.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/cb89InsightsReviews.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/cb90ReviewsNeutral.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/cb91CoursesTop.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/cb92HowItPlays.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/cb92HowItPlaysPage.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/cb93HoleByHole.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/cb94CardAgainstCourse.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/cb95TeeSheet.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/cb96WhoPlays.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/cb971TitleTracking.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/cb97TeesRecords.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/cb98PageEnd.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/cb98Sample.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/cb99InsightsCourse.test.tsx` | 25 | 25 | 0 | unchanged |
| `src/test/ch1ChampionsTidy.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/champions90.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/championsElsewhere.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/championsNetSource.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/championsState1.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/championsState2.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/championsState3.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/circleHandicap.test.ts` | 11 | 11 | 0 | unchanged |
| `src/test/claimCourseSheetRebuild.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/climb.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/clubGolferRecords.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/clubhouseCommentsTappedPost.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/clubhouseExploreHeadingCanon.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/cm1Community.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/coach108.test.tsx` | 67 | 67 | 0 | unchanged |
| `src/test/coach109.test.tsx` | 52 | 52 | 0 | unchanged |
| `src/test/comingUpReads.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/comingUpRules.test.ts` | 26 | 26 | 0 | unchanged |
| `src/test/comingUpSection.test.tsx` | 27 | 27 | 0 | unchanged |
| `src/test/commentLikesActor.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/commentPhotoR2.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/commentsNetScore.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/commentsSheetCounts.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/competitionBoards.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/completedWeekFacts.test.tsx` | 31 | 31 | 0 | unchanged |
| `src/test/composerHoleTags.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/composerTagging.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/connectDoneChrome.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/connectIntroTryIt.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/connectWhsAttemptRules.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/contentReactionsActor.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/contentReactionsLikersKey.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/courseCardV3.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/courseDetailHeadingCanon.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/courseGallery.test.tsx` | 48 | 48 | 0 | unchanged |
| `src/test/courseGalleryOpening.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/courseGalleryPrefetch.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/courseHeroesMatch.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/courseHonours.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/courseLately84.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/courseLatelyTiles.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/courseLegacyCard.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/courseListCardOutlineGuard.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/courseListCardV2.test.tsx` | 25 | 25 | 0 | unchanged |
| `src/test/courseListFacesV2.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/courseListViewToggle.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/courseMappingOnSync.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/courseMediaV2.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/courseMediaViewerAddendum.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/coursePageStates87.test.tsx` | 30 | 30 | 0 | unchanged |
| `src/test/coursePageTop82.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/coursePersonalStatusSplit.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/coursePlaceTagging.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/courseRailAutoplay.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/courseRatingConsistency.test.ts` | 19 | 19 | 0 | unchanged |
| `src/test/courseRecordSignal.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/courseTabLower86.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/courseTees85.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/courseTitleNameVerdict.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/courseVerdict.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/courseVerdict83.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/courseWebsiteSheet.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/coursesBrowseHighestRatedRemoval.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/coursesHeroPlaceScrim.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/coursesListPhotoCards.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/coursesListStickyRow.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/coursesPageLoadGate.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/coursesPageV5Sections.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/coursesPhotoTopScrims.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/coursesRailsUnlimited.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/coursesRecentlyPlayed79A.test.tsx` | 45 | 45 | 0 | unchanged |
| `src/test/coursesSectionHeads.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/coursesSectionSettled.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/coursesTrim80C.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/coursesWholePageHold.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/cr1CreatorChoice.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/cr2CreatorProfile.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/cs1CourseLately.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/currentSeason.test.ts` | 11 | 11 | 0 | unchanged |
| `src/test/currentSeasonRankings.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/dedupeStream.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/defendsParColors.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/defendsParTypes.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/dropUnresolvedRounds.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/effectiveCurrentRound.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/ep1EditProfile.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/ep21UsernameRule.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/ep2EditProfileYou.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/ep3EditProfileGolf.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/ep4LinksPrivacy.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/ep51SearchAndCarets.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/ep52SheetsCropperCoach.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/ep5Completion.test.tsx` | 39 | 39 | 0 | unchanged |
| `src/test/er1ExploreCommunity.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/er2CreatorsRegion.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/er3LongFormRails.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/expRing1.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/exploreAllTabTrial.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/exploreCardTreatment.test.ts` | 21 | 21 | 0 | unchanged |
| `src/test/exploreCopy.test.ts` | 44 | 44 | 0 | unchanged |
| `src/test/exploreHeroCard.test.tsx` | 30 | 30 | 0 | unchanged |
| `src/test/exploreNetChips.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/exploreRankCards.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/exploreRatingCountLocales.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/exploreReviewTileC5.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/exploreRoundCardEngagement.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/exploreRoundEngagementHooks.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/exploreRoundFeats.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/exploreRoundOfWeekNet.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/exploreRoundShapeUnderParFill.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/exploreRoundTileLikedByNoBubble.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/exploreRoundTreatment.test.ts` | 18 | 18 | 0 | unchanged |
| `src/test/exploreSheetShell.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/exploreShelfHeadCanon.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/exploreStoryTileTourHero.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/exploreWatchLikeCache.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/eyebrowColourCanon.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/featRarityLines.test.ts` | 20 | 20 | 0 | unchanged |
| `src/test/featuredReviewPostOnce.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/featuredRoundChamp.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/featuredRoundCorrections.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/featuredRoundNet.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/featuredRoundOptionB.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/featuredRoundTrigger.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/featuredTop100Active.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/feedActionsRight.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/feedActorPickerTidy.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/feedCourseBandNoFigure.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/feedEndDot.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/feedGrossDots.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/feedMediaChrome.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/feedPhotoGrid.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/feedPhotoGridCard.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/feedReviewGlass.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/feedRoundNet.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/feedRoundUnderParFill.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/feedTourLead.test.tsx` | 34 | 34 | 0 | unchanged |
| `src/test/fieldExcludingViewerHasOneHome.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/fix6CommentsSurface.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/fix6Cropper.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/fix6SetupGuard.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/fixGridClearance.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/fixLiveDot1.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/fixOverflowSource.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/fixProfileCompare1.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/fixProfileCompare1Close.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/fixRoNoise1.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/fixTourNotif1.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/fixUnblock2.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/followTilesB.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/followUpRulings.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/formatAgo.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/fourFixes.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/freeEmailDomains.parity.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/fsNotch1.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/fullscreenHoleTileRow.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/fullscreenStackAndUploadWhite.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/fullscreenViewer79B.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/fullscreenViewerFollow.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/fullscreenViewerRedesign.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/fullscreenViewerStack.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/funnelTracking1.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/fw1FeaturedRead.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/g2aCourseTabs.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/g2bTourHeaders.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/g2cRoundsHeader.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/g2dVideoGrids.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/g2eFindPeopleHeader.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/g2fActivityHeader.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/galleryControls.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/geocodeGolfClub.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/geocodePlayedClubs.test.ts` | 33 | 33 | 0 | unchanged |
| `src/test/geocodePlayedClubsBudget.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/gi1GuestIslandReducedMotion.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/glassToastsOneConfirmation.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/golfTravelCategory.test.ts` | 8 | 8 | 0 | unchanged |
| `src/test/golferVerificationMessages.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/guestBrowsing.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/guestEntryPoints.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/guestMintAllowed.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/guestScrollLockShortPage.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/guestSessionHold.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/guestSignIn.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/guestStage2.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/guestStage21.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/guestStage22.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/guestStage23.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/guestStage24.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/guestStage25.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/guestStage27.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/guestStage27SwitchOff.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/guestStage3.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/guestSwitchOff.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/handicapReconnectFlow.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/hb2ExploreDock.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/hb3CoursesDock.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/hb4CourseBackName.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/hb5ProfileBackName.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/hb6Group1.test.tsx` | 27 | 27 | 0 | unchanged |
| `src/test/hcpChartTone.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/headerB1.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/headshotS3Encode.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/heldFrameCB28.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/heroBandsNoDividers.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/heroBlocks.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/heroBoardExpand.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/heroCarouselHandover.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/heroConnectExample.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/heroConnectPanel.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/heroCourseRecordNames.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/heroHeadRender.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/heroHeadRules.test.ts` | 77 | 77 | 0 | unchanged |
| `src/test/heroScrimCanon.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/heroStartLine.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/hh3EntryGate.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/hh3HeadToHead.test.tsx` | 24 | 24 | 0 | unchanged |
| `src/test/holeInlineAutoplay.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/holeLibraryVideosStage2.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/holeMediaTidy.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/holeMediaVideos.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/holePanelCarousel.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/holePhotoError.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/holePhotoFastPaths.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/holePhotoPicker.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/holePhotoTagging.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/holePhotoVerdict.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/holeTagBatchV3.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/holeTagOwnerControls.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/holeTagSingleToast.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/holeTilesBoardBuild.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/holeViewerItems.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/holeWalk.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/holeWalkNoRounds.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/homeRailCadence.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/homeRailEmpty.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/hs2ConnectSeat.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/if1InviteSheet.test.tsx` | 42 | 42 | 0 | unchanged |
| `src/test/inboxRailAvatarRing.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/inboxWorkTheQueue.test.ts` | 8 | 8 | 0 | unchanged |
| `src/test/invalidateHandicapPrivacyCaches.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/islandSoftFade.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/islandSquircle.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/islandsNav.test.tsx` | 24 | 24 | 0 | unchanged |
| `src/test/islandsRound2.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/keyboardDismiss.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/kindRails.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/lastFiveCounting.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/lastYearTourScope.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/latestCoursesRailHeight.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/latestCoursesSection.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/latestHolesSection.test.tsx` | 32 | 32 | 0 | unchanged |
| `src/test/latestHolesSwipeCaption.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/latestReviewHeroLoading.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/latestReviewMediaTaps.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/latestReviewTap.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/latestReviewsTwoReads.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/launchStatusBar.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/leaderboardRealtimeCoalesce.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/leaderboardsPage.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/leaderboardsScorePairs.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/leaderboardsSection.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/likedByCollapse.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/likedByRowNoBubble.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/likesSheetTiers.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/linePicks.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/linkedHandicapDone.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/linkedHandicapManage.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/linkedHandicapProfile.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/linkedHandicapState.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/linkedImportedCounts.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/liveBoardTeeAndZone.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/localeEnglishOnly.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/majorWholeWord.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/media92.test.tsx` | 25 | 25 | 0 | unchanged |
| `src/test/mediaEmptyAddFlow.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/mediaEmptyStates.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/mediaEmptyStatesR.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/mediaPreviewEdgeBounce.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/mediaRetag.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/mediaRetagOneStep.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/mediaTagFix.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/mediaTrayAddTileFirst.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/mediaTrust.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/mediaV3.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/memberBadgeCard.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/memberDataFreshness.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/memberFaces.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/memberFacesFullColumns.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/memberRadarDisplay.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/memberRadarMessaging.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/memberRadarRules.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/memberShotCredit.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/memberShotGalleryLayout.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/memberShotPosts.test.ts` | 15 | 15 | 0 | unchanged |
| `src/test/memberShotViewerPolish.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/memberShotsVerticalPaging.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/memberTapProfile.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/membersListRules.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/mentionsPanelPlacement.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/messageThreadNotch.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/messagesAmberGlassBubble.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/messagingHairlineAvatars.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/missingLeaderboards.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/momentReviewPages.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/moveDialogVideoPreview.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/ms1MessagesHeadToHead.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/ms2MessagesFourball.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/ms3MessagesShare.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/navSq1.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/navTourLiveLabel.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/newsBottomClearance.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/newsFixes.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/newsIslands.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/noPressScale.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/notRoundPostGuard.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/ob13AuthHolding.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/ob14LinkedElsewhere.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/ob15SetupConnect.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/ob1Welcome.test.tsx` | 81 | 81 | 0 | unchanged |
| `src/test/oneIndexChart.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/oneMarkPerMember.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/ourRecordResultsOnly.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/ourRecordV2.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/overflowRightIsland.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/overviewCloseTheGap.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/overviewHeroBStrip.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/overviewHybridPhotoNavigation.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/overviewNarrowFixes.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/overviewNewsN1.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/overviewNewsReads.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/overviewNewsRebuild.test.tsx` | 66 | 66 | 0 | unchanged |
| `src/test/overviewRhythm.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/overviewRoundParity.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/overviewTightIntro.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/overviewTourButtons.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/overviewTypeScale.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/overviewUpcomingCupRead.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/owgrCronAuth.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/owgrEventGeography.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/owgrEventImportRules.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/owgrParse.test.ts` | 22 | 22 | 0 | unchanged |
| `src/test/pageScroller.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/persistedCourseSignals.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/personalBestsShelf.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/pf1ComposerGolf.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/pf1Drafts.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/pf1bFeedCard.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/pf1bPostGolfContext.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/pf2HoleGuide.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/pf3aVideoComposerMounted.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/pf3aVideoRules.test.ts` | 27 | 27 | 0 | unchanged |
| `src/test/pf3aVideoUi.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/pf3aVideoWrites.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/pf3bVideoDetails.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/pf3bVideoSheet.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/pf3bVideoSurfaces.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/pf3cRoundRules.test.ts` | 30 | 30 | 0 | unchanged |
| `src/test/pf3cRoundUi.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/pf3cRoundWrites.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/pf4ComposerRules.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/photoCropperWholePhoto.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/pickRing.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/pickSheetV2.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/pickTees24Hour.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/picksBeforeFirstTee.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/picksCleanReasons.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/picksEnabledForTour.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/picksFieldCheck.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/picksLock.test.ts` | 8 | 8 | 0 | unchanged |
| `src/test/picksSheetCopy.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/pk1RecordHeading.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/pk2WinnerChance.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/playedGolferNames.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/playedMemberMediaAutoplay.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/playedWithTags.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/playerInitialAvatar.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/playerRebuildPage.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/playerRebuildRules.test.ts` | 52 | 52 | 0 | unchanged |
| `src/test/playerSeason.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/playersIslands.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/playersPage.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/playersRules.test.ts` | 34 | 34 | 0 | unchanged |
| `src/test/portraitReviewCards80A.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/postAuthorBusiness.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/postCourseBandNoRating.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/postFlowNoMember.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/postFlowPlayedWithRounds.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/postFlowRules.test.ts` | 28 | 28 | 0 | unchanged |
| `src/test/postFlowScreens.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/postLikesOneStore.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/postOrReviewSheet.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/postPageFollowup.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/postPageGolf.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/postReviewTab.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/postUploadCoverCorrections.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/postWithErrorSurface.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/previewFix1.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/previewFix2.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/proAskSection.test.tsx` | 35 | 35 | 0 | unchanged |
| `src/test/proBadgeMembers.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/proCollectionRules.test.ts` | 17 | 17 | 0 | unchanged |
| `src/test/proCollectionSections.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/proLabelCoverage.test.ts` | 73 | 73 | 0 | unchanged |
| `src/test/proLabelMemberRows.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/proOwgrAtApproval.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/proOwnHandicapState.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/proOwnerClubs.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/proOwnerRedesign.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/proPolish.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/proPolishAdmin.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/proProfileBuildOne.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/proProfileBuildOneB.test.tsx` | 50 | 50 | 0 | unchanged |
| `src/test/proProfileBuildOneRules.test.ts` | 17 | 17 | 0 | unchanged |
| `src/test/proProfileOwnerMenu.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/proProfileScale.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/proProfileSeason.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/proResultsSwitch.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/proResultsSwitchPage.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/proSeasonForm.test.tsx` | 43 | 43 | 0 | unchanged |
| `src/test/proStatusControls.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/proStatusSurfaceCoverage.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/proThreadNameElement.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/proVerification1.test.tsx` | 43 | 43 | 0 | unchanged |
| `src/test/proVerification2.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/proVerification2B.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/proVerification2Hero.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/proVerification2Surfaces.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/proWorldRankAdmin.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/profile100.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/profile101.test.tsx` | 24 | 24 | 0 | unchanged |
| `src/test/profile103.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/profile104.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/profile106.test.tsx` | 52 | 52 | 0 | unchanged |
| `src/test/profile98.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/profile99.test.tsx` | 29 | 29 | 0 | unchanged |
| `src/test/profileAchievementsPane.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/profileBioFull.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/profileCoursesArchive.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/profileCoursesRecord.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/profileCoursesSignature.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/profileCoursesVoice.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/profileCoverFallback.test.tsx` | 24 | 24 | 0 | unchanged |
| `src/test/profileFeedInViewGate.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/profileHeadingCanon.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/profileHeroClubWhite.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/profilePostsCount107.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/profileRailFollowup.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/profileRoundsVoice.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/profileScrollStage2.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/profileSheetRebuild.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/profileSheetV3.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/publicDeleteAccountAccess.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/pushTitleLength.test.ts` | 21 | 21 | 0 | unchanged |
| `src/test/railTileShapes.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/rankedPlayerRow.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/ratingsWhite.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/rc2Wording.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/rc3Wording.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/reactionReadersActor.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/recapOurPicks.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/recordAvatarsKeyboardBar.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/recordBookStackInitials.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/removeBadges1.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/removeBoardHoleMarks.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/reportSheetCanon.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/reviewCardRedesign.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/reviewComposerChrome.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/reviewConfirmationRedesign.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/reviewCourseNoReopen.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/reviewCourseSearch.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/reviewEditorSafety.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/reviewExcerptTextFlow.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/reviewFeedMediaSizing.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/reviewGhostScore.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/reviewGridScores.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/reviewMediaOwnership.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/reviewMentionsPreview.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/reviewPlayedWith.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/reviewPostCard.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/reviewPostScoreBlockB2.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/reviewPostScoreCompact.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/reviewReceiptAverageLine.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/reviewReceiptHero.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/reviewReceiptNextCourse.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/reviewScoreRow.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/reviewSheetCalibration.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/reviewStepOne.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/reviewStepTwo.test.tsx` | 39 | 39 | 0 | unchanged |
| `src/test/reviewStepTwoBars.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/reviewSuggestions.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/reviewTile79C.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/reviewUploadProgress.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/reviewVideoPoster.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/reviewVideoTilePosters.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/reviews91.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/reviewsSample1.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/reviewsState1.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/reviewsState2.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/reviewsState3.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/reviewsState4.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/ringNewAnyUnseen.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/roundAndReviewComments.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/roundCardFollowCB29.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/roundCardHoleStripActual.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/roundCommentsOneIdentity.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/roundCommentsStacked.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/roundCourseIds.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/roundCoursePar.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/roundDelay.test.ts` | 29 | 29 | 0 | unchanged |
| `src/test/roundDelayOverview.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/roundDetailNetRead.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/roundGrossActual.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/roundMomentCourseRecord.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/roundNotificationOverlay.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/roundPlotLineStrip.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/roundPlotScale.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/roundPostConsequence.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/roundPostCourseMeta.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/roundResults.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/roundShapeCarriesPar.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/roundShareCard.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/roundSheetPaging.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/roundSheetPeek.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/roundSheetSeed.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/roundTilePlot.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/roundsGate.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/roundsGateAnalytics.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/roundsGateLookLock.test.tsx` | 25 | 25 | 0 | unchanged |
| `src/test/roundsGateNav.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/roundsGateShortScreen.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/rsRoundsShelf.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/scheduleAcrossSeasons.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/scheduleIslands.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/scheduleRebuild.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/scheduleSeasonRow.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/scoreLabelSpacing.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/scorecardFeat.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/scorecardGlassAccessibility.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/scorecardHeadPar.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/scorecardNotPlayedLine.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/scorecardSheetBasis.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/scorecardSubjectCopy.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/scorecardTileRedesign.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/scraperSeasonYear.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/searchOrderAndFallback.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/searchOverlayYourCourses.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/seasonRecap.test.tsx` | 31 | 31 | 0 | unchanged |
| `src/test/seasonRecapNextUp.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/seasonRecapPgaStandings.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/seasonRollover.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/shareCourseName.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/shareFidelityRules.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/sheetTopV5.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/signInRedesign.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/signinFix1.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/speed93.test.ts` | 11 | 11 | 0 | unchanged |
| `src/test/speed95.test.ts` | 8 | 8 | 0 | unchanged |
| `src/test/speed96.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/speed97.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/sportradarCadence.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/st1SettingsAccountHelp.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/st2SettingsHandicapCard.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/st3SettingsPrivacy.test.tsx` | 20 | 20 | 0 | unchanged |
| `src/test/st4SettingsNotificationsFriends.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/st5RoundsCsv.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/st5SettingsYourData.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/standoutRounds.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/stickySafeAreaGate.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/stillToRate.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/storyEngagementActor.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/suggestionReasonLine.test.ts` | 10 | 10 | 0 | unchanged |
| `src/test/syntheticScrubberOwnerKey.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/t100Race.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/top100ClubLadder.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/top100CompareCss.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/top100DefaultList.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/top100GolfersVersus.test.tsx` | 42 | 42 | 0 | unchanged |
| `src/test/top100Leaderboard.test.tsx` | 26 | 26 | 0 | unchanged |
| `src/test/top100Ticks80B.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/topTenOwnerLabel.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/topTenOwnerLabelRender.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/topTenShareCard.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/topTenSheet1.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/topTenTileWidth.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/tourChampionAvatarCandidates.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/tourCloseOnlyWhenFinal.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/tourCoursePhotoResolver.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/tourDockCorrections.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tourHeroRefinements.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/tourHubN2Shell.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/tourInterpolationGuard.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/tourIsland.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/tourIslandStarts.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/tourLeaderboardReads.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/tourLeaderboardRebuild.test.tsx` | 27 | 27 | 0 | unchanged |
| `src/test/tourLiveStates.test.tsx` | 47 | 47 | 0 | unchanged |
| `src/test/tourMenuLiveBoard.test.tsx` | 21 | 21 | 0 | unchanged |
| `src/test/tourMoversNoTile.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/tourNewsCard.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/tourNewsPage.test.tsx` | 31 | 31 | 0 | unchanged |
| `src/test/tourOverviewBand.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/tourOverviewDesignA.test.ts` | 62 | 62 | 0 | unchanged |
| `src/test/tourOverviewGate.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/tourOverviewHeadsCanon.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/tourOverviewHeroFixes.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/tourOverviewHybrid48.test.tsx` | 37 | 37 | 0 | unchanged |
| `src/test/tourOverviewHybrid48d.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/tourOverviewMagazineCopy.test.ts` | 26 | 26 | 0 | unchanged |
| `src/test/tourOverviewMergedAiry.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/tourOverviewMovementColumn.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/tourOverviewNotStarted.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tourOverviewNotStartedPicks.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/tourOverviewPicksChipsFullBoard.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/tourOverviewPicksTeeLine.test.tsx` | 17 | 17 | 0 | unchanged |
| `src/test/tourOverviewScorecardTap.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tourOverviewShellV2.test.tsx` | 22 | 22 | 0 | unchanged |
| `src/test/tourOverviewWhatsNext.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/tourPlayerHeroBand.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/tourPlayersByNames94.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/tourPlayoffShortenedEvents.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/tourRetirement.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tourRoundHandoverEvidence.test.ts` | 15 | 15 | 0 | unchanged |
| `src/test/tourScorecardCourseDoor.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/tourScorecardProfileDoor.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/tourSheetHeadingCanon.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/tourSheetsAndTeeTimes.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/tourSlot.test.tsx` | 38 | 38 | 0 | unchanged |
| `src/test/tourSlotStates.test.tsx` | 14 | 14 | 0 | unchanged |
| `src/test/tourSlotVisit.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tourSubTabHeader.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/tourSyncBatching.test.ts` | 16 | 16 | 0 | unchanged |
| `src/test/tourTeeAlert.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tourhubColumnKeys.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/tournamentContest.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/tournamentContestSections.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/tournamentHeadRules.test.ts` | 102 | 102 | 0 | unchanged |
| `src/test/tournamentMeasuredFallbacks.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/tournamentNotch.test.ts` | 13 | 13 | 0 | unchanged |
| `src/test/tournamentPickInsights.test.tsx` | 45 | 45 | 0 | unchanged |
| `src/test/tournamentSectionHeads.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/tournamentV3Page.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/tournamentV3Rules.test.ts` | 60 | 60 | 0 | unchanged |
| `src/test/tournamentV3Sections.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/tournamentsCacheNonStrokeGate.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/trajectorySparklinePoints.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/unknownConnectionFallback.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/upcomingHeroNewOrder.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/upcomingLastYearBoard.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/upcomingLastYearWon.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/upcomingOverviewPlus.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/useCourseReviewSample.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/useCourseReviews.test.ts` | 2 | 2 | 0 | unchanged |
| `src/test/useEffectiveRound.test.tsx` | 28 | 28 | 0 | unchanged |
| `src/test/useOptimisticReviewUpdate.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/useSingleReviewContext.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/userCourseMomentsReviewRead.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/venueCountryCodes.test.ts` | 1 | 1 | 0 | unchanged |
| `src/test/venueGeography.test.ts` | 4 | 4 | 0 | unchanged |
| `src/test/venuePlace.test.ts` | 12 | 12 | 0 | unchanged |
| `src/test/videoAudioAnalytics.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/videoAudioRoleRecovery.test.tsx` | 15 | 15 | 0 | unchanged |
| `src/test/videoCreditPushRoute.test.ts` | 3 | 3 | 0 | unchanged |
| `src/test/videoPosterAutoplay.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/videoPosterPick.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/videoPosterUrl.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/viewPost1Composer.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/viewPost1Navigation.test.tsx` | 13 | 13 | 0 | unchanged |
| `src/test/viewPost1Refresh.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/viewerContent.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/viewerFixes.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/voiceReviewFormat.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/voiceReviewHint.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/voiceReviewOutcomes.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/wagrAdmin.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/wagrAmBadge.test.tsx` | 19 | 19 | 0 | unchanged |
| `src/test/wagrCareer.test.tsx` | 16 | 16 | 0 | unchanged |
| `src/test/wagrProfileLine.test.tsx` | 12 | 12 | 0 | unchanged |
| `src/test/wagrProfileLinePage.test.tsx` | 1 | 1 | 0 | unchanged |
| `src/test/wagrRankingTab.test.tsx` | 32 | 32 | 0 | unchanged |
| `src/test/wagrSettings.test.tsx` | 33 | 33 | 0 | unchanged |
| `src/test/watchFrameNoLetterbox.test.tsx` | 10 | 10 | 0 | unchanged |
| `src/test/watchNoViews.test.tsx` | 2 | 2 | 0 | unchanged |
| `src/test/watchPageRules.test.ts` | 7 | 7 | 0 | unchanged |
| `src/test/webHome2.test.tsx` | 25 | 25 | 0 | unchanged |
| `src/test/webHomeFixes.test.tsx` | 29 | 29 | 0 | unchanged |
| `src/test/weightCanonSweep.test.ts` | 179 | 179 | 0 | unchanged |
| `src/test/wf1FindPeople.test.tsx` | 27 | 27 | 0 | unchanged |
| `src/test/wf2FeedRail.test.tsx` | 32 | 32 | 0 | unchanged |
| `src/test/wfFixRail.test.tsx` | 6 | 6 | 0 | unchanged |
| `src/test/whatsBeenPlayed.test.tsx` | 18 | 18 | 0 | unchanged |
| `src/test/whatsBeenPlayedHero.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/whatsBeenPlayedV2.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/whatsBeenPlayedV3.test.tsx` | 5 | 5 | 0 | unchanged |
| `src/test/whatsBeenPlayedV4.test.tsx` | 7 | 7 | 0 | unchanged |
| `src/test/whatsBeenPlayedV6.test.tsx` | 9 | 9 | 0 | unchanged |
| `src/test/whsFetchCore13.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/whsQueueRules.test.ts` | 11 | 11 | 0 | unchanged |
| `src/test/whsReleaseStamp.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/worldRankingsRebuild.test.tsx` | 36 | 36 | 0 | unchanged |
| `src/test/ws1WatchTop.test.tsx` | 44 | 44 | 0 | unchanged |
| `src/test/ws2WatchMiddle.test.tsx` | 23 | 23 | 0 | unchanged |
| `src/test/ws3WatchBottom.test.tsx` | 32 | 32 | 0 | unchanged |
| `src/test/yc1YourCourses.test.tsx` | 30 | 30 | 0 | unchanged |
| `src/test/yc2YourCoursesOpen.test.tsx` | 46 | 46 | 0 | unchanged |
| `src/test/youAndTour.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/youTab89.test.ts` | 19 | 19 | 0 | unchanged |
| `src/test/youTabBoardList.test.tsx` | 3 | 3 | 0 | unchanged |
| `src/test/youTabCircleNames.test.ts` | 6 | 6 | 0 | unchanged |
| `src/test/youTabDerivations.test.ts` | 14 | 14 | 0 | unchanged |
| `src/test/youTabNoGate.test.ts` | 9 | 9 | 0 | unchanged |
| `src/test/youTabStandings.test.tsx` | 8 | 8 | 0 | unchanged |
| `src/test/youTabState1.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/youTabState2.test.tsx` | 4 | 4 | 0 | unchanged |
| `src/test/youTabState3.test.ts` | 5 | 5 | 0 | unchanged |
| `src/test/yourHundredPeek.test.tsx` | 11 | 11 | 0 | unchanged |
| `src/test/yourPickRemoval.test.tsx` | 3 | 3 | 0 | unchanged |

---

# Complete authorised existing-case ledger

# Brief 110 — exact authorised existing-case ledger

Baseline source: `d6892bb3aa` (the stopped draft; existing tests unchanged from Brief 109). Every old case is named below and its old assertion block is quoted verbatim. No case is deleted. All seven expected counts remain 38/20/19/16/22/37/16; they have not yet been rerun.

## Case 1. `src/test/cb112BusinessHero.test.tsx` — CB112 shared hero on the non-club page renders the shared hero; old hero, bio block and action rows are absent

The exact approved proposal is applied: Replace the non-club ClubProfileHero assertions with data-biz110-hero, ProfileCoverBand identity, pf98 bio/actions and the new kicker. Preserve the contact-handler and no-legacy-controls checks.

Old assertion block (verbatim):

```tsx
  it('renders the shared hero; old hero, bio block and action rows are absent', async () => {
    state.business = fixture({ website: 'x.com', phone: '1', primary_action: 'website' });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-profile-subline]')).toBeNull();
    expect(container.querySelector('[data-tee-soon]')).toBeNull();
    expect(screen.queryByRole('button', { name: /read more/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Message /i })).toBeNull();
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    expect(within(hero).queryByRole('button', { name: 'Call' })).toBeNull();
    const calls = screen.getAllByRole('button', { name: /^Call/ });
    expect(calls).toHaveLength(1);
    expect(calls[0].closest('[data-club-visiting]')).not.toBeNull();
    expect(container.querySelector('[data-club-about]')!.textContent).toBe('A long bio about the inn.');
    expect(container.querySelector('[data-club-place]')!.textContent).toBe('Hotel · London');
  });
```

## Case 2. `src/test/cb112BusinessHero.test.tsx` — CB112 category word and place line neither word nor place renders no line

The exact approved proposal is applied: Assert the non-club hero exists and its kicker has no content when both category word and place are absent; stop targeting data-club-hero/data-club-place.

Old assertion block (verbatim):

```tsx
  it('neither word nor place renders no line', async () => {
    state.business = fixture({ category: 'Other', city: null, country: null });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-club-place]')).toBeNull();
  });
```

## Case 3. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules hotel with a booking link: Book a stay with arrow opens it

The exact approved proposal is applied: Target data-biz110-hero and data-biz110-action="business"; assert the ↗ glyph rather than the old data-arrow marker. Use a signed-in viewer for the existing external-action assertion, and retain a separate signed-out sign-in check.

Old assertion block (verbatim):

```tsx
  it('hotel with a booking link: Book a stay with arrow opens it', async () => {
    state.business = fixture({ booking_url: 'https://stay.example' });
    const { container } = renderPage();
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    const btn = within(hero).getByRole('button', { name: 'Book a stay' });
    expect(btn.querySelector('[data-arrow]')).not.toBeNull();
    fireEvent.click(btn);
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example');
    expect(container.querySelector('[data-soon-tag]')).toBeNull();
  });
```

## Case 4. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules academy without a link: Book a lesson + Soon toasts

The exact approved proposal is applied: Target the new hero/business action; replace the removed Soon tag assertion with absence of ↗. Use a signed-in fixture to retain the same lesson-coming-soon toast assertion.

Old assertion block (verbatim):

```tsx
  it('academy without a link: Book a lesson + Soon toasts', async () => {
    state.business = fixture({ category: 'Golf Academy' });
    const { container } = renderPage();
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    const btn = within(hero).getByRole('button', { name: /Book a lesson/ });
    expect(btn.querySelector('[data-soon-tag]')).not.toBeNull();
    fireEvent.click(btn);
    expect(toast).toHaveBeenCalledWith('Lesson booking is coming soon.');
    expect(openExternalUrl).not.toHaveBeenCalled();
  });
```

## Case 5. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules brand with primary website: Website + arrow; none renders no second pill

The exact approved proposal is applied: Target the new hero, business action and ↗ glyph; retain the absence check when no business action is available.

Old assertion block (verbatim):

```tsx
  it('brand with primary website: Website + arrow; none renders no second pill', async () => {
    state.business = fixture({ category: 'Brand / Manufacturer', website: 'brand.com', primary_action: 'website' });
    const r = renderPage();
    const hero = r.container.querySelector<HTMLElement>('[data-club-hero]');
    if (!hero) throw new Error('Missing hero');
    const btn = within(hero).getByRole('button', { name: 'Website' });
    expect(btn.querySelector('[data-arrow]')).not.toBeNull();
    r.unmount();
    state.business = fixture({ category: 'Creator' });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-second-pill]')).toBeNull();
  });
```

## Case 6. `src/test/cb112BusinessHero.test.tsx` — CB112 team row Insights white with Post and Edit; no Follow, Message or Your courses

The exact approved proposal is applied: Assert the team action order Insights/Post/Edit/More, pf98 solid Insights, text Post/Edit cells, no Follow/business action/Message and unchanged Insights navigation.

Old assertion block (verbatim):

```tsx
  it('Insights white with Post and Edit; no Follow, Message or Your courses', async () => {
    state.membership = { role: 'owner', canViewInsights: true, canManage: true };
    state.business = fixture();
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-actions="team"]')).not.toBeNull());
    const ins = container.querySelector('[data-insights-pill]') as HTMLElement;
    expect(ins.style.background).toBe('rgb(248, 250, 252)');
    const row = Array.from(container.querySelectorAll('[data-club-actions] button'));
    expect(row).toHaveLength(3);
    expect(row[0]).toBe(ins);
    expect(row[1].querySelector('svg.lucide-plus')).not.toBeNull();
    expect(row[2].querySelector('svg.lucide-pencil')).not.toBeNull();
    expect(row.some((b) => /Your courses|Follow/.test(b.textContent || ''))).toBe(false);
    expect(container.querySelector('[data-club-actions] svg.lucide-message-circle')).toBeNull();
    fireEvent.click(ins);
    await waitFor(() => expect(container.querySelector('[data-loc="/business/b1/insights"]')).not.toBeNull());
  });
```

## Case 7. `src/test/cb112BusinessHero.test.tsx` — CB112 team row an editor without insights sees the Post and Edit circles alone

The exact approved proposal is applied: Assert Post/Edit/More text cells, no Insights/Follow/business action; retire the two-circle/icon-only expectation.

Old assertion block (verbatim):

```tsx
  it('an editor without insights sees the Post and Edit circles alone', async () => {
    state.membership = { role: 'editor', canViewInsights: false, canManage: false };
    state.business = fixture();
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-actions="team"]')).not.toBeNull());
    expect(container.querySelector('[data-insights-pill]')).toBeNull();
    const row = Array.from(container.querySelectorAll('[data-club-actions] button'));
    expect(row).toHaveLength(2);
    expect(row[0].querySelector('svg.lucide-plus')).not.toBeNull();
    expect(row[1].querySelector('svg.lucide-pencil')).not.toBeNull();
  });
```

## Case 8. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip hotel with 6 near and 1 Top 100 still shows Followers · Posts only

The exact approved proposal is applied: Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

Old assertion block (verbatim):

```tsx
  it('hotel with 6 near and 1 Top 100 still shows Followers · Posts only', async () => {
    Object.assign(state, { business: fixture({ lat: 51.4, lng: 0.01 }), nearby: { coursesNear: 6, top100Near: 1 }, followers: 212, posts: 9 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(container)).toEqual(['followers', 'posts']);
    expect(container.querySelector('[data-cell="coursesNear"]')).toBeNull();
    expect(container.querySelector('[data-cell="followers"]')!.tagName).toBe('BUTTON');
  });
```

## Case 9. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip no pin shows Followers · Posts; zero values give no strip

The exact approved proposal is applied: Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

Old assertion block (verbatim):

```tsx
  it('no pin shows Followers · Posts; zero values give no strip', async () => {
    Object.assign(state, { business: fixture(), nearby: undefined, followers: 3, posts: 2 });
    const r = renderPage();
    await waitFor(() => expect(r.container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(r.container)).toEqual(['followers', 'posts']);
    r.unmount();
    Object.assign(state, { business: fixture({ category: 'Creator' }), followers: 0, posts: 0 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-hero]')).not.toBeNull());
    expect(container.querySelector('[data-club-strip]')).toBeNull();
  });
```

## Case 10. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip Followers tap navigates; Posts tap scrolls to From {name}

The exact approved proposal is applied: Move both taps from data-cell to data-biz110-stat; keep the exact followers route and scrollToBusinessFeed destination assertions.

Old assertion block (verbatim):

```tsx
  it('Followers tap navigates; Posts tap scrolls to From {name}', async () => {
    Object.assign(state, { business: fixture({ category: 'Creator' }), followers: 3, posts: 2 });
    const r = renderPage();
    await waitFor(() => expect(r.container.querySelector('[data-club-feed]')).not.toBeNull());
    expect(r.container.querySelector('[data-business-tabs]')).toBeNull();
    Element.prototype.scrollTo = vi.fn() as never;
    const spy = vi.spyOn(document, 'querySelector');
    fireEvent.click(r.container.querySelector('[data-cell="posts"]')!);
    expect(spy).toHaveBeenCalledWith('[data-club-feed]');
    spy.mockRestore();
    fireEvent.click(r.container.querySelector('[data-cell="followers"]')!);
    await waitFor(() => expect(r.container.querySelector('[data-loc="/business/fairway/followers"]')).not.toBeNull());
  });
```

## Case 11. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement Follow + Message with no second pill puts 1–2 figures beside, inside the action row

The exact approved proposal is applied: Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

Old assertion block (verbatim):

```tsx
  it('Follow + Message with no second pill puts 1–2 figures beside, inside the action row', async () => {
    Object.assign(state, { business: fixture({ category: 'Creator' }), followers: 48, posts: 7 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    const s = strip(container)!;
    expect(s.getAttribute('data-strip-placement')).toBe('beside');
    expect(s.closest('[data-club-actions]')).not.toBeNull();
    expect(s.style.marginLeft).toBe('auto');
    expect(s.style.gap).toBe('14px');
  });
```

## Case 12. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement a second pill puts the figures underneath

The exact approved proposal is applied: Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

Old assertion block (verbatim):

```tsx
  it('a second pill puts the figures underneath', async () => {
    Object.assign(state, { business: fixture({ booking_url: 'https://stay.example' }), followers: 2, posts: 5 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-second-pill]')).not.toBeNull());
    const s = strip(container)!;
    expect(s.getAttribute('data-strip-placement')).toBe('below');
    expect(s.closest('[data-club-actions]')).toBeNull();
    expect(s.style.gap).toBe('28px');
    expect(s.style.margin).toBe('16px 20px 0px');
  });
```

## Case 13. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement the coach strip caps at three keys, below

The exact approved proposal is applied: Replace the strip expectation with the three tiles Golfers/Avg change/Posts, plus followers-only social line; retain both coaching scroll targets.

Old assertion block (verbatim):

```tsx
  it('the coach strip caps at three keys, below', async () => {
    Object.assign(coachState, { data: { coached: 12, n: 12, avg_change: -2.4 }, isSuccess: true, isError: false });
    Object.assign(state, { business: fixture({ category: 'Coach / Instructor' }), followers: 3, posts: 2 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(container)).toEqual(['coached', 'avgChange', 'followers']);
    expect(strip(container)!.getAttribute('data-strip-placement')).toBe('below');
  });
```

Follow-up ruling (10:39 UTC, 6 December 2026): Ben approved correcting only the spied selector in the authorised case-13 rewrite because canonical `scrollToCoachResults` queries `[data-coach-results]`. Both clicks, the expected two calls, the case name and all 38 cases are retained; no APP change is authorised or made.

Superseded assertion from the first authorised rewrite (verbatim):

```tsx
    expect(spy.mock.calls.filter(([selector]) => selector === '[data-coaching]')).toHaveLength(2);
```

Approved replacement (verbatim):

```tsx
    expect(spy.mock.calls.filter(([selector]) => selector === '[data-coach-results]')).toHaveLength(2);
```

## Case 14. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement coach results without avg change show followers and posts, below

The exact approved proposal is applied: Assert no coaching tiles for coached=0 and the followers/posts social line; retire the old below-strip placement check.

Old assertion block (verbatim):

```tsx
  it('coach results without avg change show followers and posts, below', async () => {
    Object.assign(coachState, { data: { coached: 0, n: 0, avg_change: null }, isSuccess: true, isError: false });
    Object.assign(state, { business: fixture({ category: 'Coach / Instructor' }), followers: 5, posts: 3 });
    const { container } = renderPage();
    await waitFor(() => expect(container.querySelector('[data-club-strip]')).not.toBeNull());
    expect(cellKeys(container)).toEqual(['followers', 'posts']);
    expect(strip(container)!.getAttribute('data-strip-placement')).toBe('below');
  });
```

## Case 15. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states A: nearby played with faces (up to three)

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('A: nearby played with faces (up to three)', async () => {
    nearby6(); golfers(4);
    db.batch = [{ course_id: 'c0', your_rounds: 3, your_best: 78 }, { course_id: 'c1', your_rounds: 0, your_best: null }];
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).not.toBeNull();
    expect(container.querySelectorAll('[data-face]')).toHaveLength(3);
    expect(db.calls.filter(([n]) => n === 'get_course_stats_batch')).toEqual([['get_course_stats_batch', { p_course_ids: ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'] }]]);
    expect((card(container)!.querySelector('.club-you-kicker') as HTMLElement).style.textOverflow).toBe('ellipsis');
  });
```

## Case 16. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states B: nothing played but followed golfers → card, no second sentence

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('B: nothing played but followed golfers → card, no second sentence', async () => {
    nearby6(); golfers(1);
    db.batch = [{ course_id: 'c0', your_rounds: 0, your_best: null }];
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).toBeNull();
    expect(container.querySelectorAll('[data-face]')).toHaveLength(1);
  });
```

## Case 17. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: other category, F ≥ 3 with average and faces row

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('C: other category, F ≥ 3 with average and faces row', async () => {
    golfers(3); db.hcp = [{ user_id: 'g0', handicap_index: 10 }, { user_id: 'g1', handicap_index: 12 }, { user_id: 'g2', handicap_index: 14 }];
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).not.toBeNull();
    expect(container.querySelector('[data-club-you-faces]')).not.toBeNull();
    expect(db.calls.some(([n]) => n === 'get_nearby_courses')).toBe(false);
  });
```

## Case 18. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: average hidden with only two handicaps

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('C: average hidden with only two handicaps', async () => {
    golfers(3); db.hcp = [{ user_id: 'g0', handicap_index: 10 }, { user_id: 'g1', handicap_index: 12 }];
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(card(container)!.querySelector('[data-club-you-body]')).toBeNull();
  });
```

## Case 19. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states D: F = 1 or 2 → title only, no faces row

Section 3 now draws golfer rows at F=1 or 2, with indexes only when returned; renamed to "D: F = 1 or 2 → golfer rows, index only when returned".

Old assertion block (verbatim):

```tsx
  it('D: F = 1 or 2 → title only, no faces row', async () => {
    golfers(2);
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(container.querySelector('[data-club-you-faces]')).toBeNull();
  });
```

## Case 20. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states a failed batch drops the nearby sentences and keeps the faces logic

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('a failed batch drops the nearby sentences and keeps the faces logic', async () => {
    nearby6(); golfers(1); db.batchError = { message: 'down' };
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(container.querySelector('[data-club-you-faces]')).toBeNull();
  });
```

## Case 21. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the circle read uses fetchCircleIds, then personal follows of this business

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('the circle read uses fetchCircleIds, then personal follows of this business', async () => {
    golfers(1);
    const { container } = mount(brand);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(fetchCircleIds).toHaveBeenCalledWith('me');
    expect(db.followFilters).toEqual(expect.arrayContaining([
      ['following_actor_type', 'business'], ['following_actor_id', 'b2'], ['follower_actor_type', 'personal'], ['follower_actor_id', ['g0']],
    ]));
  });
```

## Case 22. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the nearby read shares the hero key

The exact approved proposal is applied: Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

Old assertion block (verbatim):

```tsx
  it('the nearby read shares the hero key', async () => {
    nearby6(); golfers(1); db.batch = [];
    const { container } = mount(hotel);
    await waitFor(() => expect(card(container)).not.toBeNull());
    expect(qc.getQueryData([...nearbyCountsKey(51.4, 0.01)])).toMatchObject({ coursesNear: 6 });
    expect(db.calls.filter(([n]) => n === 'get_nearby_courses')).toHaveLength(1);
  });
```

## Case 23. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet first four nearest first; All row above 4 with N matching the hero; sheet lists all; row opens course

Section 4 shows three nearest rows; renamed to "first three nearest first; All row above 3 with N matching the hero; sheet lists all; row opens course"; count/sheet/route checks retained.

Old assertion block (verbatim):

```tsx
  it('first four nearest first; All row above 4 with N matching the hero; sheet lists all; row opens course', async () => {
    nearbyN(6);
    const { container } = mount(hotel);
    await waitFor(() => expect(card()).not.toBeNull());
    expect(Array.from(card()!.querySelectorAll('[data-nearby-row]')).map((e) => e.getAttribute('data-nearby-row'))).toEqual(['c0', 'c1', 'c2', 'c3']);
    const all = card()!.querySelector('[data-nearby-all]')!;
    expect(all.getAttribute('data-nearby-all')).toBe(container.querySelector('[data-hero-n]')!.textContent);
    expect(container.querySelector('[data-hero-n]')!.textContent).toBe('6');
    fireEvent.click(all);
    await waitFor(() => expect(document.querySelector('[data-nearby-sheet]')).not.toBeNull());
    const sheetRows = document.querySelectorAll('[data-nearby-sheet] [data-nearby-row]');
    expect(sheetRows).toHaveLength(6);
    fireEvent.click(sheetRows[5]);
    await waitFor(() => expect(container.querySelector('[data-loc]')!.textContent).toBe('/courses/c5'));
  });
```

## Case 24. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet no All row at exactly 4

Section 4 shows All above three; renamed to "All row present at exactly 4", with the exactly-three no-All boundary added only to businessProfile110.

Old assertion block (verbatim):

```tsx
  it('no All row at exactly 4', async () => {
    nearbyN(4);
    mount(hotel);
    await waitFor(() => expect(card()).not.toBeNull());
    expect(card()!.querySelector('[data-nearby-all]')).toBeNull();
  });
```

## Case 25. `src/test/cb114BusinessNearby.test.tsx` — CB114 rating column and Top 100 chip rating with review_count ≥ 1 in INK, absent at 0

The exact approved proposal is applied: Keep rating value 8.2 and absent-at-zero assertions; replace the raw inline rgb assertion with the semantic biz110 ink token/CSS ownership check.

Old assertion block (verbatim):

```tsx
  it('rating with review_count ≥ 1 in INK, absent at 0', async () => {
    nearbyN(2);
    mount(hotel);
    await waitFor(() => expect(card()).not.toBeNull());
    const rows = card()!.querySelectorAll('[data-nearby-row]');
    const v = rows[0].querySelector('[data-nearby-rating-value]') as HTMLElement;
    expect(v.textContent).toBe('8.2');
    expect(v.style.color.replace(/\s/g, '')).toBe('rgb(248,250,252)');
    expect(rows[1].querySelector('[data-nearby-rating]')).toBeNull();
  });
```

## Case 26. `src/test/cb114BusinessNearby.test.tsx` — CB114 shared reads BusinessYouCard's output is unchanged (no nearby card markup inside it)

The exact approved proposal is applied: Replace .club-you-title with the new Head86 title selector; retain the absence of data-nearby-row inside the You section.

Old assertion block (verbatim):

```tsx
  it("BusinessYouCard's output is unchanged (no nearby card markup inside it)", async () => {
    nearbyN(2);
    db.batch = [{ course_id: 'c0', your_rounds: 3, your_best: 78, rounds_tracked: 5, avg_over_par: 2 }];
    mount(hotel, { withYou: true });
    await waitFor(() => expect(document.querySelector('[data-business-you]')).not.toBeNull());
    const you = document.querySelector('[data-business-you]')!;
    expect(you.querySelector('[data-nearby-row]')).toBeNull();
    expect(you.querySelector('.club-you-title')).not.toBeNull();
  });
```

## Case 27. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix count shown only when handicap_count is non-null

The exact approved proposal is applied: Replace the removed caps data-followers-count expectation with the public-handicap count in the Head86 lead when the mix is shown, and the courses-only lead when it is not.

Old assertion block (verbatim):

```tsx
  it('count shown only when handicap_count is non-null', async () => {
    db.result = stateA(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    expect(card()!.querySelector('[data-followers-count]')).not.toBeNull();
    cleanup(); db.result = stateC(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    expect(card()!.querySelector('[data-followers-count]')).toBeNull();
  });
```

## Case 28. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix five bands in order; 3/11 is 27% and fill width is count ÷ total

Section 5 makes the bar denominator the largest band; renamed to "five bands in order; 3/11 is 27% and fill width is count ÷ largest band"; 27% and order retained.

Old assertion block (verbatim):

```tsx
  it('five bands in order; 3/11 is 27% and fill width is count ÷ total', async () => {
    db.result = stateA(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const rows = Array.from(card()!.querySelectorAll('[data-band]'));
    expect(rows.map((r) => r.getAttribute('data-band'))).toEqual(['under5', 'b5', 'b10', 'b15', 'b20']);
    const b10 = rows[2];
    expect(b10.querySelector('[data-band-value]')!.textContent).toBe('27%');
    expect((b10.querySelector('[data-band-fill]') as HTMLElement).style.width).toBe(`${(3 / 11) * 100}%`);
    expect(bandPct(3, 11)).toBe(27);
  });
```

## Case 29. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot first-row meta differs from later rows; rows navigate

Section 5 gives every course the same rounds column; renamed to "every row has a rounds figure without name subline or chevron; rows navigate"; concrete 41/12 and course navigation retained.

Old assertion block (verbatim):

```tsx
  it('first-row meta differs from later rows; rows navigate', async () => {
    db.result = stateA(); const { container } = mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const metas = Array.from(card()!.querySelectorAll('[data-followers-meta]')).map((e) => e.textContent);
    expect(metas[0]).not.toBe(metas[1]);
    expect(metas[0]!.length).toBeGreaterThan(metas[1]!.length);
    fireEvent.click(card()!.querySelectorAll('[data-followers-course]')[1]);
    await waitFor(() => expect(container.querySelector('[data-loc]')!.textContent).toBe('/courses/c2'));
  });
```

## Case 30. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot foot copy has two forms

The exact approved proposal is applied: Replace the removed mix-only footer expectation with the public-handicap lead and no course card; test the two specified footer forms on mix+courses and courses-only states.

Old assertion block (verbatim):

```tsx
  it('foot copy has two forms', async () => {
    db.result = stateA(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const withCourses = card()!.querySelector('[data-followers-foot]')!.textContent;
    cleanup(); db.result = stateB(); mount();
    await waitFor(() => expect(card()).not.toBeNull());
    const mixOnly = card()!.querySelector('[data-followers-foot]')!.textContent;
    expect(withCourses).not.toBe(mixOnly);
    expect(withCourses!.startsWith(mixOnly!)).toBe(true);
  });
```

## Case 31. `src/test/cb117BusinessMentions.test.tsx` — CB117 business mentions omits zero visible count while retaining hidden team rows

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('omits zero visible count while retaining hidden team rows', async () => { f.payload = { count: 0, posts: [{ ...post, hidden: true }] }; mount({ canManage: true }); await waitFor(() => node('[data-business-mentions]')); expect(document.querySelector('[data-mentions-count]')).toBeNull(); expect(node('[data-mention-post]')).toHaveAttribute('data-hidden', 'true'); });
```

## Case 32. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting address location offers Directions and Visiting

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['address', 'poi', 'postcode'] as const)('%s location offers Directions and Visiting', precision => {
    card({ location: 'Garden Road', location_precision: precision, address_label: 'Garden Road, Bromley, BR1' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe('Garden Road, Bromley, BR1');
    fireEvent.click(row('directions'));
    expect(trackBusinessAction).toHaveBeenCalledWith('b1', 'directions', 'u1');
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=Garden%20Road', 'external');
  });
```

## Case 33. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting poi location offers Directions and Visiting

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['address', 'poi', 'postcode'] as const)('%s location offers Directions and Visiting', precision => {
    card({ location: 'Garden Road', location_precision: precision, address_label: 'Garden Road, Bromley, BR1' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe('Garden Road, Bromley, BR1');
    fireEvent.click(row('directions'));
    expect(trackBusinessAction).toHaveBeenCalledWith('b1', 'directions', 'u1');
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=Garden%20Road', 'external');
  });
```

## Case 34. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting postcode location offers Directions and Visiting

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['address', 'poi', 'postcode'] as const)('%s location offers Directions and Visiting', precision => {
    card({ location: 'Garden Road', location_precision: precision, address_label: 'Garden Road, Bromley, BR1' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe('Garden Road, Bromley, BR1');
    fireEvent.click(row('directions'));
    expect(trackBusinessAction).toHaveBeenCalledWith('b1', 'directions', 'u1');
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=Garden%20Road', 'external');
  });
```

## Case 35. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting pin uses Bromley and ignores the address label

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep all place, omitted coarse address and maps URL assertions; only the heading selector changes. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('pin uses Bromley and ignores the address label', () => {
    card({ lat: 0, lng: 1, location_precision: 'pin', city: 'Bromley', address_label: 'Coarse address' });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(title('directions')).toBe(en.business.visiting.directions);
    expect(sub('directions')).toBe('Bromley');
    fireEvent.click(row('directions'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://www.google.com/maps/search/?api=1&query=0,1', 'external');
  });
```

## Case 36. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting precise location without address uses place and omits empty subtitle

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('precise location without address uses place and omits empty subtitle', () => {
    const r = card({ lat: 1, lng: 2, location_precision: 'address', region: 'Kent' });
    expect(sub('directions')).toBe('Kent');
    r.rerender(<ClubVisiting nonClub business={fixture({ lat: 1, lng: 2, location_precision: 'pin' })} />);
    expect(row('directions').querySelector('i')).toBeNull();
  });
```

## Case 37. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse city location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 38. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse region location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 39. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse country location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 40. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse null location never offers Directions despite coordinates

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it.each(['city','region','country',null] as const)('coarse %s location never offers Directions despite coordinates', location_precision => {
    card({ location: 'London', lat: 1, lng: 2, location_precision, website: 'clbhouz.co.uk' });
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(kicker()).toBe(en.business.visiting.contact);
  });
```

## Case 41. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting hours create Visiting and expand the same seven-day week

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Target the Head86 kicker and the new week presentation; preserve aria-expanded and all seven days. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('hours create Visiting and expand the same seven-day week', () => {
    const { container } = card({ show_opening_hours: true, opening_hours: { Mon: entry } });
    expect(kicker()).toBe(en.business.visiting.visiting);
    expect(row('hours')).toHaveAttribute('aria-expanded','false');
    fireEvent.click(row('hours'));
    expect(container.querySelectorAll('[data-day]')).toHaveLength(7);
    fireEvent.click(row('hours'));
    expect(container.querySelector('.club-visiting-week')).toBeNull();
  });
```

## Case 42. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting clbhouz city-only Contact retains website email public team and five socials

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old card kicker/social classes with Head86/biz110-socials while preserving five circles, website, email, no Directions and team row. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('clbhouz city-only Contact retains website email public team and five socials', () => {
    render(<ClubVisiting nonClub business={fixture({ club_id: null, name: 'clbhouz', city: 'London', country: 'United Kingdom', location: 'London', location_precision: 'city', website: 'clbhouz.co.uk', email: 'support@clbhouz.co.uk', social_links: { instagram: '@clbhouz', twitter: '@clbhouz', facebook: 'clbhouz', tiktok: '@clbhouz', youtube: 'clbhouz' } })} publicTeamCount={2} />);
    expect(kicker()).toBe(en.business.visiting.contact);
    expect(document.querySelector('[data-visiting-row="directions"]')).toBeNull();
    expect(sub('website')).toBe('clbhouz.co.uk');
    expect(sub('email')).toBe('support@clbhouz.co.uk');
    expect(document.querySelectorAll('.club-visiting-socials button')).toHaveLength(5);
    expect(row('team')).toBeTruthy();
  });
```

## Case 43. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Hotel / Accommodation booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 44. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Resort booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 45. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Restaurant / Cafe booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 46. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Bar / Pub booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 47. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 48. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 49. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 50. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer booking reuses hero rule and opens tracked normalized link

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s booking reuses hero rule and opens tracked normalized link', category => {
    card({ category, booking_url: 'stay.example/path/' });
    expect(title('book')).toBe(businessSecondPill({ category, booking_url: 'stay.example/path/' }, (key, fallback) => fallback)?.label);
    expect(sub('book')).toBe('stay.example/path');
    expect(row('book').querySelector('.lucide-arrow-up-right')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','website','u1');
  });
```

## Case 51. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy without link offers Soon and the hero toast

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Driving Range'])('%s without link offers Soon and the hero toast', category => {
    card({ category });
    const expected = businessSecondPill({ category }, (key, fallback) => fallback);
    expect(title('book')).toBe(expected?.label);
    expect(row('book').querySelector('.club-visiting-tag')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(toast).toHaveBeenCalledWith(expected?.soonToast);
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(trackBusinessAction).not.toHaveBeenCalled();
  });
```

## Case 52. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor without link offers Soon and the hero toast

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Driving Range'])('%s without link offers Soon and the hero toast', category => {
    card({ category });
    const expected = businessSecondPill({ category }, (key, fallback) => fallback);
    expect(title('book')).toBe(expected?.label);
    expect(row('book').querySelector('.club-visiting-tag')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(toast).toHaveBeenCalledWith(expected?.soonToast);
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(trackBusinessAction).not.toHaveBeenCalled();
  });
```

## Case 53. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range without link offers Soon and the hero toast

Section 6 removes the duplicate booking row; this same case is renamed to "{category} has no booking row in Visiting (the hero owns it)". Hero normalized-link, tracking and Soon coverage moves to businessProfile110, without changing this file’s case count.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Driving Range'])('%s without link offers Soon and the hero toast', category => {
    card({ category });
    const expected = businessSecondPill({ category }, (key, fallback) => fallback);
    expect(title('book')).toBe(expected?.label);
    expect(row('book').querySelector('.club-visiting-tag')).toBeTruthy();
    fireEvent.click(row('book'));
    expect(toast).toHaveBeenCalledWith(expected?.soonToast);
    expect(openExternalUrl).not.toHaveBeenCalled();
    expect(trackBusinessAction).not.toHaveBeenCalled();
  });
```

## Case 54. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting brand without booking has no booking row

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('brand without booking has no booking row', () => {
    card({ website: 'brand.example', primary_action: 'website' });
    expect(document.querySelector('[data-visiting-row="book"]')).toBeNull();
  });
```

## Case 55. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Call and Email invoke existing handlers with non-club titles

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('Call and Email invoke existing handlers with non-club titles', () => {
    const location = { href: '' } as Location;
    const spy = vi.spyOn(window, 'location', 'get').mockReturnValue(location);
    card({ phone: '02000000000', email: 'help@example.com' });
    expect(title('phone')).toBe(en.business.visiting.call);
    expect(title('email')).toBe(en.business.visiting.email);
    fireEvent.click(row('phone')); expect(location.href).toBe('tel:02000000000');
    expect(trackBusinessAction).toHaveBeenCalledWith('b1','call','u1');
    vi.mocked(trackBusinessAction).mockClear();
    fireEvent.click(row('email')); expect(location.href).toBe('mailto:help@example.com');
    expect(trackBusinessAction).not.toHaveBeenCalled(); spy.mockRestore();
  });
```

## Case 56. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy team row opens the existing team sheet with matching title

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Brand / Manufacturer'])('%s team row opens the existing team sheet with matching title', category => {
    render(<ClubVisiting nonClub business={fixture({ category })} publicTeamCount={2} />);
    const coach = category !== 'Brand / Manufacturer';
    expect(title('team')).toBe(coach ? en.business.visiting.meetCoaches : en.business.visiting.meetTeam);
    fireEvent.click(row('team'));
    expect(document.querySelector('#club-team-sheet-title')?.textContent).toBe(coach ? en.business.visiting.coaches : en.business.visiting.team);
  });
```

## Case 57. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor team row opens the existing team sheet with matching title

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Brand / Manufacturer'])('%s team row opens the existing team sheet with matching title', category => {
    render(<ClubVisiting nonClub business={fixture({ category })} publicTeamCount={2} />);
    const coach = category !== 'Brand / Manufacturer';
    expect(title('team')).toBe(coach ? en.business.visiting.meetCoaches : en.business.visiting.meetTeam);
    fireEvent.click(row('team'));
    expect(document.querySelector('#club-team-sheet-title')?.textContent).toBe(coach ? en.business.visiting.coaches : en.business.visiting.team);
  });
```

## Case 58. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer team row opens the existing team sheet with matching title

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it.each(['Golf Academy','Coach / Instructor','Brand / Manufacturer'])('%s team row opens the existing team sheet with matching title', category => {
    render(<ClubVisiting nonClub business={fixture({ category })} publicTeamCount={2} />);
    const coach = category !== 'Brand / Manufacturer';
    expect(title('team')).toBe(coach ? en.business.visiting.meetCoaches : en.business.visiting.meetTeam);
    fireEvent.click(row('team'));
    expect(document.querySelector('#club-team-sheet-title')?.textContent).toBe(coach ? en.business.visiting.coaches : en.business.visiting.team);
  });
```

## Case 59. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting empty non-club card is absent

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('empty non-club card is absent', () => { card(); expect(document.querySelector('[data-club-visiting]')).toBeNull(); });
```

## Case 60. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting unusable hours and an incomplete pin cannot create a card

APP-only preservation or Router isolation; the existing case and its assertions remain unchanged.

Old assertion block (verbatim):

```tsx
  it('unusable hours and an incomplete pin cannot create a card', () => {
    card({ lat: 1, location_precision: 'pin', opening_hours: { Mon: entry }, show_opening_hours: false });
    expect(document.querySelector('[data-club-visiting]')).toBeNull();
  });
```

## Case 61. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting amenities alone retain a Contact card in stored order

The exact approved proposal is applied: The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old kicker/amenity classes with Head86/biz110-amenities; keep stored chip order. These failures mask the listed obsolete layout assertions; no rerun has been performed.

Old assertion block (verbatim):

```tsx
  it('amenities alone retain a Contact card in stored order', () => {
    card({ amenities: ['Parking', 'Restaurant'] });
    expect(kicker()).toBe(en.business.visiting.contact);
    expect(Array.from(document.querySelectorAll('.club-visiting-amenities span'), n => n.textContent)).toEqual(['Parking','Restaurant']);
  });
```

## Case 62. `src/test/cb118BusinessVisiting.test.tsx` — CB118.1 club courses loading identity club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections

Explicit section-9 exception changes only .clb-shimmer-dark to data-business-profile-skeleton; aria-hidden and every absence assertion retained.

Old assertion block (verbatim):

```tsx
  it('club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections', () => {
    delayedCourses(); const { container, client } = mount();
    expect(client.getQueryState(['business-club-courses','c1'])?.status).toBe('pending');
    expect(container.firstElementChild).toHaveAttribute('aria-hidden','true');
    expect(container.querySelector('.clb-shimmer-dark')).not.toBeNull();
    expect(container.querySelector('[data-page-root]')).toBeNull();
    expect(container.querySelector('[data-club-visiting]')).toBeNull();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(container.querySelector('[data-business-nearby], [data-business-mentions], [data-about-content], [data-posts-content]')).toBeNull();
  });
```

## Case 63. `src/test/cb119BusinessPosts.test.tsx` — CB119 non-club page hero Posts figure scrolls to the section

The exact approved proposal is applied: Change the hero Posts tap selector from data-cell="posts" to data-biz110-stat="posts"; retain the exact scrollToBusinessFeed destination assertion.

Old assertion block (verbatim):

```tsx
  it('hero Posts figure scrolls to the section', async () => {
    postsCount = 3;
    const { container } = nonClub({ category: 'Creator' });
    await waitFor(() => expect(container.querySelector('[data-cell="posts"]')).not.toBeNull());
    const spy = vi.spyOn(document, 'querySelector');
    fireEvent.click(container.querySelector('[data-cell="posts"]')!);
    expect(spy).toHaveBeenCalledWith('[data-club-feed]');
  });
```


## Authorised cb107 non-club integration case (22 cases retained)

Case: `a non-club adds Visiting contacts with no tabs; From {name} follows Visiting`.

Old lookup and click (verbatim):
```tsx
    const hero = container.querySelector<HTMLElement>('[data-club-hero]');
    fireEvent.click(within(hero).getByRole('button', { name: 'Book' }));
```
Only those two selectors changed to `[data-biz110-hero]` and `[data-biz110-action="business"]`, because Brief 110 replaces the non-club hero. Every other assertion, the case name and all 22 cases remain; passed 22/22, evidence `f48f08ff42`. No APP change.

## Shard 3 ruling — 6 December 2026, 12:01 UTC

**Correction 2 rejected; no app or colour change.** Shared Head86 `.ov48-kicker` remains `color:var(--ov48-soft)` with `rgba(248,250,252,.7)`, matching the tour overview, golfer profile, handicap tab and mock110. No business colour override was added. Shards 1 and 2 stand because the app is unchanged.

### Correction 1 — `src/test/brief18EyebrowInk.test.tsx` (1 case before / 1 after)

Case name unchanged: `every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`.

Old assertion (verbatim):
```tsx
  expect(sites).toHaveLength(101);
```
Old fixture entries (verbatim):
```json
  {
    "file": "src/components/business/BusinessFollowersCard.tsx",
    "key": "business.followers.kicker"
  },
  {
    "file": "src/components/business/BusinessNearbyCourses.tsx",
    "key": "business.nearby.kicker"
  },
```
Only those two entries removed; length becomes 99 with a one-line Brief 110/Head86 comment. Reason: sections 5 and 4 no longer own eyebrow declarations; shared Head86 colour is outside this inventory. Every remaining site, exactly-once/resolved-colour checks and `rgb(248, 250, 252)` assertion is unchanged. Inventory delta −2 is not a test-count delta.

### Correction 3 — `src/test/businessHeadingCanon.test.tsx` (11 cases before / 11 after)

Old name: `a remaining card eyebrow (followers) takes SECTION_EYEBROW at 11px / 0.16em`.
New name: `the followers kicker uses shared Head86 at 11px / 700 / 0.16em`.

Old assertion (verbatim):
```tsx
    expect(read('src/components/business/BusinessFollowersCard.tsx')).toMatch(/<span style=\{\{ \.\.\.SECTION_EYEBROW, color: T\.ink \}\}>/);
```
Replaced only that obsolete inline-span assertion with the actual Followers Head86 kicker use and `.ov48-kicker` CSS ownership assertions for 11px / 700 / .16em. Reason: section 5 now uses the shared heading rather than a locally styled span. The `[11, '0.16em']` token assertion and every other case/assertion remain unchanged. No cases deleted; one case renamed; aggregate test-count delta zero.


## Shard 4 unexpected stop — no new authorisation or edit

`src/test/brief53VerifiedTick.test.tsx:120:17`, case `no account-name file imports a local outline verification icon`, failed `expect(bad).toEqual([]);` because the scan returned `["src/components/business/ClubVisiting.tsx"]`. Brief 110 section 6 explicitly specifies the BadgeCheck action icon in BusinessVerifiedRow. Proposed narrowly scoped action-use exception is NOT applied; exact error and proposal are in `shard-4-stop.md`. This file retains 34 cases before/after; no existing test changed in this continuation.

---

# Historical report archive (superseded)

All stop/proposed/pending statements below are historical. The current status above rejects the old colour proposal and records the resolved shard-three stop plus the new shard-four failure.

# Brief 110 — current report: stopped at full-suite shard 3

**The app and focused verification are complete; full-suite verification is NOT complete.** Two unexpected failures require Ben's ruling. No failed test was edited or rerun; shard 4 did not run. Nothing published or deployed; no SQL or migration, no feed_config change, no buttonBaseClassGuard KNOWN additions.

## Results and exact commands

Baseline: **12,055 tests / 1,058 files**, latest committed full run in Brief 109 (`d56659bfa3`). No intervening full-run baseline was adopted.

Every focused file ran individually with `bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/<file>.json`. Latest passing evidence covers **781/781 tests in 43 distinct files**; `focused-summary.csv` names each file. This total excludes superseded failed attempts, which remain archived.

Full commands: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/full-suite/shard-N.json` (N = 1, 2, 3).

| Shard | Passed | Failed | Executed | Files | Evidence commit |
|---|---:|---:|---:|---:|---|
| 1 | 2,934 | 0 | 2,934 | 265 | `c1b7440426` |
| 2 | 2,981 | 0 | 2,981 | 265 | JSON in `c1b7440426`; log in `ec3550bee2` |
| 3 | 3,100 | 2 | 3,102 | 265 | `234645b20f` |
| 4 | — | — | Not run: stop rule | — | — |

**Partial executed total: 9,015 passed / 2 failed / 9,017 executed across 795 files.** A passing full-suite after-total cannot be claimed. Expected complete scope is **12,181 / 1,059**, solely +126/+1 from `src/test/businessProfile110.test.tsx`; all executed baseline files retain their counts. `partial-per-file-reconciliation.csv` names every baseline/new file; 264 baseline files are explicitly not executed, not deleted. No existing case was deleted.

Orchestration disclosure: the earlier turn started shards in one sequential shell loop rather than one call per shard. The first two commit attempts rejected ignored logs; those logs were explicitly staged and saved above (the already-staged shard-2 JSON landed with shard 1). The outer loop alone was paused while shard 3 finished uninterrupted, then terminated before shard 4. The task's signal-15 end notice is outer-loop termination, not an interrupted shard-3 test; shard-3 JSON and its complete runner summary show both failures. No shard ran concurrently.

## Exact unexpected failures

### `src/test/brief18EyebrowInk.test.tsx` — every Part 1 eyebrow declaration computes to rgb(248, 250, 252)

```text
AssertionError: src/components/business/BusinessFollowersCard.tsx [business.followers.kicker] is found exactly once: expected +0 to be 1 // Object.is equality
    at /dev-server/src/test/brief18EyebrowInk.test.tsx:180:68
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:155:11
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:26
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1897:20
    at new Promise (<anonymous>)
    at runWithTimeout (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1863:10)
    at runTest (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1574:12)
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at runSuite (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1729:8)
    at runFiles (file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:1787:3)
```

### `src/test/businessHeadingCanon.test.tsx` — Brief 12 close-out a remaining card eyebrow (followers) takes SECTION_EYEBROW at 11px / 0.16em

```text
AssertionError: expected '/**\n * CB115 — "Their followers" for…' to match /<span style=\{\{ \.\.\.SECTION_EYEBRO…/
    at /dev-server/src/test/businessHeadingCanon.test.tsx:78:71
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at file:///dev-server/node_modules/@vitest/runner/dist/chunk-hooks.js:752:20
```

## Proposed corrections — NOT applied

1. `brief18EyebrowInk.test.tsx:180:68`: section 5 now uses `<Head86 kicker={t('business.followers.kicker', ...)} ... />`, so the fixture's old local inline-colour locator finds zero declarations. Section 4's Nearby entry uses the same moved ownership and should be covered in the same narrowly authorised locator update, not removed. Proposed test/fixture update: retain the 101-site inventory, the exactly-one/resolved-colour checks and the `rgb(248, 250, 252)` assertion, but explicitly follow these two Head86 consumers to their real scoped `.ov48-kicker` CSS. No other site or assertion change.
2. Source tracing also shows the shared `.ov48-kicker` currently inherits `--ov48-soft: rgba(248,250,252,.7)`; the non-club scope supplies no colour override. Proposed APP-only correction: set `.biz110-section .ov48-kicker` to the existing `--biz110-ink` token (opaque #F8FAFC), scoped only to Brief 110 sections. This preserves the standing ink rule without restoring the obsolete inline span or changing club/shared headings. No colour fix has been applied after the stop.
3. `businessHeadingCanon.test.tsx:78:71`: section 5 intentionally replaces the inline `<span style={{ ...SECTION_EYEBROW, color: T.ink }}>` with Head86. Proposed test-only change to this one case: retain its `[11, '0.16em']` token assertion, replace only the obsolete inline-span regex with assertions for the actual Head86 use and canonical kicker 11px/700/.16em ownership; name the case for the shared heading. All 11 cases stay. No app restoration to the old heading.

These require an explicit ruling before any edit or further test run. The colour concern is source-traced, not a claimed authenticated browser measurement.

## Authorised follow-ups completed

- cb107's sole non-club case, **“a non-club adds Visiting contacts with no tabs; From {name} follows Visiting”**: old hero lookup `'[data-club-hero]'` became `'[data-biz110-hero]'`; old `fireEvent.click(within(hero).getByRole('button', { name: 'Book' }))` became a click on `'[data-biz110-action="business"]'`. Reason: Brief 110 replaced only the non-club hero. Every URL, Website, tab/About and feed-after-Visiting assertion, the name and all 22 cases remain unchanged; **22/22 pass**. Recorded in ledger and committed `f48f08ff42`.
- The cb103 fixture proposal was rejected and never applied. Its original 24 cases pass unchanged after the approved APP correction making the business's own action public; Follow and Message still require sign-in.
- `businessProfile110` remains 126/126 after moving only its business-entry sign-in assumption into the approved public-booking case. All seven ruled non-club files retain counts 38/20/19/16/22/37/16 and pass. cb117 remained APP-only, with no test edit.
- The 63-case ruling and old assertion blocks are preserved in `authorised-case-ledger.md`; the original combined 105-pass/63-fail stop, exact logs and subsequent resolved stops remain below as historical evidence, not current status.

## Added and changed files

A = added, M = modified against the baseline:

```text
M	AGENTS.md
M	roadmap.md
M	src/components/business/BusinessFollowersCard.tsx
M	src/components/business/BusinessMentionsRail.tsx
M	src/components/business/BusinessNearbyCourses.tsx
M	src/components/business/BusinessYouCard.tsx
M	src/components/business/ClubFromTheClub.tsx
M	src/components/business/ClubVisiting.tsx
M	src/components/business/businessMentions.css
A	src/components/business/hero/BusinessProfileHero.tsx
M	src/components/business/verification/evidenceLine.ts
M	src/components/business/verification/useVerificationEvidence.ts
M	src/components/posts-tab/PostsTabContent.tsx
M	src/components/profile/hero/ProfileCoverBand.tsx
A	src/components/skeletons/BusinessProfileSkeleton.tsx
M	src/index.css
A	src/lib/business/businessFormat.ts
M	src/pages/BusinessProfilePage.tsx
A	src/test/businessProfile110.test.tsx
M	src/test/cb107ClubVisiting.test.tsx
M	src/test/cb112BusinessHero.test.tsx
M	src/test/cb113BusinessYouCard.test.tsx
M	src/test/cb114BusinessNearby.test.tsx
M	src/test/cb115BusinessFollowers.test.tsx
M	src/test/cb118BusinessVisiting.test.tsx
M	src/test/cb119BusinessPosts.test.tsx
```

Existing edited test files are exactly cb107, cb112, cb113, cb114, cb115, cb118 and cb119, only under their recorded rulings. Their old assertion blocks/reasons are in the ledger; no case retired/deleted. `brief18EyebrowInk`, its fixture and `businessHeadingCanon` remain untouched.

## Preview and remaining limitations

Earlier 320×844/390×844 captures show the new loading skeleton. Fresh captures in `screenshots/final/` show the settled `/business/mastergolf` business-not-found state at both widths, no page errors and no horizontal overflow. Signed-in verification is unavailable: the session tool refuses to mint a token for this user-managed Supabase backend. Business content, the narrow Message menu, bio expansion, Follow/Message, team controls and live readback are **not verified**. No fabricated fixture is represented as real preview evidence.

Latest harness entry: **build OK, 2026-12-06 11:55:25 UTC**. No manual app build/typecheck run. Pending: the exact ruling above, failed focused files, remaining shard/full reconciliation and signed-in real-page verification. This is the current stop report, not a completion claim.

---

# Historical reports and resolved stops

The remainder is archived chronology; its pending statements are superseded by the current status above.

# Brief 110 — focused stop in cb107 club safety

**Status: incomplete, stopped immediately on the unexpected cb107 failure. No test correction, app change, rerun or further focused/shard check has been attempted for this failure.**

## Approved signed-out business-action correction

Ben rejected the proposed cb103 fixture change and ruled that Brief 110 never added a sign-in wall to the business's own action. The APP correction is applied exactly: `BusinessProfilePage.tsx` now passes `secondAction={bizSecond}` directly, removing only its `!user?.id → /auth` wrapper. Follow, hero Message and menu Message retain their `/auth` guards. Signed-out booking therefore uses the existing link, tracking and external-open behavior with the existing nullable viewer id.

The sole new-file case change is in `businessProfile110.test.tsx`, case group `page hero booking ownership`: the `'business'` entry moved out of `signed-out %s opens sign-in without sending or booking` into `signed-out business action opens booking without sign-in`. Its new assertions are `expect(openExternalUrl).toHaveBeenCalledWith('https://booking.test')` and `expect(node('[data-test-location]').textContent).not.toBe('/auth')`. The follow/message parameterized case and all other cases are unchanged; the file still has **126** cases and passes **126/126**. This replaces the old business-entry assertion that location was `/auth` and neither external opening nor tracking occurred, because Ben ruled that the business action must remain public.

The unchanged `cb103ClubHero.test.tsx` now passes **24/24**, including its original signed-out `non-club promoted book still works` assertion `expect(openExternalUrl).toHaveBeenCalledWith('https://tees.example/sundridge')`. No cb103 test change was made.

## Focused passes before this stop

Each file ran on its own with `--maxWorkers=2` and default plus JSON reporters:

- businessProfile110 **126/126**; cb103 **24/24**.
- The seven ruled non-club files: cb112 **38/38**, cb113 **20/20**, cb114 **19/19**, cb115 **16/16**, cb117 **22/22**, cb118 **37/37**, cb119 **16/16**.
- Additional club files completed before the stop: cb104 **31/31**, cb105 **13/13**, cb106 **22/22**.

## Exact cb107 stop and proposed change

Command: `bunx vitest run src/test/cb107ClubVisiting.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/cb107ClubVisiting.json`.

Result: **21 passed / 1 failed / 22 executed, one file**. These are focused counts, not a full-suite after-total.

- File and case: `src/test/cb107ClubVisiting.test.tsx:279:22` — `CB107 page integration > a non-club adds Visiting contacts with no tabs; From {name} follows Visiting`.
- Exact tool error: `Error: Missing hero`.
- Exact failed assertion setup: `const hero = container.querySelector<HTMLElement>('[data-club-hero]'); if (!hero) throw new Error('Missing hero');`.
- Brief section 1 deliberately replaces the non-club ClubProfileHero with `BusinessProfileHero`; all 21 club/contact/hours cases in this file passed unchanged. The failing case is explicitly non-club and still queries the removed `[data-club-hero]`.
- Proposed TEST-only correction, not applied and requiring Ben's ruling: in this one non-club case, change the hero selector from `[data-club-hero]` to `[data-biz110-hero]`, and change the Book click from `within(hero).getByRole('button', { name: 'Book' })` to `hero.querySelector('[data-biz110-action="business"]')`. Retain the case name, exact `https://book.example` open assertion, Visiting Website row, no hero Website button, no tabs/About, From `{name}` adjacency and all **22** cases. No APP change is proposed.

The remaining club/golfer safety files, coach108/109 and buttonBaseClassGuard have **not** run after this stop. No full-suite shard was started; there are no shard evidence commits or after-run reconciliation to claim.

## Counts

Latest committed full-suite baseline remains **12,055 tests / 1,058 files**, Brief 109 report `d56659bfa3`. No other full run has landed. The sole new file adds **126 tests / 1 file**, so projected scope remains **12,181 / 1,059**, not a verified after-total.

The earlier September and authorised cb112 case-13 corrections remain resolved as recorded below and in `authorised-case-ledger.md`. No KNOWN-list additions, SQL, migration, deployment or publish. Pending: Ben's cb107 selector ruling; then the failed file and every remaining focused file individually, four sequential JSON shards with evidence commits, per-file reconciliation and final report completion. Signed-in 320/390 full-page/action readback remains unverified.

---

# Archived initial draft and single-stop report

The material below is historical evidence from before the ruling, not current completion status.

# Brief 110 — business profile report (draft / stopped)

Draft implementation and single-stop report commit: `4fbd1a04f6`. The report-evidence follow-up also preserves all seven default-runner logs, which are intentionally force-staged because the repository ignores `*.log`.

## Built in the draft

- Non-club business hero composed from canonical ProfileCoverBand/pf98, explicit business tick, initials/logo, social counts, visitor/team actions, narrow Message menu, biography expansion and coaching tiles.
- Pure place/address/phone/website/date/follower-headline/nearby-lead/opening-status rules.
- Team-hidden You section with three following-golfer rows, follow dates, visible indexes and profile navigation; the existing read now retains created_at and requests handicaps from one golfer upwards.
- Nearby section with nearest three, count/lead, existing ratings and All sheet; follower section with headline and largest-band-normalized bars, separate course card and rounds columns.
- Non-club Visiting/Contact with verified evidence, formatted address/contact/hour rows, existing team/social/amenity controls and no duplicated booking row.
- Mentions headline and 132×176 tiles; Posts head, six-item preview with paging disabled, See all restoring the full list; type-agnostic business skeleton.
- New tests written, not executed yet; all existing tests remain unchanged.

## Added files

- `src/components/business/hero/BusinessProfileHero.tsx`
- `src/lib/business/businessFormat.ts`
- `src/components/skeletons/BusinessProfileSkeleton.tsx`
- `src/test/businessProfile110.test.tsx`

## Changed files

- `src/pages/BusinessProfilePage.tsx`
- `src/components/profile/hero/ProfileCoverBand.tsx`
- `src/components/business/BusinessYouCard.tsx`
- `src/components/business/BusinessNearbyCourses.tsx`
- `src/components/business/BusinessFollowersCard.tsx`
- `src/components/business/BusinessMentionsRail.tsx`
- `src/components/business/businessMentions.css`
- `src/components/business/ClubVisiting.tsx`
- `src/components/business/ClubFromTheClub.tsx`
- `src/components/posts-tab/PostsTabContent.tsx`
- `src/components/business/verification/useVerificationEvidence.ts`
- `src/components/business/verification/evidenceLine.ts`
- `src/index.css`
- `AGENTS.md`
- `roadmap.md`

The two verification helper changes expose the same confirmed signal list/phrases without altering the legacy evidence line; global CSS adds semantic tokens and non-club selectors only. AGENTS replaces the superseded all-business ClubProfileHero ownership note; local headers document dispatch and optional preview ownership.

Inputs, screenshots, JSON/logs and this report are archived in `.lovable/reports/brief110/`. No locale/generated-type/SQL/migration/club-hero file was changed.

## Completion and ruling status

Part-done: app draft is built, planned seven-file run has stopped for a ruling, and no existing test edit is authorized. Full-suite completion is not claimed. The full single-stop record follows.

---

# Brief 110 — planned single-stop report

**Status: draft, incomplete; stopped for Ben’s ruling. No existing test has been edited, deleted or renamed. No SQL, migrations, deployment or publication.**

## Baseline and commands

Latest committed full run: **12,055 tests / 1,058 files**, Brief 109 report commit `d56659bfa3`. Nothing else landed before this draft. This is the full-suite baseline, not the seven-file result.

`bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/one-stop/<file>.json` — each of the seven files ran individually, once.

| File | Passed | Failed | Executed |
|---|---:|---:|---:|
| `src/test/cb112BusinessHero.test.tsx` | 24 | 14 | 38 |
| `src/test/cb113BusinessYouCard.test.tsx` | 12 | 8 | 20 |
| `src/test/cb114BusinessNearby.test.tsx` | 15 | 4 | 19 |
| `src/test/cb115BusinessFollowers.test.tsx` | 12 | 4 | 16 |
| `src/test/cb117BusinessMentions.test.tsx` | 21 | 1 | 22 |
| `src/test/cb118BusinessVisiting.test.tsx` | 6 | 31 | 37 |
| `src/test/cb119BusinessPosts.test.tsx` | 15 | 1 | 16 |

**Combined: 105 passed / 63 failed / 168 executed, seven files.** `cb113BusinessYouCard` additionally logged eight unhandled Router errors; these are not eight extra test cases. No reruns, new-file tests, remaining focused files, club-only files or full-suite shards were run after the planned stop.

All seven existing files retain their baseline counts (38, 20, 19, 16, 22, 37, 16). The draft adds only `businessProfile110.test.tsx`; its executed count is pending. A full after-total and all-file reconciliation cannot be claimed until the ruling and full run.

## Hero dimension ruling (09:49 UTC, 6 December 2026)

Ben: **Reuse the built golfer dimensions. ProfileCoverBand and pf98 classes govern the avatar (56px), cover height, kicker position, name size, and action cells (44px / radius 14). No non-club dimension overrides. The mock governs content/order, responsive Message move, bio/More/tiles, and sections below.**

The draft retains the canonical hero geometry and uses a two-line name clamp only.

## Club safety

`ClubProfileHero.tsx` is unchanged. Club hero calls, settled Visiting markup and club feed markup retain their previous defaults; non-club Visiting dispatches to a separate child. The club cases embedded in cb112/cb113/cb119 and the settled club-course transition in cb118 passed unchanged.

**One club-loading assertion failed:** `cb118BusinessVisiting.test.tsx:253:62`, case “CB118.1 club courses loading identity club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections”: `AssertionError: expected null not to be null`. It pins `.clb-shimmer-dark`, replaced by the section 9 loading exception. No change to this test is authorized or applied. This is explicitly included in the stop and needs a ruling. Club-only files have not run yet.

## All failing cases and proposed changes

Every entry below quotes the tool’s exact error headline. Original JSON/default logs and complete stacks (including DOM dumps) are retained in `one-stop/` and `one-stop/exact-errors.txt`. Proposals are not applied authorizations.

### 1. `src/test/cb112BusinessHero.test.tsx` — CB112 shared hero on the non-club page renders the shared hero; old hero, bio block and action rows are absent

- **Location:** 121:81
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace the non-club ClubProfileHero assertions with data-biz110-hero, ProfileCoverBand identity, pf98 bio/actions and the new kicker. Preserve the contact-handler and no-legacy-controls checks.

### 2. `src/test/cb112BusinessHero.test.tsx` — CB112 category word and place line neither word nor place renders no line

- **Location:** 156:81
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert the non-club hero exists and its kicker has no content when both category word and place are absent; stop targeting data-club-hero/data-club-place.

### 3. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules hotel with a booking link: Book a stay with arrow opens it

- **Location:** 189:22
- **Exact error:** `Error: Missing hero`
- **Brief section:** 1
- **Proposed change:** Target data-biz110-hero and data-biz110-action="business"; assert the ↗ glyph rather than the old data-arrow marker. Use a signed-in viewer for the existing external-action assertion, and retain a separate signed-out sign-in check.

### 4. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules academy without a link: Book a lesson + Soon toasts

- **Location:** 200:22
- **Exact error:** `Error: Missing hero`
- **Brief section:** 1
- **Proposed change:** Target the new hero/business action; replace the removed Soon tag assertion with absence of ↗. Use a signed-in fixture to retain the same lesson-coming-soon toast assertion.

### 5. `src/test/cb112BusinessHero.test.tsx` — CB112 second pill rules brand with primary website: Website + arrow; none renders no second pill

- **Location:** 211:22
- **Exact error:** `Error: Missing hero`
- **Brief section:** 1
- **Proposed change:** Target the new hero, business action and ↗ glyph; retain the absence check when no business action is available.

### 6. `src/test/cb112BusinessHero.test.tsx` — CB112 team row Insights white with Post and Edit; no Follow, Message or Your courses

- **Location:** 227:91
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert the team action order Insights/Post/Edit/More, pf98 solid Insights, text Post/Edit cells, no Follow/business action/Message and unchanged Insights navigation.

### 7. `src/test/cb112BusinessHero.test.tsx` — CB112 team row an editor without insights sees the Post and Edit circles alone

- **Location:** 244:91
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert Post/Edit/More text cells, no Insights/Follow/business action; retire the two-circle/icon-only expectation.

### 8. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip hotel with 6 near and 1 Top 100 still shows Followers · Posts only

- **Location:** 265:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

### 9. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip no pin shows Followers · Posts; zero values give no strip

- **Location:** 273:84
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace data-club-strip/data-cell expectations with followers/posts in data-biz110-social; retain zero omission and no nearby-count figure checks.

### 10. `src/test/cb112BusinessHero.test.tsx` — CB112 figure strip Followers tap navigates; Posts tap scrolls to From {name}

- **Location:** 288:15
- **Exact error:** `Error: Unable to fire a "click" event - please provide a DOM element.`
- **Brief section:** 1
- **Proposed change:** Move both taps from data-cell to data-biz110-stat; keep the exact followers route and scrollToBusinessFeed destination assertions.

### 11. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement Follow + Message with no second pill puts 1–2 figures beside, inside the action row

- **Location:** 315:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

### 12. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement a second pill puts the figures underneath

- **Location:** 326:83
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Retire only the obsolete beside/below-strip placement assertions; replace with social line under the name, above actions, without a club strip.

### 13. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement the coach strip caps at three keys, below

- **Location:** 372:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Replace the strip expectation with the three tiles Golfers/Avg change/Posts, plus followers-only social line; retain both coaching scroll targets.

### 14. `src/test/cb112BusinessHero.test.tsx` — CB112 figure placement coach results without avg change show followers and posts, below

- **Location:** 381:82
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1
- **Proposed change:** Assert no coaching tiles for coached=0 and the followers/posts social line; retire the old below-strip placement check.

### 15. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states A: nearby played with faces (up to three)

- **Location:** 121:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 16. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states B: nothing played but followed golfers → card, no second sentence

- **Location:** 131:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 17. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: other category, F ≥ 3 with average and faces row

- **Location:** 144:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 18. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states C: average hidden with only two handicaps

- **Location:** 152:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 19. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states D: F = 1 or 2 → title only, no faces row

- **Location:** 158:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 20. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states a failed batch drops the nearby sentences and keeps the faces logic

- **Location:** 169:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 21. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the circle read uses fetchCircleIds, then personal follows of this business

- **Location:** 182:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 22. `src/test/cb113BusinessYouCard.test.tsx` — CB113 rendered states the nearby read shares the hero key

- **Location:** 191:53
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 3
- **Proposed change:** Add a real MemoryRouter to the test render wrapper because section 3 adds profile navigation. Replace old club-you body/face-shell selectors with Head86, biz110-lead and data-biz110-you-row; retain all read/batch/privacy assertions. For F=1 or 2 assert golfer rows rather than title-only/no-faces, with an index only when returned.

### 23. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet first four nearest first; All row above 4 with N matching the hero; sheet lists all; row opens course

- **Location:** 111:117
- **Exact error:** `AssertionError: expected [ 'c0', 'c1', 'c2' ] to deeply equal [ 'c0', 'c1', 'c2', 'c3' ]`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Assert c0/c1/c2 (three rows), All above three, and retain the same count, six-row sheet and /courses/c5 navigation assertions.

### 24. `src/test/cb114BusinessNearby.test.tsx` — CB114 rows, All row and sheet no All row at exactly 4

- **Location:** 126:56
- **Exact error:** `AssertionError: expected <button type="button" …(2)>…(2)</button> to be null`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Change this boundary case to assert the All row is present at four; keep a no-All boundary at three in the same case or new Brief 110 coverage.

### 25. `src/test/cb114BusinessNearby.test.tsx` — CB114 rating column and Top 100 chip rating with review_count ≥ 1 in INK, absent at 0

- **Location:** 175:46
- **Exact error:** `AssertionError: expected '' to be 'rgb(248,250,252)' // Object.is equality`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Keep rating value 8.2 and absent-at-zero assertions; replace the raw inline rgb assertion with the semantic biz110 ink token/CSS ownership check.

### 26. `src/test/cb114BusinessNearby.test.tsx` — CB114 shared reads BusinessYouCard's output is unchanged (no nearby card markup inside it)

- **Location:** 206:54
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 4 (and 3 for the You-card assertion)
- **Proposed change:** Replace .club-you-title with the new Head86 title selector; retain the absence of data-nearby-row inside the You section.

### 27. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix count shown only when handicap_count is non-null

- **Location:** 117:65
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 5
- **Proposed change:** Replace the removed caps data-followers-count expectation with the public-handicap count in the Head86 lead when the mix is shown, and the courses-only lead when it is not.

### 28. `src/test/cb115BusinessFollowers.test.tsx` — CB115 mix five bands in order; 3/11 is 27% and fill width is count ÷ total

- **Location:** 129:80
- **Exact error:** `AssertionError: expected '100%' to be '27.27272727272727%' // Object.is equality`
- **Brief section:** 5
- **Proposed change:** Keep band order and 27% percentage; change only the fill denominator from total 11 to largest band 3, so b10 fills 100%.

### 29. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot first-row meta differs from later rows; rows navigate

- **Location:** 160:30
- **Exact error:** `AssertionError: expected 8 to be greater than 8`
- **Brief section:** 5
- **Proposed change:** Replace unequal descriptive-meta lengths with identical right-column structure, concrete rounds 41 and 12, ROUNDS labels, and no name subline/chevron; retain /courses/c2 navigation.

### 30. `src/test/cb115BusinessFollowers.test.tsx` — CB115 courses and foot foot copy has two forms

- **Location:** 170:43
- **Exact error:** `TypeError: Cannot read properties of null (reading 'textContent')`
- **Brief section:** 5
- **Proposed change:** Replace the removed mix-only footer expectation with the public-handicap lead and no course card; test the two specified footer forms on mix+courses and courses-only states.

### 31. `src/test/cb117BusinessMentions.test.tsx` — CB117 business mentions omits zero visible count while retaining hidden team rows

- **Location:** 30:282
- **Exact error:** `AssertionError: expected <span …(2)></span> to be null`
- **Brief section:** 7
- **Proposed change:** Proposed APP correction, not a test rewrite: retain the old zero-count omission rule for data-mentions-count while keeping the hidden team row and Hidden/manage state. The current draft emits a hidden count marker at zero. No test edit is proposed for this case.

### 32. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting address location offers Directions and Visiting

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 33. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting poi location offers Directions and Visiting

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 34. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting postcode location offers Directions and Visiting

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace the old raw address-label expectation with addressTitle and postcode · Directions; preserve tracking and the external maps URL. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 35. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting pin uses Bromley and ignores the address label

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep all place, omitted coarse address and maps URL assertions; only the heading selector changes. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 36. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting precise location without address uses place and omits empty subtitle

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Preserve CB107.2 precision behaviour: propose APP fallback to businessPlace for a precise row with no readable address, not a test change to erase the place expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 37. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse city location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 38. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse region location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 39. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse country location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 40. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting coarse null location never offers Directions despite coordinates

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep every no-Directions assertion and replace only the kicker selector with Head86. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 41. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting hours create Visiting and expand the same seven-day week

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Target the Head86 kicker and the new week presentation; preserve aria-expanded and all seven days. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 42. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting clbhouz city-only Contact retains website email public team and five socials

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old card kicker/social classes with Head86/biz110-socials while preserving five circles, website, email, no Directions and team row. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 43. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Hotel / Accommodation booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 44. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Resort booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 45. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Restaurant / Cafe booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 46. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Bar / Pub booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 47. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 48. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 49. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 50. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer booking reuses hero rule and opens tracked normalized link

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 51. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy without link offers Soon and the hero toast

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 52. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor without link offers Soon and the hero toast

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 53. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Driving Range without link offers Soon and the hero toast

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Retire the booking-row/Soon-card behaviour removed by section 6; replace with no data-visiting-row="book" for these categories, retaining hero action/normalized-link/toast coverage in section 1 tests. Use a real MemoryRouter if this standalone render is retained.

### 54. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting brand without booking has no booking row

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 55. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Call and Email invoke existing handlers with non-club titles

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 56. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Golf Academy team row opens the existing team sheet with matching title

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep the coaches/team wording and sheet opening; propose APP restoration of the existing club-team-sheet-title identifier rather than changing the established title expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 57. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Coach / Instructor team row opens the existing team sheet with matching title

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep the coaches/team wording and sheet opening; propose APP restoration of the existing club-team-sheet-title identifier rather than changing the established title expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 58. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting Brand / Manufacturer team row opens the existing team sheet with matching title

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Keep the coaches/team wording and sheet opening; propose APP restoration of the existing club-team-sheet-title identifier rather than changing the established title expectation. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 59. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting empty non-club card is absent

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 60. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting unusable hours and an incomplete pin cannot create a card

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 61. `src/test/cb118BusinessVisiting.test.tsx` — CB118 business Visiting amenities alone retain a Contact card in stored order

- **Location:** See exact stack / original log
- **Exact error:** `Error: useNavigate() may be used only in the context of a <Router> component.`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** The exact run fails before rendering because the new non-club Verified route calls useNavigate. Proposed APP isolation: move route navigation into a verified-row child so unverified standalone contacts call no Router hook; alternatively authorize a real MemoryRouter wrapper (no useNavigate mock). Replace old kicker/amenity classes with Head86/biz110-amenities; keep stored chip order. These failures mask the listed obsolete layout assertions; no rerun has been performed.

### 62. `src/test/cb118BusinessVisiting.test.tsx` — CB118.1 club courses loading identity club_id with pending courses shows the existing skeleton and no Visiting, tabs or non-club sections

- **Location:** 253:62
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 6 (9 for loading)
- **Proposed change:** Section 9 explicitly replaces the loading shape before the business type is known. Replace only the .clb-shimmer-dark assertion with data-business-profile-skeleton/new visible-line shape; retain aria-hidden and every no-Visiting/no-tab/no-nonclub assertion. This is a club-loading case and needs an explicit ruling; no settled club-page test failed.

### 63. `src/test/cb119BusinessPosts.test.tsx` — CB119 non-club page hero Posts figure scrolls to the section

- **Location:** 163:84
- **Exact error:** `AssertionError: expected null not to be null`
- **Brief section:** 1 / 8
- **Proposed change:** Change the hero Posts tap selector from data-cell="posts" to data-biz110-stat="posts"; retain the exact scrollToBusinessFeed destination assertion.

## Important preservation points before a ruling

- Thirty cb118 failures and eight cb113 unhandled errors are missing-Router failures, not proof that their later assertions passed. The report states the masked layout assertions rather than pretending that provider fixes alone finish verification.
- cb117’s zero-count marker is proposed as an app-only correction, because its hidden-state behaviour is frozen.
- The precise-address fallback and existing team-sheet identifier are proposed app preservation fixes; do not erase their existing checks to fit the draft.
- Pure category/action functions and their passing tests are untouched. ClubProfileHero-only tests inside cb112 stay unchanged.
- No authorization is inferred for deleting a case, changing a name, changing a count, adding an i18n default to satisfy a mock, or extending buttonBaseClassGuard’s KNOWN list.

## Build and preview evidence

Latest harness entry at 10:00:00 UTC: **build OK**. No manual app build/typecheck was run.

Real-preview captures at 320×844 and 390×844 are in `screenshots/`. The fresh `/business/mastergolf` contexts showed loading only; the settled recheck found the new business skeleton at both widths, with no page errors. No authenticated business content, narrow Message menu, live Follow/Message/action flow, bio expansion, tiles or switch/removal readback has been verified. No simulated business state is represented as real-device evidence.

## Remaining work after the ruling

Apply only Ben’s authorized test changes and/or app preservation fixes; run the new Brief 110 file and every focused file individually; stop on any unexpected failure. Then run four full JSON shards sequentially, commit evidence per shard, reconcile every file against 12,055 / 1,058, finish this report and provide its report commit. Nothing is published.
