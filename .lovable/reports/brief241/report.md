# Brief 241 — final report

## Result

Both items are saved. The approved stop ruling is applied: exactly four read-count lines changed, expected counts unchanged. Final full suite: **16,428 tests / 1,230 files / 0 failed**. Each part's JSON was committed before the next part started. No database change, no SQL, no migration, no deployment or publishing.

## 1. Status marks beside names

- Added `useStatusMembers(ids)` and a five-minute batched cache for `get_status_marks(p_user_ids)`, with a maximum of 300 ids per call. Missing tiers are cached; failed reads yield no plate and do not break names.
- Added the name-slot tap wrapper around the unchanged honours `StatusPlate`. Top 1%, 5% and 10% use the existing gold, silver and bronze artwork at the small PRO-label height. It has the tier-specific accessible label, supports Enter/Space, and stops the surrounding card or row opening.
- Taps open the existing status sheet for the relevant member, in owner or visitor form. PRO takes precedence, then AM, then status; the existing verified tick may accompany status.
- Shared name and mark renderers carry the plate; the business team person row also uses the shared eligibility owner.
- Feed post headers carry it; caption-leading names do not. Account island gets no status plate. Profile hero keeps its existing status line and gains no extra name plate.

### Surfaces carrying the shared name/mark renderers

These include feed/review post headers; comments/replies and previews; Likes; course reviews, honours, champions and Top 100 boards/sheets; Explore competition/score boards, people, creator and round rails; Watch creator/video rows and fullscreen attribution; course-media tagging attribution; Activity and friend requests; people search, suggestions and social lists; coaching people/requests/sheets; business teams, reviews and profile-only people; admin member/support/moderation/verification rows; messaging member rows and shared member context.

The complete source-consumer inventory follows. This records adoption through the shared renderer, not a claim that every conditional branch or every surface was exercised live. A business actor never qualifies, and PRO/AM-only branches do not show a status plate.

