# Handicap consent screen, built to the signed-off mock (17 Dec 2026)

STOPPED: 14 existing checks fail because they assert the superseded rules. None was edited.

## Suite
Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, four quarters, each saved and committed alone.
- Quarter one 3,593 / 297 files / 11 failing. Two 3,787 / 297 / 0. Three 3,849 / 297 / 3. Four 3,939 / 294 / 0.
- Total 15,168 checks in 1,185 files, 14 failing. Baseline 15,145 / 1,184, 0 failing.
- Delta +23 checks, +1 file: all in the new `src/test/consentScreenMock.test.tsx`. Nothing renamed or deleted yet.

## The 14 failures and the proposed edits (`.lovable/reviews/consent-screen/proposed-test-edits.diff`)
`whsConnectConsent.test.tsx` — delete 15, keep "the two kinds of record keep different names".
Failing today (11), each asserting a withdrawn rule:
- "the box starts unticked and Continue is disabled" — looks for a button named Continue; it is now Connect.
- "links all three documents" — expects privacy, terms, handicap-data; the screen links two.
- "Continue hands over nothing until the box is ticked, then the versions shown and the tick time" — the app no longer sends versions.
- "unticking disables Continue again" — Continue.
- "a tick cannot continue when the documents failed to load" — the screen no longer loads versions; the server reads them.
- "the explanation comes before the links, and the links before the tick box" — the mock puts the links after the tick box.
- "names exactly the three documents" — two.
- "accepts a tick against the live version of every document" — sends the sentence "I agree."; only the signed-off sentence is accepted.
- "refuses when a document changed after it was shown" — that refusal no longer exists.
- "checks consent before the password is sent to England Golf" — asserts the old source text; the guard is now the stored-row check.
- "writes the record before anything is fetched, and undoes the connection if the write fails" — the record is now written at the tap, before the connection.
Passing today but superseded (4): "refuses when nothing was sent", "refuses when one of the three documents was not shown", "refuses a tick from the future and a tick older than the limit", "never records placeholder wording as what a member agreed to". Each surviving rule is re-encoded in the new file.

`whsConnectConsentFlow.test.tsx` — 2 renamed and rewritten, 1 rewritten under the same name, 2 unchanged:
- "…only after the box is ticked and Continue pressed" becomes "…and Connect pressed".
- "the connect request carries the versions shown and the tick time" becomes "…carries the id of the consent recorded at the tap".
- "a server refusal of the consent returns to the consent screen, unticked" — refusal code changed to consent_required.

Proved on a trial copy: the three files pass 29 / 29 with the edits. Expected after approval: 15,153 checks in 1,185 files, 0 failing.

## Departures from the brief, open rulings and wording notes
Recorded in chat on 17 Dec 2026: press feedback dims (standing rule), title weight 600 (standing rule), the flow's shared back button kept; tick box below the fold at 390x844; consent rows with no connection are never purged; one-hour limit; Terms no longer linked; first sign-in host not checked; "Up to four times a day" and "Never shown to anyone, including us" flagged, unchanged.

## Ben runs
`sql/01-consent-before-connection.sql` (pasted in chat). Until then Connect cannot record a consent.
