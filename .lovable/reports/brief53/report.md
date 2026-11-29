# Brief 53 — verified tick report

## Status
Implementation and requested evidence complete. All four shards pass, and all nine required screenshots are present and inspected. Two are real public searches; the other seven are clearly labelled illustrative test-data renders of the real components because signed-in production capture is unavailable for this user-managed backend.

## Exact failures
1. `src/test/messagesAmberGlassBubble.test.tsx:51:33`
   - `own bubble amber glass > (c) outgoing reply quote: amber rule, #FFD9A8 name, #E6CDAA snippet`
   - Tool: `AssertionError: expected '' to be 'rgb(230, 205, 170)' // Object.is equality`
   - Assertion: `expect(snippet.style.color).toBe(rgb('#E6CDAA'));`
   - The new shared reply-name structure affects the descendant-span selection. Test untouched; no post-failure source correction or rerun.
2. `src/test/proPolishAdmin.test.tsx:21:448`
   - `Verified chip sums all four server groups and selects the card`
   - Tool: `AssertionError: expected last "spy" call to have been called with [ [] ]`
   - Expected `[[]]`; received `[['golfer']]`.
   - AdminVerifiedCard's ordinary golfer now enters the shared mark read. Test untouched; no post-failure source correction or rerun.

Full runner output: `shards/s1.log`, failure section lines 8594–8636.

## Tests and before/after counts
Last accepted full-suite baseline: **10,928 tests / 968 files** (Brief 52).

- `bunx vitest run src/test/brief53VerifiedTick.test.tsx src/test/brief40VerifiedTick.test.tsx src/test/proVerification2B.test.tsx src/test/oneMarkPerMember.test.tsx src/test/proThreadNameElement.test.tsx`: **79 passed / 5 files**, zero failures. `focused.log`.
- `bunx vitest run --shard=1/4`: **2,624 passed / 243 files**, zero failures.
- `bunx vitest run --shard=2/4`: **2,581 passed / 243 files**, zero failures.
- `bunx vitest run --shard=3/4`: **2,786 passed / 243 files**, zero failures (`shards/s3.log`).
- `bunx vitest run --shard=4/4`: **2,971 passed / 240 files**, zero failures (`shards/s4.log`).
- Final full-suite total: **10,962 tests / 969 files**, zero failures. Versus Brief 52's 10,928/968 baseline: **+34/+1**, entirely from `brief53VerifiedTick.test.tsx`. Focused and shard counts overlap and are never added as a full-suite total.
- No tests deleted. One test renamed for authorized size change; four existing parameterized surface cases had their old-icon selector rewritten; one Watch tick-placement assertion was rewritten under Ben's two explicit rulings. No case-count changes to existing files.

### Authorized rewritten/renamed tests
1. `brief40VerifiedTick.test.tsx`:
   - Old name: `ProfileCoverBand: a verified member shows an 18px tick in the identity-badges slot; a pro shows PRO only`.
   - New name substitutes `9px` for `18px`.
   - Old assertion: `expect(v.container.querySelector('.identity-badges svg')?.getAttribute('width')).toBe('18');`
   - New assertion substitutes `toBe('9')`; Brief 53 expressly halves lg. PRO-only assertions unchanged.
2. `proVerification2B.test.tsx`, **four cases**:
   - `rail: verified non-pro keeps the tick in the name's parent`
   - `find people: verified non-pro keeps the tick in the name's parent`
   - Old: `expect(getByTextIn(container, 'ordinary').parentElement?.querySelector('svg.lucide-badge-check')).not.toBeNull();`
   - New selector: `svg.verified-badge`; solid artwork replaces the expressly obsolete lucide outline, same presence assertion.
   - `rail: verified pro shows PRO and no tick`
   - `find people: verified pro shows PRO and no tick`
   - Old: `expect(parent?.querySelector('svg.lucide-badge-check')).toBeNull();`
   - New selector: `svg.verified-badge`; same absence assertion. Names/count unchanged.

### New 34-case inventory
`brief53VerifiedTick.test.tsx`: 4 canonical size/artwork/accessibility cases; 12 personal precedence cases (three shared surfaces × pro/AM/verified/none); 10 Messages cases (ConversationRow and real ThreadV2Page × pro/AM/verified/business/unverified-business); 5 search cases (verified club, unverified club, verified business, business-kind coach, verified pro); 2 business-cache batching/failure cases; 1 local-outline source guard. Total 34.

