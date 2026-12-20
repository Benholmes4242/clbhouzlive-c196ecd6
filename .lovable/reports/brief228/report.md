# Brief 228 — every server function checks who is calling

Built on 20 Dec 2026. No SQL, no migration, no database object changed. No existing test edited. 81 functions deployed.

## Rulings applied (Ben, 20 Dec 2026)
- Admin check: full admins only through `admin_is_full`; moderators refused. Exceptions: the three image uploaders keep today's check; support-reply-notify takes the admin inbox's roles; sportradar-sync and backfill-whs-course-mapping take their admin pages' role (full).
- sync-amateur-rankings, sync-pro-world-rankings and geocode-played-clubs keep their admin path.
- Result emails: decisions from the request row; removals and revocations keep the passed note.
- Tour slot post: any state the slot shows.

## Tests
Command: `env -u NODE_OPTIONS -u DB_AUDIT_LOG bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=/tmp/q228/shardN.json`, N = 1 to 4, in order, each JSON committed alone (s1.json to s4.json here).

Before: 15,876 checks / 1,206 files / 0 failing. After: 3,836 + 3,914 + 4,159 + 4,110 = 16,019 checks / 1,208 files / 0 failing.
Delta +143 checks, +2 files, all new: src/test/brief228Guards.test.ts (54) and src/test/brief228FunctionMatrix.test.ts (89). No existing test was edited, renamed or removed.
Type check of the 84 changed function files against the code before the brief: 104 errors before, the same 104 after, none new.

## 7a to 7g, what was and was not run

Run live after the deploy, POST with an empty body, against 73 of the named functions (invite-request left out: it is the public sign-up form and a call would add a row):

| Caller | Result |
|---|---|
| No Authorization header | 72 answer 401 or 403; upload-player-headshot answers 500 |
| The public app key only | 72 answer 401 or 403; upload-player-headshot answers 500 |
| A wrong internal secret | 72 answer 401 or 403; upload-player-headshot answers 500 |

upload-player-headshot refuses the caller, but its own unchanged check throws, so the status is 500 rather than 401. Its check was left as it is by ruling.

Per function (none / public key / wrong secret):

