# Brief 173 — Profile lockdown, phase 2

Status: **COMPLETE** — 13,793 / 1,129 → 13,851 / 1,130 (see "Final").

## Functions
- `get_my_profile`, `get_profile_private`, `admin_get_user_profiles`, and by Ben's ruling `get_club_golfers`.
- `src/integrations/supabase/types.ts` was **not** hand-edited: the platform owns that file and refuses edits to it. It carries none of the four functions today. They are typed in `src/lib/profiles/profileReads.ts` (the one module that calls them) until the generated file is refreshed.

## §1 Inventory — reads that named a locked column, '*' or filtered on one (before → after)

| # | File:line (before) | Columns / filter | Whose row | Replacement |
|---|---|---|---|---|
| 1 | src/hooks/useUserProfile.tsx:94 | `*` | own or other | own id (session) → `get_my_profile`; other → 49 named safe columns + `get_profile_private` (home_club, primary_club_id, eg/manual index, gender); public_profiles fallback unchanged |
| 2 | src/hooks/useProfileData.ts:28 | `*` | own | `get_my_profile` |
| 3 | src/components/courses/user/useUserCoursesData.tsx:74, 82 | `*` | other | `id, display_name, username` (all the code uses) |
| 4 | src/components/explore-tab-new/courseled/hooks/useGolfThisWeek.ts:100 | eg_handicap_index, manual_handicap_index | own | `get_my_profile` |
| 5 | …/useGolfThisWeek.ts:135 | primary_club_id | own | `get_my_profile` |
| 6 | src/components/mentions/MentionsComposerInput.tsx:78 | home_club | others | safe list + `get_profile_private` (only when home clubs are asked for) |
| 7 | src/components/profile/handicap/whs/connect/EmptyStateScreen.tsx:60 | eg/manual index | own | `get_my_profile` (hook now exported for its test) |
| 8 | …/friends-leaderboard-v2/useCircleClubs.ts:40 | home_club | others | `get_profile_private` (still one read) |
| 9 | src/components/profile/hooks/useProfileClubs.ts:122 | primary_club_id, home_club, join golf_clubs!primary_club_id | own or other | `home_club_visibility` direct + `get_profile_private` + golf_clubs name by id |
| 10 | src/features/admin/hooks/useAppeals.ts:49 | suspension_reason | admin | safe list + `admin_get_user_profiles` |
| 11 | src/features/admin/hooks/useUsers.ts:95 | `*` | admin | `admin_get_user_profiles` |
| 12 | src/hooks/admin/useUserDetails.ts:58 | `*` | admin | `admin_get_user_profiles` |
| 13 | src/features/coach/hooks.ts:73 | gender | other | `get_profile_private` |
| 14 | src/features/composer-flow/hooks/useReviewSuggestions.ts:117 | primary_club_id | own | `get_my_profile` |
| 15 | src/features/explore-magazine/useClubGolfers.ts:53 | **filter** `.eq('primary_club_id')` | others | STOPPED, then by Ben's ruling `get_club_golfers({ p_club_id, p_limit: 40 })` |
| 16 | src/features/explore-magazine/useViewerScoreScope.ts:44 | primary_club_id (+country) | own | `get_my_profile` |
| 17 | src/features/home-club/useHomeClubStatus.ts:35 | primary_club_id, home_club, home_club_pending_name | own | `get_my_profile` |
| 18 | src/features/post-v2/lib/golfPostReads.ts:89, 126 | home_club | others | safe list + `get_profile_private` |
| 19 | src/features/pro-profile/useProAsk.ts:52 | home_club | own | `get_my_profile` |
| 20 | src/hooks/gam/useCircleLatestRounds.ts:488 | primary_club_id | others | safe list + `get_profile_private` |
| 21 | src/hooks/useBusinessAccessRequests.ts:37 | primary_club_id | others | safe list + `get_profile_private` |
| 22 | src/hooks/useSingleReviewContext.ts:12 | eg/manual index, gender | other | `eg_app_connected` direct + `get_profile_private` |
| 23 | supabase/functions/join-request/index.ts:143, 148 (caller token) | home_club | own, host | `get_my_profile`, `get_profile_private([host])` |

Caller-token edge functions: `join-request` (moved) and `wagr-link` (reads `pro_verified_at` only, safe, unchanged).
Service-role functions that name a locked column, unaffected and left: `admin-role-manage` (home_club, on `svc`), `compute-golfer-eligibility-signals` (home_club), `gam-evaluator` (gender), `onboarding-nudges` (primary_club_id). These four are the guard's only exceptions.
Writes: every `.insert/.update/.upsert(...).select(...)` on user_profiles returns `'id'` or `'show_tour_results'`; none is bare or returns a locked column. Realtime subscriptions on user_profiles: none. Embedded `user_profiles(...)` selects naming '*' or a locked column: none.

