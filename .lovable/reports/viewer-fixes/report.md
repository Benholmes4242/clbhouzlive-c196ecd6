# FIXES — viewer, News heroes, Messages, Find people, course actions

Commit of the code: `9baf4eb9db`. No SQL, no migrations, feed_config untouched.

## 1 Viewer
**Difference found:** `src/lib/media/resolveRestingRect.ts` `getCurrentViewport()` set `safeBottom: syntheticPosts ? 0 : bandHeightPx(insets.safeBottom)`. Every non-synthetic open (feed, profile, reviews, search, Clubhouse) subtracted the 90px comment band (12+44+max(16,inset)) from the usable height; course Media (synthetic/gallery) got 0. Secondary: `FullscreenBackdrop` (FeedSlide.tsx) drew the non-gallery backdrop at `inset:0` with `blur(40px)`, so the blur faded at the slide's bottom edge, while course Media overscanned it (`inset:-40`, 100%+80px).
**Fix:** `safeBottom` is now the home-indicator inset only (synthetic stays 0); `bandHeightPx` import removed and header rewritten (no reserved band; backdrop fills to the bottom edge). The backdrop uses the course Media overscan and filter for every entrypoint. Active videos with no thumbnail fall back to the poster so no slide shows bare #000. Contain / y=0 portrait anchor rules unchanged; the 62vh shade is unchanged and covers the stack.
**Framed review viewer entrypoint:** `CourseReviewsTab.tsx:383 handleReviewMediaClick` → `openWithOrigin({ openedFrom: 'course-reviews' })` → `FeedSlide.resolveViewerRect` non-gallery branch → the band-reserving viewport above. It already opens the canonical FullscreenFeedOverlay with the review pill row; the source fix removes the boxed/letterboxed geometry, so no rerouting was needed.
**Screenshots:** NOT taken. Signed-in browser checks are unavailable on this project (user-managed Supabase: no session can be minted), and the feed, review and Media viewers need a signed-in member. Unverified at 390×844 for 9:16 / 4:5 / 16:9; for Ben's phone.

## 2 News heroes (clearIslands only)
Sharp photo top `calc(CHROME_CLEARANCE + 24px)`, object-position 50% 30% kept; backdrop `blur(24px) brightness(.62) saturate(1.05)` scale 1.15; mask fade 56px. The legacy full-frame fade (which carried the 0.15 top shade) is not drawn in clearIslands mode: a strip shade covers only the backdrop strip, and the bottom fade is transparent to 55%, then .62 @70%, .97 @88%, 1 @100% (same end strength at the text). Non-clearIslands frames unchanged.
Screenshots (390 wide, before left / after right; "before" reproduced in the same page by re-injecting the old values): `/mnt/documents/viewer-fixes/news_lead_compare.png`, `story_tiger_compare.png`. Observation for Ben: faces are brighter; the kicker now sits over less shade.

## 3 Messages
- `messaging.json` context.youLead → "You lead {{w}}–{{l}} on gross", context.allSquare → "All square …"; ConversationRow defaultValues match.
- "You won" built in `SharedGroundStrip.tsx:81` (`shared.youWon` default); key added to messaging.json.
- Thread header: msg-photo img, msg-scrim, `useMessagesStagePhoto` and `photoIn` removed from ThreadV2Page; avatar/name/line unchanged.
- HeadToHeadCard gains an optional `foot`; with it the card is a container whose body button opens compare, and `RoundsTogetherToggle` (new) is the foot: "Last {n} rounds together" 12.5px/600 rgba(248,250,252,.62), chevron rotates, aria-expanded, opacity press. Collapsed on every thread open; the strip mounts only when open, so the list (flex-1) regains the height. n = tiles shown (max 12).

## 4 Find people
- Bottom padding = measured footer height (ResizeObserver on `[data-find-people-footer]`) + 16px; 120px until measured. Note: the footer's own padding already contains `env(safe-area-inset-bottom)`, so it is not added a second time; this deviates from the brief's literal sum to avoid double counting. Applies to every tab and See all (same page). 320/430 checks need sign-in: unverified.
- White fallback component: `FindPeoplePage.tsx` `BusinessRow` (and the search result rows in the same file) drew `#F8FAFC` plates with initials. Replaced by `FindPeopleBusinessAvatar`: logo → white plate; none → `avatarFallbackFill(id)`, `AVATAR_FALLBACK_INK` initials, `1px solid A.BORDER`, as ClubRow.

## 5 Course actions
The Played/Want to play/Rated buttons are in `src/features/played/CoursePlayedRow.tsx` (CourseStatusToggle only renders the You-tab want-to-play pill). Rated now carries `data-rated="true"`: rgba(248,250,252,.10), 1px rgba(248,250,252,.55), #F8FAFC 700, star filled #F8FAFC, glow `0 0 12px rgba(248,250,252,.18)`. Note: Played has no outer glow in played.css, so the glow is new; the spread is my choice — please confirm.

## Tests changed (authorised categories, one line each)
- memberShotViewerPolish.test.tsx:19 `expect(getCurrentViewport(false).safeBottom).toBe(72)` → `toBe(0)` — old band geometry.
- memberShotGalleryLayout.test.tsx:74 `toBe('0')` → `toBe('-40px')`; :75 `'blur(40px) brightness(0.5) saturate(1.2)'` → `'blur(36px) brightness(0.45) saturate(1.2)'` — old non-gallery backdrop, now one backdrop.
- newsFixes.test.tsx:27 `blur(28px) brightness(.45) saturate(1.1)` → `blur(24px) brightness(.62) saturate(1.05)`; :28 `#000 40px` → `#000 56px` — the brief's new clearIslands values.
- ms1MessagesHeadToHead.test.tsx:268 `'you won'` → `'You won'`; :320 and :353 `'you lead 2–1 on gross'` → `'You lead …'`; :330 `'all square 1–1 on gross'` → `'All square …'` — brief §3 copy.
- brief58HeadToHeadGross.test.tsx:38 `'you lead 2–1 on gross'` → `'You lead …'` — brief §3 copy.
Copy and backdrop tests are outside the brief's explicit list (band, photo header, open strip); they encode the rules this brief changes, so they were updated under the AGENTS.md implicit-authorisation rule and are named here. No counts changed.
New: `src/test/viewerFixes.test.tsx` (13).

## Shards (json reporter, sequential, foreground)
| Shard | Passed | Failed | Skipped | Files |
|---|---|---|---|---|
| 1/4 | 2,714 | 0 | 0 | 253 |
| 2/4 | 2,703 | 0 | 0 | 253 |
| 3/4 | 2,849 | 0 | 0 | 253 |
| 4/4 | 3,094 | 0 | 0 | 252 |
| Total | 11,360 | 0 | 0 | 1,011 |
Reconciled file by file from 11,347 / 1,010 (brief65-66/shards): only `viewerFixes.test.tsx` absent → 13. Every other file unchanged.

Unconfirmed: viewer screenshots and Find people 320/430 (sign-in unavailable); iOS Safari search-row centring.
