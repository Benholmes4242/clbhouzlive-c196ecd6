# Brief 124 — Coaching levels from one measured golfer

## Verified final result

**Before: 12,872 tests across 1,073 files** (Brief 123, report `91ea942e8a`).
**After: 12,872 / 12,872 passed across 1,073 / 1,073 unique files.**

Every file and count in the four saved shard records reconciles against Brief 123’s records, `expected-file-counts.json`, `all.txt`, and the current Vitest source inventory. Missing, duplicate and unexpected files: **0**. Per-file count deltas: **0**. All shard records report success with no failed suites, failed tests or pending assertions. No shard timed out or required splitting.

`full-suite/final-reconciliation-by-file.json` records all 1,073 filenames, before/after counts and record commits. Each record’s bytes were checked against its committed version.

## Scope completed

- Exactly-one-level leads now end: “Other levels show theirs once one of their golfers has played since starting.”
- No-shown-level leads now end: “Each level shows its average once one of its golfers has played since starting.” This unreachable display branch remains correct.
- The foot always starts: “By each golfer’s Handicap Index in the month their coaching started.” When at least two levels show changes and a populated level has a dash, append: “A level with — has no golfer who has played since starting yet.” No measured-count or hold-back detection remains in the foot.
- Removed the unused `footShows` and `footHeld` keys; the replacement is `footUnplayed`, mirrored under `coach.c123`. Searched shared/dynamic `c123` consumers before removal.
- Results explanation point 5 now says: “Golfers grouped by their index when coaching started, with each level’s average change once one of its golfers has played since starting.” Title and other points are unchanged.
- Unmeasured singular/plural copy is unchanged. Contract, normaliser, server figures, client non-derivation, visibility, switches, loading, placement, invalidation, layout and tokens are unchanged.

No SQL, migrations, `feed_config`, pool-cap changes, deployment or publishing. The existing contract comment mentions hold-back; it was intentionally not edited because the brief explicitly excludes contract changes. It does not enforce or derive any hold-back behavior.

## Affected test gate

Exact command:

```sh
bunx vitest run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief124/affected.json $(cat .lovable/reports/brief124/affected-files.txt)
```

**1,985 / 1,985 passed across 86 / 86 test files**, no count deltas. The inherited input list also includes the non-test `brief18EyebrowSites.json` fixture; it is not counted as a test file. `affected-reconciliation.json` confirms every affected filename/count against baseline.

Approved implementation and affected evidence commit: `bfefad42a3`.

## Authorised test-change disclosure

Only `src/test/coachLevels123.test.tsx` changed. **70 before → 70 after**. One case removed, one added, one renamed/rewritten, and three cases’ requested wording assertions updated; no other test file changed.

1. **Updated `levelsLead > exactly one shown`.** Assertion now:
   ```ts
   expect(levelsLead({ ...base, rows: one(-1.5), viewer: null })).toBe('Golfers who started at **10 to 15** are down **1.5** on average. Other levels show theirs once one of their golfers has played since starting.');
   ```
   Why: Brief 124 replaces the three-measured-golfer sentence. Its separate up assertion is unchanged.
2. **Updated `levelsLead > none shown: majority, plurality, tie; own vs visitor voice`.** Changed assertions:
   ```ts
   expect(levelsLead({ ...base, rows: none([1, 4, 1, 0, 0]), viewer: null })).toBe('Most of Thomas’s golfers started at **5 to 10**. Each level shows its average once one of its golfers has played since starting.');
   expect(levelsLead({ ...base, own: true, mine: true, rows: none([1, 3, 2, 1, 0]), viewer: null })).toBe('More of your golfers started at **5 to 10** than at any other level. Each level shows its average once one of its golfers has played since starting.');
   ```
   Why: same one-measured-golfer ruling for the retained no-change branch. Both tie/voice assertions remain unchanged.
3. **Renamed/rewritten `levelsFoot > adds the threshold when 2+ shown and a dash` → `adds the unplayed sentence when 2+ shown and a populated level dashes`.** Old assertion:
   ```ts
   expect(levelsFoot(full, 0)).toEqual({ first: COPY123.foot + COPY123.footShows, second: null });
   ```
   New assertion:
   ```ts
   expect(levelsFoot(rows([[1, 0, null], [1, 1, -3.8], [0, 0, null], [0, 0, null], [1, 1, -10.4]]), 0)).toEqual({ first: COPY123.foot + ' A level with — has no golfer who has played since starting yet.', second: null });
   ```
   Why: replace threshold text with the new populated-dash sentence; fixture uses the brief’s −3.8/−10.4 values with one measured golfer in each changed level.