## Behaviour differences that follow from the functions (no new copy)
- Gender of ANOTHER member is now null unless the reader is an admin: `useCoachActorGender`, `useSingleReviewContext`, `RoundDetailSheet` (via useUserProfile). Each shows what it shows for a member with no gender.
- `join-request` club-only games: a host whose home club choice hides it from the requester now reads as no club, so the request is refused with the existing message.
- `verified_business_notes` is no longer present on another member's useUserProfile row (no consumer reads it).

## Locked columns the app still reads directly
None outside the four service-role functions above (guard: `outside` is empty).

## Tests
- New `src/test/brief173.test.tsx`: **55/55**.
- Typecheck clean.
- Related run (162 files): **2,829 total, 2,803 passed, 26 failed in 8 files** (`related.json`).

## Stops
STOP per §4: existing tests whose supabase stand-in answers `from('user_profiles')` for a read that moved (or has no `rpc`). None edited.

```
src/test/brief166.test.tsx:96 | (1) home club follows the server ruling for visitors, always shows for the owner and fails closed | AssertionError: expected null to deeply equal { id: 'club', …(2) }
src/test/brief166.test.tsx:115 | (2) asker label: friends club is public false | AssertionError: expected { club: null, public: false } to deeply equal { club: 'Park', public: false }
src/test/brief166.test.tsx:115 | (2) asker label: followers club is public false | AssertionError: expected { club: null, public: false } to deeply equal { club: 'Park', public: false }
src/test/brief166.test.tsx:115 | (2) asker label: public club is public true | AssertionError: expected { club: null, public: false } to deeply equal { club: 'Park', public: true }
src/test/connectIntroTryIt.test.tsx:207 | ignores the course verdict and places the circle by the member index | AssertionError: expected undefined to be 'you' // Object.is equality
src/test/connectIntroTryIt.test.tsx:226 | fires connect_intro_viewed once after the circle settles | AssertionError: expected "spy" to be called with arguments: [ 'connect_intro_viewed', { h0: 13 } ][90m
src/test/guestStage21.test.tsx:133 | still reads the profile for a member | AssertionError: expected [] to include 'user_profiles'
src/test/guestStage22.test.tsx:75 | useProfileData reads the profile after the guest converts, same id, no reload | AssertionError: expected null to deeply equal { id: 'u1' }
src/test/hs2ConnectSeat.test.tsx:35 | renders three nearest people plus You with a live full-state count | AssertionError: expected [ '11.3', '16', 'you', '24' ] to deeply equal [ '11.2', '11.3', 'you', '16' ]
src/test/hs2ConnectSeat.test.tsx:93 | advances and tracks footer CTA for circle count 27 | AssertionError: expected "spy" to be called with arguments: [ 'connect_intro_cta', …(1) ][90m
src/test/hs2ConnectSeat.test.tsx:93 | advances and tracks footer CTA for circle count 0 | AssertionError: expected "spy" to be called with arguments: [ 'connect_intro_cta', …(1) ][90m
src/test/hs2ConnectSeat.test.tsx:155 | Brief 77A: seat line for [2,6,11.2,11.3,16,24] at 13 reads Between 11.3 and 16 | AssertionError: expected undefined to be 'Between 11.3 and 16' // Object.is equality
src/test/hs2ConnectSeat.test.tsx:155 | Brief 77A: seat line for [16,18,20] at 13 reads Above 16 | AssertionError: expected undefined to be 'Above 16' // Object.is equality
src/test/hs2ConnectSeat.test.tsx:155 | Brief 77A: seat line for [2,6,9] at 13 reads Below 9 | AssertionError: expected undefined to be 'Below 9' // Object.is equality
src/test/proAskSection.test.tsx:273 | privacy line names the club when public | Error: Unable to find an element with the text: Mason sees your name. Everyone else sees "a member at Sundridge Park".. This could be because the text is broken up by mul
src/test/reviewSuggestions.test.tsx:107 | uses primary_club_id, not home_club_id, and skips popular when club supplies a row | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:121 | only reads own composer posts with non-null course and null reference ids | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:130 | a business-actor post never produces a posted suggestion; a personal post does | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:140 | a legacy post with null actor_type counts only when actor_id is the member | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:150 | played courses come from gam_round_stats and outrank posted ones | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:158 | uses outgoing user_follows and the inclusive 90-day created_at boundary | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:171 | popular reads only non-mock ratings within 30 days and excludes the member’s rated courses | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:176 | paginates count reads beyond one server page | TypeError: supabase.rpc is not a function
src/test/reviewSuggestions.test.tsx:182 | failed exclusions throw rather than offering wrong courses | AssertionError: expected [Function] to throw error including 'course_ratings refused' but got 'supabase.rpc is…'
src/test/reviewSuggestions.test.tsx:205 | uses one identity-scoped query when open and signed in | AssertionError: expected false to be true // Object.is equality
src/test/useSingleReviewContext.test.ts:20 | unconnected rater uses the canonical manual resolver result | AssertionError: expected null to be 12 // Object.is equality
```

