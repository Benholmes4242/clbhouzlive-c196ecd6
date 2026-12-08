## TL;DR

There is **more than one sheet system**. Besides the canonical `src/components/ui/BottomSheet.tsx`, the app uses **Radix Sheet, Vaul Drawer, a separate post-v2 BottomSheet, and a hand-built BizcSheet**, plus independent comments, reporting, search, visibility, review-confirmation, and admin surfaces. **KeyboardSearchSheet and KeyboardClubSearchSheet are noncanonical**: they ultimately render the **post-v2** BottomSheet, not the shared UI BottomSheet. Conversely, **GamSheet does render the canonical BottomSheet** and should be excluded. Several misleadingly named “sheets”—particularly ReviewBottomSheet and ScorecardGlassOverlay—are actually centred floating cards.

**Coverage qualification:** this is a substantial source-backed inventory, but **not a completed exhaustive audit**. In particular, some opener chains, CSS overrides, hand-built centred modals, and admin child-content colours remain unresolved. Counts below describe the confirmed inventory, not a guaranteed repository-wide total. No project files were changed.

# Evidence

Paths below are relative to the project root.

### Colour key

These values are explicitly defined in `src/lib/tokens/surfaces.ts:28-46`:

| Token | Value |
|---|---|
| `PAGE_CANVAS` | `#0A0A0C` |
| `SHEET_SURFACE` | `#16161A` |
| `MEMBER_PANEL` | `#16161A` |
| `MEMBER_CELL` | `#1E1E23` |
| `MEMBER_RAISED` | `#27272E` |

`bg-card` is backed by `--card: 240 8.3% 9.4%`, annotated `#16161A`, in `src/index.css:3397`.

## 1. Other sheet primitives

**Confirmed: 4 alternate sheet primitives; 2 keyboard wrappers.** GlanceShell is treated separately under ambiguous surfaces.

### A. Radix Sheet — `src/components/ui/sheet.tsx`

Paint and geometry:

- Backdrop: `bg-black/80` — `:21-24`.
- Surface: `bg-card`, `text-card-foreground`, `border-border/10` — `:34`.
- Bottom variant: bottom anchored, top border, maximum `85dvh`, slide-in/out from bottom — `:39-40`.
- Left/right variants: side drawers, `w-3/4`, `sm:max-w-sm` — `:41-43`.
- Default side is **right**, not bottom — `:47-48`.
- No primitive grabber or footer fade. Close button is supplied at `:89-94`.
- Caller styles/classes can replace the primitive surface.

**Confirmed production render sites: 14.**

| Render site | What opens it / purpose | Surface evidence |
|---|---|---|
| `src/pages/BusinessReviewsPage.tsx:119-124` | Business review response editor | `PAGE_BG`; editor cards use `CARD_BG` at `:138,147` |
| `src/components/shared/ExternalLinkSheet.tsx:70-77` | External-link confirmation | `A.PANEL`, top border `A.BORDER`; 36×4 grabber `rgba(255,255,255,0.18)` |
| `src/components/settings/sheets/DisconnectConfirmSheet.tsx:26-29` | Disconnect handicap connection | Rounded top 20px; body paint needs final resolution |
| `src/components/settings/sheets/DeleteAllDataConfirmSheet.tsx:31-34` | Delete imported handicap data | Rounded top 20px; body paint needs final resolution |
| `src/components/manage/overlays/DeleteAccountConfirmSheet.tsx:46-58` | Delete account | `A.PANEL`; 36×4 white/.18 grabber |
| `src/components/map/MapExpandedView.tsx:266-268` | Expand location/course map | `immersive-map-sheet`, 75dvh |
| `src/components/profile/GenderPromptSheet.tsx:150-162` | Global gender-completion prompt | **`#FFFFFF`**, rounded top 16px; grabber `INK_10` |
| `src/components/profile/courses/BreakdownsPickerSheet.tsx:109-113` | Pick an unrated course or course breakdown | **`SHEET_SURFACE`** |
| `src/components/courses/course-detail/CourseWebsiteSheet.tsx:316-322` | Course website/details presentation | **`BG = '#16161A'`** at `:49` |
| `src/features/activity-v2/components/ActivityActionsSheet.tsx:153-158` | Notification actions | `A.PANEL`; 36×4 white/.18 grabber |
| `src/features/amateur-ranking/WagrLinkSheet.tsx:48` | Link WAGR player | `wagr-sheet` |
| `src/features/amateur-ranking/SettingsWagrCard.tsx:41` | Confirm unlinking WAGR | `wagr-sheet wagr-confirm` |
| `src/features/review-v2/components/ReviewHoleTags.tsx:126` | Batch-tag review photos/videos to holes | **`#0A0A0C`**, 24px top radii, white/.08 top border |
| `src/features/onboarding/WelcomeHandicap.tsx:36` | “More countries” in handicap onboarding | `welcome-country-sheet` |

