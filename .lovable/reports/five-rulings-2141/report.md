# Five rulings, 20 Dec 2026, 21:41

## 1. Sign-in helper: where it was, and since when (from the repository history)

The helper file was created on 19 Aug 2026 already calling a sign-in check its pinned client (2.45.4) does not have. The pin and the call did not change until the fix at 21:22 today.

Carried it before today (member or admin sign-in went through the faulty check):
- generate-season-wrap, since 19 Aug 2026
- lookup-user-by-email, since 19 Aug 2026 (admin only)
- send-business-invite, since 19 Aug 2026
- email-my-rounds, since 30 Oct 2026
- send-member-invite, since 11 Dec 2026

Gained it today at 18:04 (21): backfill-whs-course-mapping, business-access-request-decide, configure-r2-cors, generate-champion-narratives, generate-progress-motivation, generate-stat-of-week-copy, generate-weekly-challenges, image-optimization, location-search, r2-upload, reset-weekly-challenge-ladders, scrape-golf-courses, send-business-verification-email, smart-compilation, smart-media-compression, support-reply-notify, tourhub-livegolf, tourhub-map-slashgolf, update-media-urls-to-r2, update-mobile-crop, video-compression.

Gained it today at 18:12 (5): gam-evaluator, generate-predictions, geocode-club, sportradar-sync, upsert-live-tournament-post.

Gained it today after 18:12 (8): address-search, admin-alerts, cloudflare-r2-upload, cloudflare-stream-details, cloudflare-stream-upload, generate-course-quote, get-club-media, process-image.

Limits: these are commit times, not deploy times; the repository does not record when each function was deployed. Request logs are not readable from here, so no 401 count is given.

whs-record-consent never used this helper. Its first version (17 Dec, 10:48) made its own sign-in call, one that exists. Its two 401s on 17 Dec are not this fault.

Same call elsewhere, not through the helper: echo-intelligence-v2 (pinned 2.39.3, since 10 Jul, retired, for deletion); generate-round-share-card (since 4 Aug) and wagr-link (since 14 Nov) load an unpinned client. Not verified live.

## 2 and 3. Notice types and audiences

No constraint is proposed. The edge-function list stays at eleven. Ben's eight database-written types are held in a separate list marked inferred. All three audiences (full, all, moderators) are recorded; the list read applies no audience filter.

## 4. Consent record

The screen sends the text read from the rendered sentence and, only when it is on screen, the rendered extra line. The server accepts exactly those two texts and records the one sent. An in-app record carries tick time, text and both document versions.

## 5. Retry columns and the tap row

Retry rows write retry_of (the original attempt row), ladder (in_session or background) and rung (2s, 7s, 22s, 47s, 2.5min ... 12hr). A first tap writes none of the three. The row opened at tap time reads pending, then started when the member's details arrive, then the final outcome.

Tests changed, each authorised by the ruling:
- connectLadder.test.ts, "the connect function uses the ladder and marks each retry row". Was: `expect(src).toMatch(/retry_of: retry\.of, rung: retry\.rung, ladder: "session"/)`. Now matches `retry_of: retry.of, ladder: ladderOf(retry.rung), rung: rungLabel(retry.rung)`. Why: the columns and values are Ben's.
- connectFirstTap.test.ts, renamed "writes a started row for the member with only values the table already holds" to "writes a pending row for the member at tap time". Was: `outcome: 'started'`. Now: `outcome: 'pending'`. Why: ruling 5.
- connectFirstTap.test.ts, fixture `open` for "carrying the row on into the connect step": outcome 'started' to 'pending'. Why: the tap row is now pending.

## Suite

Recorded below once every part has run and been committed before the next.
