# Unmatched queue: the rounds with no England Golf course number

17 Dec 2026. Read from code only. Nothing changed, nothing run against the database.
Figures quoted from Ben's own queries (55 rounds, 19 courses) are his, not measured here.

## Correction recorded
`whs_scores.course_id` points at `whs_courses`, not the catalogue. The catalogue link is
`whs_to_golf_course_map.golf_course_id`, read only through `whs_effective_golf_course`.
The earlier reading that the inbox flags "matched" courses is withdrawn. The blind spot stands.

## Confirmed: these rounds are attached to no clbhouz course
- Ingest (`_shared/eg-api.ts`) creates a `whs_courses` row only when the score carries a course number,
  and sets `whs_scores.course_id` from that row, otherwise null. The name survives only in `raw_payload`.
- The evaluator resolves the clbhouz course from `whs_scores.course_id`; null in, null out, so
  `gam_round_stats.course_id` is null and the course name is null.
- The matching job is triggered with `whs_courses` ids only, and the queue row needs one. Nothing ever looks at these rounds again.

## What that means, surface by surface
- Course records and legends boards: skipped outright (the evaluator logs the skip). Certain.
- Rate-this-course prompt: not sent. Certain.
- Per-course hole/photo and weather steps keyed on the course: skipped. Certain.
- Member's handicap pages: the round IS there and counts for the index, shown as "Unknown course". Certain.
- Head-to-head and friends' last-round lines: no course name, no course grouping. Certain.
- Course page round counts, club analytics, courses played, Top 100 progress, leaderboards scoped to a course:
  every reader in the repo keys on the stats course or on the map, so these rounds cannot be counted.
  The readers are database functions with no source in the repo, so this is inferred from the keys, not read.
- Round post: built from the score, so it very likely exists, with no course name and no course link. Not confirmed from source.
- Handicap-only leaderboards and bests (lowest differential, index) are unaffected.

## The proposed fix
Agree with the aim (feed the queue from scores). A name-only queue row cannot work as the tables stand:
- `whs_unmatched_courses.whs_course_id` is required, is the row's identity, and carries a foreign key to `whs_courses` (generated types; to be confirmed by Ben's query).
- The link action writes `whs_to_golf_course_map`, keyed on a `whs_courses` id.
- The requeue on link, the workbench, the ladder and the evaluator all key on the same id.
- Even with a name-only row linked, the rounds would still carry a null `course_id`, so nothing would attach.

Alternative: give a nameless-number course its own `whs_courses` row at ingest, keyed on name plus country,
and stamp the rounds with it. Everything downstream then works unchanged. Needs: `whs_courses.upstream_course_id`
allowed to be empty, a uniqueness rule on name plus country for those rows, and a one-off stamp of the existing rounds.
Open risk: two different courses sharing a name and country.

## Why the course number is missing
Not answerable from code. The type allows a null number and the full score is kept in `raw_payload`.
Lead: the ingest already documents club-entered summary rounds (no hole detail); the cause may be entry method.
Ben's query groups the affected rounds by those payload fields.

## Not verified
Affected member count; any database function body; whether a round post is created.
