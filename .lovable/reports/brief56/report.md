# Brief 56 — nothing changes size when touched

Illustrative test data for screenshots; no SQL, no migrations, feed_config untouched, round_pool_cap 30.

## Audit table

| File | Line | Was | Now |
|---|---|---|---|
| src/components/watch/proshop/WatchMoodChips.tsx | 43 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/loop-tab/LoopCard.tsx | 443 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/loop-tab/LoopCard.tsx | 531 | `active:scale-[0.97]` | `className="active:opacity-70` |
| src/components/leaderboard/courses/CourseRegionPills.tsx | 79 | `active:scale-[0.96]` | `className="active:opacity-70` |
| src/components/shared/overlay/ReviewOverlayCore.tsx | 153 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/header/PostingAsPill.tsx | 166 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/header/PostingAsMenu.tsx | 389 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/header/PostingAsMenu.tsx | 577 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/header/PostingAsMenu.tsx | 651 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/ui/button.tsx | 12 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/ui/button.tsx | 17 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 18 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 19 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 20 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 21 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 22 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 24 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/ui/button.tsx | 25 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/shared/GlassCard.tsx | 26 | `active:scale-[0.98]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 886 | `active:scale-[0.97]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 893 | `active:scale-[0.97]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 919 | `active:scale-[0.97]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 1193 | `active:scale-[0.98]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 1198 | `active:scale-[0.98]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 1239 | `active:scale-[0.98]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 1317 | `active:scale-[0.98]` | `active:opacity-70` |
| src/pages/ProfilePageV2.tsx | 1400 | `active:scale-[0.96]` | `active:opacity-70` |
| src/pages/PostDeepLinkPage.tsx | 415 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/profile/handicap/whs/sections/invite-to-clbhouz/invitePresentation.tsx | 37 | `active:scale-100` | `(none; other press state)` |
| src/components/discover/DiscoverFriendsShellRow.tsx | 56 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/discover/DiscoverExploreShellRow.tsx | 60 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/discover/DiscoverExploreShellRow.tsx | 87 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/profile/edit-v2/SegToggle.tsx | 36 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/profile/ProfileAchievementsRail.tsx | 177 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/profile/PrivateProfileGate.tsx | 45 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/profile/PrivateProfileGate.tsx | 59 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/profile/handicap/whs/sections/PersonalBestsSection.tsx | 353 | `active:scale-100` | `(none; other press state)` |
| src/components/courses/RateNudge.tsx | 52 | `active:scale-[0.97]` | `className="active:opacity-70` |
| src/components/courses/RateNudge.tsx | 88 | `active:scale-[0.985]` | `className="active:opacity-70` |
| src/components/courses/review/ReviewResponseBlock.tsx | 256 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/courses/review/ReviewResponseBlock.tsx | 420 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/courses/phase5/PlanningSignals.tsx | 53 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/courses/network/UnseenReviewsBanner.tsx | 38 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/courses/network/NetworkHighlightCarousel.tsx | 72 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/business/AddBusinessCard.tsx | 46 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/course-media-tab/CourseMediaTabNew.tsx | 226 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/course-media-tab/CourseMediaCanonGrid.tsx | 200 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/courses/course-detail/ClaimCourseSheet.tsx | 104 | `active:scale-[0.98]` | `active:opacity-70` |
| src/components/courses/course-detail/ClaimCourseSheet.tsx | 565 | `active:scale-[0.99]` | `active:opacity-70` |
| src/components/profile/courses/AllCoursesList.tsx | 471 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/profile/courses/AllCoursesList.tsx | 557 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/common/ScrollToTopGlass.tsx | 89 | `active:scale-95` | `active:opacity-70` |
| src/components/courses/UnifiedCourseCard.tsx | 127 | `active:scale-[0.99]` | `active:opacity-70` |
| src/components/courses/UnifiedCourseCard.tsx | 203 | `group-active:scale-[1.02]` | `(none; other press state)` |
| src/components/courses/ReviewRailSlot.tsx | 173 | `active:scale-100` | `(none; other press state)` |
| src/components/posts-tab/PostsTabContent.tsx | 302 | `active:scale-[0.97]` | `active:opacity-70` |
| src/components/clubhouse/FriendsEmptyState.tsx | 302 | `active:scale-[0.98]` | `className="active:opacity-70` |
| src/components/clubhouse/FriendsEmptyState.tsx | 516 | `active:scale-[0.96]` | `className="active:opacity-70` |
| src/components/clubhouse/FriendsEmptyState.tsx | 576 | `active:scale-[0.98]` | `className="active:opacity-70` |
| src/features/activity-v2/ActivityPageV2.tsx | 98 | `active:scale-[0.96]` | `active:opacity-70` |
| src/features/search-v2/components/SearchEmptyState.tsx | 90 | `active:scale-[0.97]` | `className="active:opacity-70` |
| src/features/search-v2/components/SearchEmptyState.tsx | 421 | `active:scale-[0.96]` | `className="active:opacity-70` |
| src/features/profile-sheet-v2/components/YourCourseAnalyticsSheet.tsx | 188 | `active:scale-[0.99]` | `className="active:opacity-70` |
| src/features/profile-sheet-v2/components/YourCourseAnalyticsSheet.tsx | 424 | `active:scale-[0.99]` | `className="active:opacity-70` |
| src/features/tourhub/components/TourIsland.tsx | 154 | `active:scale-[0.94]` | `className="active:opacity-70` |
| src/features/tourhub/components/TourIsland.tsx | 168 | `active:scale-[0.98]` | `className="active:opacity-70` |
| src/features/tourhub/components/TourSwitcherPills.tsx | 27 | `active:scale-[0.97]` | `active:opacity-70` |
| src/features/tourhub/components/TourSwitcherAffordance.tsx | 51 | `active:scale-[0.96]` | `className="active:opacity-70` |
| src/features/tourhub/news/StoryBody.tsx | 331 | `active:scale-[0.99]` | `className="active:opacity-70` |
| src/features/tourhub/news/StoryBody.tsx | 604 | `active:scale-[0.99]` | `className="active:opacity-70` |
| src/features/tourhub/news/StoryBody.tsx | 693 | `active:scale-[0.99]` | `className="active:opacity-70` |
| src/features/tourhub/news/NewsTab.tsx | 130 | `active:scale-[0.995]` | `className="active:opacity-70` |
| src/components/ui/Pressable.tsx | 52–83 | card 0.97 / icon 0.94 / toggle 0.96 pressedScale; inline `scale()` on press | pressedScale null for all; card/icon pressedOpacity 0.7 (inline opacity); toggle keeps pressedBg; row/media unchanged; header comments updated, FLIP ordering kept |
| src/components/feed/InlineReviewCard.tsx | 118 | whileTap scale 0.98 | whileTap opacity 0.7 |
| src/components/achievements/EliteGameCard.tsx | 537, 589–1232 (10), 1336 | tapProps / whileTap scale 0.98 / 0.99 | opacity 0.7 |
| src/components/courses/CourseSearchSheet.tsx | 380 | whileTap scale 0.98 | whileTap opacity 0.7 |
| src/components/feed/FeedActionRail.tsx | 116 | pressed ? scale(0.92) | pressed ? opacity 0.7 |
| src/components/profile/handicap/gam/_shared/GamAtoms.tsx | 63 | pressed ? scale(0.995) | pressed ? opacity 0.7 |
| src/audio/MuteButton.tsx | 128, 186 | pointerdown scale(0.92) / scale(0.96) | pointerdown opacity 0.7, cleared on up/leave |

