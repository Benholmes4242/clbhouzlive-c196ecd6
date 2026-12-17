# Erasure gaps 1 and 3, podium links, record-history events (17 Dec 2026)

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json` (s1–s4.json).
Suite: 15,129 checks in 1,183 files, 0 failing, against 15,108 / 1,182. +21 checks, +1 file, all in the new
`src/test/erasureQuietRebuild.test.ts`. None renamed, none deleted. Names in `reconciliation.json`.

## Built
- `_shared/rebuildReason.ts`: the reason a board is rebuilt (`erasure`, `deletion`, or none).
- `gam-evaluator`: the rebuild action reads the reason, is always silent with one, carries it per request and
  marks the rows it inserts. If the database has no reason column yet it still writes the board and answers
  `quiet: false`.
- `_shared/whsErasure.ts`: sends the reason (`erasure`; account deletion sends `deletion`), reports a rebuild
  that was not quiet as `course_records_rebuilt_quietly`, and clears the member's name from the three podium
  placings without deleting or recomputing anything.
- Deployed: gam-evaluator, delete-whs-data, delete-account, disconnect-whs.

## Waiting on Ben (statements in `sql/`, also pasted in chat)
- `01` podium links to SET NULL, first place made optional.
- `02` read-only: the live triggers on the record boards. `03` the reason column and the trigger condition,
  to run only if `02` matches. Until `03` runs the database side of a vacated record is NOT quiet.
- `04` read-only: object count and bytes per database-side bucket.

## Not built
- The general file remover and the orphan scale (see chat): no listing of the media store is possible from
  the build environment.
- Retention for record-history events: ruled 17 Dec 2026 and written as statements `07` (read-only dry run),
  `08` (first purge, self-checking, with a holding table for undo) and `09` (the nightly job). Nothing is
  scheduled or removed until Ben runs them. No app code changed, so the suite stands at 15,129 / 1,183.

## Not checked
- Nothing was run against the live database; the live trigger and function were read only from saved copies.

## Corrections, 17 Dec 2026 (second brief)
- Statement 1 is NOT what removes a departing member's name from a podium. The links point at the profile row,
  which account deletion anonymises and keeps, so SET NULL almost never fires. It is a safety net for a genuine
  profile delete. The season link stays CASCADE.
- My bucket list was wrong. I searched the code for bucket names and reported the four still named there; the
  database holds ten buckets with objects, eight of which no app code names any more.
- media.clbhouz.co.uk is a separate Cloudflare store, not a front for database storage (uploads are signed to
  Cloudflare's storage address; a sampled file is served with no database-storage headers; review photo rows
  point at it under {member}/{folder}/...). So there are three stores: database storage, the Cloudflare store,
  and the video service.
- Statement 05 is WITHDRAWN (17 Dec 2026) and its file removed: it was too long to paste and never ran. Do not
  revive it. Statement 06 (read-only) holds the outstanding questions.
- The reason column is live (read through the public endpoint: the column answers).

## Record-history retention, reissued 17 Dec 2026 (three corrections)
- Statements `07`, `08`, `09` were reissued before any ran. The first versions are withdrawn.
- The carve-out is first place only: `is_current AND rank = 1` in 7c, in 8's copy and both its counts, and in 9.
- The holding table is `record_history_undo_20261217.gam_legend_pulse_events`, in its own schema outside the
  API schema, with all access revoked. **Drop that schema by 24 December 2026** once Ben is satisfied:
  `DROP SCHEMA record_history_undo_20261217 CASCADE;` It must not outlive that date.
- The run log is `public.gam_record_history_retention_log`: one row per run (ran_at, cutoff, rows_removed,
  source). Counts only, kept indefinitely. The first purge writes a row too (source "first purge"); the
  nightly job writes one every night inside the same statement that removes, including a zero.
- Indexes added by `08`: events on (created_at); events on (course_id, category, user_id, created_at, id)
  where kind = 'win'; boards on (course_id, category, user_id) where is_current and rank = 1.
- Not confirmed from here: the exact column types and the indexes that exist today. No saved copy creates
  either table or any index on them, and nothing here may query the catalogue. Column NAMES are confirmed
  from the generated types (regenerated 07:03 UTC today): id, kind, course_id, category, user_id, created_at
  all exist; category is a plain string on both tables (not an enum); course_id links to golf_courses.id on
  both. 7a and 7b read the types and the indexes; Ben runs them first.

## 7a and 7b in, statement 5 withdrawn (17 Dec 2026, 07:41 brief)
- 7a: every type matches like for like on the three join columns, and id is uuid, so 7c, 8 and 9 stand as
  written, subject only to the column question below.
- Correction: `occurred_at` EXISTS on gam_legend_pulse_events (timestamptz, NOT NULL). The 90-day ruling was a
  choice between two real columns, `created_at` and `occurred_at`, and it chose `created_at` on its reasoning:
  the clock belongs to the event, not the round.
- 7b: nothing is indexed on `created_at` today; the table is indexed on `occurred_at`. None of the three
  proposed indexes duplicates an existing one.
- Open: which column the job filters on. It waits on Ben's day-by-day count of the two clocks; the count has
  not been seen here. What the saved copy of the trigger shows (saved copy only, not the live one): it sets
  `occurred_at` from the board row's attained date, which is the round's play date, and leaves `created_at`
  to default to the insert time. If the live trigger matches, the two differ wherever an older round is
  crowned or a board is rewritten. The count decides; nothing is reissued until it is in.
- The orphan split now comes from a generated scan: `sql/10` (catalogue only: what will be read) and `sql/11`
  (the scan). `11` reads each table once (all its text, varchar, json/jsonb and text-array columns in one
  pass), keeps the three-way split direct / moved / none, writes only to a temporary table that lasts for the
  run, and lists every bucket including empty ones. share-cards alone is matched by post id, not by path.
  Proved on a throwaway scratch database in the sandbox with made-up rows (never the app's database): direct,
  moved, none, bare paths, arrays, json, the render address and the cdn-cgi address all classed correctly.
- share-cards: if the bucket query shows it public, it goes in the remover's first pass with a delete hook on
  post deletion. Not built; waits on that output.
