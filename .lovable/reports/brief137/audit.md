# Brief 137 — Phase 1 audit (no app or test changes)

Baseline: 13,104 tests / 1,085 files (68ad61722c). Static source audit only. No computed styles, no device. Where a value or an opener could not be resolved, the line says **unresolved**. Appendix A and B are the full per-render tables for the sections they cover.

## 1. Sheet primitives

| # | Primitive | File | Paints today | Renders |
|---|---|---|---|---|
| P1 | `BottomSheet` (shared) | `src/components/ui/BottomSheet.tsx` | surface `SHEET_SURFACE #16161A` (canon) or `PANEL_SHEET_SURFACE #141418` ('panel'); backdrop `rgba(0,0,0,.55)` / `.6` panel; top radius 20 (prop `topRadius`); grabber `rgba(255,255,255,.18)`, 36×4, radius 2, pad `10px 0 4px` (props); **no top edge line**; mid-detent fade transparent→surface (`:578-594`, only with detents); surface enforced after caller style (`:551-564`) | **82** JSX renders in 78 files (mechanical count) |
| P2 | `BottomSheet` (composer) | `src/features/post-v2/components/BottomSheet.tsx` | surface `CT.canvas = SHEET_SURFACE #16161A`; backdrop gradient `rgba(15,17,23,.62→.45)`; radius 20; shadow `0 -8px 24px rgba(15,17,23,.18)`; grabber `rgba(255,255,255,.18)`; no top edge. `.pw134-sheet` (post-wizard128.css:238) overrides to `#0A0A0C` + 1px `rgba(255,255,255,.08)` top | **15** renders in 13 files |
| P3 | Radix `Sheet` | `src/components/ui/sheet.tsx` | `bg-card` (#16161A), `border-border/10`, backdrop `bg-black/80`, default side right, bottom max 85dvh, no grabber | **14** `<SheetContent>` |
| P4 | Vaul `Drawer` | `src/components/ui/drawer.tsx` | `var(--cm-surface-card)` (:51) | **2** |
| P5 | `GamSheet` (wrapper over P1) | `src/components/profile/handicap/gam/_shared/GamSheet.tsx` | P1 canon | **2** (Launch, Streaks) |
| P6 | `BizcSheet` | `src/features/business-create/BusinessCreateStep3.tsx:29-58` | see Appendix B §1D | per Appendix B |
| W | Wrappers over P2: `KeyboardSearchSheet`, `ReviewCourseSearchSheet`, `KeyboardClubSearchSheet` | `src/features/composer-flow`, `src/features/home-club` | review branch `#0A0A0C` via pw134; club branch `#0A0A0C` via `post-or-review.css:3` | 4 wrapper call sites, not extra surfaces |
| — | `ExploreSheetShell` (wrapper over P1) | `src/components/explore-tab-new/courseled/ExploreSheetShell.tsx:29` | P1 canon; header rule white .10 | callers: CompetitionBoards:73,89,104; BoardSeeAllSheet:100; Top100RaceSection:49; ScoresLeaderboardsPage:577 (children caller-supplied) |

## 2. Sheets — one row per render

### 2.1 P1 renders, part 1 (29)
| Sheet | Render | Opens from | Surface | Old-surface elements |
|---|---|---|---|---|
| Access request decision | business/AccessRequestsSection.tsx:116 | Approve/Decline on a request | #16161A | role cards `#1C1C21` (index.css:778) |
| Mention actions | business/BusinessMentionsRail.tsx:77 | ⋯ on a mention | #16161A | icon bg `--tee-sheet-inset #1E1E23` (businessMentions.css:22) |
| Nearby courses | business/BusinessNearbyCourses.tsx:136 | See all on nearby courses | #16161A | rules `--biz110-rule` .05 |
| Claim your course | business/ClaimYourCourseSheet.tsx:129 | Claim on business home | #16161A | shared fields white .06; rows BIZ.hair .10 |
| Meet the team (legacy) | business/ClubVisiting.tsx:108 | Meet the team | #16161A | BusinessTeamTab Panel `MEMBER_PANEL #16161A` (BusinessTeamTab.tsx:54-74) |
| Team (Visiting110) | business/ClubVisiting.tsx:167 | team/coaches row | #16161A | same Panel #16161A |
| Rate which course | business/ClubWhatGolfersSay.tsx:82 | Rate it, multi-course club | #16161A | rules .06 |
| Request another course | business/RequestAnotherCourseSheet.tsx:225 | Missing a course? (club analytics) | #16161A | fields white .06 |
| Invite actions | business/TeamInvitesSection.tsx:192 | ⋯ on an invitation | #16161A | role cards `#1C1C21` |
| Team member actions | business/TeamListSection.tsx:297 | ⋯ / Review access / Add job title | #16161A | role cards `#1C1C21`; title input **`#141418`** (index.css:859); **hand-built switch** :179-184 (index.css:853-856) |
| Team see all | business/club/ClubTeamSection.tsx:94 | See all N team | #16161A | Panel #16161A |
| Course directory | courses/CourseDirectorySheet.tsx:147 | Courses search entry | #16161A (caller `SURFACE=MEMBER_PANEL` overridden) | header rule .10, chips .06 |
| Request a course | courses/RequestCourseSheet.tsx:109 | Request from directory | #16161A | fields .06 |
| Played tile | courses/browse/PlayedTileSheet.tsx:29 | Expanded tile, Who's playing | **panel #141418** | best cards `#16161B`, button `#1B1B20` |
| Claim course | course-detail/ClaimCourseSheet.tsx:671 | Claim/manage in course About | #16161A | local `SHEET=#16161A` (:52), incomplete circles `#16161A` (:493-501), logo `#23262E` |
| All holes | about/AllHolesSheet.tsx:329 | All holes (How it plays / Defends par) | #16161A | rules .10, tracks .08 |
| Your holes | you/YourHolesSheet.tsx:159 | your holes on course You | #16161A | rules .10 |
| Your rounds | you/YourRoundsSheet.tsx:100 | your rounds on course | #16161A | rules .10 |
| Rating filter | review/RatingFilterChips.tsx:78 | review rating filter | #16161A | rules .10 |
| Official vs golfers | top100/Top100CompareChart.tsx:78 | SEE ALL under comparison | #16161A | segmented tray `--t100b-panel #16161A` (top100Compare.css:1,6); fallback gradients `#1E1E23→#16161A` |
| Who's played most | top100/Top100Leaderboard.tsx:88 | leaderboard card | #16161A | `--t100b-panel` declared |
| Your hundred | top100/Top100YourHundred.tsx:9 | YOUR HUNDRED row | #16161A | children caller-supplied (**unresolved**) |
| Find golfers | explore-tab-new/FindGolfersSheet.tsx:478 | **no production caller found** | #16161A | empty block `A.PANEL #16161A` (:647) |
| Region | explore-tab-new/RegionSheet.tsx:29 | Discover region selector | #16161A | rules .10 |
| Courses played see all | courseled/CoursesPlayedSeeAllSheet.tsx:62 | See all, courses played | #16161A | fallback gradients #1E1E23→#16161A |
| Explore shell | courseled/ExploreSheetShell.tsx:29 | board See all etc. | #16161A | children caller-supplied |
| Latest reviews | courseled/LatestReviewsSheet.tsx:195 | **no production caller found** | #16161A | inactive chips `A.PANEL #16161A`; ReviewTile `#16161A` |
| Course stats | feed/CourseStatsSheet.tsx:163 | course statistics on course page | #16161A | `CHARCOAL=SHEET_SURFACE` declared, unused |
| Acting as | feed/FeedActorPicker.tsx:101 | Acting as [name] | #16161A | selected row .06 |

### 2.2 P1 renders, part 2 (25 + 2 GamSheet) — full table in Appendix A
FriendSheet, InviteFriendsSheet, LikesSheet, ReportSheet, ScheduledPostsList, AddCourseModal, PhotoActionSheet, GamSheet (+Launch, Streaks), CompareSheet, FlatBoardSheet, FullLeaderboardSheet, SentInvitesSheet, FriendsRoundsSheet, RecentRoundsCard, RoundsArchiveSheet, TopTenShareSheet, Top100ListProgressSheet, ProfileOnlySection, SettingsProfileListingsCard, CoachGolferSheet, CoachSheets, coach122Ui, CourseAnalyticsPanels, CourseCardPanel (sticky hole-table header `A.PANEL #16161A`, :1092-1102). `CoachingSection.tsx` has no direct render.

### 2.3 P1 renders, part 3 (28)
| Sheet | Render | Opens from | Surface | Old-surface elements |
|---|---|---|---|---|
| Circle see all | explore-magazine/CircleShelf.tsx:293 | circle shelf See all | #16161A | rules .10 |
| Standings see all | explore-magazine/StandingShelf.tsx:482 | standings See all | #16161A | rules .10 (MEMBER_PANEL at :232 is off-sheet) |
| Creators | explore-magazine/watch/CreatorsRow.tsx:127 | creators See all | #16161A | rules .10 |
| Home club picker | home-club/HomeClubPickerSheet.tsx:57 | Set home club (non-keyboard callers) | #16161A | current-club panel `A.PANEL #16161A` (:75) |
| Waiting for rating | played/WaitingForRating.tsx:51 | full list (**opener unresolved**) | #16161A | rows .05 |
| Pro explainer | pro-profile/ProAskSheets.tsx:43 | enable member questions | #16161A | `--pro-profile-card2` (**unresolved**) |
| Ask a pro | ProAskSheets.tsx:83 | ask a question | #16161A | textarea .05 |
| Questions for you | ProAskSheets.tsx:133 | owner inbox | #16161A | shared Switch |
| Answer | ProAskSheets.tsx:191 | Answer/Edit answer (sheet from sheet) | #16161A | card2 **unresolved** |
| All answers | ProAskSheets.tsx:224 | all answers | #16161A | card2 **unresolved** |
| Pro collection | pro-profile/ProCollectionSheets.tsx:20 | manage clubs/partners/career (**opener partly unresolved**) | #16161A | fields .05, shared Switch |
| Pro result | pro-profile/ProSeasonSection.tsx:25 | a season result | #16161A | tiles `--pro-profile-card #141418` |
| Pro status | pro-verification/ProStatusSheet.tsx:33 | Edit Profile pro status | `--pro-controls-sheet` (**unresolved**) | — |
| Your course analytics | profile-sheet-v2/YourCourseAnalyticsSheet.tsx:616 | Posting As menu / search empty state | #16161A | result cards `A.PANEL #16161A`; cards `#17171B`; field + tiles `#1E1E23` (:667,718) |
| Tour picker | tourhub/TourPickerSheet.tsx:110 | tour switcher | #16161A | tint constants **unresolved** |
| Our record | HybridHeroBands/OurRecordSheet.tsx:26 | How we pick | #16161A | tiles .04 |
| Picks | HybridHeroBands/PicksSheet.tsx:64 | a pick in hero | #16161A | selected tab `--pick-tab-selected #24242A` |
| Player season | player-v2/sections/TournamentsSection.tsx:25 | full results | #16161A | rules .06 |
| All tee times | tournament-v2/sections/AllTeeTimesSheet.tsx:166 | all tee times | #16161A | child TeeTimesFirstGroups **unresolved** |
| Full board | tournament-v2/sections/FullBoardSheet.tsx:205 | full leaderboard | #16161A | tiles `#1E1E23` (:257); body `SHEET_SURFACE`, `--tour-board-head rgba(22,22,26,.94)` (sticky), `--hero-round-surface SHEET_SURFACE` |
| Holes | tournament-v2/sections/HolesHybridSheet.tsx:48 | All holes, tournament | **`#111114!important`** (tour-holes-hybrid.css:6,18) | segmented/sort `#141418` |
| Moments | tournament-v2/sections/MomentsSection.tsx:68 | moments full list | #16161A | tiles .06 |
| Live field | tournament-v2/sections/TournamentLiveHybrid.tsx:127 | all players, live | #16161A with child `.tournament-v3` **#0A0A0C** body | — |
| Field | tournament-v2/sections/TournamentV3Sections.tsx:45 | All players | #16161A with child #0A0A0C | — |
| Conversation menu | messaging-v2/ConversationRow.tsx:395 | long-press a conversation | #16161A | dark SheetHeader |
| Conversation settings | messaging-v2/ConversationSettingsSheet.tsx:416 | thread details | #16161A | `RAISED #27272E`; `HAIRLINE #252E39` |
| Add people | ConversationSettingsSheet.tsx:1012 | Add people (sheet from sheet) | #16161A | `#27272E` chips/rows |
| New message | messaging-v2/NewConversationSheet.tsx:407 | inbox compose | #16161A | `#27272E`; group panel `#1E1E23` (:469,477) |

### 2.4 P2 renders (15) + wrappers (4)
| Sheet | Render | Opens from | Surface | Old-surface elements |
|---|---|---|---|---|
| Played with | feed/PostGolfTags.tsx:194 | Played with on a post | **#16161A** (no pw134) | — |
| Video About | video-details/VideoAboutSheet.tsx:28 | video About | **`#17171B`** (`--video-sheet`) | — |
| Keyboard search | composer-flow/KeyboardSearchSheet.tsx:29 | wrapper | #0A0A0C | review field `#141418`, cards `#1B1B20` (already canon) |
| Options | post-v2/StageComposer.tsx:1050 | composer options | #0A0A0C (pw134) | cards ink .06 |
| Keep this post? | StageComposer.tsx:1072 | leave composer | #0A0A0C | — |
| Drafts | DraftsSheetV2.tsx:39 | Drafts | #0A0A0C | confirm card `#18181D→#131317`; thumb `#232329` |
| Cover frame | CoverFrameSheet.tsx:33 | cover frame | #0A0A0C | Apply text `#16161A` (CT.canvas) |
| Adjust | AdjustSheet.tsx:169 | adjust photo | #0A0A0C | Apply text `#16161A` |
| Video details | video/VideoDetailsSheets.tsx:46 | credit/link/thanks/gear | #0A0A0C | — |
| Course tag | CourseTagSheet.tsx:45 | course field | #0A0A0C | search `#1C1C21` (post-flow.css:9) |
| Schedule | ScheduleSheetV2.tsx:23 | Schedule post | #0A0A0C | card + field `#1C1C21` |
| Rounds | golf/ComposerGolf.tsx:56 | change round | #0A0A0C | — (hand-built switch at :26 is off-sheet) |
| Shot tag | golf/GolfPostSections.tsx:222 | shot tag | #0A0A0C | cells `#1F1F25` |
| Find someone | GolfPostSections.tsx:360 | add Played with | #0A0A0C | search `GP.panel #16161A` (:363) |
| Scheduled posts | ScheduledPostsSheetV2.tsx:92 | scheduled posts | #0A0A0C | skeletons `MEMBER_CELL #1E1E23` |
| Wrappers | ReviewCourseSearchSheet.tsx:27; ReviewReceipt.tsx:120; KeyboardClubSearchSheet.tsx:26; HomeClubPickerHost.tsx:12 | receipt Find another; Edit profile club search | #0A0A0C | club no-results card `A.PANEL #16161A` (RequestCourseCTA.tsx:69-87) |

### 2.5 Other primitives and hand-built sheets — Appendix B §1–2
- Radix Sheet (14): BusinessReviewsPage:119, ExternalLinkSheet:70 (`A.PANEL`), DisconnectConfirmSheet:26, DeleteAllDataConfirmSheet:31, DeleteAccountConfirmSheet:46 (`A.PANEL`), MapExpandedView:266, **GenderPromptSheet:150 (`#FFFFFF` light sheet)**, BreakdownsPickerSheet:109 (`SHEET_SURFACE`), CourseWebsiteSheet:316 (`#16161A`), ActivityActionsSheet:153 (`A.PANEL`), WagrLinkSheet:48, SettingsWagrCard:41, ReviewHoleTags:126 (already `#0A0A0C`), WelcomeHandicap:36.
- Vaul Drawer (2): CourseTopTenStandingCard.tsx:75-76 (`--cm-surface-card`).
- Hand-built (13): **MoreOptionsDrawer:155 (light `LIGHT_ROUTE_CANVAS`)**, CourseSearchSheet:164 (`MEMBER_PANEL`, footer fade `MEMBER_PANEL` :338), RateCourseSheet CoursesContent:78 (`A.CANVAS`), CommentsSheetV2:384 (`SHEET_SURFACE`; composer bar also), CommentActionSheetV2:39 (`MEMBER_PANEL`), ReportCommentSheetV2:61 (`MEMBER_PANEL`, rows :102, textarea :156), VisibilityDropdown mobile:87 (`bg-background`), EchoHistoryPage:487 (`#16161A`, actions `#1E1E23`; Echo is retired/unrouted), SuspendedScreen:212 (#0A0A0C), ProDetailsSheet:68 (`#16161A`, cards `#17171B`), ReviewLeaveSheet:46, EditLossSheet:40, RemoveReviewSheetV2:49 (all `.rw-sheet` #0A0A0C).

## 3. Grouped separately
- **(a) Admin** (Appendix B §3): AdminSheet (`#12161D`, 18 renders), DetailDrawer (`#12161D`/`#0A0D12`, 8 renders), Settings local Sheet (`#12161D`, 4), AdminDrawer (`#12161D`, 1 left drawer). Admin theme is its own palette, not the old member surface.
- **(b) Unsure** (Appendix B §4, 11 items): GlanceShell glances (Account, Tour, Index, Connect), popovers/select menus, fullscreen viewers, the post-v2 Played-with / Video About (P2 sheets without pw134), RequestCourseCTA card inside the club search, VisibilityDropdown desktop branch, FindGolfersSheet and LatestReviewsSheet (no production caller), EchoHistory (retired surface).
- **(c) Centred dialogs/alerts, listed only** (Appendix B §5): 29 locations (ui/dialog, ui/alert-dialog, confirm-modal, DiscardDraftDialog, ImageCropperModal, hand-built centred modals).

## 4. Non-sheet users of the same tokens (must NOT change)
- `SHEET_SURFACE`: `composerTokens.ts:13` `CT_DARK.surface` → `CT.canvas`/`RV2.canvas`, used off-sheet by StageComposer:1116 media stage, MediaStageV2:104,140, FramePills:28, review SubmitBar:69,99, ShareToggle:85, ReviewCourseHero:22 fade, ReviewComposerV2:270, VoiceDictateButton:452. **Pointing P2 at SHEET_CANVAS must not change `CT.canvas`.**
- `MEMBER_PANEL`: 58 lines (nav GlobalBottomNavigation:129,397,608; maps.ts:149; skeletons; Trophy Room/gam tokens ×10; analytical `A.PANEL` tokens.tsx:46; courses/_shared SURFACE; tourhub SURFACE; fallbacks; DiscardDraftDialog…).
- `MEMBER_CELL`: 52 lines (skeletons, watch placeholders, fallbacks, profile pills, TourIsland…). `MEMBER_RAISED`: 2 skeleton lines + aliases.
- `PANEL_SHEET_SURFACE`: 0 off-sheet.
- `bg-card`: 20 off-sheet lines (ui/select, ui/dialog, ui/button, AppSelect, CourseCard, LoopCard, MiniPlayer, skeletons, BusinessDirectoryPage…). `var(--card)`: 5 (quest-theme, LoopCard, StatBrowse, `--feed-photo-ground`). **`bg-card`/`--card` cannot change value; P3 must move off it.**
- `FEED_CARD_SURFACE`, `COMPOSER_PANEL_SURFACE` (#16161A) and `NEAR_BLACK_CONTROL_SURFACE` (#1E1E23) are separate bindings with off-sheet users (feed slab, FeedCard fade, ScorePostBody, MentionsComposerInput, toast).
- Literal `#16161A` 19 off-sheet lines; `#141418` 57 off-sheet lines. Also: `A.PANEL` (analytical) is used both on and off sheets, so sheets must move off it locally.
- `--switch-track-off: rgba(255,255,255,.16)` (index.css:30), used by `ui/switch.tsx:19`.

## 5. Tests asserting sheet surface or element colours
| file:line | assertion |
|---|---|
| fix6CommentsSurface.test.tsx:26 | `expect(expected).toBe('rgb(22, 22, 26)');` |
| fix6CommentsSurface.test.tsx:27 | `if (sheet) expect(getComputedStyle(sheet).backgroundColor).toBe(expected);` |
| fix6CommentsSurface.test.tsx:31 | `if (bar) expect(getComputedStyle(bar).backgroundColor).toBe(expected);` |
| tourSheetsAndTeeTimes.test.ts:15 | `expect(sheet).toContain('SHEET_SURFACE');` |
| tourSheetsAndTeeTimes.test.ts:16 | `expect(sheet).toContain("['--tour-board-canvas' as string]: SHEET_SURFACE");` |
| tourSheetsAndTeeTimes.test.ts:17 | `expect(sheet).toContain("['--tour-board-head' as string]: 'rgba(22,22,26,.94)'");` |
| tourSheetsAndTeeTimes.test.ts:18 | `expect(sheet).toContain("['--hero-round-surface' as string]: SHEET_SURFACE");` |
| tourSheetsAndTeeTimes.test.ts:19 | `expect(sheet).toContain('background: SHEET_SURFACE');` |
| tourSheetsAndTeeTimes.test.ts:20 | `expect(sheet).not.toContain("background:'var(--tour-board-canvas)'");` (stays true) |
| wizardFixes134.test.tsx:199 (10 generated cases :188-197) | `expect(src(file)).toContain(cls);` with `cls='pw134-sheet'` — **conflicts with Phase 2 "delete .pw134-sheet"** |
| wizardFixes134.test.tsx:201 | `toMatch(/'Keep this post\?'\} surfaceClassName="pw134-sheet"/)` — same conflict |
| wizardFixes134.test.tsx:202 | `.post-v2-sheet.pw134-sheet{background:#0A0A0C!important;border-top:1px solid rgba(255,255,255,.08)!important}` — same conflict |
| wizardFixes134.test.tsx:203-204 | `.rw-sheet … #0A0A0C`, ReviewHoleTags `#0A0A0C` (already canon; stay true) |
| pickerSearch136.test.tsx:326 | reduced-transparency `#1B1B20`/`#141418` rules (picker, already canon) |
| canvasSurfaceToken.test.ts:46-109 | `toEqual` pinning `SHEET_SURFACE: '#16161A'` etc. — fails only if a token value changes (brief says don't) |
| canvasSurfaceToken.test.ts:141-167 | `--card` HSL ↔ `#16161A` round-trip (unchanged if `--card` kept) |
Not sheet-specific but same literals: avatarFallbackCanonical:31-32, allHeroesMatch:36, brief35ShareCard:37, cb111RoundScoreLed:208,212, cb104ClubYou:164, coursePageStates87:295, exploreNetChips:46,58, messagingHairlineAvatars:49, tourOverviewShellV2:30 — must stay passing unchanged.

## 6. Totals
- Primitives: **6** (P1 shared BottomSheet, P2 composer BottomSheet, P3 Radix Sheet, P4 Vaul Drawer, P5 GamSheet, P6 BizcSheet) + 3 search wrappers over P2 + ExploreSheetShell over P1.
- Sheets per primitive: P1 **82** renders (incl. GamSheet's own 1 and ExploreSheetShell's 1); P5 2; P2 **15**; P3 **14**; P4 **2**; P6 per Appendix B §1D.
- Hand-built sheets: **13** (10 implementations + 3 review confirmation sheets).
- Admin: **4** shells, **31** render sites.
- Unsure: **11**. Centred dialogs (list only): **29**.
- Light sheets found: GenderPromptSheet (`#FFFFFF`), MoreOptionsDrawer (`LIGHT_ROUTE_CANVAS`).

## Points for Ben's ruling before Phase 2
1. wizardFixes134 :188-202 assert `pw134-sheet` presence and its CSS; deleting the override (brief) breaks them. They're "assert old surface" tests only loosely: authorise their update/removal?
2. P2's surface is `CT.canvas`, which also paints non-sheet composer parts; P2 must take `SHEET_CANVAS` directly, not via `CT`.
3. P3 Radix Sheet paints `bg-card`; it gets an explicit SHEET_CANVAS rather than a `--card` change.
4. Admin sheets use the admin palette (`#12161D`): convert or leave?
5. Holes sheet's `#111114!important`, Video About `#17171B`, ProStatus `--pro-controls-sheet`: all converted to canvas?
6. Echo history sheet is on a retired surface: leave?
7. Coverage: openers and some child values marked **unresolved** above and in the appendices.