- `src/components/business/BusinessTeamTab.tsx`
- `src/components/business/ClubWhatGolfersSay.tsx`
- `src/components/business/club/TeamPersonRow.tsx`
- `src/components/business/reviews/ReviewCard.tsx`
- `src/components/business/reviews/ReviewSheets.tsx`
- `src/components/business/reviews/ReviewsCards.tsx`
- `src/components/clubhouse/FriendsEmptyState.tsx`
- `src/components/course-media-tab/ShotTagCard.tsx`
- `src/components/courses/browse/CoursesPeopleRail.tsx`
- `src/components/courses/browse/PlayedTile.tsx`
- `src/components/courses/browse/RegionRails.tsx`
- `src/components/courses/course-detail/CourseTopTenMembersSheet.tsx`
- `src/components/courses/course-detail/about/CourseHonoursSection.tsx`
- `src/components/courses/course-detail/reviews/FewReviews.tsx`
- `src/components/courses/course-detail/reviews/SingleReview.tsx`
- `src/components/courses/course-detail/reviews/reviewFlatBits.tsx`
- `src/components/courses/network/UnseenReviewsBanner.tsx`
- `src/components/courses/review/ReviewBlockFlat.tsx`
- `src/components/courses/top100/HundredRaceParts.tsx`
- `src/components/courses/top100/Top100Leaderboard.tsx`
- `src/components/explore-tab-new/FriendRoundRow.tsx`
- `src/components/explore-tab-new/courseled/BoardRows.tsx`
- `src/components/explore-tab-new/courseled/CompetitionBoards.tsx`
- `src/components/explore-tab-new/courseled/CreatorCard.tsx`
- `src/components/explore-tab-new/courseled/FriendsPlayedRail.tsx`
- `src/components/explore-tab-new/courseled/MediaRailTile.tsx`
- `src/components/explore-tab-new/courseled/StandoutRounds.tsx`
- `src/components/feed-cards/FeedCard.tsx`
- `src/components/feed/BreathingRoomBottomBar.tsx`
- `src/components/feed/FeedCard.tsx`
- `src/components/feed/FeedCommentPreview.tsx`
- `src/components/feed/InlineReviewCard.tsx`
- `src/components/feed/ReviewPostCard.tsx`
- `src/components/fullscreen-feed/CourseGalleryChrome.tsx`
- `src/components/fullscreen-feed/ImmersiveFullscreenChrome.tsx`
- `src/components/likes/LikesSheet.tsx`
- `src/components/loop-tab/LoopCard.tsx`
- `src/components/posts/ReviewBottomSheet.tsx`
- `src/components/profile/courses/CourseLegacyCard.tsx`
- `src/components/profile/handicap/whs/sections/course-legends/flat/PostedChampions.tsx`
- `src/components/profile/handicap/whs/sections/course-legends/flat/championsFlatBits.tsx`
- `src/components/settings/SettingsHandicapCard.tsx`
- `src/components/shared/overlay/OverlayCorners.tsx`
- `src/components/shared/overlay/ReviewOverlayCore.tsx`
- `src/components/sheets/SubjectContextLine.tsx`
- `src/components/top100/sheets/Top100ListProgressSheet.tsx`
- `src/components/videos/MiniPlayer.tsx`
- `src/features/activity-v2/components/ActivityBurstRow.tsx`
- `src/features/activity-v2/components/ActivityFoldedRoundsRow.tsx`
- `src/features/activity-v2/components/FriendRequestsRail.tsx`
- `src/features/activity-v2/components/LedgerRow.tsx`
- `src/features/admin/AdminDrawer.tsx`
- `src/features/admin/components/AdminVerifiedCard.tsx`
- `src/features/admin/components/ChartPanels.tsx`
- `src/features/admin/components/MembersList.tsx`
- `src/features/admin/components/ModerationDetailDrawer.tsx`
- `src/features/admin/components/PostInsightSheet.tsx`
- `src/features/admin/components/SupportTicketDrawer.tsx`
- `src/features/admin/components/VerificationsReview.tsx`
- `src/features/admin/pages/SettingsPage.tsx`
- `src/features/admin/pages/UsersPage.tsx`
- `src/features/amateur-ranking/SettingsWagrCard.tsx`
- `src/features/amateur-ranking/WagrLinkSheet.tsx`
- `src/features/amateur/AmateurHero.tsx`
- `src/features/amateur/AmateurMediaBlock.tsx`
- `src/features/business/proClub/ProRequestRows.tsx`
- `src/features/business/profilePeople/ProfileOnlySection.tsx`
- `src/features/coach/BusinessCoachCards.tsx`
- `src/features/coach/CoachActivityBody.tsx`
- `src/features/coach/CoachSheets.tsx`
- `src/features/coach/CoachingSection.tsx`
- `src/features/coach/coach122Ui.tsx`
- `src/features/comments-v2/CommentsSheetV2.tsx`
- `src/features/comments-v2/components/CommentCard.tsx`
- `src/features/comments-v2/components/ReplyRow.tsx`
- `src/features/courses/_shared/scorecard/scorecardParts.tsx`
- `src/features/edit-profile/EditProfileCard.tsx`
- `src/features/explore-magazine/ExploreCard.tsx`
- `src/features/explore-magazine/FeaturedRoundCard.tsx`
- `src/features/explore-magazine/PeopleShelf.tsx`
- `src/features/explore-magazine/ScoresLeaderboardsPage.tsx`
- `src/features/explore-magazine/watch/CreatorSpotlight.tsx`
- `src/features/explore-magazine/watch/CreatorsRow.tsx`
- `src/features/explore-magazine/watch/RoundCard.tsx`
- `src/features/explore-magazine/watch/RoundTileParts.tsx`
- `src/features/explore-magazine/watch/WatchFeaturedRail.tsx`
- `src/features/explore-magazine/watch/WatchFeed.tsx`
- `src/features/explore-magazine/watch/WatchLead.tsx`
- `src/features/explore-magazine/watch/forYouParts.tsx`
- `src/features/find-people/WhoToFollowRail.tsx`
- `src/features/member-badge/MemberBadgeCard.tsx`
- `src/features/onboarding/WelcomeGolfers.tsx`
- `src/features/pro-profile/ProProfileBuildOne.tsx`
- `src/features/search-v2/components/PersonRow.tsx`
- `src/features/search-v2/components/ProRow.tsx`
- `src/features/search-v2/components/RecentsList.tsx`
- `src/features/search-v2/components/SearchEmptyState.tsx`
- `src/features/social-lists-v2/SocialListPage.tsx`
- `src/features/social-suggestions/SuggestedGolferRow.tsx`
- `src/features/social-suggestions/SuggestedGolfersBlock.tsx`
- `src/features/social-suggestions/SuggestedGolfersRail.tsx`
- `src/features/watch-v2/components/HubClipsRow.tsx`
- `src/features/watch-v2/components/HubVideoRow.tsx`
- `src/pages/BusinessInvitePage.tsx`
- `src/pages/FindPeoplePage.tsx`
- `src/pages/HandicapPage.tsx`
- `src/pages/PostDeepLinkPage.tsx`
- `src/pages/WatchGridPage.tsx`
- `src/pages/manage/BlockedPage.tsx`
- `src/pages/messaging-v2/InboxEmptyState.tsx`
- `src/pages/messaging-v2/MemberRailTile.tsx`
- `src/pages/messaging-v2/MessageBubble.tsx`

