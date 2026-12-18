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

---

# Update, 17 Dec 2026 (after "the build is smaller, all eleven are mapped")

Read from code only. Nothing run against the database, nothing built. Figures below are Ben's, from statements A to C and his
catalogue check; none were counted here.

## Recorded from statements A and B
- ClubName is null on all 55 rounds; ClubUID is the all-zero value on all 55. All seven Course fields are PRESENT on all 55.
  These are empty values, not missing fields. The distinction matters upstream: an absent field would point at a different
  response shape (another endpoint or entry route); an empty one means the same shape arrived with the club and the number
  not filled in at source.
- Country is real and discriminating (WAL, GB-SCT, ENG).
- The key is therefore name plus country. Nothing better exists. The no-automatic-attachment rule is absolute.

## Correction struck
The Addington - Colt needs no alias row. It is already mapped (echo_consensus 0.917, 12 rounds), consistent with the ruling
that the Colt is The Addington. The earlier line saying otherwise is withdrawn.

## Two paths
- Path A, stamp onto an existing numbered row where name and country code match exactly: 11 names, 31 rounds.
- Path B, build a marked row because nothing matches: 8 names, 24 rounds (St Pierre-Mathern 4, Whitchurch 4, Newport (Gwent) 7,
  Pennard 3, Moray Old 3, Boat of Garten 1, Bramley 1, Greenmeadow 1).
- A third outcome must exist in the statement even though it is expected to be empty: a name and country that match MORE than
  one numbered row. That is left for a person, never stamped. Statement 1 (in chat) counts all three immediately before acting.

## Path A is member-visible: what moves
All 11 numbered rows are already linked to a catalogue course, so the stamp puts 31 rounds onto course pages, courses-played,
Top 100 progress and, once re-evaluated, records and legends boards.
- Not known here: whether any record changes hands. Statement 2 (in chat) sets each course's best incoming 18-hole gross
  beside the standing record. It uses the summary gross on the round; the awards job prefers the hole card where complete,
  so a near-tie should be read by hand.
- Likely, not confirmed: five of the eleven catalogue courses hold only one or two rounds today (Ashburnham 1, Carlisle 1,
  St Pierre Old 1, Cleeve Hill 2, Tenby 2). On boards that thin, incoming rounds will probably take first places, and the
  member with 18 rounds at St Pierre-Old will almost certainly lead "most rounds" there.

## Does the stamp tell anyone anything
What the code shows:
- Writing a course onto an existing round sets off nothing in the app's own code. Rounds are queued for the awards job only
  when they first arrive, when their hole detail arrives, or when their counting flag changes. Whether the database itself
  reacts to that write cannot be seen from code (statement 3 lists what is attached to the tables, names only).
- These rounds were skipped by the awards job for having no course and were not sealed, so they will be evaluated as if new
  once they are queued again. Boards do not move until then.
- When they are evaluated: crown notices, round awards and badge notices are all gated on the round's play date (two days).
  A round from 2019 writes to the board and tells nobody. The 90-day and "most rounds" categories never notify anyway.
Two gaps:
1. The database writes its own first-place history event and "beat your record" notice when a first-place row is inserted.
   It skips rows marked with a rebuild reason. Whether it also tests the round's age cannot be seen from code. Treat it as
   firing. So the stamp's re-evaluation carries the same suppression as this morning's.
2. The suppression today knows two reasons only (erasure, deletion). A stamp is neither. Proposed: a third reason for
   "history attached late", accepted by the awards job and by the database's condition. Not built.
Any of the 31 played within the last two days would announce as a genuine fresh round; statement 2 shows the latest play date
per course so that is visible beforehand.
Not verified: whether a round post is created when an old round gains a course.

## Two existing mappings to check
- Princes-Himalayas: maps to one catalogue row covering Shore, Dunes and Himalayas. Same 27-hole modelling problem as Farleigh
  and West Malling. What the catalogue holds for Prince's, and whether the other combinations arrive under their own England
  Golf names, is in statement 4.
- Sundridge Park-East (trigram_medium 0.750, 1,774 rounds): nothing in the ladder ever revisits it. The medium tier was removed
  from the job, and the job only retries rows that have no catalogue course. A linked row is never looked at again, at any
  confidence. Promotion is a person confirming it in admin, which marks it reviewed; the job leaves reviewed rows alone.

## The worked example: St Pierre-Mathern
Closest numbered row is St Pierre-Old Course at 0.345. Same club, different course, different rating. Had the four rounds been
stamped onto the Old Course, a member's Mathern scores would have counted toward the Old Course's record. No tier would have
caught it: the ladder compares names, Echo sees a name and a country, and neither sees the rating on the round. The catalogue
already holds St Pierre (Mathern) Golf Club (0.643), so its proper home exists. This is why Path A requires an exact name and
country match and Path B never attaches by itself.

## Country must filter every suggestion: what the job does today
The ruling is a filter on the candidate set, never a score penalty. Today, by step:
- Exact name: no country test at all.
- Tidied name: a region test only, and only when the country name contains one of five words. "England" is not among them,
  so an English course is compared against the whole catalogue.
- Closest spelling: filtered only for two country codes (GB, IE). No round carries either (they carry ENG, WAL, GB-SCT), so
  this step is never filtered. This is the same hole that let a Washington course surface for Greenmeadow.
- Echo: filtered to the region, then told in its instructions that country is a tie-breaker, not a disqualifier.
- The catalogue's country column is a region grouping (Britain and Ireland as one), so even a working filter on it cannot tell
  Wales from England. The nation is the sub-country.
- A fail-closed nation rule already exists in the app (an unknown country or a candidate with no nation is rejected; Ireland
  may match Northern Ireland, for Royal Portrush, Portstewart and Royal County Down). It is used only to show a warning in
  admin. The job does not use it.
Proposed: that one rule, shared, applied to the candidate set in every step, in Echo's list, and in what admin is offered.
Echo's tie-breaker instruction then contradicts the ruling and is removed. Consequence to see first: fail closed drops any
catalogue course with no nation recorded (statement 5 counts them). Existing links are not re-judged by this.

## The queue entry: two jobs
- Seven of eight: a catalogue course exists. The job is "confirm the link", shown with the round count, country, and the
  rating and slope pairs on the rounds. Newport (Gwent) and Moray Old carry a "needs care" reason: low score with a recurring
  name; a club-level catalogue row where the club has two courses (statement 4 reports Moray).
- One of eight (Greenmeadow): no valid candidate after the country filter. The job is "create the catalogue course, then link".
The entry states which job it is, decided by whether any candidate survives the country filter, not by a score.

## Still open, unchanged
Reader triage on the anon-callable SECURITY DEFINER functions; msg_edit, msg_delete, msg_remove_member, msg_set_role identity
checks; log reconnaissance on past anon use; share-card removal on post deletion; the file remover's dry run; the 49 functions
already locked to both roles and when. All four suite quarters are owed before the consent screen ships.

---

# Update, 17 Dec 2026 (after "two blockers before anything is stamped")

Read from the repository only. Nothing run against the database, nothing built.

## Blocker 1: does stamping create a round post

Not settled by the app's code, and it cannot be: the thing that creates round
posts is a database job (`create_round_posts`, every ten minutes) whose
definition is not in the repository. What the repository does establish:

- No server function in the repository inserts a round post. The sync, the
  release step, the matching job and the awards job do not write to posts.
- The awards job writes a round's analysis row whether or not the round has a
  course, and rewrites it in place on a second pass (keyed on the round), so a
  re-queued round does not get a fresh analysis row.
- An earlier addendum records that the round-post job chooses its candidates
  from the analysis rows by when those rows were created. If that is still
  true, the 31 are outside its window, because their rows were created when
  the rounds were first synced. Whether it also requires a course, tests the
  play date, or guards against a second post is only in the definition.
- A round post has no place in the Clubhouse feed (one shared client rule
  leaves them out). The exposure is elsewhere: the database writes a
  "new post" notice to followers when a round post is inserted, and round
  posts appear in Explore's round rails and on profiles.
- Members can opt out of round posting (`auto_post_rounds`).

Needed from Ben: the job's definition, its schedule line, the triggers on
posts, and a count of whether the null-course rounds already have an analysis
row and already have a post. Statements pasted in chat.

## Blocker 2: the tidied-name region test

- "England" was never in the word list. The file's first version (4 May 2026)
  already tests only United Kingdom, Britain, Ireland, Scotland and Wales, and
  the codes GB and IE. It did not go missing; it was never there.
- Also absent: every code England Golf actually sends (ENG, WAL, GB-SCT and
  their variants). The words rescue Scotland and Wales; nothing rescues
  England.