## After Ben's rulings
- `useClubGolfers` → `get_club_golfers({ p_club_id, p_limit: 40 })`; new case; guard strict. `brief173.test.tsx` 55/55.
- Stand-ins updated in the eight ruled files (`test-edits.diff`); those files 126/126; related 162 files 2,829/2,829 (`related-pass.json`).
- s1 3,274/3,274 (283 files), s2 3,335/3,335 (283 files), each committed alone.
- **STOP at s3: 3,594 total, 3,592 passed, 2 failed, 1 file** (`s3-stop.json`). s4 not run.
  - `src/test/cb74TeamFixes.test.tsx:61:20` — "CB74 authoritative access decisions Approve transport error skips every success invalidation" — `AssertionError: expected null to be truthy` (no `[data-request-action="approve"]` button).
  - `src/test/cb74TeamFixes.test.tsx:61:20` — "… Decline transport error skips every success invalidation" — same assertion, `[data-request-action="decline"]`.
  - Read-only cause: line 110 sets `mocks.rpc.mockResolvedValue({ data: null, error: new Error('Connection failed') })` for EVERY rpc. `useBusinessAccessRequests` now merges the requesters' club through `get_profile_private`, strictly, so that error fails the requests list before any button is drawn. The file was not in the related set because it names neither the hook nor user_profiles.

## Full inventory — every user_profiles read, write and embed after this brief