Additional old-colour elements:

- Breakdowns picker: `A.CANVAS` selected/content element at `src/components/profile/courses/BreakdownsPickerSheet.tsx:246`; white/.08 fill at `:209`.
- Course website sheet: explicit fade ending in **`#16161A`** at `src/components/courses/course-detail/CourseWebsiteSheet.tsx:350`.
- WAGR sheet CSS: `background: var(--pro-controls-card)`, 22px top radii — `src/features/amateur-ranking/wagr-settings.css:12`; final variable resolution remains open.

Outer render sites traced:

- Disconnect/delete-data: `src/pages/manage/HandicapManagePage.tsx:165,172`.
- Delete account: `src/components/settings/SettingsTabContent.tsx:271`.
- Gender prompt: `src/App.tsx:1222`.
- Breakdown pickers: `src/components/profile/courses/AllCoursesList.tsx:771,783`; “Rate them” at `src/components/profile/courses/Courses100Bits.tsx:20`.
- Expanded maps: `src/components/map/LocationMapCard.tsx:114`; `src/components/courses/course-detail/about/WhereItIs.tsx:158`.
- Activity actions: `src/features/activity-v2/ActivityPageV2.tsx:638`.
- WAGR link: `src/features/amateur-ranking/SettingsWagrCard.tsx:40`.
- Hole tags: `src/features/review-v2/ReviewComposerV2.tsx:1109`.

### B. Vaul Drawer — `src/components/ui/drawer.tsx`

- Vaul import — `:2`.
- Backdrop: `bg-black/40` — `:27-31`.
- Surface: **`var(--cm-surface-card)`** — `:51`.
- Fixed bottom, rounded top 16px — `:47`.
- Handle: **36×4**, `bg-muted-foreground/30` — `:57-61`.
- Safe-area bottom padding — `:52`.
- No primitive footer/fade gradient.

**Confirmed render sites: 2.**

| Component/render site | What opens it |
|---|---|
| `src/components/courses/browse/ClbhouzTenSheet.tsx:18` | Expand Clbhouz Ten ranking |
| `src/components/courses/course-detail/CourseTopTenMembersSheet.tsx:17` | View members placing this course in their top ten |

Outer sites:

- `src/components/courses/browse/ClbhouzTenSection.tsx:62`.
- `src/components/courses/course-detail/CourseTopTenStandingCard.tsx:75-76` — ranking chart and member count respectively.

Both use `clb-ten-sheet`; those CSS overrides and `--cm-surface-card` require final resolution.

### C. Post-v2 BottomSheet — `src/features/post-v2/components/BottomSheet.tsx`

**This is an independent primitive.**

- Registers with shared history at `:41`, but does not render shared UI BottomSheet.
- Backdrop gradient — `:67`: `rgba(15,17,23,0.62)` at top to `rgba(15,17,23,0.45)`.
- Surface: `CT.canvas` — `:79`; resolves to **`SHEET_SURFACE/#16161A`** through `src/features/_shared/composerTokens.ts:12-25`.
- Top radii: **20px** — `:80-81`.
- Handle: **36×4**, `rgba(255,255,255,0.18)` — `:90`.
- Shadow: `0 -8px 24px rgba(15,17,23,0.18)` — `:85`.
- No primitive footer gradient.
- **Important override:** `.post-v2-sheet.pw134-sheet` forces **`#0A0A0C !important`** and white/.08 top border — `src/styles/post-wizard128.css:238`.