## Implemented
- Option A exact solid seal, semantic artwork tokens, sizes 7/8/9/10, role img/name Verified.
- Shared superscript alignment, flex sibling gap compensation and measured capital metrics; photo shadow context.
- Actor-aware Messages and mentions; additional message picker/reply/rail names.
- Batched session-cached `business_accounts` read of `id,is_verified`; misses and failures settle without ticks. Search club/business/business-kind coach rows share it.
- Expanded business branches across feed, comments, Watch, media rails, social lists, overlays and activity; additional bare personal-name coverage in course/admin sheets and composer.
- Coverage and remaining gaps: `coverage-audit.md` (per-surface before/after owner table). This is not a claim of completed exhaustive visual acceptance.

## Readability and screenshots
Public live client read `business_accounts.select('id,is_verified').limit(1)` returned **200, error null, one row**. No SQL used. Signed-in readability was not independently verified.

Real public search at **390×844**: `screenshots/search-sund-390.png` and `screenshots/search-darren-390.png`. Both displayed exactly one Verified image; real Sundridge Park club and Darren Gough person names retained visible white ticks. No page errors. Inspected both screenshots. Search opened from the available chrome on `/index` (404 background hidden behind the search sheet); no fixture data or fabricated account session. `public-capture.log` records the observed states.

Remaining requested screenshots completed in real Chromium using the actual components and intercepted illustrative test data: `messages-pro-club-390.png`, `thread-club-390.png`, `profile-member-390.png`, `profile-business-390.png`, `feed-verified-member-390.png`, `photo-tick-390.png`, and `messages-long-320.png`. Every fixture image is labelled **ILLUSTRATIVE TEST DATA**; none is represented as a signed-in production conversation or account. All seven were visually inspected: PRO appears without a tick on the pro row, verified club/member ticks appear at the name's top right, the feed and photo states carry one tick, and the 320px name truncates with its tick still visible. Browser measurements recorded a 345px name in a 181px text box with a visible 7px tick; the photo tick computes `vertical-align: top`, 7×7px and a drop-shadow. `fixture-capture.log` records zero page errors.

Native authenticated flow acceptance remains unavailable: `lovable auth-session --json --self` refused with `gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it`. No credentials requested and no guest account minted.

## Mock differences
Option B ignored. Written absolute 7/8/9/10px sizes win over mock `.5em` (e.g. 26px profile text would draw a 13px seal). Written 2px name gap wins over mock `.14em`. Existing PRO/AM artwork/weights retained, not the illustrative mock's 800 weight. Exact artwork matches option A. Requested cross-surface screenshots are complete; exhaustive visual acceptance of every audited name surface is not claimed.

## Security and protected state
No security Fix all or finding mutation. This request did not run a new scanner; the last read-only findings inventory remains Brief 51's 38 error-level entries, not a newly identified four-item subset. No SQL/migration/deployment/schedule. `feed_config` untouched; `round_pool_cap` stays 30.