- Northern Ireland is covered only by accident, through the word "Ireland".
- Even where the test passes it filters to the region grouping, never the
  nation, so a Welsh name could be attached to an English or Scottish course.
  The exposure is every home nation, not England alone.
- The exact-name step has no country test of any kind.
- The closest-spelling step tests the codes GB and IE only, so it has never
  been filtered for any real round.
- A second flaw in the tidied step: it reads at most 2,000 catalogue courses
  in no stated order before comparing. For an English course that is an
  arbitrary slice of the whole world; for the others an arbitrary slice of the
  region. It can miss a correct match as well as find a wrong one.

The audit results have not reached this report. An audit statement written to
the app's own fail-closed rule (nation from the name, code as fallback,
Ireland allowed against Northern Ireland, a catalogue course with no nation
listed separately) is pasted in chat so the audit and the rule agree.

## The third reason

- Proposed value: `late_attach`.
- The table rule must be widened first; statement pasted in chat with its
  self-check, the column comment and an undo.
- Whether the database's own first-place condition tests the round's age is
  not visible from the repository. Trigger definitions requested.
- Today the reason reaches a row only through a whole-board rebuild request.
  The 31 arrive through the ordinary per-round path, which carries no reason.
  How the reason reaches their rows is a design point, decided once the
  trigger definition is seen.
- `erasureQuietRebuild.test.ts` pins the list to exactly two reasons and
  treats any other value as none. Adding the third needs that check changed,
  which needs explicit approval.

## Not built

The fail-closed filter at every step, Echo's instruction change and the third
reason are all unbuilt, waiting on the audit and on statement 5 (how many
catalogue courses carry no nation).

---

# Update, 17 Dec 2026 (after "both blockers clear")

Read from the repository only. Nothing run against the database.

## Blocker 1: closed by evidence (Ben's reading of the deployed job)
Stamping cannot create a round post. Two independent guards already in place:
an age guard on play date (config value, default 30 days) and a 24-hour guard
on when the analysis row was written. The 55 analysis rows were written between
24 July and 2 December 2026. Three of the 55 already carry a round post while
having no course; how is not yet known (statement pasted to chat). Changes
nothing today.

