# Phase 2, step 2 (16 Dec 2026)

Nothing was run against the database. Statements for Ben are in `sql/`, in order.

## 1. Version history for legal_documents (statement written, not run)

`sql/02-legal-document-versions.sql`, undo in `sql/02-undo.sql`. Run `sql/01-look-first.sql` first.

- `legal_document_versions`: one row per published wording: body, title, slug, effective date,
  `published_from`, `superseded_at`, `superseded_reason` (edited / unpublished / deleted), who saved it.
- Written by a database trigger on `legal_documents`, so the admin Content screen, a publish toggle,
  a delete and a hand edit in the SQL editor are all recorded. No app code changes.
- If history cannot be written, the save fails.
- Rows are permanent: a guard refuses deletes and any edit except closing a live version once.
- The wording live at the moment the statement runs becomes each document's first recorded version,
  flagged `is_first_recorded`, with `published_from` = when recording began (not when it was first published).
- `legal_document_history_gaps`: one row per document saying nothing before that moment was kept.
- `effective_date` is stored as text exactly as the row holds it (its column type is not visible from the project).

## 2. Consent at the connect screen (table written; screen NOT built, placement proposed)

`sql/03-connection-consents.sql` creates `whs_connection_consents` (member, connection, basis, consented_at,
ticked_at, documents_shown as slug + version id, statement_shown). A table rule makes the two kinds of row
impossible to confuse.

Proposed placement: a screen of its own between choosing England and the sign-in screen. See the chat reply.

## 3. Existing members (statement written, not run)

`sql/04-existing-members-verbal-consent.sql`. Basis "verbal, obtained before connection", dated to each
connection's created_at; versions, tick time and tick sentence empty. Counts immediately before, checks itself,
undo at the foot. Refuses to run once any in-app consent exists, so it must go before the tick box ships.
Disconnected-but-kept rows are not marked.

## 4. Wrong statements

- `DisconnectConfirmSheet.tsx:70` "resume daily syncing" -> "You can reconnect any time. While connected, we check England Golf every 6 hours."
- `src/lib/whs/api.ts:366` code note "our daily sync" -> "our scheduled sync (every 6 hours)".
- "at your request" / similar: no screen, email, notification or server message in the project says it.
  It survives only in the Privacy Policy (sections 2 and 5), which is a database row.
- New check `src/test/egSyncWordingTruth.test.ts` (3).
- Related wording found, not changed: connect screen "We only ever read: Your scores and your handicap record"
  (the friends list is also requested); "One tap destroys the stored password" (a failed delete is logged and ignored).

## 5. Fields and delete paths

In the chat reply. `sql/05-fields-and-delete-rules-read-only.sql` closes the two gaps the code cannot.

## Consent screen (built 16 Dec 2026, after Ben chose its place)

- New stage `consent` in `WhsConnectScreen`, after England is chosen and before the sign-in form, in the profile flow and in first sign-in. "Sign in again" skips it.
- `connect/ConsentScreen.tsx`: explanation, three links (each opens the document over the screen), then the unticked box and Continue in the footer. Continue needs the tick and the three live versions.
- `connect/consentCopy.ts`: placeholders only. Ben writes the wording.
- `whs-consent-documents` (new function): the live version of each of the three documents.
- `connect-whs`: checks consent before the password goes to England Golf; writes the record after the connection row and before any fetch; if the write fails, the connection is put back and the stored password destroyed. Compulsory only when `WHS_CONSENT_REQUIRED=1`; a request that sends consent is always held to the rules. Placeholder wording is refused.
- 375px: `375px/consent-375x667.png`, `375px/consent-375x812.png`. A 61-word paragraph plus the three links clears the footer at 375x667 with 65px to spare; no scrolling, no sideways overflow.
- New checks: `whsConnectConsent.test.tsx` (16), `whsConnectConsentFlow.test.tsx` (5).
- Existing checks failing, none edited: 13 in `brief77cSignIn`, `brief77fBandAlignment`, `ob15SetupConnect`. All start on the sign-in screen straight after England is chosen. Proposed one-line addition per file in `.lovable/reviews/consent-screen/proposed-test-edits.diff`, proven 22/22 in place and then restored.

## Full suite, 16 Dec 2026 (before any existing check is edited)

Command: `./node_modules/.bin/vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, four quarters, each result saved in its own commit before the next began.

| Quarter | Checks | Failing | Files |
|---|---|---|---|
| 1 | 3,531 | 0 | 293 |
| 2 | 3,631 | 5 | 293 |
| 3 | 3,741 | 4 | 293 |
| 4 | 3,898 | 7 | 293 |
| Total | 14,801 | 16 | 1,172 |

Before: 14,777 / 1,169, 0 failing. Delta +24 checks, +3 files, all new: `egSyncWordingTruth` (3), `whsConnectConsent` (16), `whsConnectConsentFlow` (5). Nothing deleted, renamed or rewritten; no existing check edited.

16 failing, one cause, four files: `brief77cSignIn` (7), `ob15SetupConnect` (5), `handicapReconnectFlow` (3), `brief77fBandAlignment` (1). Each goes from choosing England straight to the sign-in screen. Names in `suite/reconciliation.json`.

Correction to the earlier count: the focused run found 13 in three files; the full run found `handicapReconnectFlow` as a fourth (3 more).

Proposed, not applied: `.lovable/reviews/consent-screen/proposed-test-edits.diff`, one added line per file, 25/25 with it, files restored afterwards.


## Six things (16 Dec 2026)

### Version history covers all ten documents
`sql/02-legal-document-versions.sql` never filtered by slug: the trigger sits on the whole table, the first-version insert takes every published row and the gap insert takes every row. Its header now says so. The public read on 16 Dec 2026 returned ten published rows:

| Slug | Title | Characters | Effective date | Row last saved |
|---|---|---|---|---|
| terms | Terms of Service | 9,258 | 2026-12-12 | 2026-12-12 |
| privacy | Privacy Policy | 7,935 | 2026-10-13 | 2026-10-13 |
| community-guidelines | Community Guidelines | 1,752 | 2026-07-13 | 2026-07-13 |
| acceptable-use | Acceptable Use Policy | 1,700 | 2026-07-13 | 2026-07-13 |
| cookies | Cookie Policy | 1,354 | 2026-07-13 | 2026-07-13 |
| copyright | Copyright and Takedown Policy | 1,645 | 2026-07-13 | 2026-07-13 |
| handicap-data | Handicap and Third-Party Data Policy | 1,707 | 2026-07-13 | 2026-07-13 |
| child-safety | Children's Safety and Minimum Age Policy | 1,643 | 2026-07-13 | 2026-07-13 |
| contact | Contact and Data Requests | 1,079 | 2026-12-12 | 2026-12-12 |
| business-verification | How business verification works | 2,678 | 2026-08-18 | 2026-08-18 |

The public read cannot see an unpublished row, so it cannot rule one out; the statement counts rows itself when it runs.

**The table has no `created_at` and no version column.** Its columns are id, slug, title, body, effective_date, is_published, sort_order, updated_at. Every save replaces the body in place. When a document was first written, how many times it has been replaced and what any earlier wording said are recorded nowhere. `effective_date` is typed by whoever saves and is the only date members see.

### Consent screen is scaffolding
The built screen was made with placeholder copy ahead of a mock. It is frozen until the signed-off mock arrives, then conformed to it. `WHS_CONSENT_REQUIRED` stays off until the wording is published.

### Held for Ben, not acted on
- A member who disconnects stays in other members' friends lists, hidden rather than deleted.
- "Delete my handicap data" leaves round stats, awards, course records, badges, streaks and round posts.
