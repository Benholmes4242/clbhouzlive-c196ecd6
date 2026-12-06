# Brief 110 — final report

**All accepted shards pass: 12,181 / 12,181 tests across 1,059 files.** The final app-only verification-seal correction is complete, and every file is reconciled against the committed baseline. Signed-in real-page layout/live readback remains unavailable and is not claimed as verified. No publication or deployment.

## Delivered and preserved

- Every non-club business uses the signed-off Brief 110 sections and the built golfer hero geometry: ProfileCoverBand/pf98, 56px avatar, canonical cover/kicker/name and 44px/radius14 action cells. No non-club hero dimension override; the mock governs hero content/order and lower sections.
- The business's own action stays usable signed out; Follow and Message retain sign-in guards. Club hero/default Visiting output is unchanged; all earlier explicitly authorised non-club/loading test rewrites are itemised below.
- Head86 kicker keeps canonical 70%-opacity ink; the rejected business-only colour override was never applied.
- No SQL/migration, `feed_config` change, publication/deployment or buttonBaseClassGuard KNOWN addition. `round_pool_cap` remains 30.

## One authorised deviation from mock110 — canonical verification seal

Ben's 12:45 UTC ruling withdrew Brief 110 section 6's "BadgeCheck icon" instruction as an authoring mistake. The outline tick drawn in mock110's Verified business row is replaced by the canonical **VerifiedBadge solid seal**, per Brief 53's one account-verification glyph app-wide. This is the one authorised artwork deviation from mock110; the earlier hero measurement discrepancies remain governed by the separately signed-off built-golfer geometry ruling.

APP-only changes: removed the lucide BadgeCheck import from ClubVisiting; BusinessVerifiedRow renders VerifiedBadge. The real canonical artwork is displayed at **17×17px**, exactly centred in the unchanged **36×36px icon tile**, matching sibling row-icon geometry. Row-local CSS removes the name-tick inset/alignment only inside that tile; all name-tick defaults, colours and artwork remain unchanged. `data-visiting-row="verified"`, confirmed-signals sub and `/legal/business-verification` navigation are unchanged. App/focused evidence commit: `73aa40a91d`.

**No test exception or test edit was made for this fix.** `brief53VerifiedTick.test.tsx` stays unchanged and passed 34/34. No test deleted, renamed or rewritten in the final seal continuation. Earlier authorised case edits/renames and quoted old assertions remain in the complete ledger appendix.

## Baseline and final full-suite totals

Baseline: **12,055 tests / 1,058 files**, latest committed full run in Brief 109 (`d56659bfa3`); no intervening baseline adopted. Final: **12,181 tests / 1,059 files, all passed, zero failed/pending/todo**. Sole delta: `src/test/businessProfile110.test.tsx` **+126 tests / +1 file**. All 1,058 existing file counts are unchanged; no missing/duplicate accepted paths, removed files or deleted cases.

Accepted commands:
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
| 4 | 3,164 | 0 | 3,164 | 264 | `0b5e411314` |

**2,934 + 2,981 + 3,102 + 3,164 = 12,181; 265 + 265 + 265 + 264 = 1,059 files.** Shards 1–3 stand by Ben's explicit ruling after the final APP fix; the separately run focused files cover their ClubVisiting consumers. Shard 4 was rerun once, in one separate call after focused verification, and passed in full.

## Focused reruns after the final APP fix

Each file ran on its own, in this order, with:
```text
bunx vitest run src/test/<file>.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/brief110/focused/<file>.json
```

| File | Passed / Executed |
|---|---:|
| brief53VerifiedTick | 34 / 34 |
| businessProfile110 | 126 / 126 |
| cb118BusinessVisiting | 37 / 37 |
| cb107ClubVisiting | 22 / 22 |
| cb103ClubHero | 24 / 24 |
| cb108ClubFeed | 12 / 12 |
| cb112BusinessHero | 38 / 38 |
| cb119BusinessPosts | 16 / 16 |

**309/309 in 8 files.** These cover every focused file rendering ClubVisiting directly or through BusinessProfilePage. cb113/cb114/cb115 render independent cards; cb117 checks page source rather than rendering Visiting. All assertions/counts unchanged. Earlier focused evidence plus the two authorised heading reruns and unchanged Brief 53 file gives **827/827 in 46 distinct focused files**, not extra suite cases. `focused-summary.csv` names all files; `final-seal-focused-summary.json` isolates the 309 final reruns.