**Confirmed render sites: 16.**

| Render site | What opens it |
|---|---|
| `src/features/post-v2/StageComposer.tsx:1050` | Composer Options |
| `src/features/post-v2/StageComposer.tsx:1072` | Close composer with unsaved changes / “Keep this post?” |
| `src/features/post-v2/components/CoverFrameSheet.tsx:33` | Choose cover frame |
| `src/features/post-v2/components/CourseTagSheet.tsx:45` | Tag a course |
| `src/features/post-v2/components/DraftsSheetV2.tsx:39` | Open drafts |
| `src/features/post-v2/components/AdjustSheet.tsx:169` | Adjust media |
| `src/features/post-v2/components/ScheduledPostsSheetV2.tsx:92` | View scheduled posts |
| `src/features/post-v2/components/ScheduleSheetV2.tsx:23` | Schedule a post |
| `src/features/post-v2/components/video/VideoDetailsSheets.tsx:46` | Video-details subpicker, selected by `kind` |
| `src/features/post-v2/components/golf/GolfPostSections.tsx:222` | Expand selected golf-post item |
| `src/features/post-v2/components/golf/GolfPostSections.tsx:360` | “Find someone” |
| `src/features/post-v2/components/golf/ComposerGolf.tsx:56` | Choose a round |
| `src/components/feed/PostGolfTags.tsx:194` | “Played with” people |
| `src/features/video-details/VideoAboutSheet.tsx:28` | About this video |
| `src/features/composer-flow/KeyboardSearchSheet.tsx:29` | Review-course or club search |

The table has **15 source locations plus the two distinct StageComposer states already listed separately**; the confirmed total is **15 render locations**, not 16.

Video-about overrides its surface through `video-about-surface`: `src/features/video-details/video-viewer.css:8` uses `var(--video-about-sheet)`, 24px top radii and `var(--video-about-edge)`.

### Keyboard wrappers

- `KeyboardSearchSheet` imports the **post-v2** primitive at `src/features/composer-flow/KeyboardSearchSheet.tsx:8` and renders it at `:29`.
- Review wrapper: `src/features/composer-flow/ReviewCourseSearchSheet.tsx:27`.
- Club wrapper: `src/features/home-club/KeyboardClubSearchSheet.tsx:26`.
- Club host: `src/features/home-club/HomeClubPickerHost.tsx:12`.
- Club mode uses `post-or-review-surface`; review mode adds `pw134-sheet` — `KeyboardSearchSheet.tsx:29`.
- `post-or-review-surface` uses `var(--pw-canvas) !important`, 24px top radii — `src/features/composer-flow/post-or-review.css:3`.

### D. BizcSheet — `src/features/business-create/BusinessCreateStep3.tsx:29-58`

- Independent portal shell, scrim click dismissal, downward touch movement **>60px** dismisses — `:34-46`.
- Surface: **`#141418`**.
- Backdrop: `rgba(0,0,0,0.55)`.
- Top edge: `1px solid rgba(255,255,255,0.1)`.
- Top radii: **24px**.
- Handle: **36×5**, `rgba(255,255,255,0.22)`.
- Paint evidence: `src/features/business-create/business-create.css:109-111`.
- No shell footer/fade gradient.

**Confirmed render locations: 28.**