## Blocker 2, notices: late_attach is not needed. Recommendation: drop it.
The record notices (lost and earned) are gated on the play date of the trigger
round in both places that can send them: the database side (Ben's reading) and
the awards job (two days, on play date). Also gated on play date in the awards
job: round awards, tiered and streak badges, the record-titles badge. The
weekly digest selects rounds by play date and record events by round date, so
an old round falls outside its week.

A third reason on the records table would only ever silence record notices,
which are already silent for an old round. So: the constraint is not widened,
erasureQuietRebuild.test.ts is not touched, and the round-by-round gap goes.

Two paths in the awards job are NOT gated on play date. Neither would be
closed by late_attach, so they do not argue for it:

1. First-pass-only work: plain badges, handicap status notices, streak broken,
   "your rival played", and the rate-this-course prompt. These run only the
   first time a round is judged at the current version. The 55 have been
   judged; if every one is sealed at the current version, none of this runs
   again. The rate prompt and the rival notice both need a course, so they are
   exactly what a late course would release on a round that was never sealed.
   One count settles it (pasted to chat).
2. The "course regular" crown notice (taken and lost). It is driven by what the
   regulars cache holds for the course, not by the round, and runs on every
   judging of any round at that course. An old round cannot change who the
   regular is, but judging it re-reads the cache. One count settles whether
   any cache row is holding an unannounced change (pasted to chat).

Not read: database triggers on the rounds and analysis tables (definitions are
not in the repository).

## Audit: wrong level of geography
The twelve rows returned were all correct matches. The catalogue's nation
column holds a UK nation or a US state; England Golf sends a country. Recorded
as: no cross-nation error found by an audit that could not detect one. No
catalogue course lacks a nation, so failing closed costs no coverage.

Built: `supabase/functions/_shared/whsCountryVocabulary.ts`. A code or a name
resolves to the set of catalogue values it may sit in (single-nation codes to
their nation, GB to any UK nation, US to any state, Ireland to Ireland and
Northern Ireland). Unknown resolves to nothing. Where code and name are both
known a candidate must satisfy both. Ten checks in
`src/test/whsCountryVocabulary.test.ts`, including that every pair the older
name-only table allows is allowed here. Nothing reads the new module yet; the
matching job and the admin warning are unchanged. The state names are written
from general knowledge, not from the catalogue; the re-run audit shows any
that do not agree as "nations disagree" on a US row.

## Duplicate England Golf rows
Each row is one England Golf course number, so the same place under two
numbers is two rows. Counts and the split check are statements pasted to chat.

---

# Update, 17 Dec 2026 (after "both ungated paths are clear")

Read from the repository only. Nothing run against the database, nothing built.

## Struck: the 43 unsealed rounds (Ben's blocker, Ben's correction)
Ben reported 43 of the 55 as unsealed, reading the awards timestamp. The seal the
first-pass rule turns on is the version stamp on the round. All 55 carry version 1
and the current version is 1. Every one is sealed; no first-pass work runs again;
neither the rate-this-course prompt nor the rival notice can fire. The blocker was
Ben's reading, not a finding of this report.

## Struck: a line of mine
An earlier update here said the 55 "were skipped by the awards job for having no
course and were not sealed, so they will be evaluated as if new". Wrong. The job
judged them in full without a course and stamped the version. Only the two
course-dependent steps were skipped. They will be re-judged as already-seen rounds.

## Which column governs
- The version stamp on the round (`whs_scores.evaluator_version_last`) is the one the
  awards job tests before first-pass work: milestones, plain badges, handicap status,
  streak counters, rivalry results, the season medal and the rate-this-course prompt.
  It is written at the end of every judging, with or without a course.
- The awards timestamp on the analysis row (`gam_round_stats.awards_evaluated_at`)
  guards one step only: personal-best awards per course (round, nines, holes) and the
  member's bests at that course. It is read first and written last by that step.
- That step leaves early, before writing the timestamp, when the round has no
  catalogue course, is not 18 holes, or is a penalty score. So a judged round with
  no course has a version stamp and no awards timestamp. That is the 43, and it is
  the coherent explanation Ben asked about.
- The 12 that do carry a timestamp cannot have got it from the job (they had no
  course). Inference, not read: they were sealed in bulk when the feature went in
  (the code refers to history being sealed on 22 September). A statement in chat
  shows their timestamps so this is seen, not assumed.
- Prediction once they have a course and are re-judged: the 43 fold into the
  member's bests at the course and are then marked; they earn nothing and tell
  nobody (two-day gate on play date). The 12 are skipped as already marked, so
  their scores never enter the member's bests at that course unless the stamp
  clears their timestamp. Design decision D2 below.

## Regulars cache
Ben's statement 3 returned no rows. Nothing is queued for the course-regular
crown notice. Second ungated path clear.

## The design (for approval; nothing built)

### 1. The marker and its rules, on the England Golf course row
- New required column saying where the row's identity came from: the number
  England Golf sent, or a key clbhouz built. Existing rows are all the former.
- The England Golf number becomes optional, with a table rule: the number is
  present if and only if the row is marked as England Golf's.
- Uniqueness for built rows: one row per provider, name and country code
  (name and code compared trimmed and case-folded), for built rows only.
- App consequence: the generated type for the number becomes "number or empty";
  every reader of it is checked in the build.

### 2. No automatic attachment, carried by the row
- The marker is copied onto the link row and tied to the course row by a paired
  foreign key, so the copy cannot disagree with the course row.
- A table rule on the link row: a built row may carry a catalogue course only
  when the link is a person's (manual method, reviewer recorded).
- So a retuned ladder, a new tier, Echo, or a hand-written update cannot attach
  one. The database refuses.
- In the job, as well: built rows are left out of every automatic tier and out of
  Echo's attach step; they receive suggestions only. This is the second line of
  defence, not the rule.
- Each built row is created with its empty link row and its queue entry, so the
  person's link is an update, which is what re-judges the rounds today.

### 3. The key
Name plus country code, exact after trimming and case-folding. Nothing better
exists (club name and club id are empty on all 55).

### 4. The one-off stamp
- Path A: a round with no course whose name and country match exactly ONE
  numbered row is stamped with that row. Expected 11 names, 31 rounds.
- Path B: no numbered row matches. A built row is created and the round stamped
  with it. Expected 8 names, 24 rounds.
- Ambiguous: more than one numbered row matches. Not stamped, listed for a
  person. Expected none.
- Every statement counts first and refuses if the counts differ from those
  expected at the time of pasting.
- Path A rounds are then put back through the awards job by the existing
  re-queue route, in one call. Without this nothing moves: stamping a round sets
  off nothing by itself. Path B rounds move only when a person links the row.

### 5. The holding table
Own unexposed schema, dated drop 31 January 2027. Written by the stamp itself,
before each change. It holds:
- each stamped round, the row it was stamped with, and which path;
- each built row created;
- for Path A, the before-image of what re-judging changes and cannot be rebuilt:
  the member's bests rows at the course, and the awards timestamp on the round.
Undo, in order: clear the course on exactly the listed rounds (only where it
still equals what the stamp wrote); restore the bests rows and timestamps;
re-queue the rounds so their analysis rows lose the course; rebuild the boards
of the affected catalogue courses by the existing silent whole-board route;
remove built rows that have no remaining rounds and no person's link. Not
reversible: any record-history event the database wrote when a board changed.
Those age out under the 90-day rule.

### 6. Ingest, from then on
A round arriving with no number: exactly one numbered row with the same name and
country, use it; otherwise find or create the built row. Decision D1 below.

### 7. The queue
A built row enters the queue as either "confirm the link" or "create the
catalogue course, then link", decided by whether any candidate survives the
country filter. The country filter (the shared vocabulary) is applied to every
step, to Echo's list and to what admin is offered, in the same build.

## What visibly moves when it runs
Path A, after re-judging (31 rounds, 11 catalogue courses):
- the round shows its course name in place of "Unknown course", on the member's
  handicap pages, friends' last-round lines and head-to-head;
- it counts on the course page, courses played, Top 100 progress, club analytics
  and course-scoped leaderboards;
- the course's record boards are rebuilt from all its rounds. A record can
  change hands. Nobody is told unless a stamped round was played within the last
  two days. Whether one changes hands: statement in chat, still unanswered;
- the member's bests at the course take in the 43-type rounds.
Does not move at stamp time, and this is the one delayed effect: course-count
milestones (courses played, Top 100, countries) are first-pass work, so a
member's counts catch up at their NEXT new round. If that tips a tiered badge it
is earned, and announced, on that round. It is a true count announced late, not
a false one.
Path B: nothing moves until a person links each row.
No round post, no record notice, no first-pass notice, no regulars notice.

## Decisions for Ben
- D1. Ingest attaching a numberless round to a numbered row on exact name and
  country: the same rule as the one-off, applied for ever. Alternative: always a
  built row, always a person.
- D2. The 12 rounds already carrying an awards timestamp: clear it in the stamp
  (before-image held) so they fold into the member's bests, or leave them out.
- D3. The link-row rule as a paired key plus a table rule (cannot be switched
  off without dropping it), or as a trigger (lighter, can be disabled).

## Audit and duplicates
Statements pasted in chat. The audit takes the US state list from the
catalogue's own values, not from the module's spellings; totals by verdict
first. Duplicates are split: same name and country on DIFFERENT catalogue
courses, and part-mapped pairs, each on their own; several numbers on one
catalogue course is listed last as normal.

## Still open, unchanged
Reader triage on the anon-callable SECURITY DEFINER functions; msg_edit,
msg_delete, msg_remove_member, msg_set_role identity checks; log reconnaissance
on past anon use; share-card removal on post deletion; the file remover's dry
run; the 49 functions already locked to both roles and when.

---

# Update, 17 Dec 2026 (D1, D2, D3 ruled; implementation plan)

Nothing run against the database, nothing built. Statements are in chat only.

## Rulings recorded
- D1: a numberless round attaches to the numbered row on exact name and country,
  corroborated by the rating. Far apart goes to a person. Every automatic attach
  is logged and shown in admin.
- D2: the awards timestamp on the 12 is cleared, before-image held. A timestamp
  recording work that was never done is a false record.
- D3: paired key plus table rule, not a trigger. A rule cannot be switched off,
  only dropped, and dropping is a visible schema change.
- Delayed milestone accepted. Note for whoever is asked: a member may be told
  they passed a course-count milestone at their next new round when the round
  that actually crossed it was played years earlier (for example 2019). True,
  harmless, late.
- Nothing is written to the live database until the vocabulary audit is back.
  Mappings reading "nations disagree" that carry rounds go first.

## The band (D1): proposed method, figure pending data
`whs_courses.last_seen_*` holds one round's values, so it is one tee. Tees at one
course normally differ by several strokes of course rating and tens of slope
points, and men's and women's ratings of the same tee differ again. A distance
band against last-seen alone is expected to be too wide to tell St Pierre Old
from St Pierre Mathern. Proposed instead, compared within the same hole count:
1. the incoming (course rating, slope) pair has been seen before on a round
   already on that numbered row: attach;
2. otherwise, inside the row's own observed range plus a margin: attach or
   person, decided by the measured spread;
3. otherwise: person.
Three read-only statements in chat measure spread inside a row, how often one
pair occurs on two different rows by chance, and where the 31 Path A rounds
fall. If the pair turns out too common across rows to corroborate anything,
the answer is "too noisy" and attachment is on name and country alone.

## Build order
1. Audit result, and any disagreeing mappings that carry rounds corrected.
2. Marker column and table rules (statement in chat, with self-checks and undo).
   Defaults stay until step 4 ships, then a second statement drops them so the
   marker is always written explicitly.
3. Attach log table (admin-only) and holding schema, statements to follow.
4. App code: ingest writes the marker, finds or builds the row, corroborates,
   logs; the matching job leaves built rows out of every tier and Echo's attach
   step; the country vocabulary is applied at every step, in Echo's list and in
   admin; admin shows automatic attaches with a "send to a person" action and
   the two queue jobs (confirm the link / create the course, then link).
5. Dry-run count, then the stamp with its holding rows, D2 clear, re-queue.
6. Whole suite in quarters, reconciled by name.

---

# Update, 18 Dec 2026 (audit clean; the two timestamps; ties)

Nothing run against the database. Statements are in chat.

## Audit: clean
590 compatible mappings carrying 9,748 rounds, zero "nations disagree". One
"not in vocabulary": Marine Drive Golf Club, Canada, a correct match the
vocabulary could not judge. CA, CAN and Canada added. The catalogue files Canada
as one value and the United States by state; the vocabulary holds both shapes.
The rule reads the catalogue's country and sub_country only; its country_code
column is dead (one value, trailing space) and nothing is built on it.
This is a clean result from an audit that can detect the error, not the earlier
"none found by an audit that could not detect one".

## Duplicates: closed
Two cases of several England Golf numbers on one catalogue course (Reflection
Bay, three numbers; St Andrews Old Course, two). None split across catalogue
courses, none part-mapped, none unmapped.

## What the stamp moves (Ben's figures)
| Course | Differential | Stableford | Gross |
|---|---|---|---|
| Ashburnham | 2.1 to 1.6, new holder | 31 to 38, new holder | 76, tie |
| Cleeve Hill | -1.4 to -2.1, new holder | 35 to 40, new holder | 70 to 68, new holder |
| St Pierre (Old Course) | no move | 31 to 38, new holder | 78 to 73, new holder |
| Tenby | 1.9 to 1.3, new holder | 32 to 38, new holder | 75, tie |
No record moves at Abridge, Carlisle, Prince's, South Herts, both Sundridge Park
courses or The Addington. Most rounds changes at St Pierre Old Course (18
against 1) and Ashburnham (4 against 1). Latest play dates are 2023 and 2024, so
the two-day play-date gate keeps every one silent.

## An exact tie: the rule as built
Both members hold first place jointly. Equal values share the lower rank and the
next distinct value skips (1, 1, 3). Within the tie the member whose score was
played earlier is listed first, then member id. Equality is tested to six
decimal places. The standing holder is told nothing; the joiner would be told
only if the round were inside the two-day gate, which these are not. A jointly
held record counts as a title for both where the board has more than one
claimant. So Ashburnham gross and Tenby gross become joint records; if the
incoming round is the earlier one it is listed above the standing holder.

## The two timestamps that were not bulk
The bail-out is where I said: the step leaves before writing when the judged
round has no catalogue course, and the timestamp is written last, after the
bests. So a timestamp written seconds after the analysis row means the round HAD
an England Golf course row with an eligible catalogue link when it was judged.
The two rounds (5 Oct and 30 Nov) therefore had a course and lost it since.
How a round loses its course: every sync re-reads the member's latest page of
scores and rewrites each stored round whole, course included, from whatever
England Golf sent that time. If England Golf sent a number once and later sends
the round with an empty Course, the round's course is overwritten with nothing
and the stored payload is overwritten too, which is why the payload now shows no
number. A second route has the same effect: if the write of course rows fails,
sync carries on with no courses and blanks the course on every round in that
batch until the next sync (payload keeps its number in that case, so it is not
what happened to these two).
Consequences:
- D2 must not clear the timestamp on these two. Their bests were genuinely
  folded at the course they had; clearing and re-judging would count the attempt
  twice. D2 applies to the ten bulk-stamped rounds only.
- Their analysis row may still name the old catalogue course, in which case they
  still stand on that course's boards while the round itself has no course.
- The loss is not limited to 55 rounds or to the past: any round can lose its
  course at the next sync. Proposed for ruling: sync never replaces a stored
  course with nothing; a failed course write stops the batch rather than
  blanking courses.
Not established: which course the two had (statement in chat), and how many of
the other 43 and the ten once had one.

---

# Update, 18 Dec 2026 (the fifteen bests; writers; which column each stage reads)

Read from the repository only. Nothing run against the database, nothing built.
Statements are in chat.

## Recorded from Ben
- All fifteen bests rows name the same catalogue course as the analysis row
  (Carlisle 10, Sundridge Park East 4, South Herts 1).
- Restore the round's course on five rounds; analysis rows and bests untouched;
  stamps stay. Rule per round: the England Golf course row whose name equals the
  payload name AND whose link row points at the analysis row's catalogue course.
  Exactly one, or the round is not restored and is reported by name. No fuzzy
  fallback, no map-only fallback.
- D2 is seven rounds, derived at run time (stamped, no analysis course, no
  bests, no awards), self-checked to seven. Not built before the restore.
- Sync: never blank a stored course; a different number wins; every "feed sent
  nothing against a round holding a course" is recorded. A failed course write
  fails only the rounds that depend on it; never stop the batch.
- Tie rule accepted as stated.

## Every writer of whs_scores in the repository
One function writes the course column: `upsertScores` (`_shared/eg-api.ts`),
reached only through `fetchAndUpsertRounds` (`_shared/whs-fetch-core.ts`).
Four entry points call it:
1. `whs-sync-worker`: cron every two minutes; works through the run enqueued by
   `whs-sync-enqueue` (08:00, 14:00, 20:00, 02:00 UTC), PACED across
   `drain_window_minutes` from the run's first enqueue. A connection is written
   whenever its turn comes in that window, and again on a retry after
   `stale_after_minutes`. So one 02:00 run can write at 02:34 and at 04:32.
2. `sync-whs-due`: the older sweep (job name `sync-whs-due-every-6h`, minute 0
   of every sixth hour). Whether it is still scheduled is not in the repository.
3. `sync-whs-one`: a member's own "sync now", any time.
4. `connect-whs`: connecting or reconnecting.
Writers of other columns only: hole detail (`enrichScoresWithHoles`, from the
three sync paths and `backfill-whs-holes`) sets the hole flag and hole payload;
the awards job sets the version stamp; `whs-release` / the worker set
`released_at`. Deletes: erasure, delete-my-handicap-data and account deletion,
through the connection.
Not visible: database triggers, database functions and cron commands. Which
writer produced 04:32 is settled by the queue row, not by the code.

## Which column each stage reads
- Awards job: reads the ROUND's course (`whs_scores.course_id`), resolves the
  catalogue course through the one gate, and WRITES the analysis row's course
  from it on every judging, first or repeat.
- Bests: read the analysis course just computed in the same pass. Never re-read
  later. `updated_at` on a bests row moves whenever ANY round by that member at
  that course is folded; it does not mean the round named in `best_score_id`
  was re-read.
- Record boards: rebuilt from analysis rows by catalogue course.
- Round post builder: a database job, not in the repository. Ben's reading.
- Course detail page, club analytics, Top 100, courses played: database
  functions; every key visible from the app is the analysis course or the map.
- Readers of the round's own course in the app: the member's handicap round
  lists and round page, friends' last rounds, head-to-head, the round post
  card's course name, shared rounds in Messages (joined on date and course),
  weather backfill, and the matching screens and their counts.

## What that changes
- The expectation "little but the matching screens reads it" does not hold.
- The five still carry an analysis course only because they have not been
  judged again since they were blanked. The next judging of any of them (a
  counting-flag change at sync, hole detail arriving, a link change, a gender
  change) rewrites the analysis course to nothing, and the board step is
  skipped, so the old board row stays until another round at that course
  rebuilds it. After that the restore rule cannot resolve the round and the
  detector cannot see it.
- So "five" is "blanked and not yet re-judged". How many of the other fifty
  are "blanked and re-judged" is not established.
- A restored round still in the member's latest thirty is blanked again at the
  next sync if England Golf still sends no course. The never-blank rule has to
  be live for the restore to hold.
- D2's seven: the proof they were never folded is that their analysis rows have
  not been touched since 24 July and name no course, so the 21 September bulk
  pass had no course to fold them at. "Zero bests" alone would not prove it: a
  folded round that is not a personal best names no bests row.

## Ties: read, not asserted
- Two names shown: the Record Book on the course page (two names, or "first &
  n others"), Up for grabs on the You tab, the Champions boards, the featured
  round card ("Joint record").
- One name by construction: the Courses list and Top 100 card
  (`get_course_record_holders`, one row per course, order decided in the
  database, not visible) and the same record in the post course context.
- No name when joint: the Clubhouse/Explore record signal drops a course with
  more than one first place rather than pick one.
- Titles: joint firsts already count for each holder when the board has more
  than one claimant (`legendTitles.ts`, live). No new inflation; the joiner
  gains one title, the standing holder's count does not move.

## Detector
A cron command with no function, one run a day, writing to a log table in the
shape of the retention log. Limit: it sees only rounds whose analysis row still
names a course; a round blanked before it is judged, or re-judged after it is
blanked, does not appear. Interim guard, not complete coverage.

---

# Update, 18 Dec 2026 (the name lookup; R3; never-blank built)

## Recorded from Ben
- Path B (8 courses, 24 rounds: Boat of Garten, Bramley, Greenmeadow, Moray
  Old, Newport (Gwent), Pennard, St Pierre-Mathern, Whitchurch (Cardiff)): no
  England Golf course row by name under any country code. Never numbered. This
  is the case the built identity exists for. The marker statement (M1) is
  approved to run.
- Path A (11 courses, 31 rounds): every name resolves to exactly one course
  row and the country code agrees exactly.
- STRUCK: the country-code mismatch hypothesis. England Golf's course table
  holds ENG 453, GB-SCT 36, WAL 11; the Scottish code is present and the names
  are simply not there.
- The rating band is a refusal test, never a confirmation. Worst gap among the
  31 is St Pierre-Old at 3.4 course rating and 9 slope, inside the measured
  p99 of 5.0 and 15. It refuses none.
- R3: the R2 rule widened to every round whose England Golf name and country
  code resolve to exactly one course row carrying a link to a catalogue
  course, rating refusal applied, refused rounds reported not written, dry run
  first, refuses unless 26. Kept apart from R2.
- After R2 and R3 the no-course population is 24, all Path B.

## Two caveats carried in R3's design
1. A course row existing proves someone's round once carried that number, not
   that these rounds did. The 26 rest on weaker evidence than the five, which
   had the analysis row as a second witness.
2. R3 re-judges 26 rounds and produces the four record changes already on
   file: Ashburnham (score differential 2.1 to 1.6, stableford 31 to 38, gross
   tied at 76), Cleeve Hill (-1.4 to -2.1, 35 to 40, 70 to 68), St Pierre Old
   (stableford 31 to 38, gross 78 to 73), Tenby (1.9 to 1.3, 32 to 38, gross
   tied at 75). All play dates 2023 or 2024, so silent under the two-day gate;
   the two gross ties are joint holds.

## Two failure modes in one list (Ben's figures)
- Numbered once, then never again: St Pierre-Old 18 detached against 1
  attached, Ashburnham 4 against 1, Tenby 1 against 2, Cleeve Hill 1 against 2.
- Single rounds falling off a healthy course (the live blanking fault): Abridge
  184 and 1, South Herts 75 and 1, Sundridge Park East 1,755 and 1, Sundridge
  Park West 1,594 and 1.
The never-blank rule addresses only the second. It cannot help a round that
arrived with no number in the first place.

## Wales and Scotland: what the code says
Nothing in the code contradicts the finding. Specifically:
- Sync treats every country alike. The one test is "did this score carry a
  course number". There is no nation branch anywhere in ingest.
- The country vocabulary already carries WAL and GB-SCT, so a Welsh or Scottish
  built row can be checked against the catalogue.
- One thing the code does assume, and it is the fault itself: a course exists
  for a round only when a number was sent. Until the built identity ships, a
  numberless Welsh or Scottish round can have no course at all.
Not visible from code: whether England Golf's feed distinguishes "course not
in our table" from "course in our table, number withheld". Both arrive as an
empty Course block with a name.

## Never-blank and the failed-write rule: BUILT (app code only)
In the one writer of the round's course (`upsertScores`, all four entry points):
- no course number in the payload: an existing round is written with the course
  column left out, so the stored course stays; a new round arrives with none;
- a different number wins;
- each sync that keeps a course against an empty feed writes one row to
  `whs_course_divergence_log` with source `sync_feed_sent_no_course` and the
  round ids. Best effort: a failed log write is logged and never stops sync;
- a failed course write is retried one course at a time; rounds carrying a
  number that still could not be written are not written, keep what they hold,
  and are returned as failures (`course_write_failed`), which the worker
  already reports as a partial sync. They are tried again at the next sync.
Checks: `src/test/whsNeverBlankCourse.test.ts`, 8, all new. No existing check
changed.
Known and stated:
- The log will carry one row per sync per member for as long as such a round
  sits in that member's latest page. That is "every occurrence is recorded" as
  ruled; it is noisy by design. The table comment written with the detector
  describes only the nightly rows and is now incomplete.
- Not live until published.
- It does not cover a write made outside sync (a database function or trigger);
  none is visible from the repository.


## Durable course evidence audit (18 Dec 2026, repository only)

The generated table shapes and the evaluator/erasure writers were read; no database query was run. Live schema, grants, row values and function bodies still require Ben's reads.

- `whs_scores.course_id` is the England Golf course-row id. Its raw payload is replaced on sync, not a historical copy.
- `gam_round_stats.course_id` is a catalogue id and `course_name` is the accompanying name. Every judging upserts the current resolved course, including null after the score loses its course. It is not a permanent witness.
- `gam_member_unit_bests.golf_course_id` plus `best_score_id` can witness the winning round only. An attempts count cannot identify all contributing rounds; updated_at cannot date that winning round's judging.
- `round_weather.golf_course_id` plus `whs_score_id` can survive independently. Weather backfill skips an existing weather row, so it does not routinely rewrite this witness. It is not proof that a later blanking occurred.
- `posts.course_id` with either `whs_score_id` or `attached_score_id`, and `post_drafts.course_id` with `attached_score_id`, are round-linked witnesses. They may represent a member's explicit choice, not a historic sync course.
- `course_hole_media.course_id` with `proof_score_id` is another witness; erasure clears the proof link while keeping the photo.
- `gam_course_legends.course_id` with `trigger_whs_score_id` names the triggering round only. The board is mutable and has no complete attempt history. `gam_course_legends_pre_purge` is a separate historical snapshot, not current state.
- `course_divergence_ledger` carries stored/effective course ids by whs_score_id in the generated schema. No active writer was found in src or functions; current contents and id domains must be established before using it as evidence.
- `gam_round_awards` names its round but has no course column. `gam_legend_pulse_events` has a course but no round id. Neither supplies a direct round-to-course join.
- Notification/outbox payloads, AI insight JSON and static share cards may contain further evidence; their historical formats and coverage are not established by this scan. They must not be folded into an exact total by guessing JSON keys or course-name matching.

The counting statement delivered in chat deduplicates round ids across explicit current relational witnesses. It counts present evidence against a round with no England Golf course, not all historic blanking. Even a blank round with a blank analysis row may retain a weather/photo/post/bests witness; but when all witnesses are gone, the database's current state cannot establish that it ever had a course. No exact total of completely erased historical evidence can be promised without older snapshots or logs.

The schema inventory and effective anon table-privilege read are delivered in chat for Ben, not executed. A table grant is not proof that its rows are accessible: RLS policies, column grants, views and SECURITY DEFINER callers need individual inspection. No permission is revoked or changed.


## Never-blank final verification

Four sequential quarters: 3,723 / 3,785 / 3,864 / 3,943 checks; 298 / 298 / 298 / 295 files; zero failures. Each JSON committed independently before the next quarter. Full suite 15,307 / 1,188 -> 15,315 / 1,189: eight new whsNeverBlankCourse checks only. Every existing assertion full name/count and file reconciles; none removed, renamed or rewritten. Final `oj typecheck -b --noEmit` exited 0. Full report and reconciliation under `.lovable/reports/never-blank-course/`. Nothing deployed, published or run against the database; live sync remains unverified.

---

# Update, 18 Dec 2026 (W1 in; the awards step settled; release schedule; detector cadence)

## Recorded from Ben (W1)
- 04:32 was the 02:00 run (enqueued 02:00:03, claimed 04:32:00, completed
  04:32:02). No second writer. Config: drain 240 min, stale after 10 min, max
  attempts 5, batch 200, concurrency 10.
- Database-side writers of rounds: one function, `gam_reset_user`. Triggers on
  rounds: enqueue-on-insert, enqueue-on-update, set-updated-at, block guest
  writes. The four entry points are the whole writing surface.
- The rewrite is unconditional: five runs with no new rounds each rewrote the
  stored round and blanked its course. Nothing has to change at England Golf.
- The 08:00 run reaches Abridge at about 10:32 and blanks it again until the
  never-blank rule is live. R2 wrote 5, both self-checks passed, detector 0.
- The detector log holds one row (manual, 0). The baseline was missed; the five
  are evidenced by T1, T2 and R1. An empty log is not proof of no fault.

## Which of the two statements about the awards step was wrong
Read from `gam-evaluator/index.ts`.
- Judging a round resolves the catalogue course from the ROUND's course, then
  writes the whole analysis row, course included, with no test on whether a
  course was found. A round judged while blanked gets an analysis row naming no
  course. This statement was right.
- "Leaves before writing anything when the round has no catalogue course" is
  true only of the personal-bests step, which runs after the analysis row is
  already written. It protects bests and the awards timestamp, not the
  analysis course. As a description of the awards step it was WRONG.
- The record-boards step also leaves when the analysis row names no course, so
  the old board row stands until another round at that course rebuilds it.
- The five kept their analysis course because they were never judged again
  (Abridge: one queue row, done 5 Oct, never reset). Not because judging is safe.

## Why a blanking did not queue a re-judge
- The trigger function's body is not in the repository; only its name is.
- What the evidence allows: the queue holds one row per round (the app's own
  re-queues upsert on member, round and version and reset the row's dates).
  Abridge's row still carries 5 October dates, so the trigger neither reset it
  nor was it deleted and re-made. Either the function guards, or it inserts and
  leaves an existing row alone. Statement G1 settles which.
- The app re-queues a judged round itself in three places, which would be
  redundant if the trigger did it: hole detail arriving on a released round,
  a counting-flag change at sync, and the hole backfill.
- So the window is neither minutes nor indefinite. A blanked round is safe
  until its counting flag changes or hole detail arrives. A round inside the
  member's latest thirty is exactly where counting flags move.

## The release schedule (`* 5,6 * * *`)
- Not a typo by the code's own design. The function header says "every minute;
  exits before the configured London release hour", and the build note
  (addendum 6) specified every minute all day. Hours 5 and 6 UTC cover 06:00
  London in summer and in winter. It is a narrowing of 1,440 runs to 120.
- Per run: the secret check, one read of the sync settings, then either an
  immediate exit (before 06:00 London) or one claim call that returns nothing
  once the morning's rows are released. It logs only when it released something.
- In winter the 60 runs in hour 5 only read the settings and exit. In summer
  the 60 runs in hour 6 each make one empty claim.
- Once a day is not safe as a replacement: a run is budgeted at 90 seconds, a
  failed run would have no second chance, and a worker that started in quiet
  hours and finished just after 06:00 leaves a row only a later run picks up.
- No fix brought. If fewer runs are wanted, every five minutes in those hours
  keeps the retries; it needs the job's name, which is not in the repository.

## Detector cadence
- Statement DET-3 moves it to 30 minutes past the close of each drain window.
- Limit: a retried connection can finish up to about 50 minutes after a window
  closes (five attempts, ten minutes stale). Such a write is caught by the next
  run and dated one window late.
- The job keeps its name, which still says "nightly".
- Once never-blank is live the sync's own log row (source
  `sync_feed_sent_no_course`) dates each case to the run that saw it.

## 18 Dec 2026, 09:11 brief: published, the omissions table, the map reference table

### Published
The never-blank sync rule was deployed at about 09:12 UTC to the four sync entry points (whs-sync-worker, sync-whs-due, sync-whs-one, connect-whs), from the suite-clean commit 05a05bfee0. That version records kept courses in `whs_course_divergence_log` with source `sync_feed_sent_no_course`; any such rows written before the second deploy are excluded by the source filter below.

### Ruling 5: the never-blank record has its own table
- Sync now makes one database call per member (`whs_record_feed_course_omissions`, round ids only) and the database merges it into one row per sync run in `whs_feed_course_omissions`. Nothing in the repository writes `whs_course_divergence_log` any more.
- A run is the six-hour window opening at 02:00, 08:00, 14:00 or 20:00 UTC, derived by the database from the time of the call, so all four entry points land in the same row without knowing a run id.
- Until Ben runs the table statement the call fails and is logged to the function log only; the course is still kept.
- Rule: any read of `whs_course_divergence_log` for divergence filters `source in ('cron','manual')`. Restore rows are never a divergence count. Checked: no screen, hook or server function in the repository reads the table today, the admin Health page included.
- Test changed (authorised by ruling 5, named here): `whsNeverBlankCourse.test.ts`, "records every round where the feed sent nothing against a stored course". Old assertion: `expect(logRows(calls)).toEqual([{ source: 'sync_feed_sent_no_course', divergent_count: 2, round_ids: ['r1', 'r2'] }])` against `whs_course_divergence_log`. New: `expect(logRows(calls)).toEqual([{ p_round_ids: ['r1', 'r2'] }])` against the database call, plus `expect(divergenceWrites(calls)).toHaveLength(0)`. Count unchanged at 8.

### Corrections accepted
- R3's two closing messages each carried a doubled percent sign, which takes no argument, so both supplied two arguments too many. On a write run that would have rolled back a successful write. Ben corrected and ran it. Every RAISE in statements sent from here on is counted, placeholders against arguments, before sending.
- G1 printed a function definition without the key-literal guard. The guard applies to every definition read, whichever function it is.
- whs-release schedule: accepted as deliberate; struck from the open list.

### spatial_ref_sys (integrity and availability only; no personal data)
- Nothing in the repository writes it: no screen, server function, script or migration names it. The only mention is the generated database types file.
- `user_nearby_status` in the repository: (1) `generate-handicap-insights` reads `lat` and `lng`, plain numbers, never `location`; (2) the database function `nearby_golfers` measures distance and radius on `location` and is the only reader that depends on the 4326 definition; (3) `cleanup_expired_open_to_play`, called by the `cleanup-open-to-play` function. No screen or hook in the app reads or writes the table or calls `nearby_golfers`: the nearby-golfers feature has no door in the app today. Migrations describe the functions as they were written; the live definitions were not read.
- The course and business "nearby" lookups measure between bare points on a sphere and do not consult the reference table.

## 18 Dec 2026, 09:29 brief: G1 and G2, and how a round is judged again

### How the app re-queues a judged round (answer to point 1)
None of the paths goes through the insert trigger. Each writes the queue row itself, with the service role, on the same key and the same version 1, and resets five fields: status `queued`, attempts 0, error null, processed_at null, enqueued_at now. No new version is written.
- Counting-flag change at sync: `_shared/counter-requeue.ts`.
- Hole detail arriving at sync: `_shared/whs-fetch-core.ts` (`enrichPendingHoles`).
- Hole backfill: `backfill-whs-holes/index.ts`.
- As written in the migrations (live definitions not read): a course-link change on `whs_to_golf_course_map` re-queues every round of that England Golf course with the same reset, and a profile gender change re-queues a member's latest round per course.
There is no admin function for it. A version change is not a route: it would judge every round as a first judging.

### What a second judging does
With `evaluator_version_last` already at the version: the analysis row is rewritten whole (course included, through the one course gate), the record boards are rebuilt for that course, the personal-bests step runs only if `awards_evaluated_at` is null, and derived streaks are re-walked. It does not re-apply milestones, Top 100 and travel milestone counts, seasons played, badges, statuses, rivalries, the season medal or the rate-a-course prompt. Notices are gated on play date (two days).

### Corrections
- WRONG (mine, 08:36): "R3 re-judges 26 rounds". Writing the course back fires only the insert trigger, which leaves a done row alone. R3 alone changes the round and nothing else.
- G2's zero is closed by count: no round shows blanked-then-re-judged. The mechanism is narrower than "a judged round is never re-judged": the paths above do re-judge a done round, and a counting-flag change on a blanked round would have cost its analysis course. None did. Never-blank is live, so it no longer can.
- D2: clearing `awards_evaluated_at` re-queues nothing. It only lets the personal-bests step run at the next judging; the same queue reset must follow it.

### R3 as one sequence
P1 restore (R3 with the corrected closing messages and a course-gate pre-flight), P2 re-queue exactly the rounds P1 logged, P3 verification. Delivered in chat only. Open: a round whose link the course gate does not accept is restored but its analysis will name no course until the link is confirmed; P1's dry run lists them.

## 18 Dec 2026, 09:37 brief: course-change re-queue and six rulings

### Course change: the same fault, not a new one
Built in the existing before/after sync helper (`counter-requeue.ts`): snapshot the course alongside the counting flag; re-queue a stored, released round that gains a course or changes course. Same key, version 1, status queued, attempts 0, error null, processed_at null, enqueued_at now. New rounds, unreleased rounds and unchanged courses are left to their existing paths. Nine new checks in whsCourseChangeRequeue.test.ts; no existing test altered. This follow-up is not deployed yet; never-blank remains the earlier live change. The detector extension is delivered to Ben in chat, never run here: original null-round/named-analysis direction plus a non-null effective catalogue course differing from analysis, distinct round ids, same table and cron/manual source.

### P2 and P3 ruling
P1 restores all 26. P2 resets only gate-accepted rounds, reports rejected rounds by England Golf name and date, and leaves their restored round course intact. Sundridge Park East: restored, awaiting mapping confirmation before re-judging (expected, not verified here). P3 counts rejected rounds separately; they do not enter its judged/analysis-match pass denominator. P2 dry run and verification statements are supplied complete in chat. No queue operation was run here.

### D2
Deferred until P1/P2/P3 have completed and been verified. Seven derived at runtime: Moray Old 18–20 June 2024, Pennard 26–28 June 2024, Sundridge Park-West 8 June 2025. A before-image and timestamp clear must be followed by the same queue reset; no D2 statement built in this pass.

### Reference table correction and approved statements
Ben corrected his earlier scope: only nearby_golfers depends on 4326; generate-handicap-insights reads plain lat/lng; no member-visible entrypoint exists today. SRS-1 still stands (future integrity/availability guard), including baseline refusal, matches_baseline and rolled-back alert test. SRS-1, OM-1, OWN-1/2 and DET-4 approved for Ben to run; approval is not evidence of execution. whs-release cadence remains closed.

### Privacy programme: friend writers and the earlier deletion
Code: fetchAndUpsertRounds calls egListFriends, which filters at receipt to passport ids on whs_connections with deleted_at null, and fails closed on membership lookup error. Its only upsertFriends caller passes that filtered list. upsertFriends itself does not perform a second membership read: it writes the supplied rows, including friend_handicap_index, last_round_played_at and other last-round fields, but not gender/photo/privacy. Therefore the present code path writes those facts only for connected members at the receipt check; a disconnect between check and write is not a database-enforced guarantee, and old rows are not erased by a subsequent empty fetch.

No app or edge-function writer of whs_friend_handicap_snapshots was found; repository migrations only read it. Any live trigger/function writer and its membership guard are unconfirmed. A passport-keyed row without a user foreign key is not itself proof of a non-member: membership is the live passport-id join. Ben's live non-member count is pending.

02-delete-non-members.sql was meant to delete entire non-member whs_friends rows and their handicap snapshots, not just clear three fields. It explicitly self-checks zero non-member rows and preserves connected-member rows. Step 3 deletes non-member handicap snapshots; step 6 deletes non-member friends rows. Separate 04/04b clear gender/photo/privacy for everyone. Step 4 deletes unredeemed invites addressed to non-members, but deliberately keeps redeemed invitations. Ben reports the sequence ran and undo copies were dropped; the observed remaining counts are his evidence, not a query run here. Present residual rows cannot be explained solely from code: could be member rows, post-sweep writes, membership ending after the sweep, or a different executed statement. Do not assert a cause before the live count/writer evidence.

### Legacy invitations: options only, neither built
Current InviteFriendsSheet calls create_generic_invite; no create-whs-invite entrypoint remains in the repository. Legacy fetchSentInvites still reads whs_invite_status, and whsErasure deletes invites by inviter user id. The body of the current create_generic_invite RPC and any old deployed writer were not inspected. Do not assert that no live writer exists.

Option A: a narrow, explicitly stated exception for a member-initiated invitation. Requires Ben's justification and wording, least fields, visibility to the inviter, a defined retention deadline and suppression/erasure treatment. Keeping passport/name/club indefinitely is not justified by initiation alone. Engineering cost: audit writers/readers, enforce expiry and clean-up and test the limits; operational/legal cost: ongoing identifiable data and exception governance. This changes the standing no-retention rule and needs Ben's explicit approval.

Option B: trim identifying invitee fields on redemption or expiry (or delete the legacy invite row if nothing needs its status). Preserve anonymous aggregate counts only if needed. Engineering cost: audit redemption/status readers, hook the existing completion mechanism, add expiry cleanup through the existing job mechanism, one-time counted cleanup plus tests. Operational cost: lose historical invitee identity and automatic reminders after expiry; less long-term personal data. A pending invitation still needs an explicit temporary exception; this option does not by itself satisfy no retention before expiry. No invented cost in pounds or hours.

### Unchanged
Anon function/reader triage, D1/D3, M1 and the ten standing items are untouched. No SQL, database query, migration or database function body written to a committed file in this pass.

### Completed full-suite check
Command: bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/cc/sN.json, N=1..4 sequentially. Each JSON committed alone before the next shard began. Quarters: 3,723/298; 3,781/298; 3,870/298; 3,950/296, all zero failing. Total 15,324 checks across 1,190 files, versus 15,315/1,189 before. Exactly nine additions in whsCourseChangeRequeue.test.ts; no check removed, renamed or rewritten. Reconciliation preserves occurrence counts of existing duplicate full names. Platform build OK. No live-round check or deployment of this follow-up; no database action. Reports: .lovable/reports/course-change-requeue/report.md and reconciliation.json alongside s1–s4.

## 18 Dec 2026, 13:16 brief: the repair is verified; D2 built as statements

### Where the fault stands (Ben's results)
- P1, P2 and P3a ran and verified. P3a: rounds 26, restored 26, gate_accepted 26, judged 26, analysis_names_the_linked_course 26, awaiting_mapping_confirmation 0, waiting_or_failed 0, disagree 0. The queue drained in about ninety seconds; P3b was not needed.
- 55 rounds carried no course this morning. 5 were restored by R2 with their analysis rows already correct. 26 were restored by P1 and re-judged by P2 with their analysis rows rebuilt. 24 remain, all Path B: courses England Golf has never sent a number for. That is not a fault, it is the absence of an identity, which M1 exists to give.
- The four record changes (Ashburnham, Cleeve Hill, St Pierre Old, Tenby) landed at P2's judging and were silent, as the tie rule and the two-day gate required. The gross ties at Ashburnham 76 and Tenby 75 are joint holds.
- The queue reset was the right mechanism. The insert trigger could never have done it (it leaves a done row alone), and a version bump would have judged every round as a first judging.
- My expectation that Sundridge Park East would be gate-rejected was wrong: gate_accepted 26, awaiting 0.

### D2 (built as two statements, delivered in chat, not run here)
- Scope: the seven rounds stamped with no analysis course, no bests and no awards (Moray Old 18, 19, 20 June 2024; Pennard 26, 27, 28 June 2024; Sundridge Park-West 8 June 2025). Derived at run time, refused unless exactly seven.
- D2-A clears `awards_evaluated_at` and writes a `d2_clear` row (round ids) to `whs_course_divergence_log`. D2-B reads that row and applies the one queue reset. Clearing alone re-queues nothing.
- D2 does not give the six Path B rounds a course and is not meant to. They hold none before and none after; re-judging writes an analysis row naming no course and leaves the timestamp empty, because the bests step leaves when there is no catalogue course. The point is to remove a stamp claiming a judging that never properly happened.
- Open, stated to Ben: six of the seven are Path B, so Sundridge Park-West is not, and if it was among the 26 its analysis row now names a course. The derivation therefore has a second arm (a stamped round with no bests and no awards that is in the latest `restore_r3` row); the dry run shows which arm each round came through. If it was not among the 26 the first arm finds it. Either way anything other than seven refuses.
- Sundridge Park-West is the one round where D2 can change something visible: its bests are folded for the first time, silently (played 8 June 2025, outside the two-day gate).
- The before-image is the round ids in the log row plus the single timestamp printed by the write run; the log table has no column for a timestamp, so the undo takes it as a value Ben enters. The undo refuses once D2-B has run.

### Run order Ben is working through
OM-1, SRS-1, DET-3, DET-4, DET-5, the DET-5 manual baseline, OWN-1, OWN-2. DET-5 after P3a was the right order.

### Next, in order
D1 and D3 (rating band as a refusal, never a confirmation: 190 of 692 eighteen-hole rating pairs sit on more than one course row, one on nine, so a rating pair cannot identify a course); M1 and the built-identity route for the 24; then the course-change re-queue deploys and the detector takes its mirror direction.

### Still open, unworked since Wednesday
Anon policy triage (every INSERT, UPDATE, DELETE or ALL policy applying to anon or PUBLIC, with USING and WITH CHECK text): the largest untouched item, a live-exposure question. Then: reader triage on anon-callable SECURITY DEFINER functions; whether msg_edit, msg_delete, msg_remove_member and msg_set_role verify the identity handed to them; log reconnaissance on whether the anon exposure was used; share-card removal on post deletion; the file remover's dry run; which 49 functions were locked before 17 December; the 2,000-row cap in the tidied-name step; how three of the 55 got a round post with no course; Echo's "country is a tie-breaker" instruction; friends-on-disconnect retention and the live writer of whs_friend_handicap_snapshots; invite trim on redemption or expiry; project memory at its 200-file limit.

## 18 Dec 2026, 13:26 brief: six statements verified; ownership finding narrowed; policy triage delivered

### Run and verified by Ben
OM-1, SRS-1, DET-3, DET-4 and DET-5 ran clean. The DET-5 manual baseline reads divergent_count 0 with empty round_ids, both directions. The fingerprint guard is live; its nightly job runs at 03:19 UTC.

### The fingerprint expression in force is Ben's, not the one I sent
The SRS-1 I sent hashed an md5 over concatenated per-row md5s. That gives a different value from Ben's baseline and would have refused at install, so Ben substituted his own before running. The stored baseline (8,500 rows, 77641ba11fd4490377a02ae958261342) is: one md5 over all rows joined with newlines, each row being srid, auth_name, auth_srid, srtext and proj4text separated by pipes, ordered by srid. Anyone recomputing by hand with my per-row expression will get a different hash and wrongly conclude the table changed. I do not hold Ben's expression character for character (null handling and the exact casts are his); the live function is the authority.

### Ownership: not a class
Exactly three relations in public are not owned by postgres, all PostGIS: spatial_ref_sys (table), geometry_columns and geography_columns (views). All three carry the same ACL: supabase_admin, postgres, anon, authenticated and service_role each arwdDxtm, PUBLIC select. Every other relation in public is owned by postgres. One extension install did this to its own three objects; it is not platform-wide. The two halves are different problems: 393 of our own tables are grant-permissive to anon but gated by row level security; these three are grant-permissive, ungated, and cannot be revoked as postgres.

### The two views
Nothing in the repository reads geometry_columns or geography_columns at run time: no screen, hook, server function or script, and no migration names them. The only mention is the generated database types file, which lists every relation. Ben is probing whether a write is refused on the view itself. The guard is not extended to them (they move with normal schema activity); if the read is worth closing, it is a Supabase-side revoke.

### Anon policy triage
Three read-only statements delivered in chat (AP-1 counts, AP-2 the suspects, AP-3 everything). Classification is by policy text and is a sieve, not a verdict: "names no caller" only means the text contains no auth call, and a helper function can still check the caller. Policy text passes through the key-literal guard. Comes before D1 and D3.

## 18 Dec 2026, 13:30 brief: PostGIS views closed; D2 is six, single condition

### The three PostGIS objects (Ben's probes)
- geometry_columns: an insert with the anon key is refused by Postgres on the view itself (0A000, cannot perform INSERT RETURNING). The write grant on both views is nominal.
- A read with the anon key returns an empty array: the view's own definition filters on has_table_privilege, so an unauthenticated caller sees no rows. Nothing leaks.
- So spatial_ref_sys was the only real exposure of the three, and it is watched nightly by the fingerprint guard.
- Ben's correction to his own morning framing: not a class across the platform. Three objects from one extension install, two closed by their own definitions.
- Confirmed again from the code: nothing in clbhouz reads geometry_columns or geography_columns at run time. The generated types file is the only mention.

### D2 corrected: six rounds, one condition
- WRONG (mine, 13:16): the second arm, "a stamped round with no bests and no awards in the latest restore_r3 row". It was not selective: it would catch any of the 26 that produced no bests, and the set would exceed seven. It would also have cleared a legitimate stamp. Only the shared-timestamp refusal would have stopped it. A design that survives because a guard stops it is not a correct design.
- Sundridge Park-West left D2's scope because a different route fixed it properly: it was among the 26, P1 gave it a course and P2 judged it against that course. Its stamp now records a real judging. This is the correct outcome, not a gap.
- D2-A is rebuilt with the single condition: stamped, no analysis course, no bests, no awards. Expected six (Moray Old 18, 19, 20 June 2024; Pennard 26, 27, 28 June 2024). Every other refusal kept: one shared timestamp, unreleased, unjudged, recent, queue not done. The dry run prints the list.
- The recent-round test is now the same expression as P2: play_date::date >= current_date - 3, in D2-A and D2-B.
- gam_round_stats.user_id is relied on by D2-A, D2-B and D2-V and had never appeared in a pre-flight; Ben is confirming it before running. It is in the generated types; that is not evidence of the live column.
- What D2 does: removes a stamp claiming a judging that never properly happened. What it does not do: give the six a course. They are Path B, hold none before and none after. Nothing visible changes for any member, which makes it the safest statement in the sequence.

## 18 Dec 2026, 13:41 brief: course_review_media, the 22 locked tables, ceilings, events

Read from the repository only. Nothing was run against the database.

### course_review_media: what the upload flow needs
- Every writer in the app saves the review first, then inserts media with the review id, status `attached` and the member's own id as owner (four sites: uploadPipeline.ts, and three in useReviewMediaPipeline.ts).
- Nothing in the app inserts a row with no owner, with no review, or with status `pending`. The "upload before the review exists" flow the January policies were written for is not used by today's app.
- `delete-review-video` (acts as the caller, refuses attached media) has no caller in the app. `cleanup-review-videos` is the hourly job for pending rows with no review.
- Client deletes are by row id on the member's own review, or by review id on the member's own review. The original pair of policies covers both.
- Two further members-only faults in the January policies, beyond the two Ben named: the first insert branch lets a member attach media carrying their own owner id to anyone's review; the update policy lets an owner repoint a row to anyone's review.
- Unknown: whether an older installed build still uses the pending flow. CRM-0 shows it by the data.
- No deletion evidence is kept in the table; only request logs could show a past delete.

### The 22 RLS-on, no-policy tables
- No screen or hook reads any of the 22. Server functions name ten of them.
- whs_connection_consents and whs_vault_deletions are the consent and deletion-audit tables. They are correctly locked and must never be loosened.
- gam_course_legends_pre_purge is still named in the erasure sequence (_shared/whsErasure.ts). If it is dropped, that step records a non-fatal error on every erasure until the line is removed; the line must stay while the table exists.
- _feed_v3_backup_20260923 has no reader anywhere in the repository.

### The three open insert policies
- No rate limit exists on any of the three paths. The app sends analytics rows straight to the table.
- Nothing in this repository writes beta_waitlist.
- Open policies with `true` also let an unauthenticated caller write a row carrying any member's user id (both analytics tables).

### Events
- No screen, hook or server function reads or writes events or event_participants, apart from account deletion. That is why the broken co-organiser rule has not been reported.

### D2
- gam_round_stats.user_id confirmed live by Ben.
- Agreed: a missing version-1 queue row is acceptable for the six; D2-B's write already inserts where none exists.

### Same rule, server side (found and fixed 18 Dec, 13:46)
- Five media maintenance functions opened a full-access database client with no caller check: update-video-references, update-database-urls-to-stream, fix-stream-account-ids, convert-iframe-to-hls, analyze-video-urls. The first took an old and a new link from the request and rewrote every matching row in post media, profile media and review media.
- Nothing in the app calls any of the five. Each now refuses without the internal secret, before any database client is made (fails closed if the secret is unset).
- Not changed, listed for ruling: select-review-of-week (public, full access, idempotent per week) and delete-review-video (no caller; acts as the signed-in member and leans on the review-media policies).

## 18 Dec 2026, 14:10 brief: the whole-day rulings

Ben's correction, recorded so it is never revived: the finding that posts had two permissive SELECT policies leaking drafts and followers-only posts was WRONG and is struck. "Friends-only members' personal posts are for friends" is RESTRICTIVE, so it narrows. Only three restrictive SELECT policies exist: posts, user_top_ten_courses, user_top10_exclusions. This report never carried that finding; nothing else here depends on it.

Measured by Ben:
- course_review_media: 899 rows; 12 pending with no review, all January 2026, none since; zero rows whose owner is not the review's author; zero owner-less rows ever. CRM-1 approved; it replaces the tourniquet rather than dropping it; the original scoped pair stays as the refusal at the top.
- SELECT triage across anon and PUBLIC: 114 policies on 111 tables open to all; 73 on 49 tables with no identity test; 23 on 21 with an OR branch; 98 on 83 with a clean identity test. Of the 23, three are wrong and all latent: pings (ALL and NEARBY carry no identity test; is_anonymous never referenced, so creator_id is exposed), events (the broken correlation is in the SELECT policy as well as the UPDATE one), user_presence (readable by anyone, nine rows). Shape 2's 73 are unread.
- beta_waitlist: seven rows, seven distinct emails, busiest hour two. business_analytics_events: 394 rows in 30 days, busiest minute eight. analytics_events: 98,130 rows in 30 days, 30,096 unauthenticated, peak 103 a minute.
- Backups: seven exist; five already closed. _feed_v3_backup_20260923 holds one row, no reader. gam_course_legends_pre_purge holds 242,204 rows.

Rulings:
- No rate limits on any of the three paths. Fix analytics attribution (a row carries no member id or the caller's own) and waiting-list integrity (one row per lower(email), an email-shape check), or drop the waiting-list policy if the table is dead.
- select-review-of-week is guarded with the internal secret; delete-review-video is deleted.
- REV-1 approved as one block. Drop _feed_v3_backup_20260923. gam_course_legends_pre_purge: table first, then the erasure line.
- pings, events and user_presence sit behind shape 2 because they are latent; events is fixed when events ship.
- Course work is complete: 24 rounds remain with no course, all Path B, awaiting M1 and the built-identity route.

Built in this pass:
- select-review-of-week calls requireInternalSecret straight after the preflight, before any database client. Its scheduled job must present the header or it is refused; the statement that adds the header was sent to Ben in chat.
- delete-review-video removed: source, config entry and the deployed function.
- src/test/reviewFunctionsGate.test.ts, three checks.

Found from the code:
- user_presence: nothing in the app reads or writes it. src/hooks/usePresence.ts is the only file that names the table or calls update_presence, and nothing imports that hook. The live "online" signal is a realtime channel (usePresenceTracker), which does not touch the table. So nothing legitimately needs presence to be public, and the nine rows come from an older build or another caller.
- Analytics attribution: every client writer sends the signed-in member's own id or null (analyticsEvents.ts holds it from the session, authAnalytics.ts reads the session, businessAnalyticsTracking.ts is passed the viewer's id). The one edge: a hide-time or sign-out-time event sent after the session has ended carries the old id with no valid sign-in; under the new rule that row is refused and lost, where today it is stored. secure-admin-operations writes with full access and is unaffected.
- beta_waitlist: nothing in src or supabase/functions reads or writes it. Where its form lives cannot be told from this repository.
- gam_course_legends_pre_purge: no migration or function in the repository creates or fills it; only the erasure sequence names it. It has no rebuild_reason column, so it predates 17 December's rebuild flag. What purge it backs up cannot be told from the repository.

Phase 5, recorded and not started:
- Six unlinked rows in whs_to_golf_course_map, never reviewed, holding 168 rounds: Tournament Course EG 2725 (not_a_venue, 0.300, 139 rounds), Farleigh-Yellow 9 EG 5366 (create_new_course_suggested, 12), West Malling-Hurricane EG 2565 (create_new_course_suggested, 0.000, 10), International Course EG 2726 (not_a_venue, 5), Fernhill Artisans EG 817 (1), Chestfield EG 532 (echo_no_match, 0.800, 1).
- whs_map_failure_has_no_course forbids a failure-method row from holding a catalogue course, so the method must change before anything is mapped.
- Payloads carry no club name, only CapturedByClub ids. Tournament Course appears under eleven club ids, 139 rounds, 21 members: one whs_courses row stands in for many real courses. That needs its own design.
- The question to answer when Phase 5 opens: where would an admin ever see these six.
