# Brief 216: a pro who is already on the club's team

Command, one quarter after another: `bunx vitest run --shard=N/4 --reporter=json --outputFile=/tmp/b216/sN.json --maxWorkers=2`

| | Checks | Files | Failing |
|---|---:|---:|---:|
| Main at start (Brief 215b/215c re-run) | 15,259 | 1,186 | 14 |
| After Brief 216 | 15,297 | 1,187 | 14 |

Quarters (checks, files, failing): [(3716, 297, 11), (3772, 297, 0), (3859, 297, 3), (3950, 296, 0)]

## Reconciliation
- Added: 38, all in src/test/brief216.test.tsx, all passing.
- Renamed: none. Deleted: none. Rewritten: none. No existing check file was edited.

### Added
- Brief 216 database contract anything malformed reads as false or null
- Brief 216 database contract clubProCardKind is unchanged for every Brief 215 case
- Brief 216 database contract clubProCardKind returns 'show' for can_show, checked first
- Brief 216 database contract normalizeViewer reads can_show, team_shown and team_title
- Brief 216 renders nothing (8d) a guest
- Brief 216 renders nothing (8d) a non-pro on the team
- Brief 216 renders nothing (8d) a pro already shown on the team
- Brief 216 renders nothing (8d) a read error
- Brief 216 renders nothing (8d) a team member never gets the waiting or declined card: their listing is null
- Brief 216 renders nothing (8d) while the read is loading
- Brief 216 team page 8b: the viewer's own hidden row with proAtClub says what switching on does
- Brief 216 team page 8c: the viewer's own shown row with proAtClub says it also lists them as the pro
- Brief 216 team page another member's row keeps today's lines
- Brief 216 team page the team page reads the pro standing only for a golf club and passes it down
- Brief 216 team page the team page visibility write invalidates the peopleKeys prefixes
- Brief 216 team page the two strings sit next to hiddenFrom in English, and hiddenFrom is unchanged
- Brief 216 team page the viewer's row without proAtClub keeps today's lines
- Brief 216 team page useSetMemberVisibility and useSetMemberJobTitle invalidate the peopleKeys prefixes on settle
- Brief 216 the card 7a: a can_show viewer gets the show card under the list, switch off, no ask card
- Brief 216 the card 7b: no pros plus can_show gives the head and the card only
- Brief 216 the card 7c: with a job title, the switch turns on at once, shows them, toasts and refreshes
- Brief 216 the card 7d: with no job title the switch opens the sheet, makes no call and stays off
- Brief 216 the card 7h: the card is a solid-edge state card and its text is never truncated
- Brief 216 the card 8a: the club page says "here and on {short}'s course page", and "here" with no course
- Brief 216 the card a second tap while the write is in flight does nothing
- Brief 216 the card a successful show invalidates my listings too, because the old ask may have been withdrawn
- Brief 216 the card on failure the switch returns to off, the error toast shows, and the reads still refresh
- Brief 216 the card the control is the shared Switch, not a hand-built toggle
- Brief 216 the card title_required opens the sheet instead of the toast
- Brief 216 the sheet 7d: heading, sub, label, placeholder and note read exactly
- Brief 216 the sheet 7e: a chip fills the field, the field stays editable and maxLength is 40
- Brief 216 the sheet 7f: a tour pro has "Touring Professional" preselected
- Brief 216 the sheet 7g: failure keeps the sheet and what they typed, shows the line and sets aria-invalid; typing clears it
- Brief 216 the sheet a double tap sends once
- Brief 216 the sheet it uses the ask sheet's classes and is mounted once beside it
- Brief 216 the sheet sending passes the trimmed title; success closes the sheet with the toast
- Brief 216 the sheet the button is off until there is a role, and blank space does not count
- Brief 216 the sheet the note drops the course clause when no course name is known

## Failing (14; the known consent-screen checks, identical to the run before)
- src/test/whsConnectConsent.test.tsx: connect function checks consent before the password is sent to England Golf
- src/test/whsConnectConsent.test.tsx: connect function writes the record before anything is fetched, and undoes the connection if the write fails
- src/test/whsConnectConsent.test.tsx: consent rules on the server accepts a tick against the live version of every document
- src/test/whsConnectConsent.test.tsx: consent rules on the server names exactly the three documents
- src/test/whsConnectConsent.test.tsx: consent rules on the server refuses when a document changed after it was shown
- src/test/whsConnectConsent.test.tsx: consent screen Continue hands over nothing until the box is ticked, then the versions shown and the tick time
- src/test/whsConnectConsent.test.tsx: consent screen a tick cannot continue when the documents failed to load
- src/test/whsConnectConsent.test.tsx: consent screen links all three documents
- src/test/whsConnectConsent.test.tsx: consent screen the box starts unticked and Continue is disabled
- src/test/whsConnectConsent.test.tsx: consent screen the explanation comes before the links, and the links before the tick box
- src/test/whsConnectConsent.test.tsx: consent screen unticking disables Continue again
- src/test/whsConnectConsentFlow.test.tsx: consent comes before sign-in a server refusal of the consent returns to the consent screen, unticked
- src/test/whsConnectConsentFlow.test.tsx: consent comes before sign-in the connect request carries the versions shown and the tick time
- src/test/whsConnectConsentFlow.test.tsx: consent comes before sign-in the sign-in fields appear only after the box is ticked and Continue pressed

## Step 0
Not run against the database (standing rule: no SQL). `show_me_as_club_pro(p_business_id, p_job_title?)` is present in the regenerated database types. Whether `get_club_pro_ask_state` returns team_shown, team_title and can_show for a signed-in team member cannot be seen from the types (it returns untyped JSON) and is not confirmed.

## Departures and notes
- The three new viewer keys are optional in the `ClubProViewer` type (the brief lists them as required). Required keys made the Brief 215 check file's `viewer` fixture fail the typecheck, and that file may not be edited without approval. `normalizeViewer` always sets all three. The fixture edit that would let them be required is in `.lovable/reviews/brief216/proposed-test-edits.diff`, not applied.
- The two new menu strings were also added to `src/locales/en-XA/common.json`, because `hiddenFrom` already has an entry there.
- CourseProsSection and BusinessProfilePage needed no change: both render whatever `clubProCardKind` returns.
- The menu sub-line carries `data-team-vis-sub` so checks assert structure, not words.
- `.pc215-state span` became `.pc215-state > div > span`, because the shared Switch draws its thumb with a span.
- Not looked at in the running app.

## Files changed
- src/features/business/proClub/api.ts
- src/features/business/proClub/ClubProViewerCard.tsx
- src/features/business/proClub/ShowOnTeamSheet.tsx (new)
- src/features/business/proClub/proClub.css
- src/features/business/profilePeople/hooks.ts
- src/hooks/useBusinessTeam.ts
- src/components/business/TeamListSection.tsx
- src/pages/BusinessTeamPage.tsx
- src/locales/en/common.json
- src/locales/en-XA/common.json
- src/test/brief216.test.tsx (new)