| Render sites | What opens them |
|---|---|
| `src/features/business-create/BusinessCreateStep3.tsx:231,251,291` | Social links; opening hours; facilities |
| `src/features/business-create/BusinessCreateStep4.tsx:88` | Logo/cover photo actions |
| `src/components/business/editor/BusinessEditWhereContact.tsx:67` | Address, phone, email, website |
| `src/components/business/editor/BusinessEditProfileLinks.tsx:58` | Business profile/link editing |
| `src/components/business/editor/BusinessEditPreview.tsx:89,94` | Logo/cover actions; identity fields |
| `src/features/edit-profile/EditProfileYou.tsx:72,95,171,193,205` | Gender; name; username; bio; location |
| `src/features/edit-profile/EditProfileLinksPrivacy.tsx:57,60,82,96` | Visibility; handicap visibility; websites; socials |
| `src/features/edit-profile/EditProfileGolf.tsx:83,94` | Other clubs; handicap |
| `src/features/edit-profile/EditProfileCard.tsx:69` | Profile/cover photo actions |
| `src/components/settings/SettingsYourData.tsx:66` | Export “Your rounds” |
| `src/components/settings/SettingsPrivacyCard.tsx:49` | Privacy field selection |
| `src/pages/messaging-v2/ShareSheets.tsx:111,158,263` | Message attachment/share sheets |

**Count correction:** the locations above total **25**, not 28.

Hand-built switches:

- Bizc Switch: `BusinessCreateStep3.tsx:61-67`; button with `role="switch"` and `<i>` thumb.
- Shared switch styling: `business-create.css:118` — 46×28 track, white/.16 off fill.
- Name sheet: `src/features/edit-profile/EditProfileYou.tsx:104` — “Use a different name”.
- Additional switch styles: `src/features/edit-profile/edit-profile.css:164-167` — 44×26 track, 20px thumb, `var(--ep-ink)` and `var(--ep-canvas)`.
- Exact per-consumer field/card colours were not fully audited.

## 2. Independent hand-built sheets

**Confirmed: 11 implementations**, excluding BizcSheet consumers already counted above and excluding centred cards.

“Not established” means the source location is known but the final value or complete child-content inventory was not resolved; it does **not** mean no old-colour elements exist.

| Component | file:line | What opens it | Current surface colour | Old-surface-coloured elements / switches |
|---|---|---|---|---|
| MoreOptionsDrawer | `src/components/clubhouse/MoreOptionsDrawer.tsx:155-189` | Post/video overflow menu | `LIGHT_ROUTE_CANVAS` | Light surface; black/.14 36×4 handle; `drag="y"` at `:168`. Exact light token not resolved |
| CourseSearchSheet | `src/components/courses/CourseSearchSheet.tsx:164-199` | Course search; outer live opener not established | **`MEMBER_PANEL/#16161A`** | Footer fade also uses MEMBER_PANEL at `:338`; input fills white/.06 and white/.10 at `:242` |
| RateCourseSheet | `src/components/courses/CoursesContent.tsx:78-103` | Rate-course action; rendered at `:468` | `A.CANVAS` | 20px top corners; 36×4 handle `HAIRLINE_INK_12`; complete child colours not established |
| CommentsSheetV2 | `src/features/comments-v2/CommentsSheetV2.tsx:384-417` | Comment buttons / deep-linked comments | **`SHEET_SURFACE/#16161A`** via `:73` | 20px top radii; white/.18 36×4 handle. Opens nested action/report sheets at `:541,561` |
| CommentActionSheetV2 | `src/features/comments-v2/components/CommentActionSheetV2.tsx:39-53` | Comment overflow/actions from comments sheet | **`MEMBER_PANEL/#16161A`** | Same 20px top corners and white/.18 handle; transparent action rows |
| ReportCommentSheetV2 | `src/features/comments-v2/components/ReportCommentSheetV2.tsx:61-75` | Report action from comments sheet | **`MEMBER_PANEL/#16161A`** | Unselected reason rows **MEMBER_PANEL** at `:102`; text area **MEMBER_PANEL** at `:156`; white/.10 disabled action at `:125` |
| VisibilityDropdown, mobile branch | `src/components/profile/edit-v2/VisibilityDropdown.tsx:87-106` | Visibility control | `bg-background` | Rounded top 16px; desktop branch is a dropdown, not bottom sheet; full colour inventory unresolved |
| Echo history actions/rename/delete | `src/pages/EchoHistoryPage.tsx:487-514` | Chat actions; rename/delete are modes of same overlay | **`ECHO_HISTORY_PANEL/#16161A`** | **`ECHO_HISTORY_ACTION/#1E1E23`** at `:609`; white action at `:577`; handle `#3A4048` |
| Suspension appeal sheet | `src/components/SuspendedScreen.tsx:212-232` | Appeal action on suspended-account screen | **`SUSPENSION_SURFACE/#0A0A0C`** | 20px top corners, white/.24 handle; old-colour child inventory unresolved |
| ProDetailsSheet | `src/features/pro-verification/ProDetailsSheet.tsx:68-72` | Pro-details request during Welcome or Edit Profile | **`#16161A`** | CSS: 22px top corners; 38×4 white/.22 handle; kind cards **`#17171B`** — `pro-verification.css:7-15` |
| Review confirmation family | See below | Leave review; destructive edit change; remove review | **`#0A0A0C`** | Shared `.rw-sheet` style; no hand-built switch established |

