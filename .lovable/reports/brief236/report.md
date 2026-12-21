# Brief 236: the nine findings from the 15:21 code scan

Functions only. No database change, nothing run against the database, nothing in the app.

## Changes
1. support-reply-notify: reads only `ticketId` from the request. The email text is the calling admin's newest `support_messages` row on that ticket (sender_role admin, own sender_id, last 10 minutes), cut to 4,000 characters and escaped as before. None: 409 "No reply to send", nothing sent. Rule in `_shared/supportReply.ts`.
2. verify-golfer-decision: reason and note trimmed and cut to 1,000 characters straight after the request is read (`_shared/decisionNote.ts`), before the checks, the two database calls, the push and the email.
3. invite-request: the IP is gone from both log lines that printed it (line 54 and the bot-check failure line 71). It is still used for the bot check and the stored hash.
4. cloudflare-stream-tus-endpoint: after the creator filter only name, filename, filetype, postId pass; userId is the signed-in member (`_shared/uploadDetails.ts`).
5. sportradar-sync: for leaderboard, summary and scorecards a given tournamentId is looked up in sr_tournaments before the sync log row and any request; unknown gives 400 "Unknown tournament" (`_shared/knownTournament.ts`). tee_times and hole_stats also take a tournament id and are unchanged (not in the brief).
6. course-image-proxy: optional `isAllowed`; a refused address returns 404 "no thumbnail_image". index.ts passes isAllowedMediaUrl and fetchAllowedMedia. The one Unsplash course picture now gets the fallback on the share card.

## Tests
`bunx vitest run --shard=N/4 --maxWorkers=2`, each part committed before the next.
Part 1 a09c0343ff 3,930; part 2 99f0c06fe5 4,000; part 3 be9ef316dc 4,242; part 4 f760a9a71e 4,155.
Before 16,309 / 1,224 / 0. After 16,327 / 1,225 / 0. +18, all in src/test/brief236.test.ts. No existing test edited, renamed or removed.

## Deploy (15:56 UTC), signed out / public key
support-reply-notify 401 / 401; verify-golfer-decision 401 / 401; invite-request 400 / 400 (missing email, nothing written); cloudflare-stream-tus-endpoint 401 / 401; sportradar-sync 401 / 401; course-image-proxy 404 / 404 (unknown course id).

## Course picture
Proxy called at 15:57 UTC for three courses from the preview's own requests: 200 image/jpeg each (293,406, 243,163 and 134,034 bytes). The course page itself does not use the proxy; only the Top 10 share card does.

## Ignores applied
business_accounts / request-course; tourhub-livegolf; CourseMatchingPage / whs_to_golf_course_map. Nothing else.
