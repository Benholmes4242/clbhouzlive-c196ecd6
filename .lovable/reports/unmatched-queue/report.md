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

---

# Update, 17 Dec 2026 (after "the consent checks are unblocked")

Read from code only. Nothing run against the database. Nothing built for the queue yet: the key waits on what the payload carries.

## Ruling recorded
The name-only queue entry is withdrawn. The agreed design: a round arriving with no England Golf course number gets its own
England Golf course row, the round is stamped with it, and the ladder, queue and link action work unchanged. Three conditions:
an explicit marker on those rows for ever; the key chosen only after seeing ClubName and ClubUID across the 19 courses;
the one-off stamp reversible, with a holding table and a stated drop date.

## What the code knows about the payload today
- The app's own description of the Course object lists CourseId, CourseName, Name, Country and IsLinkedToMultiCourseClub.
  ClubName and ClubUID are not read anywhere at ingest, so they have never been stored outside `raw_payload`.
- A course row today stores name (Name, else CourseName), country code and name, the multi-course flag, and the last seen
  course rating, slope and tee name. Nothing club-level.
- So whether ClubName or ClubUID are populated on these rounds can only be seen in the stored payloads. Statements A to C (pasted in chat) read them.

## The marker (condition one)
Proposed: a required column on the England Golf course row saying where its identity came from, with two values:
the number England Golf sent, or a key clbhouz built from the name. Plus a rule in the table itself that a row has
no England Golf number if and only if it is marked as clbhouz-built, so the two can never drift apart.
No reader may infer it from an empty number.

## The key (condition two): not designed yet
Order of preference once the fields are seen:
1. ClubUID where it is a real value (not empty, not the all-zero value Ben saw at Tandridge), with the course name.
2. ClubName with the course name and country.
3. Name with country, only where neither club field is populated.
A row built at a weaker level is never silently merged into a stronger one later.

## Collisions: what happens, and who would catch it
If two different courses share the key, their rounds land on one row, and one link sends both to the same clbhouz course.
- The ladder would not catch it. Its first three steps compare only the name, with country used as a filter
  (exact name, tidied name, closest spelling), and the first step attaches at full confidence with no person involved.
  A bare "Carlisle" would attach to whichever catalogue course is called that.
- Echo would not catch it. It is shown the England Golf name and country and a list of candidates with club and nation.
  It never sees the rounds, tees or ratings, and it is told to match on name even when other details disagree.
- The numbers on the rounds are the only signal: two courses rarely share course rating and slope on every tee,
  and never share a club. Statement A lists the rating and slope pairs seen under each name so a merged key shows up.
RULED (Ben, 17 Dec 2026): a clbhouz-built row is never attached automatically by any tier, Echo included.
The ladder may suggest, a person confirms in the queue. The rule lives on the row itself (the marker, enforced by a table rule),
not in the ladder's configuration, so retuning the tiers cannot lose it. Not built yet.
The same weakness does not apply to rows with an England Golf number: the number separates them before the ladder runs.

## The stamp (condition three)
The one-off stamp writes a course onto rounds that have none. Reversal is: clear the course on exactly the rounds listed in a
holding table written by the stamp itself. The holding table sits in its own unexposed schema, not in public, with a dated drop.
RULED (Ben, 17 Dec 2026): drop date 31 January 2027. This is deliberately different from the seven days used for this
morning's purge holding table, and the two must not be harmonised:
- Purge holding table, seven days: it holds 123,619 rows of personal data already decided for deletion; data kept past its
  purpose is the fault being fixed, so it is held as briefly as possible.
- Stamp holding table, six weeks: it holds only the before-image of one column (which rounds had no course) and nothing being
  minimised; the stamp's consequences (rounds appearing on course pages and in records) take weeks to surface.
Statements will be pasted in pieces, counted immediately before acting, with the undo alongside. None written yet.

## Statement 3: what the answer would predict
Not known here; Ben is running it. If the nameless-number rounds are all one entry method (club-entered summary rounds,
no hole detail), then it predicts the future as well: every round entered that way will arrive without a number, so this is
an ongoing leak and the ingest change is required, not only a clean-up. If instead they cluster by date, or by course
regardless of entry method, it points to a gap in England Golf's own course list, which may close by itself for some
courses and stay open for others; the ingest change is still the safe answer. If they are neither, the cause stays unknown.

## Still open, unchanged (not worked in this pass)
Reader triage on the anon-callable SECURITY DEFINER functions; whether msg_edit, msg_delete, msg_remove_member and
msg_set_role verify the identity they are handed; the log reconnaissance on past anon use; share-card removal on post
deletion; the file remover's dry run; the 49 functions already closed to both roles and when.

## Rulings, 17 Dec 2026
- Marker column: approved as specified. Required, explicit, enforced by a table rule; a row without an England Golf number can
  exist only when marked clbhouz-built. Never inferred from an empty number.
- No automatic attachment for a clbhouz-built row: approved, carried by the row itself (see Collisions).
- Stamp holding table drop date: 31 January 2027 (see The stamp).
- The key: designed only once statements A, B and C are in. The proposal must say plainly what happens to the 19 if the key
  does not separate them; an ambiguous entry left for a person is preferred to a silent merge of two courses.