Review confirmation family consists of **3 distinct components**, bringing the implementation count to **13 if counted individually**:

- `src/features/review-v2/components/ReviewLeaveSheet.tsx:46-47`.
- `src/features/review-v2/components/EditLossSheet.tsx:40-41`.
- `src/features/review-v2/components/RemoveReviewSheetV2.tsx:49-50`.

Shared paint: `src/styles/review-wizard130.css:110-111`:
`rgba(0,0,0,.6)` scrim; `#0A0A0C` surface; 24px top radii; white/.08 top border.

Openers/render sites: `src/features/review-v2/ReviewComposerV2.tsx:1160,1168,1170`.

### Confirmed comments-sheet render sites

These are useful because the comments surface bypasses the canonical primitive everywhere:

- `src/pages/Clubhouse.tsx:882`
- `src/components/feed/HomeRail.tsx:118`
- `src/components/explore-tab-new/NewsTabPage.tsx:178`
- `src/components/loop-tab/LoopCard.tsx:621`
- `src/components/topTen/TenRail.tsx:102`
- `src/components/topTen/TenPostPermalink.tsx:29`
- `src/components/fullscreen-feed/FullscreenFeedOverlay.tsx:1338`
- `src/components/posts/ReviewBottomSheet.tsx:865`
- `src/features/explore-magazine/ExploreMagazine.tsx:1601`
- `src/components/posts-tab/PostsTabContent.tsx:529`
- `src/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet.tsx:561`
- `src/features/stories/StoryEngagementBlock.tsx:87,170`
- `src/features/tourhub/news/WireFeedSlide.tsx:173`
- Lazy wrapper: `src/features/comments-v2/LazyCommentsSheetV2.tsx:12`

MoreOptionsDrawer sites:

- `src/pages/Clubhouse.tsx:894`
- `src/features/watch-v2/components/VideoCardMoreButton.tsx:60`
- `src/components/fullscreen-feed/FullscreenFeedOverlay.tsx:1361`
- `src/components/posts-tab/PostsTabContent.tsx:538`

## 3. Admin-console sheets and drawers

**Confirmed: 4 independent shells, 31 shell render locations**: AdminSheet 19, DetailDrawer 7, Settings local Sheet 4, AdminDrawer 1. Child confirmation dialogs are separate.

Admin theme actually ships dark:

- `surface: '#12161D'`, `canvas: '#0A0D12'` — `src/features/admin/theme.ts:64-65`.
- `adminTheme = adminDark` — `:82`.
- The white `adminLight.surface` is a rollback definition, not the selected theme.

