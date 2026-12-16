# Handicap consent expiry — 16 December 2026

## Built now

A consent record is valid for two years from `consented_at`, for both kinds of record.

- **Stored and queryable:** `sql/01-consent-expires-at.sql` adds `expires_at` to `whs_connection_consents`, worked out by the database from `consented_at`, with an index. It fills every existing row when run and every later row automatically. Ben runs it; undo is in the file and loses no consent record.
- **One rule in code:** `consentExpiresAt` and `isConsentExpired` in `supabase/functions/_shared/whsConsentRules.ts` (`CONSENT_VALID_YEARS = 2`), UTC calendar arithmetic matching the column.
- **Checks:** `src/test/whsConsentExpiry.test.ts`, 8 checks.
- **Nothing reads it.** No sheet, no Settings row, no pause, no change summary. The app behaves the same before and after the statement.
- **Not verified:** the statement has not been run by me (Ben runs every statement). If the database refuses the worked-out column, the transaction changes nothing.

Earliest legacy record is 14 May 2026, so the first refresh falls due 14 May 2028.

## Deferred to 2027, and why

Deferred: the two refresh sheet variants, the Settings handicap-card row, the paused-syncing state and its marker on the connection, and a member-facing change summary per published document version.

Why: nothing needs to render expiry until May 2028. The documents, the connect flow and the app's surfaces are all still moving; a 2028 screen designed against the December 2026 app would be redone. Revisit in 2027 once they have settled.

## Rulings already made for the deferred work (do not rediscover)

1. **Placement:** a sheet at app open, never a full screen (that weight belongs to first consent, where a password is handed over) and never Settings-only (a refresh nobody sees is not a refresh).
2. **Settings row:** on the Settings handicap card for the whole period a refresh is due, including after Not now.
3. **Not now runs out:** dismissible for 30 days from the due date. After that, unanswered, syncing is paused and the member is shown it is paused until they confirm.
4. **Pause, never disconnect:** the stored password and the connection stay; they have not asked to leave.
5. **Decline:** disconnects and destroys the stored password on the normal path.
6. **Until answered within the 30 days:** syncing continues. It is a refresh, not a wall.
7. **Two variants only:** routine, and documents-changed (which says what changed). Never a third.
8. **Fresh record:** a new row with the current wording and current document versions; the old row stays as history.
9. **Wording is Ben's;** both sheets are mocked and signed off before anything is built.

## Design constraints on the deferred work

**A. Routine copy must never reference a previous version.** Members whose basis is "verbal, obtained before connection" have no document versions recorded, so whether anything changed for them is undetectable. They must NOT be shown routine copy claiming nothing has changed since they agreed, because they never agreed to a document at all. Do not solve this with a third variant. Write the routine copy so it works for both cohorts, to the effect of: it has been two years since you connected, here is what clbhouz does with your England Golf account, confirm you are happy to carry on.

**B. Version history begins on 16 December 2026**, the day the versions statement ran. No change before that date can be detected or described, and the gap rows (`legal_document_history_gaps`) already say so. The documents-changed variant can only speak about changes after it.

**C. No member-facing change summary exists.** `legal_document_versions` keeps each version's title, full text, effective date and an internal note. Saying what changed needs a summary written per published version: a new field and a statement for Ben.

**D. Paused syncing is new.** Syncing has no paused state today; it needs a marker on the connection that both sync jobs (`sync-whs-due`, `whs-sync-worker`) respect. Whether an existing field can carry it is unchecked.

**E. What the sheet can be given** (for the mock): variant; state (due and dismissible, or paused); last consented date, due date, date Not now runs out; basis of the last consent; the three live documents with title, effective date and version id; Ben's paragraph and tick-box sentence (the sentence is recorded); optionally body name, connected date, last successful sync. Documents-changed adds: which documents changed, both effective dates, number of republications in between, and the summaries from C.

**F. The consent table already accepts a second record per connection** (only the verbal kind is limited to one), so a fresh record needs no table change.


## Suite

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json` (four quarters, s1–s4.json).

Total: **15039 checks in 1179 files, 0 failing**, against Brief 212's 15,031 / 1,178. Added: 8 checks in the new `src/test/whsConsentExpiry.test.ts`. Renamed: none. Deleted: none. See `reconciliation.json`.