Kept by rule: `src/components/ui/slider.tsx:30` thumb `active:scale-110`, `src/index.css` rating slider thumb `:active scale(1.08)`.
`active:scale-100` (3 sites) only neutralised the old Button shrink; removed with no replacement, so those now inherit Button's base `active:opacity-70`.

## Ben's rulings applied (29 November 2026)
- `src/features/post-v2/components/golf/GolfPostSections.tsx` — removed the long-press/reorder `scale(1.06)`. Tiles now translate at natural size; lifted shadow is `0 8px 24px rgba(0,0,0,.45)` and outline is `1px solid rgba(255,255,255,.35)`, supplied through global composer tokens. Reduced-motion users retain the static lift distinction. Hold timing, drop/reorder, pointer cancellation and ownership are unchanged.
- `src/components/feed/FeedActionRail.tsx:126` — retained the keyed heart confirmation `initial scale 0.8 → 1` unchanged. The guard's allowed list matches only the exact expression `animateKey ? { scale: 0.8 } : false` in this file; its comment explains this is after-tap confirmation, not finger-down feedback. Self-checks reject another file, another scale value and whileTap in this file.
- Extended the guard to inspect conditional/short-circuit/imperative dragging, isDragging, lifted, isLifted, active-drag and reorder states, including multiline expressions; slider-thumb exceptions remain.

