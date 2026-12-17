# Brief 215 — approved ruling and full-suite rerun

The approved diff was applied exactly. No app code or other test file changed for this request. Each shard result was committed separately before the next shard began.

## Command and results

`bunx vitest run --shard=N/4 --reporter=json --outputFile=/tmp/brief215-ruling/sN.json --maxWorkers=2`, for N = 1, 2, 3, 4, sequentially.

| Shard | Checks | Files | Failing |
| --- | ---: | ---: | ---: |
| 1 | 3,664 | 297 | 11 |
| 2 | 3,781 | 297 | 0 |
| 3 | 3,853 | 297 | 3 |
| 4 | 3,943 | 295 | 0 |
| Total | 15,241 | 1,186 | 14 |

15,227 passing. All 73 checks in brief215.test.tsx pass; all checks in brief168.test.tsx pass. The only failures are the 11 in whsConnectConsent.test.tsx and 3 in whsConnectConsentFlow.test.tsx expressly excluded by Ben. Brief 215 meets the stated acceptance bar; this is not a zero-failure full suite.

## Reconciliation

Immediately before this ruling: 15,241 checks / 1,186 files / 15 failing. After: 15,241 / 1,186 / 14 failing. No checks added, renamed or deleted by this ruling. Every test file and every full case name matches the preceding four-shard run.

Before Brief 215: 15,168 checks / 1,185 files / 14 failing. Brief 215 adds exactly 73 checks and one file (brief215.test.tsx), listed below. None renamed or deleted.

One existing assertion was updated with explicit approval: src/test/brief168.test.tsx, “new categories carry their labels, subs and exact types”. Assertion: `expect(by('coaching')).toEqual({ key: 'coaching', label: 'Coaching', sub: 'Coach requests, invites and confirmations', types: ADDED.coaching });`. The approved edit adds the four Brief 215 notice types to ADDED.coaching; the assertion and case name stay unchanged. No whole test was rewritten or removed.

The rerun JSONs are under before-edits/s1–s4.json as requested. Earlier results are preserved under before-edits/prior-run/. The consent checks remain untouched and wait on separate approval. No database operation or publishing was performed. Latest build check: build OK.

## Every added Brief 215 check