## Visual and real-flow verification

An isolated browser probe imported the real shared VerifiedBadge and production CSS (not invented glyph markup). Screenshot `screenshots/final-seal/seal.png` was inspected: the solid seal is visible. Metrics in `screenshots/final-seal/metrics.json`: tile 36×36, seal 17×17, centre offset (0,0), seal fill rgb(245,247,248), check stroke rgb(10,10,12). This verifies tile geometry/artwork only, not a signed-in live business page. Existing businessProfile110 signal variants and legal-route taps passed after the fix.

Earlier 320×844 / 390×844 page captures show the skeleton and later `/business/mastergolf` business-not-found state without page errors/horizontal overflow. User-managed Supabase session minting was refused, so signed-in layout, narrow Message menu, bio expansion, Follow/Message, team controls and live readback remain **unverified**. No fixture/probe is represented as real signed-in evidence. This environmental limitation remains; all available requested test/report work is complete.

Latest harness build result is preserved in `final-build-status.txt`; no manual app build/typecheck run. Nothing published/deployed.

## Archived stops and exact authorisations

The original seven-file stop and all subsequent exact rulings remain in the ledger and archived reports. The final two heading corrections passed with counts 1/11 retained; only the inventory dropped 101→99, and the single renamed heading case has its old/new names and old assertion quoted below. The first proposed colour override and final proposed verification test exception were both rejected and never applied.

Original failed shard 3 is `shard-3-original-stop.*`; its foreground waiting-limit attempt is `shard-3-wait-limit.log`. The original failed shard 4 is `shard-4-original-stop.*` (evidence `06678fec1f`); its exact `brief53VerifiedTick:120:17` error is preserved in `shard-4-stop.md`. These are excluded from final passing totals. `report-before-final-seal.md` preserves the complete prior stop report and historical chronology. Final reruns used separate calls, never concurrent shards; the original sequential-loop disclosure remains in that archive. jsdom CSS/media implementation warnings are preserved in full logs and are not test failures in the accepted results.

## Evidence

- `before-manifest.json`, `after-manifest.json`, `per-file-reconciliation.csv`, `reconciliation-summary.json`: complete counted reconciliation.
- Four accepted shard JSON/log pairs, superseded stop evidence and per-shard commits above.
- `focused-summary.csv`, focused JSON/logs and `final-seal-focused-summary.json`.
- `authorised-case-ledger.md`, `authorised-test-diff.patch`, `authorised-heading-test-diff.patch`: exact earlier case changes and reasons; no final seal test edit.
- `screenshots/final-seal/` and `final-build-status.txt`: clearly scoped visual/build evidence.

## Every-file count reconciliation

| File | Baseline | Final | Delta | Status |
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

The dated ledger preserves historical wording; all earlier pending/proposed statements are superseded by the final results above.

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

## Final shard-4 ruling — 6 December 2026, 12:45 UTC

Ben rejected the proposed test exception. Brief 110 section 6's "BadgeCheck icon" instruction was an authoring mistake; Brief 53's canonical account-verification glyph governs. APP-only: remove the lucide BadgeCheck import and render VerifiedBadge in BusinessVerifiedRow. The canonical seal uses the existing 17px row-icon geometry centred in the unchanged 36px tile; the shared name-tick component/default dimensions are untouched. `data-visiting-row="verified"`, confirmed-signal sub and `/legal/business-verification` navigation remain exactly as before.

This is the one authorised artwork deviation from mock110: its outline tick becomes the canonical solid seal, per Brief 53. No test exception, rewrite, rename, deletion or count change; `brief53VerifiedTick.test.tsx` is unchanged.

Each focused file ran on its own after this APP fix: brief53VerifiedTick 34/34; businessProfile110 126/126; cb118BusinessVisiting 37/37; cb107ClubVisiting 22/22; cb103ClubHero 24/24; cb108ClubFeed 12/12; cb112BusinessHero 38/38; cb119BusinessPosts 16/16. Total 309/309 in 8 files. These cover every focused file rendering ClubVisiting directly or through BusinessProfilePage; cb113/cb114/cb115 render independent cards, and cb117 checks page source rather than rendering Visiting. All assertions and per-file counts stay unchanged.

Shards 1–3 stand by Ben's explicit ruling; these focused reruns cover the affected Visiting consumers in them. Shard 4 must run once in a separate call; final result is recorded in the current report, not assumed here.
