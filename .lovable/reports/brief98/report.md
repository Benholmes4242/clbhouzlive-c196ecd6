# Brief 98 — golfer profile top and Overview

## Status

The approved HH3 correction and unmocked-page sweep are complete. Shards 1 and 2 passed with exit 0; shard 3 failed one existing eyebrow source guard. Stopped without fixes or test edits; shard 4 was not run. No final full-suite after-total is claimed.

Baseline: **11,741 tests / 1,045 files** at `9473e2d0a7ded9545146250882f4cd1f3d8f3672`, verified from the four saved hotfix JSON files. The only projected inventory addition is `src/test/profile98.test.tsx`, **17 tests / 1 file**; the final run must verify this per file.

## Delivered profile changes

- Personal non-tour-pro hero now uses the joined home-club/location kicker, avatar/name/social row, conditional index/connect/waiting glass, action row, three-line bio, figure tiles and slim ranking/coach/pro rows.
- Own Connect retains **Hide**, the existing decline call and hidden-prompt gate. The waiting card retains its provider-built management action, including **England Golf ›**, navigating to `/manage/handicap`. The legacy LinkedHandicapNotice presentation remains the default for frozen Rounds callers; ProfileHero alone opts into glass.
- Overview presents Form, the existing Top 10 rail, and Home club, with absent sections omitted. The moved chart retains `profile_index_chart_tap` and the Handicap action; last-five taps retain round-sheet navigation.
- Golfer default is Overview; creators retain Videos first/default; legacy Posts links, Ranking insertion and Top 10 comment intent are retained. Tour pros retain their existing page path.
- Home-club slim rows use **1 other member on clbhouz** and **2 other members on clbhouz**; each has a concrete-value test.
- Private-profile, loading and unavailable/error presentation follows the new profile layout. Existing provider, privacy, connection and round-selection readers remain authoritative.

## This ruling — exact HH3 old → new

Only `src/test/hh3EntryGate.test.tsx` was edited in this step; no application code or other test file changed.

Added the whole-module named-export mock:

```ts
vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({
  ProfileOverviewTab: (p: NonNullable<typeof h.overview>) => {
    h.overview = p;
    return null;
  },
}));
```

Added a typed `h.overview` fixture and reset it to null in `beforeEach`. The existing react-i18next mock is unchanged.

| Test | Old → new | Reason |
|---|---|---|
| `HH3: another member's profile, signed-in viewer: entry row enabled` | `waitFor(() => expect(h.hero).not.toBeNull())` → `waitFor(() => expect(h.overview).not.toBeNull())`; `expect(h.hero!.showCompareEntry).toBe(true)` → `expect(h.overview?.showCompareEntry).toBe(true)` | Entry ownership moved to Overview; expected eligibility remains true. |
| `HH3: own profile: no entry row` | Same wait target conversion; `expect(h.hero!.showCompareEntry).toBe(false)` → `expect(h.overview?.showCompareEntry).toBe(false)` | Own-profile exclusion remains false. |
| `HH3: guest viewer: no entry row` | Same wait target conversion; `expect(h.hero!.showCompareEntry).toBe(false)` → `expect(h.overview?.showCompareEntry).toBe(false)` | Guest exclusion remains false. |

Optional access avoids introducing TypeScript non-null assertions; a missing value still fails the concrete true/false assertions, and `waitFor` requires the recorded props first. No assertion was deleted or weakened. This file remains **3 → 3 tests**, with all test names unchanged.

Focused command:

```sh
bunx vitest run src/test/hh3EntryGate.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-hh3-approved.json > /tmp/profile98-hh3-approved.log 2>&1; echo "exit=$?"
```

Result: **3/3 passed, 1 file, exit 0**. No `Unhandled`, `Vitest caught`, or `export is defined` hit.

## Unmocked ProfilePageV2 sweep

Searched all `src/**/*.{test,spec}.{ts,tsx}` references to ProfilePageV2 and checked imports/render use, not just matching words. Nine files render the page. Seven already had a whole-module Overview mock, HH3 received the separately approved prop-recording mock, and one remaining file needed an individual diagnostic run.

| Page-render test file | Overview mock / sweep outcome |
|---|---|
| `src/test/cr2CreatorProfile.test.tsx` | Existing `profile-overview-content` stub; unchanged this step. |
| `src/test/fixProfileCompare1.test.tsx` | Existing `profile-overview-content` stub; unchanged this step. |
| `src/test/fixProfileCompare1Close.test.tsx` | Existing `profile-overview-content` stub; unchanged this step. |
| `src/test/proOwnerClubs.test.tsx` | Existing Overview stub containing `clubs-card`; unchanged this step. |
| `src/test/proProfileOwnerMenu.test.tsx` | Existing `profile-overview-content` stub; unchanged this step. |
| `src/test/wagrProfileLinePage.test.tsx` | Existing `profile-overview-content` stub; unchanged this step. |
| `src/test/profile98.test.tsx` | Existing null-render Overview mock; unchanged this step. |
| `src/test/hh3EntryGate.test.tsx` | Approved prop-recording null-render mock; **3/3 passed**, exit 0, clean error search. |
| `src/test/proResultsSwitchPage.test.tsx` | Ran alone unmodified: **2/2 passed**, exit 0; no missing-export, uncaught/unhandled or other Brief 98 error in stderr. Its Tour deep links use the pro path. No unnecessary mock or assertion change added. |

