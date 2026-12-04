# Brief 98 — stopped for test approval

Focused new check: `src/test/profile98.test.tsx` — **15/15 passed**. Typecheck passed. No existing test has been edited.

Older focused run: **523 tests, 481 passed, 42 failed**. Baseline remains **11,741 / 1,045**; no full shard has been run. The 42 failures are itemised below. No failure is being hidden or rerun away.

## App-only corrections proposed first (no test edits)

1. `LinkedHandicapNotice` is shared with the frozen Rounds empty state. Restore its legacy management notice by default and make only `ProfileHero` opt into the Brief 98 glass waiting notice. This fixes `linkedHandicapProfile.test.tsx:28` and `:34` without changing those tests.
2. Preserve the standalone `ProfileHero` professional descriptor for a supplied `proMember`, while the actual tour-pro page remains on `ProProfileBuildOne`. This fixes both `proVerification2Hero.test.tsx:25` cases without changing that test.
3. Move `ProfileTabSwitcher` into `ProfilePageV2.tsx` (the brief's tab-system owner), so page tests can mock only `ProfileOverviewTab` without evaluating its data-hook imports.
4. Preserve the old chart tap analytics/destination by wrapping the moved Overview chart in the existing `profile_index_chart_tap` + Handicap action.

## Mock-only page failures (12 tests)

These whole-page tests mock the old `ProfileHero`, so the new real Overview imports hooks their mocks do not define. Add a whole-module `@/components/profile/overview/ProfileOverviewTab` mock exporting `ProfileOverviewTab` (a small `data-testid="profile-overview-content"` stub where the default tab is asserted). No partial `importOriginal` mock and no translated-word mocks.

- `cr2CreatorProfile.test.tsx:119` — old: anonymous default finds `profile-posts-content`; new: default finds `profile-overview-content`, with no creator read and no Videos button.
- `cr2CreatorProfile.test.tsx:146` — old: signed-in non-creator defaults to Posts and a Videos link replaces to `?tab=activity`; new: defaults to Overview and replaces to `?tab=overview`.
- `fixProfileCompare1.test.tsx:81` — old: compare mount exists; new: unchanged after adding the Overview mock.
- `fixProfileCompare1.test.tsx:93` — old: `?tab=handicap` strips with REPLACE and compare opens; new: unchanged after the mock.
- `fixProfileCompare1.test.tsx:103` — old: switching profiles resets to `profile-posts-content`; new: resets to `profile-overview-content`.
- `fixProfileCompare1.test.tsx:111` — old: form callback opens `round-sheet`, second tap closes, no navigation; new: unchanged after the mock.
- `fixProfileCompare1.test.tsx:129` — old: own index reaches `own-handicap`; new: unchanged after the mock.
- `fixProfileCompare1Close.test.tsx:69` — old: mounted sheet retains its id through close then clears; new: unchanged after the mock.
- `proOwnerClubs.test.tsx:102` normal — old: finds `clubs-card` and a `0.5px solid` divider; new: Overview stub contains the club block and the old divider is absent.
- `proOwnerClubs.test.tsx:102` teaching_pro — same old → same new as normal.
- `proProfileOwnerMenu.test.tsx:93` — old: owner menu items/order; new: unchanged after the Overview mock.
- `wagrProfileLinePage.test.tsx:93` — old: ranking opens and scrolls the tab bar; new: unchanged after the Overview mock.

## Design assertions (26 tests)

1. `allHeroesMatch.test.tsx:76` — old: kicker parent inline `display:flex`, `justifyContent:space-between`, contains Edit, name `26px`; new: kicker uses `ov48-kicker`, no hero Edit control, name `28px`, no shadow, club absent beneath the name.
2. `brief34ProfileTenRail.test.tsx:116` — old: `.ten-profile-kicker`, `.ten-manage`, `h2` use `SECTION_EYEBROW`/`SECTION_TITLE`; new: Head86 uses `.ov48-kicker`, `.cp86-title`, `.cp86-meta`, own/visitor titles unchanged and Manage remains.
3. `brief34ProfileTenRail.test.tsx:128` — old: `[data-clubs-title]` and previous sibling use SECTION tokens; new: Home club Head86 uses `.ov48-kicker`/`.cp86-title`, with new own/visitor sentence titles.
4. `brief37ProfileSectionTitles.test.tsx:43` — old: `ClubsCard.tsx` must contain `profileTitles.otherClubs`; new: remove that one ClubsCard entry from `uses` because other memberships are now slim rows, not a titled subsection. Other source guards unchanged.
5. `cb116NameCoach.test.tsx:52` — old: source contains `afterSubline={coachLine}`; new: source contains the optional `coachLine` node in the pf98 slim coach shell; no coach import and no default assignment assertions unchanged.
6. `heroConnectExample.test.tsx:63` — old: example display opacity/masks/crop; new: simple glass connect panel has title/copy/Connect and no example display/chart.
7. `heroConnectExample.test.tsx:94` — old: five inert example tiles; new: one Connect button calls `onConnect`, with no example tiles or analytics.
8. `heroConnectExample.test.tsx:105` — old: inert example chart button; new: no example chart exists.
9. `heroConnectExample.test.tsx:114` — old: inert example index button; new: no example index exists.
10. `heroConnectExample.test.tsx:135` — old: Hero chart/index analytics; new: moved Overview chart emits `profile_index_chart_tap`, no example handles; Hero itself has no form chart.
11. `heroConnectExample.test.tsx:165` — old: fixed example 12.4 shown and member figures withheld; new: no fixed example figure, only connect copy; member/trend figures are not invented in the disconnected card.
12. `heroConnectExample.test.tsx:174` — old: one example pill; new: no example pill, while the real glass panel remains.
13. `heroConnectExample.test.tsx:187` — old: constant data checks plus five rendered approved round tiles; new: retain constant checks if desired, assert zero rendered example tiles.
14. `heroConnectExample.test.tsx:192` — old: Hide button calls decline; new: no Hide button in Brief 98; the existing `hideConnectPrompt` gate still removes the panel. (No decline call is claimed.)
15. `heroConnectPanel.test.tsx:77` — old: five example tiles, two ghost labels and two example actions; new: title/copy and one Connect action, zero example tiles/labels/actions.
16. `oneIndexChart.test.tsx:58` — old: Hero source contains `const shortDirection = win90.direction`; new: Hero passes `shortDirection: win90.direction` to `glassLines`, and Overview uses the same window for its chart/title. The exact `shortDelta` assertion stays.
17. `oneIndexChart.test.tsx:88` — old: Hero source contains `window: span90 }` and `axisWindow={span90}`; new: Hero passes `shortSpan: span90`; Overview passes `span90` to `formTitle` and `spanLabel={span90}` to `IndexWindowChart`.
18. `profileBioFull.test.tsx:86` — old: test name/assertion `BIO_COLLAPSED_LINES` is 8 and clamp is 8; new: name/assertion is 3 and clamp is 3. Expanded/no-overflow/More/Less assertions unchanged.
19. `profileCoverFallback.test.tsx:276` — old: Add a cover pill geometry and callback; new: no add-cover control exists even when the legacy optional props are supplied; fallback cover remains.
20. `profileCoverFallback.test.tsx:305` — old: own/no-cover shows the pill; new: own and visitor both omit it, with or without their own cover.
21. `profileCoverFallback.test.tsx:315` — old: Hero source contains `navigate('/edit-profile?src=cover')`; new: it does not; existing `arrivalAction('cover')` and EditProfile destination assertions stay unchanged.
22. `wagrProfileLine.test.tsx:45` — old: `no change this week`; new: `No change this week` per Brief 98.
23. `wagrProfileLine.test.tsx:51` — old: HeroConnectExample has five example tiles and no ranking line; new: zero example tiles and no ranking line.
24. `proVerification2Hero.test.tsx:25` — **resolved app-only above; no edit requested**.
25. `linkedHandicapProfile.test.tsx:28` — **resolved app-only above; no edit requested**.
26. `linkedHandicapProfile.test.tsx:34` — **resolved app-only above; no edit requested**.
27. `ClubsCard.zeroRounds.test.tsx:69` — old: single `getByText('Home club')` and `clubs.peopleB`; new: Head86 kicker is present and the slim row reads `1 other members on clbhouz`; no home figure/count is invented.
28. `ClubsCard.zeroRounds.test.tsx:84` — old: `clubs.roundsHere`; new: `ROUNDS HERE` with the real count and no secondary round count.
29. `ClubsCard.zeroRounds.test.tsx:91` — old: `clubs.roundsCount:1`; new: secondary slim row is `Also a member at Secondary club` with no round-count chip; no nine-hole round is counted in home figures.

(Items 24–26 are included so every one of the 42 observed failures reconciles by name; they need no test approval.)

## Requested approval

Approve the app-only compatibility fixes, the listed Overview mocks, and exactly the listed old → new test changes. No other existing test edit is authorised. After approval I will rerun the focused files, then stop again for any unexpected failure before the four sequential JSON shards.