| Function | none | public key | wrong secret |
|---|---|---|---|
| address-search | 401 | 401 | 401 |
| auto-map-tournament-venues | 401 | 401 | 401 |
| backfill-video-metadata | 401 | 401 | 401 |
| backfill-whs-course-mapping | 401 | 401 | 401 |
| build-course-dna | 401 | 401 | 401 |
| business-access-request-decide | 401 | 401 | 401 |
| cleanup-open-to-play | 401 | 401 | 401 |
| cloudflare-r2-delete | 401 | 401 | 401 |
| cloudflare-r2-upload | 401 | 401 | 401 |
| cloudflare-stream-delete | 401 | 401 | 401 |
| cloudflare-stream-details | 401 | 401 | 401 |
| cloudflare-stream-tus-endpoint | 401 | 401 | 401 |
| cloudflare-stream-upload | 401 | 401 | 401 |
| configure-r2-cors | 401 | 401 | 401 |
| daily-editorial-generation | 401 | 401 | 401 |
| daily-schedule-sync | 401 | 401 | 401 |
| gam-course-mapping-echo | 401 | 401 | 401 |
| gam-course-mapping-orchestrator | 401 | 401 | 401 |
| gam-evaluator | 401 | 401 | 401 |
| gam-notifications-dispatcher | 401 | 401 | 401 |
| generate-champion-narratives | 401 | 401 | 401 |
| generate-course-quote | 401 | 401 | 401 |
| generate-editorial-cards | 401 | 401 | 401 |
| generate-predictions | 401 | 401 | 401 |
| generate-progress-motivation | 401 | 401 | 401 |
| generate-stat-of-week-copy | 401 | 401 | 401 |
| generate-weekly-challenges | 401 | 401 | 401 |
| geocode-club | 401 | 401 | 401 |
| geocode-played-clubs | 403 | 403 | 401 |
| get-club-media | 401 | 401 | 401 |
| image-optimization | 401 | 401 | 401 |
| location-search | 401 | 401 | 401 |
| manage-player-headshot | 401 | 401 | 401 |
| notify-friend-review | 401 | 401 | 401 |
| process-image | 401 | 401 | 401 |
| r2-upload | 401 | 401 | 401 |
| reconcile-course-videos | 401 | 401 | 401 |
| remove-post-share-card | 401 | 401 | 401 |
| request-course-claim | 401 | 401 | 401 |
| reset-weekly-challenge-ladders | 401 | 401 | 401 |
| schedule-predictions | 401 | 401 | 401 |
| score-predictions | 401 | 401 | 401 |
| scrape-golf-courses | 401 | 401 | 401 |
| scrape-season-rankings | 401 | 401 | 401 |
| scrape-tour-rankings | 401 | 401 | 401 |
| select-review-of-week | 401 | 401 | 401 |
| send-business-invite | 401 | 401 | 401 |
| send-business-verification-email | 401 | 401 | 401 |
| send-business-verification-result-email | 401 | 401 | 401 |
| send-course-claim-result-email | 401 | 401 | 401 |
| send-golfer-verification-result-email | 401 | 401 | 401 |
| smart-compilation | 401 | 401 | 401 |
| smart-media-compression | 401 | 401 | 401 |
| sportradar-sync | 401 | 401 | 401 |
| support-reply-notify | 401 | 401 | 401 |
| sync-amateur-rankings | 401 | 403 | 401 |
| sync-pro-world-rankings | 401 | 403 | 401 |
| tourhub-livegolf | 401 | 401 | 401 |
| tourhub-map-slashgolf | 401 | 401 | 401 |
| tourhub-slashgolf | 401 | 401 | 401 |
| tourhub-sync | 401 | 401 | 401 |
| tourhub-sync-enrich | 401 | 401 | 401 |
| tournament-live-sync | 401 | 401 | 401 |
| tournament-round-complete | 401 | 401 | 401 |
| update-media-urls-to-r2 | 401 | 401 | 401 |
| update-mobile-crop | 401 | 401 | 401 |
| upload-college-logo | 401 | 401 | 401 |
| upload-player-headshot | 500 | 500 | 500 |
| upsert-live-tournament-post | 401 | 401 | 401 |
| validate-prediction-field-status | 401 | 401 | 401 |
| video-compression | 401 | 401 | 401 |
| voice-to-text | 401 | 401 | 401 |
| weather-backfill-rounds | 401 | 401 | 401 |

NOT run from here, and why: the guest, signed-in member, admin and internal-secret columns of 7a, the live halves of 7b to 7e, 7f (one run of each scheduled job) and 7g (the walk through the app). This project's backend is not Lovable Cloud, so no signed-in session reaches the function tester, the internal secret's value is not readable, and guest sessions are never minted by an automated browser. What stands in for them:
- 7b, 7c, 7e and the visibility half of 7d are proved by unit tests on the exact code the functions call (brief228Guards.test.ts).
- The ownership rules of 7d and the guard order of every function are pinned by brief228FunctionMatrix.test.ts.
- 7f needs the job run history or the function logs after the next scheduled runs; any job answering 401 is one that does not send x-internal-secret.

## Guard files

`_shared/internalAuth.ts` (added to, original guard untouched): `isInternalOrServiceRole`, `requireInternalOrServiceRole` (1a: internal secret, or the service-role key as Bearer, both compared as SHA-256 digests in constant time; 401 otherwise; 500 when INTERNAL_FN_SECRET is unset; logs nothing), `internalCallHeaders`.