| Component | file:line | What opens it | Surface | Old-colour elements / switches |
|---|---|---|---|---|
| AdminSheet | `src/features/admin/components/AdminSheet.tsx:38-62` | Shared admin editors/detail sheets | **`#12161D`** | Header/footer also `t.surface` at `:68,97`; 18px top corners; black/.6 backdrop at `:44`; no primitive handle/fade |
| DetailDrawer | `src/features/admin/components/DetailDrawer.tsx:35-52` | Selected admin item | **`#12161D`**, or **`#0A0D12`** with `artboard` | Black/.6 backdrop; right-edge border; right slide; no primitive handle/fade |
| Settings local Sheet | `src/features/admin/pages/SettingsPage.tsx:137-151` | Settings subdialogs | **`#12161D`** | Black/.62 backdrop; 22px top corners; white/.2 40×5 handle |
| AdminDrawer | `src/features/admin/AdminDrawer.tsx:98-99` | Admin navigation menu | **`#12161D`** | Black/.6 backdrop; 304px left drawer; no grabber |

AdminSheet becomes a **centred modal at ≥768px**, with 16px all-around radii — `AdminSheet.tsx:108-110`.

### AdminSheet render sites — 19

| Site | Purpose/opener |
|---|---|
| `src/features/admin/pages/VenueMappingPage.tsx:258` | Selected venue mapping |
| `src/features/admin/pages/UsersPage.tsx:264` | Member “More actions” |
| `src/features/admin/pages/UsersPage.tsx:584` | Change username from member actions |
| `src/features/admin/pages/RankingEventCoursesPage.tsx:231` | Event-course editor |
| `src/features/admin/pages/InboxPage.tsx:390,487,610,727` | Inbox-specific detail/action sheets; individual opener labels need final tracing |
| `src/features/admin/pages/CourseMatchingPage.tsx:705` | Course matching editor |
| `src/features/admin/pages/ContentPage.tsx:1207` | Manage selected player headshot |
| `src/features/admin/pages/AnalyticsDiagnostics.tsx:609` | Diagnostics detail |
| `src/features/admin/components/health/JobsLens.tsx:167,268` | Selected job; selected job log |
| `src/features/admin/components/LegalDocumentsTab.tsx:188` | Legal document editor |
| `src/features/admin/components/PostInsightSheet.tsx:38` | Post insight detail |
| `src/features/admin/components/HolePhotoReviewSheet.tsx:178` | Hole photo review |
| `src/features/admin/components/HelpArticlesTab.tsx:253` | Help article editor |
| `src/features/admin/components/AddCourseSheet.tsx:156` | Add course |

The listed sites total **18**, not 19; therefore the confirmed overall shell-render count is **30**, not 31.

### DetailDrawer render sites — 7

- `src/features/admin/pages/UsersPage.tsx:256` — member detail.
- `src/features/admin/pages/UsersPage.tsx:1083` — nested member action drawer.
- `src/features/admin/pages/ContentPage.tsx:483` — content detail.
- `src/features/admin/components/ApprovalDetailDrawer.tsx:58` — approval detail.
- `src/features/admin/components/AppealDetailDrawer.tsx:56` — appeal detail.
- `src/features/admin/components/ModerationDetailDrawer.tsx:160` — moderation detail.
- `src/features/admin/components/SupportTicketDrawer.tsx:197` — support ticket.
- `src/features/admin/components/VerificationsReview.tsx:300` — verification detail.

These total **8**, bringing the overall confirmed shell-render count back to **31**.

Settings local Sheet sites:

- `SettingsPage.tsx:390` — “Lock members out?”
- `SettingsPage.tsx:573` — flag another account.
- `SettingsPage.tsx:664` — App Store / Google Play links.
- `SettingsPage.tsx:783` — diagnostics.

Admin navigation drawer: `src/features/admin/AdminShell.tsx:101`.

**Admin child-content old-colour and switch audit is incomplete.** The shells themselves use the admin-specific colours above rather than member sheet tokens.

## 4. Unsure-if-sheet / not actually a bottom sheet

**11 reviewed categories/items.** These are not included in the independent bottom-sheet count.