## Files changed
- `roadmap.md`
- `src/components/business/hero/ClubProfileHero.tsx`
- `src/components/business/home/BusinessHomeHeader.tsx`
- `src/components/courses/browse/RegionRails.tsx`
- `src/components/courses/course-detail/ClaimCourseSheet.tsx`
- `src/components/courses/course-detail/CourseTopTenMembersSheet.tsx`
- `src/components/courses/course-detail/about/CourseHonoursSection.tsx`
- `src/components/courses/review/ReviewBlockFlat.tsx`
- `src/components/explore-tab-new/courseled/MediaRailTile.tsx`
- `src/components/feed-cards/FeedCard.tsx`
- `src/components/feed/BreathingRoomBottomBar.tsx`
- `src/components/feed/FeedCard.tsx`
- `src/components/feed/FeedCommentPreview.tsx`
- `src/components/feed/ReviewPostCard.tsx`
- `src/components/fullscreen-feed/ImmersiveFullscreenChrome.tsx`
- `src/components/likes/LikesSheet.tsx`
- `src/components/loop-tab/LoopCard.tsx`
- `src/components/mentions/MentionsComposerInput.tsx`
- `src/components/profile/hero/ProfileCoverBand.tsx`
- `src/components/shared/overlay/OverlayCorners.tsx`
- `src/components/shared/overlay/ReviewOverlayCore.tsx`
- `src/components/ui/VerifiedBadge.tsx`
- `src/components/ui/verified-badge.css`
- `src/components/videos/MiniPlayer.tsx`
- `src/features/activity-v2/components/ActivityFoldedRoundsRow.tsx`
- `src/features/activity-v2/components/LedgerRow.tsx`
- `src/features/admin/components/AdminVerifiedCard.tsx`
- `src/features/admin/components/MembersList.tsx`
- `src/features/admin/components/ModerationDetailDrawer.tsx`
- `src/features/admin/components/PostInsightSheet.tsx`
- `src/features/admin/components/SupportTicketDrawer.tsx`
- `src/features/admin/components/VerificationsReview.tsx`
- `src/features/amateur/AmateurMediaBlock.tsx`
- `src/features/comments-v2/components/CommentCard.tsx`
- `src/features/comments-v2/components/ReplyRow.tsx`
- `src/features/explore-magazine/watch/CreatorSpotlight.tsx`
- `src/features/explore-magazine/watch/WatchFeaturedRail.tsx`
- `src/features/explore-magazine/watch/WatchFeed.tsx`
- `src/features/explore-magazine/watch/WatchLead.tsx`
- `src/features/explore-magazine/watch/watch-for-you.css`
- `src/features/post-v2/StageComposer.tsx`
- `src/features/pro-verification/AccountName.tsx`
- `src/features/pro-verification/BusinessName.tsx`
- `src/features/pro-verification/InlineProMemberName.tsx`
- `src/features/pro-verification/ProLabel.tsx`
- `src/features/pro-verification/pro-label.css`
- `src/features/pro-verification/useVerifiedBusinesses.ts`
- `src/features/pro-verification/verifiedBusinessesCache.ts`
- `src/features/search-v2/components/ClubRow.tsx`
- `src/features/social-lists-v2/SocialListPage.tsx`
- `src/features/watch-v2/components/HubClipsRow.tsx`
- `src/features/watch-v2/components/HubVideoRow.tsx`
- `src/index.css`
- `src/pages/PostDeepLinkPage.tsx`
- `src/pages/WatchGridPage.tsx`
- `src/pages/messaging-v2/ConversationRow.tsx`
- `src/pages/messaging-v2/ConversationSettingsSheet.tsx`
- `src/pages/messaging-v2/InboxEmptyState.tsx`
- `src/pages/messaging-v2/MemberRailTile.tsx`
- `src/pages/messaging-v2/MessageBubble.tsx`
- `src/pages/messaging-v2/NewConversationSheet.tsx`
- `src/pages/messaging-v2/ThreadV2Page.tsx`
- `src/test/brief40VerifiedTick.test.tsx`
- `src/test/brief53VerifiedTick.test.tsx`
- `src/test/proVerification2B.test.tsx`
- `src/test/ws3WatchBottom.test.tsx`

Reports/evidence added under `.lovable/reports/brief53/`. No source edits after the unexpected test failures.

## Rulings applied and second stop (29 Nov 2026)
Applied: MessageBubble reply quote reverted to plain sender name (import removed); AdminVerifiedCard GOLFERS rows reverted to `<VerifiedBadge size="sm" />`. Both previously failing tests and adminMembersV3 pass unchanged (3 files / 49 tests). No test edited.
Shard 1: 243 files / 2,624 tests, all passed. Shard 2: 1 failed / 2,580 passed (243 files). Shards 3–4 not run. Logs: s1.log, s2.log.
STOP: `src/test/reviewExcerptTextFlow.test.tsx:19:47` — "media-first review body lead is plain text with no badge; the header keeps the AM badge": `AssertionError: expected <span class="pro-label" …(8)>…(1)</span> to be null` (an AM label, data-kind="am", rendered inside `[data-review-body]`). Brief 53 changed ReviewPostCard.tsx; not rerun or fixed, pending Ben's ruling.

