# Brief 230 report (21 Dec 2026)

## Rulings taken during the brief (Ben, 10:57 UTC)
- Player photo names stay as written (photos are read back by name); a name with /, \, .., an encoded slash or a control character is refused. College logo names get the slug.
- Item 6: database first, then Cloudflare. An id the database knows is decided there with no outside call; only an id it has never seen is checked against Cloudflare's uploader stamp.

## Files changed
New: _shared/adminLive.ts, _shared/storageKey.ts, _shared/websiteDomain.ts, src/test/brief230.test.ts.
Extended: _shared/mediaAccess.ts.
Functions: request-info-course-claim, verify-business-reject, verify-business-revoke, verification-recheck, verification-document-purge, upload-college-logo, upload-player-headshot, manage-player-headshot, configure-r2-cors, r2-upload, verify-bulk, bypass-golfer-approval, cleanup-review-media, cloudflare-stream-upload, cloudflare-stream-details, fetch-news, cron-clean-attempts, send-domain-verification-code, admin-invite-manage, request-course, secure-admin-operations.
No existing test edited.

## Bucket names accepted by configure-r2-cors
R2_BUCKET (default clbhouz-media), R2_BUCKET_NAME, R2_HEADSHOTS_BUCKET (default player-headshots).

## Checks
| Item | Check | Result | How |
|---|---|---|---|
| 1 | expired full admin refused on all five | pass, 403 | rule test plus code pins; not run live |
| 1 | upload-college-logo refuses an expired membership | pass, answers its existing 401 | rule test plus code pin |
| 2 | "../x", "a/b", encoded and double-encoded slash, backslash, ".." | all refused | test |
| 3 | unknown bucket | refused, 400, before Cloudflare | test plus code order |
| 4 | .html file; 25 MB file | 415; 413 | test on the bytes |
| 5 | admin's own request | bulk: "your own — skipped"; bypass: 403 | code pins; not run live |
| 6 | A asks about B's video | refused, Cloudflare called 0 times | test counting outside calls |
| 7 | no key, public key | 401, 401 live on both | live |
| 7 | member | 403 by the shared Brief 228 guard | not run live |
| 8 | no website; address at another domain | both refused | test |
| 9 | name containing <script> | arrives escaped | test |

## Differences from the brief's wording
- Item 6: per the ruling, an id the database has never seen still goes to Cloudflare. In cleanup-review-media a refused video is reported per item as "refused" in its batch answer, not a 403 for the whole request.
- Item 6: a video on a post the caller may see is still readable by them (Brief 228 ruling kept).
- Item 1: verification-recheck and verification-document-purge now answer 403 (was 401) to a signed-in caller who is not a live full admin.
- Item 8: when the request has no domain, the website's domain is written to the request (from the record, never from the typed address).
- send-domain-verification-code answers 400 to an empty body before it checks sign-in (order unchanged).

## Suite
`bunx vitest run --shard=N/4 --maxWorkers=2`. Before 16,161 / 1,218 / 0. After 16,209 / 1,219 / 0. +48, all in brief230.test.ts; none removed, renamed or edited. Parts: 980b7b9bf5, 35392b2fcc, e981eba111, e75044d717. Build OK.

## Deployed
All 21 functions above, after the full suite passed.

## Ignored (item 11)
Ten findings, with the reasons given in the brief.