| Item | Evidence and classification |
|---|---|
| GlanceShell | `src/features/chrome-v2/GlanceShell.tsx:110-118`: portalled anchored/floating dialog; can have 24px all-around radii. Better classified as a glance/popover |
| ReviewBottomSheet | `src/components/posts/ReviewBottomSheet.tsx:495-529`: **centred at `top:'50%'`**, scaled entry, draggable floating card—not bottom anchored |
| ScorecardGlassOverlay | `src/features/courses/_shared/scorecard/ScorecardGlassOverlay.tsx:320-365`: same centred-card geometry; swipe dismissal and sheet history do not make it a bottom sheet |
| PostReviewPicker | `src/features/composer-flow/PostReviewPicker.tsx:299-300`: overlay containing floating tiles and expanding search; `.prp-tile` has all-around 28px radii, `rgba(255,255,255,.07)` — `post-review-picker.css:8` |
| RoundsGate | `src/features/explore-magazine/RoundsGate.tsx:102-104,133`: floating dialog/card, including a nonmodal variant |
| LevelUpSheet | `src/components/achievements/LevelUpSheet.tsx:49-70`: fullscreen centred achievement presentation, not bottom sheet |
| BoardFilterPanel | `src/components/explore-tab-new/courseled/BoardFilterPanel.tsx:361-368`: fixed dialog/filter panel; full slide/geometry classification not completed |
| TourSideMenu | `src/features/tourhub/components/TourSideMenu.tsx:137`: dialog-labelled side menu; requires final inclusion/classification |
| VisibilityDropdown desktop branch | `src/components/profile/edit-v2/VisibilityDropdown.tsx:87-106`: responsive dropdown versus mobile bottom sheet |
| Fullscreen media viewers | `src/components/shared/media/MediaPreviewViewer.tsx:190`; `src/components/shared/AvatarLightbox.tsx:111,216`; `src/features/comments-v2/components/CommentImageV2.tsx:50`: viewer, not sheet merely because portalled |
| Posting/mention menus | `src/components/header/PostingAsMenu.tsx:609`; `src/components/mentions/MentionsComposerInput.tsx:576`: portal alone is insufficient to classify as sheet |

Shared glass material for glances/reviews/scorecards:

- `rgba(22,22,26,0.92)` surface, 30px blur, white/.14 border, 22px radius — `src/lib/tokens/glass.ts:14-21`.
- `rgba(8,8,10,0.45)` backdrop with 3px blur — `:23-27`.

GlanceShell render sites, **5**:

- `src/features/chrome-v2/TourGlance.tsx:96` — Tour menu.
- `src/features/chrome-v2/IndexGlance.tsx:125` — handicap index.
- `src/features/chrome-v2/ConnectGlance.tsx:34` — connect handicap.
- `src/features/chrome-v2/AccountGlance.tsx:72` — account menu.
- `src/features/member-badge/MemberBadgeCard.tsx:27` — AM/PRO badge information.

### Explicit exclusion: GamSheet

`src/components/profile/handicap/gam/_shared/GamSheet.tsx:39` renders the canonical UI BottomSheet. Its callers, StreaksSheet (`gam/streaks/StreaksSheet.tsx:353`) and LaunchSheet (`gam/launch/LaunchSheet.tsx:25`), are therefore **not bypasses**.

## 5. Centred dialogs / alerts

**Confirmed non-admin declarative locations: 30**, plus centred floating cards and admin confirmations listed separately. Some business/media dialog CSS still needs checking to ensure none is bottom-positioned.