| File:line | Kind | Columns selected | Filters / order | Status |
|---|---|---|---|---|
| src/components/DeletedAccountGate.tsx:33 | read | 'deleted_at' | eq('id', userId) | safe columns, unchanged |
| src/components/business/BusinessYouCard.tsx:111 | read | 'id, display_name, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/components/business/RequestAccessModal.tsx:48 | read | 'display_name, username, profile_photo_url' | eq('id', userId) | safe columns, unchanged |
| src/components/course-media-tab/hooks/useCourseGallery.ts:57 | read | 'id, display_name, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/components/courses/useBrowseReviews.ts:64 | embedded |  id, username, display_name, profile_photo_url  | — | safe columns, unchanged |
| src/components/courses/user/useUserCoursesData.tsx:74 | read | 'id, display_name, username' | eq('username', username) eq('is_public', true) | safe columns, unchanged |
| src/components/courses/user/useUserCoursesData.tsx:82 | read | 'id, display_name, username' | eq('id', username) eq('is_public', true) | safe columns, unchanged |
| src/components/explore-tab-new/courseled/hooks/useCommunityLibrary.ts:151 | read | 'id, display_name, username, profile_photo_url, is_verified' | in('id', userIds) | safe columns, unchanged |
| src/components/explore-tab-new/courseled/hooks/useCommunityVideos.ts:163 | read | 'id, display_name, username, profile_photo_url' | in('id', userIds) | safe columns, unchanged |
| src/components/explore-tab-new/courseled/hooks/useLatestReviews.ts:129 | embedded |  id, username, display_name, profile_photo_url  | — | safe columns, unchanged |
| src/components/explore-tab-new/courseled/hooks/useMomentsOfTheWeek.ts:240 | read | 'id, display_name, username, profile_photo_url, is_verified' | in('id', userIds) | safe columns, unchanged |
| src/components/invite/InviteFriendsSheet.tsx:50 | read | 'first_name, display_name' | eq('id', user.id) | safe columns, unchanged |
| src/components/invite/useInviteClaim.ts:14 | read | 'created_at' | eq('id', id) | safe columns, unchanged |
| src/components/mentions/MentionsComposerInput.tsx:78 | read | 'id, display_name, username, profile_photo_url, is_verified' | or(`display_name.ilike.${like},username.ilike.${like}) eq('is_suspended', false) | safe columns, unchanged |
| src/components/profile/GenderPromptSheet.tsx:44 | update | — | eq('id', userId) | safe columns, unchanged |
| src/components/profile/GenderPromptSheet.tsx:114 | update | — | eq('id', user.id) | safe columns, unchanged |
| src/components/profile/handicap/gam/launch/_internal/useLaunchSheetState.ts:44 | update | — | eq('id', userId) | safe columns, unchanged |
| src/components/profile/handicap/whs/WhsConnectScreen.tsx:295 | update | — | eq('id', user.id) | safe columns, unchanged |
| src/components/profile/handicap/whs/sections/compare/useCompareIdentities.ts:42 | read | 'id, display_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/components/profile/hooks/useProfileClubs.ts:126 | read | 'home_club_visibility' | eq('id', profileId) | safe columns, unchanged |
| src/components/profile/rounds/useProfileRounds.ts:96 | read | 'handicap_visibility' | eq('id', userId!) | safe columns, unchanged |
| src/components/settings/SettingsTabContent.tsx:140 | update | 'id' | eq('id', user.id) | safe columns, unchanged |
| src/features/activity-v2/ActivityPageV2.tsx:351 | update | — | eq('id', user.id) or(`last_notifications_seen_at.is.null,last_notificat) | safe columns, unchanged |
| src/features/activity-v2/ActivityPageV2.tsx:387 | update | — | eq('id', user.id) or(`last_notifications_seen_at.is.null,last_notificat) | safe columns, unchanged |
| src/features/admin/AdminDrawer.tsx:141 | read | 'display_name, username' | eq('id', user.id) | safe columns, unchanged |
| src/features/admin/hooks/useAdminActionRequests.ts:51 | read | 'id, display_name, username, profile_photo_url' | in('id', Array.from(ids)) | safe columns, unchanged |
| src/features/admin/hooks/useAdminVerified.ts:29 | read | 'id,display_name,username,profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:63 | read | 'id', { count: 'exact', head: true } | is('deleted_at', null) eq('is_system_account', false) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:64 | read | 'created_at' | gte('created_at', since) is('deleted_at', null) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:182 | read | 'id, display_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:239 | read | 'id, created_at' | gte('created_at', since.toISOString()) is('deleted_at', null) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:344 | read | 'id', { count: 'exact', head: true } | gte('created_at', since) is('deleted_at', null) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:346 | read | 'id', { count: 'exact', head: true } | gte('created_at', since) is('deleted_at', null) eq('has_completed_onboarding', true) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:348 | read | 'id', { count: 'exact', head: true } | gte('created_at', since) is('deleted_at', null) not('profile_photo_url', 'is', null) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:350 | read | 'country' | is('deleted_at', null) not('country', 'is', null) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:351 | read | 'country' | is('deleted_at', null) not('country', 'is', null) gte('created_at', since) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:352 | read | 'id', { count: 'exact', head: true } | is('deleted_at', null) gte('created_at', priorSince) lt('created_at', since) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:354 | read | 'id', { count: 'exact', head: true } | is('deleted_at', null) gte('created_at', since) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:505 | read | 'id', { count: 'exact', head: true } | is('deleted_at', null) eq('is_system_account', false) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:506 | read | 'id', { count: 'exact', head: true } | is('deleted_at', null) eq('has_completed_onboarding', true) | safe columns, unchanged |
| src/features/admin/hooks/useAnalytics.ts:533 | read | 'id, display_name, username' | in('id', recentUserIds) | safe columns, unchanged |
| src/features/admin/hooks/useAppeals.ts:50 | read | 'id, display_name, username, profile_photo_url, is_suspended, suspended_until' | in('id', ids) | safe columns, unchanged |
| src/features/admin/hooks/useCourseRequests.ts:72 | read | 'id, display_name, username, profile_photo_url' | in('id', userIds) | safe columns, unchanged |
| src/features/admin/hooks/useHolePhotoQueue.ts:72 | read | 'id, display_name, username' | in('id', userIds) | safe columns, unchanged |
| src/features/admin/hooks/useLiveStream.ts:80 | read | 'id, display_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/features/admin/hooks/useMatchRequests.ts:45 | read | 'id, display_name, username' | in('id', userIds) | safe columns, unchanged |
| src/features/admin/hooks/useModerationQueue.ts:91 | read | 'id, display_name, username, profile_photo_url' | in('id', unique) | safe columns, unchanged |
| src/features/admin/hooks/usePostInsight.ts:96 | read | 'display_name, username, profile_photo_url' | eq('id', post.user_id) | safe columns, unchanged |
| src/features/admin/hooks/useSupportTickets.ts:59 | read | 'id, display_name, username, profile_photo_url' | in('id', userIds) | safe columns, unchanged |
| src/features/admin/hooks/useSupportTickets.ts:119 | read | 'id, display_name, username, profile_photo_url' | in('id', senderIds) | safe columns, unchanged |
| src/features/admin/hooks/useTeam.ts:30 | read | 'id, display_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/features/admin/hooks/useVerifications.ts:189 | read | 'id, display_name, username, profile_photo_url' | in('id', userIds) | safe columns, unchanged |
| src/features/admin/pages/SettingsPage.tsx:217 | read | 'display_name, username' | eq('id', user.id) | safe columns, unchanged |
| src/features/admin/pages/UsersPage.tsx:530 | read | 'id', { count: 'exact', head: true } | ilike('username', escaped) neq('id', userId) | safe columns, unchanged |
| src/features/business-create/Step2Other.tsx:56 | read | 'country' | eq('id', userId) | safe columns, unchanged |
| src/features/chrome-v2/ConnectGlance.tsx:23 | update | — | eq('id', userId) | safe columns, unchanged |
| src/features/comments-v2/hooks/useCommentsV2.ts:232 | read | 'id, display_name, username, profile_photo_url' | in('id', personalIds) | safe columns, unchanged |
| src/features/composer-flow/hooks/useReviewSuggestions.ts:142 | read | 'id, display_name, username' | in('id', chunk) order('id') | safe columns, unchanged |
| src/features/edit-profile/EditProfileYou.tsx:139 | read | 'id', { count: 'exact', head: true } | ilike('username', candidate.replace(/[\\%_]/g, '\\$&')) neq('id', userId) | safe columns, unchanged |
| src/features/explore-magazine/useCourseCandidateIndex.ts:221 | read | 'id, display_name, username, profile_photo_url' | in('id', reviewerIds.slice(i, i + 200)) | safe columns, unchanged |
| src/features/explore-magazine/useViewerIdentity.ts:27 | read | 'display_name, profile_photo_url' | eq('id', viewerId as string) | safe columns, unchanged |
| src/features/guest/refreshGuestConversion.ts:15 | read | 'id' | eq('id', data.session.user.id) | safe columns, unchanged |
| src/features/home-club/useSetHomeClub.ts:22 | update | — | eq('id', userId) | safe columns, unchanged |
| src/features/post-v2/lib/golfPostReads.ts:91 | read | 'id, display_name, first_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/features/post-v2/lib/golfPostReads.ts:129 | read | 'id, display_name, first_name, username, profile_photo_url' | in('id', ids as string[]) | safe columns, unchanged |
| src/features/post-v2/lib/postWith.ts:64 | read | 'id, display_name, first_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/features/pro-verification/useShowTourResults.ts:10 | read | 'show_tour_results' | eq('id', userId) | safe columns, unchanged |
| src/features/pro-verification/useShowTourResults.ts:15 | update | 'show_tour_results' | eq('id', userId) | safe columns, unchanged |
| src/features/review-v2/ReviewComposerV2.tsx:211 | read | 'id, display_name, username, profile_photo_url' | eq('id', userId!) | safe columns, unchanged |
| src/features/review-v2/lib/reviewWith.ts:56 | read | 'id, display_name, first_name, username, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/hooks/feed/useFeedCommentPreview.ts:134 | read | 'id, display_name, username, profile_photo_url' | in('id', personalIds) | safe columns, unchanged |
| src/hooks/gam/useBoardMemberUsernames.ts:26 | read | 'id, username' | in('id', ids) | safe columns, unchanged |
| src/hooks/gam/useCircleLatestRounds.ts:489 | read | 'id, display_name, profile_photo_url, handicap_visibility, eg_visible' | in('id', surfacedUserIds) | safe columns, unchanged |
| src/hooks/messaging/useInboxStarters.ts:54 | read | 'id, display_name, username, profile_photo_url, is_verified_golfer' | in('id', ids) | safe columns, unchanged |
| src/hooks/messaging/usePlayedWith.ts:60 | read | 'id, display_name, username, profile_photo_url, is_verified_golfer' | in('id', partnerIds) | safe columns, unchanged |
| src/hooks/useBusinessAccessRequests.ts:38 | read | 'id, display_name, username, profile_photo_url, home_club_visibility' | in('id', data.map(r => r.requester_user_profile_id)) | safe columns, unchanged |
| src/hooks/useBusinessActivityLog.ts:46 | read | 'id, display_name, username, profile_photo_url' | in('id', actorIds) | safe columns, unchanged |
| src/hooks/useBusinessTeam.ts:109 | read | 'id, display_name, username, profile_photo_url' | in('id', userIds) | safe columns, unchanged |
| src/hooks/useBusinessTeam.ts:65 | embedded |  id, display_name, username, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/useClubLatestReview.ts:38 | embedded |  id, username, display_name, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/useCourseReviews.ts:102 | embedded |  id, username, display_name, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/useFriendsTop100Progress.ts:55 | read | 'id, username, display_name, profile_photo_url' | in('id', friendIds) | safe columns, unchanged |
| src/hooks/useMembersWhoPlayedCourse.ts:64 | embedded |  id, username, display_name, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/useNetworkActivity.ts:139 | read | 'id, username, display_name, profile_photo_url' | in('id', friendIds) is('deleted_at', null) | safe columns, unchanged |
| src/hooks/usePostData.tsx:22 | embedded |  id, display_name, username, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/usePostData.tsx:69 | embedded |  id, display_name, username, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/usePostLikes.ts:127 | read | 'id, display_name, username, profile_photo_url' | in('id', personalIds) | safe columns, unchanged |
| src/hooks/usePrivacySettings.ts:58 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/usePrivacySettings.ts:84 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/usePrivacySettings.ts:111 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/usePrivacySettings.ts:137 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/usePrivacySettings.ts:162 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/useProfileData.ts:65 | update | — | eq('id', user.id) | safe columns, unchanged |
| src/hooks/useProfileSave.ts:66 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/useProfileSave.ts:102 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/useProfileSave.ts:119 | update | 'id' | eq('id', userId) | safe columns, unchanged |
| src/hooks/useRelatedLongFormVideos.ts:57 | embedded |  username, display_name, avatar_url  | — | safe columns, unchanged |
| src/hooks/useSingleReviewContext.ts:17 | read | 'eg_app_connected' | eq('id', userId) | safe columns, unchanged |
| src/hooks/useTop100CoursesData.tsx:100 | update | — | eq("id", userId) | safe columns, unchanged |
| src/hooks/useTopTenReactions.ts:47 | embedded |  display_name, username, profile_photo_url  | — | safe columns, unchanged |
| src/hooks/useUnseenFriendReviews.ts:48 | embedded | display_name, username, profile_photo_url | — | safe columns, unchanged |
| src/hooks/useUserProfile.tsx:110 | read | ` id, username, display_name, profile_photo_url, header_photo_url, show_handicap, instagram_handle, twitter_handle, tiktok_handle, youtube_handle, bio, user_typ | eq('id', userId) | safe columns, unchanged |
| src/lib/auth/postAuthRoute.ts:15 | read | 'id, has_completed_onboarding' | eq('id', userId) | safe columns, unchanged |
| src/lib/members/readMemberFaces.ts:42 | read | — | — | safe columns, unchanged |
| src/lib/publishedPostViewer.ts:27 | embedded |  id, username, display_name, profile_photo_url, is_verified  | — | safe columns, unchanged |
| src/lib/supabase/selects.ts:51 | embedded |  id, username, display_name, avatar_url, is_verified  | — | safe columns, unchanged |
| src/lib/supabase/selects.ts:80 | embedded |  id, username, display_name, avatar_url, bio, is_verified, follower_count, following_count  | — | safe columns, unchanged |
| src/lib/supabase/selects.ts:179 | embedded |  id, username, avatar_url, is_verified  | — | safe columns, unchanged |
| src/lib/supabase/selects.ts:258 | embedded |  id, username, avatar_url  | — | safe columns, unchanged |
| src/lib/whs/api.ts:488 | read | 'id, profile_photo_url' | in('id', friendUserIds) | safe columns, unchanged |
| src/lib/whs/api.ts:1028 | read | 'id, header_photo_url, profile_photo_url, mobile_crop_x, mobile_crop_y, mobile_crop_width, mobile_crop_height', | in('id', rivalUserIds) | safe columns, unchanged |
| src/lib/whs/useDeclineHandicapChip.ts:21 | update | — | eq('id', user.id) | safe columns, unchanged |
| src/lib/profiles/profileReads.ts:11 | read | — | — | safe columns, unchanged |
| src/pages/HandicapPage.tsx:369 | read | 'username, display_name, profile_photo_url' | eq('id', ownerUserId!) | safe columns, unchanged |
| src/pages/ProfilePageV2.tsx:192 | read | 'id, deleted_at' | — | safe columns, unchanged |
| src/pages/ProfilePageV2.tsx:771 | update | — | eq('id', user.id) | safe columns, unchanged |
| src/pages/ProfilePageV2.tsx:790 | update | — | eq('id', user.id) | safe columns, unchanged |
| src/pages/Welcome.tsx:77 | read | 'id', { count: 'exact', head: true } | ilike('username', candidate.replace(/[\\%_]/g, '\\$&')) neq('id', user.id) | safe columns, unchanged |
| src/pages/Welcome.tsx:108 | update | 'id' | eq('id', user.id) | safe columns, unchanged |
| src/pages/auth/AuthCallback.tsx:71 | read | 'id, has_completed_onboarding' | eq('id', session.user.id) | safe columns, unchanged |
| src/pages/auth/AuthForm.tsx:541 | update | — | eq('id', data.user.id) is('first_name', null) | safe columns, unchanged |
| src/pages/auth/AuthForm.tsx:664 | update | — | eq('id', data.user.id) is('first_name', null) | safe columns, unchanged |
| src/pages/auth/AuthForm.tsx:687 | update | — | eq('id', data.user.id) is('profile_photo_url', null) | safe columns, unchanged |
| src/pages/manage/BlockedPage.tsx:66 | read | 'id, username, display_name, profile_photo_url' | in('id', ids) | safe columns, unchanged |
| src/pages/manage/NotificationsPage.tsx:76 | read | 'id, display_name, username, profile_photo_url' | in('id', mutedUserIds) | safe columns, unchanged |
| src/utils/username.ts:12 | read | 'id' | eq('username', username) | safe columns, unchanged |
| supabase/functions/_shared/eg-api.ts:579 | update | — | eq("id", conn.user_id) | safe columns (edge function), unchanged |
| supabase/functions/admin-invite-manage/index.ts:50 | read | "display_name, username, profile_photo_url" | eq("id", inviterId) | safe columns (edge function), unchanged |
| supabase/functions/admin-role-manage/index.ts:123 | read | "id, display_name, username, home_club" | in("id", ids) | service-role key, unaffected: select locked: home_club |
| supabase/functions/admin-testlab-business-access/index.ts:121 | read | 'id, display_name, username, profile_photo_url' | eq('id', requester_user_profile_id) | safe columns (edge function), unchanged |
| supabase/functions/business-access-request-decide/index.ts:75 | embedded | id, display_name, username, profile_photo_url | — | safe columns (edge function), unchanged |
| supabase/functions/bypass-golfer-approval/index.ts:127 | update | — | eq("id", request.user_id) | safe columns (edge function), unchanged |
| supabase/functions/compute-golfer-eligibility-signals/index.ts:212 | read | "id, username, display_name, profile_photo_url, bio, home_club, handicap, website, instagram, twitter, tiktok, youtube, is_verified_golfer" | eq("profile_type", "personal") eq("is_verified_golfer", false) order("id", { ascending: true }) | service-role key, unaffected: select locked: home_club |
| supabase/functions/delete-account/index.ts:147 | read | 'deleted_at' | eq('id', targetId) | safe columns (edge function), unchanged |
| supabase/functions/delete-account/index.ts:264 | read | 'profile_photo_url,cover_photo_url,header_photo_url,background_image_url,profile_video_url,profile_video_thumbnail_url,logo_url' | eq('id', targetId) | safe columns (edge function), unchanged |
| supabase/functions/delete-account/index.ts:562 | update | — | eq('id', targetId) | safe columns (edge function), unchanged |
| supabase/functions/delete-whs-data/index.ts:91 | update | — | eq("id", user.id) | safe columns (edge function), unchanged |
| supabase/functions/disconnect-whs/index.ts:90 | update | — | eq("id", user.id) | safe columns (edge function), unchanged |
| supabase/functions/gam-backdate-replay/index.ts:30 | read | "id" | eq("eg_app_connected", true) | safe columns (edge function), unchanged |
| supabase/functions/gam-evaluator/index.ts:2521 | read | 'display_name, username' | eq('id', current) | safe columns (edge function), unchanged |
| supabase/functions/gam-evaluator/index.ts:2596 | read | "preferred_timezone" | eq("id", userId) | safe columns (edge function), unchanged |
| supabase/functions/gam-evaluator/index.ts:2729 | read | 'id, gender' | in('id', chunk) | service-role key, unaffected: select locked: gender |
| supabase/functions/gam-evaluator/index.ts:2928 | read | 'display_name, username' | eq('id', takerId) | safe columns (edge function), unchanged |
| supabase/functions/gam-evaluator/index.ts:3083 | read | 'display_name, username' | eq('id', rival.user_id) | safe columns (edge function), unchanged |
| supabase/functions/gam-notifications-dispatcher/index.ts:202 | read | "preferred_timezone" | eq("id", userId) | safe columns (edge function), unchanged |
| supabase/functions/gam-weekly-digest/index.ts:462 | read | 'display_name,username' | eq('id', userId) | safe columns (edge function), unchanged |
| supabase/functions/generate-course-mood-blurb/index.ts:120 | read | "display_name, username" | eq("id", post.user_id) | safe columns (edge function), unchanged |
| supabase/functions/get-club-media/index.ts:140 | read | 'id, username, display_name, profile_photo_url' | in('id', allUserIds) | safe columns (edge function), unchanged |
| supabase/functions/onboarding-nudges/index.ts:405 | read | 'id, username, username_is_custom, primary_club_id, hide_handicap_chip, created_at' | is('deleted_at', null) lt('created_at', newest) gt('created_at', oldest) order('created_at', { ascending: true }) | service-role key, unaffected: select locked: primary_club_id |
| supabase/functions/request-course/index.ts:202 | update | — | eq("id", user.id) | safe columns (edge function), unchanged |
| supabase/functions/request-course/index.ts:215 | read | "display_name, username" | eq("id", user.id) | safe columns (edge function), unchanged |
| supabase/functions/reset-weekly-challenge-ladders/index.ts:81 | read | 'id' | — | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:326 | update | — | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:382 | read | 'is_suspended, suspended_until' | eq('id', targetUserId!) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:395 | update | — | eq('id', targetUserId!) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:445 | read | 'is_suspended, suspended_until' | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:458 | update | — | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:629 | read | 'username' | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:648 | read | 'id', { count: 'exact', head: true } | ilike('username', escaped) neq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:666 | update | — | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:744 | read | 'id, is_verified_golfer, display_name, username' | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:759 | update | — | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:793 | read | 'id, is_verified_golfer' | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/secure-admin-operations/index.ts:808 | update | — | eq('id', targetUserId) | safe columns (edge function), unchanged |
| supabase/functions/send-business-invite/index.ts:87 | read | "display_name, username" | eq("id", invite.invited_by) | safe columns (edge function), unchanged |
| supabase/functions/send-business-verification-result-email/index.ts:37 | read | "email" | eq("id", owner.user_id) | safe columns (edge function), unchanged |
| supabase/functions/send-course-claim-result-email/index.ts:32 | read | "email" | eq("id", owner.user_id) | safe columns (edge function), unchanged |
| supabase/functions/send-golfer-verification-result-email/index.ts:94 | read | "email" | eq("id", user_id) | safe columns (edge function), unchanged |
| supabase/functions/support-reply-notify/index.ts:79 | read | "display_name, username" | eq("user_id", ticket.user_id) | safe columns (edge function), unchanged |
| supabase/functions/support-ticket-notify/index.ts:92 | read | "display_name, username" | eq("user_id", ticket.user_id) | safe columns (edge function), unchanged |
| supabase/functions/sync-pro-world-rankings/index.ts:83 | read | 'id,pro_kind,pro_verified_at,pro_player_id' | in('id', sources.slice(i, i + 100).map(s => s.user_id) | safe columns (edge function), unchanged |
| supabase/functions/update-media-urls-to-r2/index.ts:77 | read | 'id, profile_photo_url, cover_photo_url, logo_url' | or('profile_photo_url.like.%supabase%,cover_photo_url) | safe columns (edge function), unchanged |
| supabase/functions/update-media-urls-to-r2/index.ts:102 | update | — | eq('id', row.id) | safe columns (edge function), unchanged |
| supabase/functions/update-mobile-crop/index.ts:32 | update | — | eq('user_id', userId) | safe columns (edge function), unchanged |
| supabase/functions/upsert-live-tournament-post/index.ts:30 | read | 'id' | eq('id', SYSTEM_USER_ID) | safe columns (edge function), unchanged |
| supabase/functions/verify-bulk/index.ts:232 | update | — | eq("id", request.user_id) | safe columns (edge function), unchanged |
| supabase/functions/wagr-link/index.ts:36 | read | 'pro_verified_at' | eq('id', userId) | safe columns (edge function), unchanged |



## Final (after Ben's ruling on the shard 3 stop)

Ruling: change the build, no test edit. `useBusinessAccessRequests` only: the `get_profile_private` lookup is a detail
(`withProfilePrivate(..., { lenient: true })`). If it errors or answers no rows, every request still returns with its safe
fields and `primary_club_id: null`, exactly as a hidden club reads. The request list's own read and the safe-column
profile read still fail the query as before. `cb74TeamFixes.test.tsx` was not edited: 22/22.

Three cases added to `brief173.test.tsx` (55 → 58):
- `useBusinessAccessRequests still returns every request, club not available, when get_profile_private fails`
- `useBusinessAccessRequests still returns every request, club not available, when get_profile_private answers no array`
- `useBusinessAccessRequests still fails when the request list read itself fails`

### Other §2 reads where a failed get_profile_private call hides the whole result (listed, NOT changed)
| Read | Effect of a failed call |
|---|---|
| `src/hooks/useUserProfile.tsx:131` (another member's profile) | the whole profile query errors; the `public_profiles` fallback is not reached |
| `src/hooks/gam/useCircleLatestRounds.ts:494` | the whole circle latest-rounds query errors |
| `src/hooks/useSingleReviewContext.ts:18` | the rater's profile part (including the safe `eg_app_connected` flag) reads as absent; rounds and rating history still return |
| `src/components/profile/handicap/whs/sections/friends-leaderboard-v2/useCircleClubs.ts:41` | the clbhouz club map is lost; rows fall back to the friend's own recorded club, the leaderboard itself still shows |
| `src/features/coach/hooks.ts:75` (`useCoachActorGender`) | the query is only this one value; it errors, nothing else is hidden |
| `supabase/functions/join-request/index.ts:148` | a failed lookup reads as no host club, so a club-only game answers "You must share the same home club" (refuses, never admits) |

Already tolerant (club simply absent): `useProfileClubs.ts:127`, `MentionsComposerInput.tsx:85`, `golfPostReads.ts:92/130`.

### Runs
Command: `bunx vitest run <files|--shard=n/4> --maxWorkers=2 --reporter=json`.
| Run | Total | Passed | Failed | Files | Commit |
|---|---|---|---|---|---|
| brief173 + cb74TeamFixes | 80 | 80 | 0 | 2 | 356a33f77e |
| related (162 + cb74TeamFixes) | 2,854 | 2,854 | 0 | 163 | b82e7701a5 |
| s1 (before the ruling's build change) | 3,274 | 3,274 | 0 | 283 | 031ae8a504 |
| s2 (before the ruling's build change) | 3,335 | 3,335 | 0 | 283 | befa8f1ddb |
| s3 (rerun) | 3,597 | 3,597 | 0 | 283 | 98f1dd7705 |
| s4 | 3,645 | 3,645 | 0 | 281 | ecf32b0f1c |

### Reconciliation against brief172
**13,793 / 1,129 → 13,851 / 1,130** (+58, +1 file). Compared case by case by file and full name (`reconciliation.json`):
sole delta `src/test/brief173.test.tsx` 0 → 58; no file removed, no case removed or renamed.
Existing tests edited: stand-ins only in the eight ruled files plus the two authorised `guestStage21` lines (`test-edits.diff`).

Not checked: nothing was exercised signed in against the live backend; s1 and s2 were not rerun after the one-hook change
(the ruling asked for s3 rerun and s4), though both files touching that hook pass in the related run and s3.