- Brief 215 course page section renders nothing without a claimed club page and never calls the RPC
- Brief 215 course page section 1a: head, count, lead, rows and the club footer
- Brief 215 course page section a row opens the pro profile
- Brief 215 course page section a tour pro row reads "Touring Professional · DP World Tour" with no figure
- Brief 215 course page section 1b: a verified pro who may ask gets the ask card under the list
- Brief 215 course page section 1c: a sent request waits, and Cancel removes it
- Brief 215 course page section 1d: a recent decline names the day and has no button
- Brief 215 course page section an invite from the club draws no card here
- Brief 215 course page section 1e: no pros and a card is the head plus the card only
- Brief 215 course page section 1f: loading is the head and two shimmer rows with no lead
- Brief 215 course page section 1g: renders nothing on error
- Brief 215 course page section 1g: renders nothing with no pros and no card
- Brief 215 course page section 1g: renders nothing with no pros and a guest
- Brief 215 course page section 1g: renders nothing with no business
- Brief 215 course page section the shared row is the one both the club page and the course section draw
- Brief 215 club page card says "here and on {short}'s course page", or names the club with no course
- Brief 215 club page card the Team head stands alone over the card when there is no team to draw
- Brief 215 ask sheet Send is off until a role is entered, and blank space does not count
- Brief 215 ask sheet a teaching pro gets four chips; a chip fills the field, which stays editable
- Brief 215 ask sheet a tour pro gets one chip, already chosen
- Brief 215 ask sheet the note names the course page, and drops it when no course is known
- Brief 215 ask sheet pending closes with "Request sent to {club}"
- Brief 215 ask sheet accepted closes with "You're on {club}'s page"
- Brief 215 ask sheet ask_again_later shows the day from the error detail and stays open
- Brief 215 ask sheet already_asked closes without a line
- Brief 215 ask sheet already_listed closes without a line
- Brief 215 ask sheet not_a_pro keeps the sheet open with the role, a red edge and one line
- Brief 215 ask sheet not_a_club keeps the sheet open with the role, a red edge and one line
- Brief 215 ask sheet title_too_long keeps the sheet open with the role, a red edge and one line
- Brief 215 ask sheet network down keeps the sheet open with the role, a red edge and one line
- Brief 215 team page pro requests show for an editor while access requests do not
- Brief 215 team page pro requests show for an analyst while access requests do not
- Brief 215 team page the card stays absent for an editor with no pro request
- Brief 215 team page accept=true answers through respond_club_pro_request
- Brief 215 team page accept=false answers through respond_club_pro_request
- Brief 215 team page "On your profile only" shows for a non-manager on the team, with the menu only where can_edit
- Brief 215 team page someone who is neither a manager nor on the team reads nothing
- Brief 215 Activity club_pro_request, pending: sentence with the PRO badge, the line, Approve and Decline
- Brief 215 Activity club_pro_request, approved by the viewer
- Brief 215 Activity club_pro_request, approved by a teammate
- Brief 215 Activity club_pro_request, declined
- Brief 215 Activity club_pro_request with no row left has no buttons and no line
- Brief 215 Activity not_pending refetches and shows what it now is
- Brief 215 Activity club_pro_approved: logo tile, sentence and who approved
- Brief 215 Activity club_pro_declined: sentence and the ask-again day
- Brief 215 Activity team_profile_accepted: actor with the PRO badge, and time only underneath
- Brief 215 Activity team_profile_accepted without a pro or a title drops the badge and "as ..."
- Brief 215 Activity team_profile_invite with data.pro reads as a listing, and without it as before
- Brief 215 Activity routes, kinds and the notification category
- Brief 215 Settings draws the four row states with their lines and buttons
- Brief 215 Settings Cancel withdraws the member's own request
- Brief 215 Settings a verified pro with no rows still gets the card and "Add the club you're pro at"
- Brief 215 Settings someone who is not a verified pro, with no rows, sees no card
- Brief 215 Settings find-your-club rows carry the state the database gives
- Brief 215 profile hero teaching pro: "{role} at {club}", with the club as the link
- Brief 215 profile hero teaching pro with no title falls back to "Teaching pro at {club}", by id without a slug
- Brief 215 profile hero tour pro: "{tour} · Pro at {club}"
- Brief 215 profile hero tour pro with no tour: "Pro at {club}"
- Brief 215 profile hero null leaves the kicker exactly as it was, not a link
- Brief 215 profile hero a failed read leaves the kicker exactly as it was, not a link
- Brief 215 profile hero while loading the existing line is reserved, hidden
- Brief 215 profile hero a member who is not a pro never reads get_pro_club
- Brief 215 profile hero the kicker wraps and never truncates
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 runs in Los Angeles
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 ask_again_from '2027-01-16' shows "16 Jan"
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 ask_again_from '2028-01-16' shows "16 Jan 2028"
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 created_at '2026-12-16T23:30:00Z' shows "16 Dec"
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 created_at '2026-06-30T23:30:00Z' shows "1 Jul"
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 a sent day more than twelve months back carries its year
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 exactly twelve months either way has no year; a day beyond does
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 anything that is not a calendar day reads as nothing
- Brief 215 dates, under America/Los_Angeles on 17 Dec 2026 the day is read from its parts, never handed to Date
- Brief 215 PRO badge every PRO on the course section, team rows and Activity is the app's ProLabel

## Permitted failing checks

- src/test/whsConnectConsent.test.tsx — consent screen the box starts unticked and Continue is disabled
- src/test/whsConnectConsent.test.tsx — consent screen links all three documents
- src/test/whsConnectConsent.test.tsx — consent screen Continue hands over nothing until the box is ticked, then the versions shown and the tick time
- src/test/whsConnectConsent.test.tsx — consent screen unticking disables Continue again
- src/test/whsConnectConsent.test.tsx — consent screen a tick cannot continue when the documents failed to load
- src/test/whsConnectConsent.test.tsx — consent screen the explanation comes before the links, and the links before the tick box
- src/test/whsConnectConsent.test.tsx — consent rules on the server names exactly the three documents
- src/test/whsConnectConsent.test.tsx — consent rules on the server accepts a tick against the live version of every document
- src/test/whsConnectConsent.test.tsx — consent rules on the server refuses when a document changed after it was shown
- src/test/whsConnectConsent.test.tsx — connect function checks consent before the password is sent to England Golf
- src/test/whsConnectConsent.test.tsx — connect function writes the record before anything is fetched, and undoes the connection if the write fails
- src/test/whsConnectConsentFlow.test.tsx — consent comes before sign-in the sign-in fields appear only after the box is ticked and Continue pressed
- src/test/whsConnectConsentFlow.test.tsx — consent comes before sign-in the connect request carries the versions shown and the tick time
- src/test/whsConnectConsentFlow.test.tsx — consent comes before sign-in a server refusal of the consent returns to the consent screen, unticked