## Guard
`src/test/noPressScale.test.ts` scans every non-test .ts/.tsx/.css under src; includes a matcher self-check. AGENTS.md line added (one of my own notes moved to `ContentPage.tsx` header to stay within budget).

## Tests
Added `noPressScale.test.ts` (2) and `brief56PressFeedback.test.tsx` (12: 9 Button variants, 3 Pressable). No tests deleted or renamed.
Authorized assertion extension: `noPressScale.test.ts` > “the matcher catches each banned pattern and allows the slider thumb” keeps its original assertions and adds drag/lift/reorder and narrow confirmation-exception self-checks, including `expect(findPressScale('const style = isDragging && {\n transform: "scale(1.06)"\n};', false)).toHaveLength(1);`. Reason: Ben explicitly required detection of dragging/lifted/reorder scaling with a matcher self-check. The new assertion failed; it has not been loosened or removed.
Authorized saved snapshot update: `src/test/__snapshots__/pf1bFeedCard.test.tsx.snap`, snapshot `PF1B feed card golf context > renders a post with no context exactly as before 1`, used by `expect(container.innerHTML).toMatchSnapshot();`. Exactly three footer-icon transition strings changed, each from `transition: transform 90ms cubic-bezier(0.2, 0, 0.2, 1)` to `transition: opacity 90ms cubic-bezier(0.2, 0, 0.2, 1)`. Reason: direct consequence of Ben's no-size-change rule, explicitly authorized Option A. No other snapshot changed; the test source and assertion are unchanged. This snapshot passed the focused run.
Pressable toggle: tint is not asserted because jsdom drops `hsl(var(--muted) / 0.60)`; transform-free assertion applies to all three.

## Shards — STOPPED at shard 3
Baseline 10,971 / 972. Shard 1: 2,614 / 244 passed. Shard 2: 2,594 / 244 passed. Shard 3: 1 failed / 2,789 passed (2,790 / 244). Shard 4 cancelled at the stop.
Unexpected failure: `src/test/pf1bFeedCard.test.tsx` > "PF1B feed card golf context > renders a post with no context exactly as before" — `Snapshot ... mismatched`. The only difference: the footer like/comment/share icon Pressables' inner style `transition: transform 90ms cubic-bezier(0.2, 0, 0.2, 1)` is now `transition: opacity 90ms cubic-bezier(0.2, 0, 0.2, 1)` (Pressable icon variant). Not changed; awaiting a ruling.

## Ruling verification — STOPPED on a new guard self-check
Command: `bunx vitest run src/test/noPressScale.test.ts src/test/brief56PressFeedback.test.tsx src/test/brief23PostStrip.test.tsx src/test/pf1bFeedCard.test.tsx --maxWorkers=2`.
Result: **33 executed tests / 4 files; 32 passed, 1 failed; exit 1**. Full log: `logs/rulings-focused.log`.

Tool's error:
```text
FAIL src/test/noPressScale.test.ts > Brief 56 — no press scale anywhere in src > the matcher catches each banned pattern and allows the slider thumb
AssertionError: expected [ …(2) ] to have a length of 1 but got 2
❯ src/test/noPressScale.test.ts:99:99
```
The new `isDragging && { transform: "scale(1.06)" }` self-check is counted twice: once by the new TypeScript condition scan and once by the CSS-rule scan also inspecting the JavaScript text. The all-source guard passed; unchanged reorder tests, press-feedback tests and the authorized snapshot passed. No repair or test adjustment followed the failure: stopped under Ben's instruction. Shards 3 and 4 were not started; shards 1 and 2 were not rerun.

Count reconciliation: before Brief 56 **10,971 tests / 972 files**; scope after Brief 56 **10,985 / 974** (+2 tests/+1 file `noPressScale.test.ts`, +12/+1 `brief56PressFeedback.test.tsx`). This ruling adds **0 tests / 0 files**: the existing matcher self-check was extended, and one saved snapshot was updated. The full post-change suite has not completed successfully; the scope total is not a passing-run claim.

## Screenshots (390, temporary harness, test data, deleted before commit)
`390_ten_card_rest.png`, `390_ten_card_pressed.png`. Measured card box 264×322 at (16,52) at rest and pressed; opacity 1 → 0.7; computed transform `none`.