## Stop 3 (shard 3)
Ruling applied: ReviewPostCard data-review-body-lead restored to plain {post.displayName}; header kept. Shard 2: 243 files / 2,581 tests passed.
Shard 3: 1 failed | 2,785 passed (2,786), 243 files. Shard 4 and screenshots not run.
- src/test/proLabelMemberRows.test.tsx:43:61 "business-authored review post with a verified uploader never receives PRO": `AssertionError: expected null not to be null` (`.pro-inline-name` expected).
Cause: Brief 53 header change passes businessId to InlineProMemberName for business posts, which renders BusinessName (no `.pro-inline-name` wrapper). This is a header label, not body text, so the standing ruling does not cover it.

## Ruling 4 applied; stop 4 (shard 4)
Option A applied in `src/features/pro-verification/InlineProMemberName.tsx:19`: the business branch now defaults `BusinessName` to inline flow, so it renders the same `.pro-inline-name` wrapper as the personal branch and retains the business tick. No PRO/AM path was added for businesses. Because this is the shared business branch, every `InlineProMemberName businessId=…` caller receives the same structure; direct `BusinessName` callers retain their explicitly chosen flow. `src/test/proLabelMemberRows.test.tsx` passes unchanged: **5 tests / 1 file** (`pro-label-ruling.log`). No test edited.

Ben also ruled that FeedCommentPreview's own-comment author label and OverlayCorners' creator name label keep their marks. The coverage audit records the clarified standing rule.

- Shard 3: **243 files / 2,786 tests passed**, zero failures (`shards/s3.log`).
- Shard 4: **240 files / 2,971 tests executed; 2,970 passed, 1 failed** (`shards/s4.log`).
- All four shard totals across the accepted reruns: **969 files / 10,962 tests executed; 10,961 passed, 1 failed**. Versus Brief 52's 10,928/968 baseline: **+34/+1**, entirely `brief53VerifiedTick.test.tsx`. This is an executed total, not a passing-suite claim.
- Remaining screenshots were **not captured**, under the stop rule.

STOP: `src/test/ws3WatchBottom.test.tsx:330:61` — `WS6 swipeable creator cards > WS6.1: a 30-character name is uncut with inline verification and a nonshrinking Follow pill`.
Tool: `Error: expect(element).toHaveClass("inline align-middle")`; expected classes `inline align-middle`; received `verified-badge shrink-0`.
Assertion: `expect(label?.querySelector('[aria-label="Verified"]')).toHaveClass('inline', 'align-middle');`
Cause: `CreatorSpotlight.tsx:163` uses `ProOrVerifiedMark` without `tickClassName`; Brief 53's canonical `VerifiedBadge` supplies `verified-badge shrink-0`, while this existing Watch test guards the previous local `inline align-middle` layout classes. This is not the body-copy pattern, so the standing ruling does not authorise a fix. Test untouched; failure not rerun; screenshots not attempted.

## Authorised Watch assertion rewrite; final shard 4 pass
Test: `WS6 swipeable creator cards > WS6.1: a 30-character name is uncut with inline verification and a nonshrinking Follow pill` (`src/test/ws3WatchBottom.test.tsx:330`). Exactly one line changed; every other assertion, including `overflowWrap === 'anywhere'`, is unchanged.
- Old assertion: `expect(label?.querySelector('[aria-label="Verified"]')).toHaveClass('inline', 'align-middle');`
- Final assertion: `expect(label?.querySelector('[aria-label="Verified"].verified-badge:not(.align-middle):last-child')).not.toBeNull();`
- Reason: Brief 53 deliberately replaces the old vertically centred tick with the shared badge's capital-top text-flow placement. The structural selector verifies that the tick is inside `[data-spotlight-name]`, uses `verified-badge`, lacks `align-middle`, and follows the name as the label's last element child. jsdom does not load `verified-badge.css`, so computed style cannot prove placement there; real Chromium screenshots own the visual check.

The intermediate computed-style attempt failed because jsdom returned no `vertical-align` value, as Ben ruled. The final structural assertion passed. Shard 4: **240 files / 2,971 tests passed**, zero failures. All four shards: **10,962 tests / 969 files passed**, zero failures (+34/+1 versus Brief 52). No app change was made for this assertion.