| file:line | Opener / purpose |
|---|---|
| `src/components/upload/UploadRecoveryModal.tsx:46` | Upload recovery |
| `src/pages/ProfilePageV2.tsx:1258` | Block profile |
| `src/pages/BusinessReviewsPage.tsx:709` | Review-response confirmation |
| `src/components/clubhouse/MoreOptionsDrawer.tsx:266,295` | Block / delete confirmations |
| `src/components/achievements/SeasonRecapModal.tsx:58` | Season recap |
| `src/components/business/verification/VerificationFlowSheet.tsx:697` | Business verification flow |
| `src/components/business/RequestClubModal.tsx:69` | Request club |
| `src/components/business/RequestAccessModal.tsx:149` | Request business access |
| `src/components/business/PinDropModal.tsx:195` | Pick map pin |
| `src/components/business/DeleteBusinessDialog.tsx:49` | Delete business |
| `src/components/courses/review/ReviewResponseBlock.tsx:265` | Delete review response |
| `src/components/course-media-tab/HolePhotoFastPaths.tsx:39` | Hole-photo action |
| `src/components/course-media-tab/CourseMediaEmptyStates.tsx:68,84` | Media empty-state actions |
| `src/components/loop-tab/LoopCardMenu.tsx:196,218` | Block member / delete post |
| `src/components/settings/SettingsTabContent.tsx:231,254` | Sign out / business ownership warning |
| `src/components/profile/CoursePickerModal.tsx:163` | Course picker |
| `src/components/profile/SortViewModal.tsx:45` | Sort and view options |
| `src/components/season/SeasonWrapModal.tsx:50` | Season wrap |
| `src/components/planning/GolfItinerary.tsx:125` | Create trip |
| `src/components/posts/PostOwnerMenu.tsx:216` | Delete own post |
| `src/features/pro-verification/ProStatusSheet.tsx:33` | Stop showing PRO status |
| `src/features/business-create/BusinessCreationNotices.tsx:9,26` | Business creation notice / confirmation |
| `src/features/comments-v2/CommentsSheetV2.tsx:581,612` | Edit comment / delete comment |

The listed locations total **29**; count is **29 confirmed**.

DiscardDraftDialog, **3 consumers**:

- `src/pages/messaging-v2/ConversationSettingsSheet.tsx:421` — discard conversation-setting edits.
- `src/components/courses/RequestCourseSheet.tsx:212` — discard course request.
- `src/features/comments-v2/CommentsSheetV2.tsx:530` — discard comment draft.

Its independent portal implementation is `src/components/ui/DiscardDraftDialog.tsx:53-55`.

Admin centred confirmation/modal implementation locations:

- `src/features/admin/components/ConfirmDialog.tsx:50-54`.
- `src/features/admin/pages/UsersPage.tsx:390-393`.
- `src/features/admin/components/ApprovalDetailDrawer.tsx:153-156`.
- `src/features/admin/components/AppealDetailDrawer.tsx:137-140`.
- `src/features/admin/components/ModerationDetailDrawer.tsx:357-361`.

Admin ConfirmDialog consumers found:

- `pages/VenueMappingPage.tsx:302`
- `pages/UsersPage.tsx:334,343,358,369,378,892,903`
- `pages/RankingEventCoursesPage.tsx:280`
- `pages/InboxPage.tsx:675`
- `pages/CourseMatchingPage.tsx:376,867`
- `pages/ContentPage.tsx:647`
- `components/wire/WireStoryEditor.tsx:438,455,464`
- `components/health/JobsLens.tsx:43,52`
- `components/health/GolfDataLens.tsx:267`
- `components/content/StorySection.tsx:189`
- `components/amateur/AmateurStoryEditor.tsx:474,491,500`
- `components/VerificationsReview.tsx:368,386,403`
- `components/LegalDocumentsTab.tsx:111`
- `components/InboxQueueRow.tsx:318`
- `components/HelpArticlesTab.tsx:181`
- `components/CourseClubControl.tsx:160,170`

These paths are under `src/features/admin/`. Their individual action labels were not fully traced.

# Open questions

To close the remaining exhaustiveness gap:

1. **Resolve caller CSS and inherited variables** for Vaul drawers, WAGR, map sheets, keyboard search, and video-about surfaces.
2. **Finish every outer opener chain**, particularly post-v2 pickers, BizcSheet message attachments, admin Inbox sheets, and components with no render site established.
3. **Inspect every child surface and switch**, especially BizcSheet consumers and admin drawer bodies. The tables identify confirmed old-colour paint, not a complete negative assertion for every child.
4. **Finish dialog-versus-sheet CSS classification**, especially business verification, course-media fast paths, BoardFilterPanel, TourSideMenu, fullscreen info layers, and hand-built centred modals.
5. **Reconcile counts mechanically after classification.** The source inventory above is useful, but the corrections shown mean these counts should not be used as a final migration acceptance checklist.