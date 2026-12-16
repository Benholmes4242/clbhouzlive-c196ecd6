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