`_shared/callerAuth.ts` (added to; `resolveCaller` now also reports `isAnonymous` from the `is_anonymous` claim; `isPanelAdmin` untouched): `requireMember` (1b, `{ allowGuest: false }` refuses guests), `isFullAdmin` (asks `admin_is_full` as the caller), `requireAdmin` (1c, full admins only per Ben's ruling of 20 Dec), `requireAdminRole` (named exceptions only), `internalOrAdmin` (1d).

New: `_shared/escapeHtml.ts` (1e), `_shared/mediaUrl.ts` (1f, with `fetchAllowedMedia`, which refuses a redirect off our hosts), `_shared/uploadRules.ts` (byte sniffing and the size caps), `_shared/mediaAccess.ts` (who may see a member's media and video).

## Media hosts in isAllowedMediaUrl

https only, no IP literals, no localhost/.local/.internal, no credentials, no port but 443:
- media.clbhouz.co.uk
- courses.clbhouz.co.uk
- pub-9f6095ba86ef4833a86c1e06bec47b40.r2.dev
- pub-6cf95a65a08e40a8b698e60f84d0d38a.r2.dev
- the host of R2_PUBLIC_BASE_URL when that secret is set
- the project's own storage host (the host of SUPABASE_URL), paths under /storage/v1/ only

Not included: the player-headshots public domain (R2_HEADSHOTS_PUBLIC_BASE_URL). Nothing that takes an address from a caller reads from it.

## One line per function

Check used: IS = requireInternalOrServiceRole; ISEC = the internal-secret check it already had; FULL = admin_is_full; M = requireMember; M- = requireMember refusing guests.

### Step 2, internal only
| Function | Check | Callers changed |
|---|---|---|
| auto-map-tournament-venues | IS | none in code |
| backfill-video-metadata | IS (the database trigger's service-role Bearer passes) | none in code |
| cleanup-open-to-play | IS | none |
| daily-editorial-generation | IS | none |
| daily-schedule-sync | IS | none |
| gam-course-mapping-orchestrator | ISEC, unchanged (courseMappingOnSync.test.ts pins it) | _shared/courseMappingTrigger.ts already sent it |
| gam-course-mapping-echo | IS, then its own GAM secret check, unchanged | orchestrator (service-role Bearer plus its GAM secret) |
| gam-notifications-dispatcher | IS | none |
| geocode-played-clubs | internal secret, service-role key, or `is_admin` as today (Ben: keep the admin path) | none |
| reconcile-course-videos | ISEC, unchanged | none |
| select-review-of-week | ISEC, unchanged (reviewFunctionsGate.test.ts pins it) | none |
| sync-amateur-rankings | unchanged: internal secret, service-role key, or `is_admin` | admin screen only |
| sync-pro-world-rankings | unchanged: internal secret, service-role key, or `is_admin` | admin screens only |
| tourhub-sync | IS | none |
| tourhub-sync-enrich | IS | none |
| tournament-live-sync | IS | none |
| tournament-round-complete | IS | tournament-live-sync |
| validate-prediction-field-status | IS | none |
| weather-backfill-rounds | ISEC, unchanged | none |
| scrape-season-rankings | IS | none |
| scrape-tour-rankings | IS | none |
| schedule-predictions | IS | none |
| score-predictions | IS | tournament-round-complete |
| build-course-dna | IS | generate-predictions |
| tourhub-slashgolf | IS | tourhub-sync-enrich, tourhub-resolver, tourhub-map-slashgolf |
| notify-friend-review | IS | none in code |
| generate-editorial-cards | IS | none |
| send-golfer-verification-result-email | IS | verify-golfer-decision |
| send-course-claim-result-email | IS | approve-, reject-, request-info-course-claim |
| send-business-verification-result-email | IS | verify-business-approve, -reject, -request-info, -revoke |

Every caller changed to send x-internal-secret: _shared/whsErasure.ts (gam-evaluator), approve-course-claim, reject-course-claim, request-info-course-claim, daily-schedule-sync (sportradar-sync), generate-predictions (build-course-dna), schedule-predictions (generate-predictions), tourhub-map-slashgolf, tourhub-resolver, tourhub-sync-enrich, tournament-live-sync (nine calls: sportradar-sync, generate-predictions, tournament-round-complete), tournament-round-complete (sportradar-sync, score-predictions), verify-business-approve, verify-business-reject, verify-business-request-info, verify-business-revoke, verify-golfer-decision, gam-course-mapping-orchestrator (backfill-whs-course-mapping).

Result emails (Ben's ruling): approve, reject and needs-info are read from the request row by id (status, admin_note, review_reason; the row's business or member decides the recipient). A golfer badge removal and a business revocation have no request row, so they pass their note; a revocation email is sent only when the business is no longer verified in the database. A row that holds no decision sends nothing. No address is logged.

### Step 3
| Function | Check | Rule |
|---|---|---|
| gam-evaluator | server: internal secret or service-role key; app: M | A member can only refresh their own Top 100 milestones; the id is the token's, an id in the body is ignored. Replay, reset, single round, queue drain and record rebuilds: server or FULL only. |
| sportradar-sync | internal secret, service-role key, or FULL (the Content page's Tour tab needs a full admin) | One check ahead of every action; the two maintenance actions keep their own internal-secret gate. |
| generate-predictions | server: internal secret or service-role key; app: M | A member reads the stored row only (or null). Generation: server or FULL. |
| geocode-club | M | Writes only where latitude and longitude are both empty, as before. There is no overwrite mode in the function, so the admin button uses the same path. |
| upsert-live-tournament-post | M | Takes only the tournament id; real tournament in a state the slot shows (Ben's ruling); the post is built from the tournament record. |

### Step 4
| Function | Check |
|---|---|
| backfill-whs-course-mapping | internal secret, service-role key, or FULL (GolfDataLens is full-admin only) |
| support-reply-notify | admin_memberships role full, limited or moderator, unexpired (the roles the admin inbox accepts); ticket by id; recipient is the ticket's owner |
| business-access-request-decide | M-, then the caller must be owner, admin, primary_manager or manager of the request's business BEFORE any detail is read or returned; a missing request answers the same as a refused one |
| upload-college-logo, manage-player-headshot, upload-player-headshot | their existing check (any admin_memberships row), unchanged; added jpeg/png/webp only and 5 MB on every mode, judged on the bytes |
| configure-r2-cors, scrape-golf-courses, update-media-urls-to-r2, smart-media-compression, image-optimization, r2-upload, video-compression, smart-compilation, reset-weekly-challenge-ladders, generate-weekly-challenges, generate-champion-narratives, generate-progress-motivation, generate-stat-of-week-copy, tourhub-map-slashgolf, tourhub-livegolf, location-search, update-mobile-crop | internal secret, service-role key, or FULL; nothing deleted |

smart-media-compression and image-optimization fetch only isAllowedMediaUrl addresses. tourhub-livegolf accepts only an event id of letters, digits and dashes.

### Step 5
| Function | Check | Ownership rule |
|---|---|---|
| process-image | M | post_media row whose post's user_id is the caller; only our media hosts fetched |
| get-club-media | M | friends-only owners dropped unless the caller is the owner or an accepted friend; post media also needs a published, not hidden post open to the caller |
| cloudflare-r2-upload | M | photos only (jpeg, png, webp, heic, heif, gif) and 20 MB, on the bytes; key built by the server as {caller id}/{folder label}/{time}-{random}.{extension from the bytes} |
| cloudflare-stream-tus-endpoint | its own sign-in check, unchanged | 4 GB and 2 hours enforced; videos only |
| cloudflare-stream-upload | M | new uploads carry the caller as creator; details only for the uploader or something the caller can see |
| cloudflare-stream-details | M | same rule; never an arbitrary id |
| cloudflare-stream-delete | its own sign-in check, unchanged | only when Cloudflare's stamped creator is the caller |
| cloudflare-r2-delete | its own sign-in check, unchanged | only keys under {caller id}/drafts/ |
| remove-post-share-card | unchanged | see "Not built" |
| voice-to-text | its own sign-in check, unchanged | fixed hint on the server; the request's prompt ignored; 25 MB cap |
| address-search | M- | query never logged |
| generate-course-quote | M | see "Not built" |
| send-business-invite, request-course-claim | existing manager / sign-in checks, unchanged | user text escaped |
| send-business-verification-email | M- | caller must be in business_members for the business; business details read from its record; escaped; no admin address logged |

### Step 6
invite-request: the three log lines no longer print the submitted email. The two verification result emails never log an address. `src/utils/discoverTimeline.ts`: the trace switch returns false unless `import.meta.env.DEV`.

## Upload limits quoted from the app

`src/constants/postLimits.ts`: `MAX_VIDEO_SIZE_BYTES: 4 * 1024 * 1024 * 1024` ("4GB"), `MAX_VIDEO_DURATION_SECONDS: 7200` ("2 hours"), `MAX_IMAGE_SIZE_BYTES: 50 * 1024 * 1024` ("50MB"). `src/features/review-v2/tokens.ts`: `MAX_VIDEO_SECONDS: 180` for review videos. `src/features/admin/components/shared/LeadImageUpload.tsx`: `MAX_BYTES = 10 * 1024 * 1024`.

The video upload now enforces 4 GB and 7,200 seconds on the server. The app sends only a file name and size before a video goes straight from the phone to Cloudflare, so our server never sees the bytes: "videos only" is judged from the declared type (now sent by the app) or, for older app versions, the file extension.

Note: the app lets a member pick a photo up to 50 MB before it compresses it; the brief's server cap is 20 MB. A photo still over 20 MB after compression is now refused.

Voice notes: the app sets no size or length limit. The cap is 25 MB, the most the transcription service accepts.

## Clients that upload through cloudflare-r2-upload

All send a multipart form with `file`, `fileName` and, except the review ones, `bucketType`:
- src/utils/r2OnlyUpload.ts (profile photo and banner, business logo and banner, group photo, comment photo): bucketType clbhouz-profile-images, clbhouz-profile-banners, clbhouz-club-logos, clbhouz-post-images
- src/utils/cloudflareUpload.ts (post photos, drafts, recrops, review photos via the pipeline): clbhouz-post-images, clbhouz-review-images
- src/uploads/hooks/useMediaUpload.ts (legacy hook)
- src/features/review-v2/lib/reviewUploadController.ts and hooks/useReviewMediaPipeline.ts: file and fileName only
- src/features/admin/components/shared/LeadImageUpload.tsx: bucketType news
- supabase/functions/upload-country-flags (server, SVG files, service-role client): this already failed the function's sign-in check before this brief, and SVG is not an accepted type. Not changed.

The server ignores the client's file name for the key and uses bucketType only as a folder label of lowercase letters, digits and dashes.

## The upload record used for 5f

Cloudflare's own `creator` on the video, stamped by the server when the upload is opened: `Upload-Creator` in cloudflare-stream-tus-endpoint (already there), and `creator` in cloudflare-stream-upload (added). The caller cannot edit it. The `stream_assets` row is written by the app and is no longer proof on its own. A video with no stamp is refused: videos opened through cloudflare-stream-upload before this deploy carry none, so an abandoned one of those can no longer be deleted from the app and is left to the existing orphan cleanup.

## What TourSlot sends to upsert-live-tournament-post

`{ tournamentId: id, tournamentName: name }`, nothing else, from `useTournamentSlotPost` in src/features/clubhouse-tour/TourSlot.tsx, in the preview, live and result states. The name was only printed in one log line; the stored post holds the tournament id. The name is now ignored.

## business_access_requests (report only, nothing changed)

From the saved migration 20251218083813 (the live rule may have been changed by hand since; not read from the database): policy `bar_update_business` allows UPDATE to any member of the request's business whose role is owner or admin, with no WITH CHECK and no test that `requester_user_profile_id` is someone other than the caller, so a manager who files a request (for a higher role, say) can set its status themselves. `bar_insert_own` lets any member insert a request for themselves for any business. The edge function has the same gap: it accepts owner, admin, primary_manager and manager and never compares the requester with the caller. Nothing in the app calls the edge function today.

## Not built, and why

1. generate-course-quote "serve the stored quote / one generation per course per 30 days": there is no table or column that stores a course quote, and the app sends a course name, not an id. Building it needs a new table, which is a migration. Built: signed-in members only, name capped at 120 characters. The function still generates on each call.
2. remove-post-share-card "only when the caller owns the post": the function runs after the post is deleted, so there is no row to read the owner from. It already re-reads the post and removes a card only when the post is gone, so nobody can remove the card of a post that exists. Left unchanged.
3. cloudflare-r2-delete "caller's own drafts folder": no upload writes to a drafts folder. Draft photos are stored as {member id}/clbhouz-post-images/..., the same place as published post photos, so they cannot be told apart by key. The app filters its delete list to keys beginning "drafts/", which matches nothing, so this function deleted nothing before and deletes nothing now. The rule is in place for when a drafts folder exists.
4. geocode-club "admin path for overwrites": the function has no overwrite mode.
5. voice-to-text: the app's hint ("A golf course review of {course}") is now ignored as the brief asks, so the course name no longer helps the spelling in a dictated review. The server sends the fixed hint "A golf course review."
6. upload-college-logo no longer accepts SVG (jpeg, png, webp only, as the brief says).