4. **Deleted `levelsFoot > held-back variant when a measured≥3 level dashes` (−1 case).** Removed assertion:
   ```ts
   expect(levelsFoot(rows([[3, 3, null], [4, 3, -1.4], [5, 4, -2.7], [0, 0, null], [0, 0, null]]), 0).first).toBe(COPY123.foot + COPY123.footHeld);
   ```
   Why: Brief 124 explicitly retires hold-back and authorises deleting this case.
5. **Added `levelsFoot > no unplayed sentence when only one level is shown` (+1 case).** Assertion:
   ```ts
   expect(levelsFoot(rows([[1, 0, null], [1, 1, -3.8], [0, 0, null], [0, 0, null], [0, 0, null]]), 1)).toEqual({ first: COPY123.foot, second: COPY123.footUnmeasuredOne });
   ```
   Why: explicitly requested absence gate; confirms unchanged singular second paragraph.
6. **Updated `How these results work > results sheet has six points with the new 5 and 6`.** Changed assertion:
   ```ts
   expect(COPY122.howResults5Body).toBe('Golfers grouped by their index when coaching started, with each level’s average change once one of its golfers has played since starting.');
   ```
   Why: the requested point-5 body changed. Six-point count and point-5/6 title assertions are unchanged.

The existing `no second sentence when every populated level shows` case remains unchanged and passing; it already proves the other requested absence gate. Copy mirror, row rendering, visibility and every other existing assertion remain unchanged. Net test-count delta: **−1 +1 = 0**; file delta **0**.

## Four sequential foreground shards

Each command finished in the foreground with a 600-second limit. Each JSON was confirmed on disk, checked for clean test results and exact filenames/counts, and committed before the next command began.

| Shard | Files | Passed / total | Record commit |
| --- | ---: | ---: | --- |
| 1 | 268 | 2,592 / 2,592 | `49e57605b1850ee59764f1ac858f02534f85a257` |
| 2 | 268 | 3,640 / 3,640 | `db80882b18714f33af809cd8db82af2dfa4ceae8` |
| 3 | 268 | 3,097 / 3,097 | `e7a2caa40eb127c4bb5661208ed8748cbd016af8` |
| 4 | 269 | 3,543 / 3,543 | `6c2080830665d016fee374feb01029fd0b15edd2` |
| **Total** | **1,073** | **12,872 / 12,872** | |

Exact commands:

```sh
bunx vitest run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief124/full-suite/shard-1.json $(cat .lovable/reports/brief124/full-suite/shard-1-files.txt)
bunx vitest run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief124/full-suite/shard-2.json $(cat .lovable/reports/brief124/full-suite/shard-2-files.txt)
bunx vitest run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief124/full-suite/shard-3.json $(cat .lovable/reports/brief124/full-suite/shard-3-files.txt)
bunx vitest run --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief124/full-suite/shard-4.json $(cat .lovable/reports/brief124/full-suite/shard-4-files.txt)
```

## Preview and device checks

Latest recorded preview build: **build OK**. No visual styling changed. Real Thomas-page figures/readback were not verified here; unit fixtures are not claimed as live-data verification. As the brief specifies, Ben checks Thomas’s page on device after publishing: **5 to 10 at −3.8**, **20 and over at −10.4**, and Alfie’s “1 golfer hasn’t played since starting…” line. No publishing performed.

## Affected-file list (86 test files)

The exact runnable list is `affected-files.txt`. Test-file entries:

- `src/test/adminCommandCentreV3.test.tsx`
- `src/test/authHeroKeyboard.test.tsx`
- `src/test/authLogoTransition.test.tsx`
- `src/test/brief12CloseOut2.test.tsx`
- `src/test/brief13HeadingCanon.test.tsx`
- `src/test/brief18EyebrowInk.test.tsx`
- `src/test/brief24aSetupFixes.test.ts`
- `src/test/brief24bPendingClub.test.tsx`
- `src/test/brief25PendingFollowUps.test.tsx`
- `src/test/brief42WatchForYou.test.tsx`
- `src/test/brief43CoachingEveryCoach.test.tsx`
- `src/test/brief46ClubsBrands.test.tsx`
- `src/test/brief53VerifiedTick.test.tsx`
- `src/test/brief59EditProfile.test.tsx`
- `src/test/brief60CoachPros.test.tsx`
- `src/test/brief62CoachRowMedia.test.tsx`
- `src/test/businessHeadingCanon.test.tsx`
- `src/test/businessProfile110.test.tsx`
- `src/test/buttonBaseClassGuard.test.ts`
- `src/test/canonicalHeadingFollowups.test.tsx`
- `src/test/canonicalSectionHeading.test.tsx`
- `src/test/canvasSurfaceToken.test.ts`
- `src/test/cb104ClubYou.test.tsx`
- `src/test/cb106ClubWhatGolfersSay.test.tsx`
- `src/test/cb112BusinessHero.test.tsx`
- `src/test/cb115BusinessFollowers.test.tsx`
- `src/test/cb116NameCoach.test.tsx`
- `src/test/cb117BusinessMentions.test.tsx`
- `src/test/cb118BusinessVisiting.test.tsx`
- `src/test/cb65BusinessFixes.test.tsx`
- `src/test/cb68DoNext.test.tsx`
- `src/test/cb75TeamSectionOne.test.tsx`
- `src/test/cb76TeamSectionTwo.test.tsx`
- `src/test/cb77TeamInvites.test.tsx`
- `src/test/cb78TeamSectionFour.test.tsx`
- `src/test/cb831InsightsPostCount.test.tsx`
- `src/test/cb86InsightsFollowers.test.tsx`
- `src/test/cb88InsightsEngagement.test.tsx`
- `src/test/club115.test.tsx`
- `src/test/clubhouseExploreHeadingCanon.test.tsx`
- `src/test/coach108.test.tsx`
- `src/test/coach109.test.tsx`
- `src/test/coach113.test.tsx`
- `src/test/coachDatesPeers121.test.tsx`
- `src/test/coachLevels123.test.tsx`
- `src/test/coachingStates122.test.tsx`
- `src/test/cr2CreatorProfile.test.tsx`
- `src/test/ep1EditProfile.test.tsx`
- `src/test/ep3EditProfileGolf.test.tsx`
- `src/test/ep51SearchAndCarets.test.tsx`
- `src/test/ep52SheetsCropperCoach.test.tsx`
- `src/test/ep5Completion.test.tsx`
- `src/test/featuredRoundOptionB.test.tsx`
- `src/test/fixProfileCompare1.test.tsx`
- `src/test/fixProfileCompare1Close.test.tsx`
- `src/test/followUpRulings.test.tsx`
- `src/test/fullscreenStackAndUploadWhite.test.tsx`
- `src/test/headerB1.test.tsx`
- `src/test/heroConnectExample.test.tsx`
- `src/test/heroConnectPanel.test.tsx`
- `src/test/hh3EntryGate.test.tsx`
- `src/test/if1InviteSheet.test.tsx`
- `src/test/islandSoftFade.test.tsx`
- `src/test/newsIslands.test.tsx`
- `src/test/postUploadCoverCorrections.test.tsx`
- `src/test/proBadgeMembers.test.ts`
- `src/test/proLabelCoverage.test.ts`
- `src/test/proOwnerClubs.test.tsx`
- `src/test/proProfileOwnerMenu.test.tsx`
- `src/test/proResultsSwitchPage.test.tsx`
- `src/test/proStatusSurfaceCoverage.test.tsx`
- `src/test/profile104.test.tsx`
- `src/test/profile98.test.tsx`
- `src/test/profileBioFull.test.tsx`
- `src/test/profileCoursesRecord.test.tsx`
- `src/test/profileCoursesVoice.test.tsx`
- `src/test/profileHeadingCanon.test.tsx`
- `src/test/profileOnly116.test.tsx`
- `src/test/profileRoundsVoice.test.tsx`
- `src/test/roundCommentsStacked.test.tsx`
- `src/test/suggestionReasonLine.test.ts`
- `src/test/switchesCoachCopy120.test.tsx`
- `src/test/tourOverviewBand.test.tsx`
- `src/test/tourSheetHeadingCanon.test.tsx`
- `src/test/wagrProfileLinePage.test.tsx`
- `src/test/weightCanonSweep.test.ts`