Individual sweep command:

```sh
bunx vitest run src/test/proResultsSwitchPage.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-sweep-proResultsSwitchPage.json > /tmp/profile98-sweep-proResultsSwitchPage.log 2>&1; echo "exit=$?"
```

Source-only/comment references, excluded because they do not render ProfilePageV2: `cb109MediaFirstEverywhere.test.tsx`, `cb116NameCoach.test.tsx`, `ep2EditProfileYou.test.tsx`, `ep5Completion.test.tsx`, `photoCropperWholePhoto.test.tsx`, `profileBioFull.test.tsx`, `profileRailFollowup.test.tsx`. No additional assertion change needs approval from this sweep.

## Existing test changes across Brief 98

The exact baseline-to-current diff is saved in **`approved-test-changes.diff`**, quoting every changed assertion, case name and mock with its old and new lines. This includes all prior approved changes, not just this step. The signed approval list remains in the reviews; subsequent rulings supersede its rejected proposals.

| File | Approved old → new / reason |
|---|---|
| `src/test/allHeroesMatch.test.tsx` | Club kicker with inline layout/Edit and 26px name → `ov48-kicker` on the **row**, no hero Edit, 28px name; exact row-node correction separately approved. |
| `src/test/brief34ProfileTenRail.test.tsx` | SECTION token checks → Head86 kicker/title/meta checks for Top 10 and Home club; Manage and owner/visitor content retained. Both changed case names appear in the diff. |
| `src/test/brief37ProfileSectionTitles.test.tsx` | Removed only the old `profileTitles.otherClubs` source entry from `uses`; other memberships are slim rows, not a headed section. No test case removed. |
| `src/test/cb116NameCoach.test.tsx` | `afterSubline={coachLine}` source assertion → optional coach node in the slim shell; no coach import/default protections retained. |
| `src/test/cr2CreatorProfile.test.tsx` | Two non-creator default-tab cases renamed from Posts to Overview; `profile-posts-content`/activity fallback → Overview stub/overview fallback; creator restrictions retained. |
| `src/test/fixProfileCompare1.test.tsx` | Whole-module Overview stub; profile-switch reset Posts stub → Overview stub; other assertions retained. |
| `src/test/fixProfileCompare1Close.test.tsx` | Whole-module Overview stub only; assertions unchanged. |
| `src/test/heroConnectExample.test.tsx` | Retired example masks/chart/index/five tiles/pill → real glass Connect, no invented example figures, no example handles and moved chart action/analytics source guard; changed names/quoted assertions in diff. **Hide decline test remains unchanged** under the ruling rejecting item 14. |
| `src/test/heroConnectPanel.test.tsx` | Five example tiles/ghost labels/example actions → glass title/copy/Connect and no example elements. |
| `src/test/oneIndexChart.test.tsx` | Old Hero chart placement strings → glassLines short-direction/span inputs plus Overview chart/title wiring; shared window/shortDelta protections retained. |
| `src/test/proOwnerClubs.test.tsx` | Whole-module Overview club stub; old separate club divider → absent divider. |
| `src/test/proProfileOwnerMenu.test.tsx` | Whole-module Overview stub only; owner menu assertions unchanged. |
| `src/test/profileBioFull.test.tsx` | Eight-line collapse case/name → three lines; expanded/overflow/More/Less protections retained. |
| `src/test/profileCoverFallback.test.tsx` | Three Add-a-cover geometry/visibility/hero-route cases renamed and rewritten to omission; editor destination/fallback protection retained. |
| `src/test/wagrProfileLine.test.tsx` | `no change this week` → `No change this week`; example tile count 5 → 0, ranking exclusion retained. |
| `src/test/wagrProfileLinePage.test.tsx` | Whole-module Overview stub only; ranking interaction assertions unchanged. |
| `src/components/profile/clubs/ClubsCard.zeroRounds.test.tsx` | Old Home club/people locale output → Head86 and **1 other member on clbhouz**; rounds label → ROUNDS HERE; secondary count case renamed to membership without count chip. |
| `src/test/profileHeroClubWhite.test.tsx` | Two cases renamed: amber-painted kicker → `ov48-kicker` club/DOM order; W_55 prompt → full-white prompt/callback. Name 26px inline → class plus CSS 28px; inline 700/0 tracking/1.1 line height → class plus exact CSS 700/-0.04em/1.04. Source token check confirms prompt #F8FAFC. Each conversion is quoted below. |
| `src/test/hh3EntryGate.test.tsx` | Three hero-owned eligibility assertions/waits → Overview-owned assertions/waits, true/false/false unchanged, as detailed above. |