Explicit excluded consumers: `ProfileCoverBand.tsx` (PRO/AM hero marks only) and `ChromeIsland.tsx` (PRO island cell only). Neither gets the new plate.

## 2. Video messages

- Composer sends each staged attachment with its own image/video kind. Video propagates through the pending cache and send hook to `msg_send` as `p_type: 'video'`.
- Video uploads are uncompressed with mp4/mov/webm extensions from MIME type. Videos over 50 MB are refused before upload/send and retain a failed pending bubble with “Videos can be up to 50 MB”.
- Reads file duration/width/height, captures a JPEG poster at 0.1 seconds and stores it beside the video as `{conversationId}/{uuid}-poster.jpg`; the attachment receives its poster path. Poster failure does not prevent sending the video.
- `MessageVideo` uses the signed-URL hook for its poster, the message frame/radius rules, a centred 44px play control, bottom-left duration chip, uploading and retry states, and the existing fullscreen viewer entrypoint. No poster gives a plain dark tile.
- Inbox video preview is “Video”. Older image-kind .bin messages remain unchanged.

## Tests and approved edits

Command for each part: `bunx vitest run --shard=N/4 --maxWorkers=2` (default plus JSON reporters used for preserved results).

| Part | Tests | Files | Failed | Commit | Database requests refused | Realtime refused |
|---|---:|---:|---:|---|---:|---:|
| 1 | 3,939 | 308 | 0 | `9a05d0b666` | 396 | 1 |
| 2 | 4,042 | 308 | 0 | `be006b4976` | 717 | 0 |
| 3 | 4,269 | 308 | 0 | `7aab160f0c` | 442 | 0 |
| 4 | 4,178 | 306 | 0 | `005bc250b0` | 479 | 0 |

Before Brief 241 (Brief 240): **16,381 / 1,228 / 0 failed**. After Brief 241 plus the intervening Brief 242: **16,428 / 1,230 / 0 failed**. Exact delta: `brief241.test.tsx` +43 tests / +1 file; `brief242.test.ts` +4 tests / +1 file. Every other file's test count is unchanged. Compared with the last Brief 242 run, total/counts are unchanged and the five failures are now zero.

New Brief 241 coverage includes all three tiers; PRO/AM precedence; verified tick plus plate; failed/missing reads; owner/visitor sheet taps and row isolation; keyboard activation; feed-caption and hero/island exclusions; batching/cache; upload extensions, size refusal and poster fallback; Composer/send video kind; MessageVideo states/viewer entry; and inbox preview.

The four approved edits (commit `9c74077e13`) add only `get_status_marks` to existing read exclusions:

| File:line | Assertion retained | Why |
|---|---|---|
| `src/test/wagrAmBadge.test.tsx:31` | `.toHaveLength(1)` | Exclude the newly authorised status metadata read from the existing authoritative-read count. |
| `src/test/exploreSheetShell.test.tsx:86` | `.toHaveLength(1)` | Exclude the status metadata read, preserving the sheet's data-read count. |
| `src/test/likesSheetTiers.test.tsx:65` | `.toHaveLength(1)` | Exclude the status metadata read, preserving the standing-read count. |
| `src/test/competitionBoards.test.tsx:73` | `.toHaveLength(1)` | Exclude the status metadata read, preserving the board-read count. |

No tests deleted, renamed or rewritten; no expected count changed. The four affected files pass 41/41. The final four-part run has no unexpected failures. The permanent test database guard remains active; the refused requests above did not reach the database.

## Screenshots and checks

Fixture data, not live members:

- Feed post header: `feed-post-header.png`.
- Leaderboard with all three tiers: `leaderboard-row.png`.
- Comment with tick and 10% plate: `comment.png`.
- Sent video and oversized failed state: `video-bubbles.png`.

The screenshot script was rerun after the ruling: all four scenarios passed at 390px; plates measured 12px high, the sent video 240×320 and play control 44px, failed video 240×180. Saved screenshot crops were visually inspected. Fixture names, scores, comments and the gradient poster are invented examples.

No current observability build log was available, so `tsgo -b --noEmit` was run and passed. Signed-in real uploads, `msg_send` acceptance of video, and real fullscreen playback were not exercised here; no live refusal was received to report. Those checks require Ben's signed-in preview session. Fixture checks do not establish live upload or playback success.