No existing test case is deleted. All renamed cases and all old/new assertions are quoted in the exact diff appendix; mock-only files are explicitly distinguished above. `linkedHandicapProfile.test.tsx` and `proVerification2Hero.test.tsx` were repaired through app-only compatibility, not edited. No button-guard KNOWN list or no-press-scale test change.

### profileHeroClubWhite conversions

- `expect(name.style.fontSize).toBe('26px')` → `expect(name).toHaveClass('pf98-name')` and source regex for `.pf98-name { ... font-size:28px }`.
- `expect(name.style.fontWeight).toBe('700')` → the same class assertion plus source regex for `font-weight:700`.
- `expect(name.style.letterSpacing).toBe('0')` → the same class assertion plus source regex for `letter-spacing:-.04em` (also accepts equivalent `-0.04em`).
- `expect(name.style.lineHeight).toBe('1.1')` → the same class assertion plus source regex for `line-height:1.04`.
- Kicker inline colour/size/weight/tracking/case/ellipsis reads → row's `ov48-kicker` class, contained club name and DOM order before the name, exactly as approved.
- Prompt inline W_55 colour → button's `pf98-add-home` class, source binding to `--ov48-ink`, concrete shared `#F8FAFC` token and unchanged callback semantics.

## Shard runner history

- Earlier clean JSON/nonzero shard 1: 2,896/2,896 passed; the later default+JSON diagnostic showed uncaught missing `useHandicapTrend` mock errors in HH3 through Overview. Those assertions had passed despite the runtime errors. Logs and prior stop reports remain retained, not overwritten.
- The diagnostic default+JSON attempt hit the foreground 600-second tool limit and produced no final JSON/exit.
- This step's first JSON-only foreground attempt also hit 600 seconds. Its JSON path still held the **old** file dated 08:49; that stale file was not counted as a new result. Process inspection confirmed the runner had been killed. No assertion failure or missing-export hit was produced before the timeout.
- The longer-allowance retry uses exactly the requested JSON-only command with two workers, one shard at a time. Removing the stale temporary JSON before retry prevents mistaking old results for current output. Timeout is an apparatus limitation, not a clean runner exit.

## Final suite results and per-file reconciliation

Command for each shard, one at a time:

```sh
bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-after-N.json > /tmp/profile98-after-N.log 2>&1; echo "exit=$?"
```

| Shard | Executed | Passed | Failed | Files | Exit |
|---|---:|---:|---:|---:|---:|
| 1 | 2,896 | 2,896 | 0 | 262 | 0 |
| 2 | 2,825 | 2,825 | 0 | 262 | 0 |
| 3 | 2,903 | 2,902 | 1 | 262 | 1 |
| 4 | Not run | — | — | — | — |

All three completed logs have zero hits for `Unhandled`, `Vitest caught`, and `export is defined`. Shard 1 finished in the longer-allowance run after 8m41s. The HH3 unhandled errors are absent from this completed run.

Partial per-file reconciliation against baseline: shard 1 has no count deltas; shard 2 adds only `src/test/profile98.test.tsx` (**0 → 17**); shard 3 has no count deltas. Total executed so far: **8,624 tests / 786 files**, 8,623 passed, 1 failed. These are partial-run totals, not a full after-suite total.

### Unexpected shard-3 failure — exact tool output

File: `src/test/brief18EyebrowInk.test.tsx:180:68`

Test: **every Part 1 eyebrow declaration computes to rgb(248, 250, 252)**

```text
AssertionError: src/components/profile/clubs/ClubsCard.tsx [clubs.homeClub] is found exactly once: expected +0 to be 1 // Object.is equality
```

The existing source guard expects the legacy `clubs.homeClub` declaration in ClubsCard and finds none in the redesigned source. No test or app fix was applied, no rerun attempted, and shard 4 was not started. The full log and JSON for shards 1–3 are retained alongside this report. A ruling on this failure is required before further changes or the final full-suite report.

## Scope and data

All changed source paths are listed in `touched-files.txt`. `handicap_visibility` is carried by the existing profile payload into Overview; absent or non-friends visibility does not invent a privacy explanation. Existing WHS, rounds, social counts, Top 10 and club readers supply presentation figures; no new server function was introduced.

Read-only `git diff 9473e2d0a7 -- src/features/pro-profile src/components/profile/hero/HeroShell.tsx src/pages/BusinessProfilePage.tsx` returns no changes. ProProfileBuildOne and the entire pro-profile directory, HeroShell and BusinessProfilePage remain unchanged. No SQL, migration, feed_config, round_pool_cap, engine/audio, global Query defaults or persister changes.

## Verification not run on a device

Own and visitor profiles at 320, 375 and 390px; long two-line name; friends-only profile; new member; creator with six tabs; `?tab=activity` and Top 10 comment deep links; opening a last-five round. These remain unverified on a signed-in device and assigned to Ben as previously agreed. Unit/source tests are not represented as device verification. No manual build or typecheck was run this step; the harness owns those checks.

## Commit

Approved HH3 fix and sweep evidence commit: `bb62e35456`. This stop/result update is committed separately; its hash is given in the closing response. Prior implementation checkpoints and diagnostic reports are preserved in history.