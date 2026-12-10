# Nine-hole aggregation follow-up and non-venue queue filter

## Scope and source handling
Analysis uses the function and view definitions Ben supplied in chat plus the current TypeScript and saved mapping trigger. No supplied function or view body is reproduced here or elsewhere in the repository. No SQL was run; no migration, `feed_config`, RPC, trigger or data change was made.

## 1. Which surfaces include nine-hole rounds

### Eighteen-hole aggregates: recorded nine-hole rounds are excluded
- Course header ROUNDS, Best of N rounds, the verdict figure/count/placing, and the same figures on club/business cards: `get_course_stats_detail` reads `gam_round_stats` with eighteen holes, gross and par. `get_course_stats_batch` is simply a per-id wrapper around `get_course_stats_detail`; it is not a separate cache and has no different nine-hole behavior.
- Courses stat browse toughest/scoreable figures, round/member counts and ordering: `stat_browse_base` applies the same eighteen-hole/gross/par rule to scored aggregates. Its `any_rounds` count is also eighteen-hole only.
- Hero facts and Lately: eighteen-hole `gam_round_stats` rows only (Lately inherits this from `board_pool`). Top 10 is a votes chart and has no WHS-round inclusion question.
- Record holders and latest-record caches: sourced from course legends; the evaluator writes legends for eighteen-hole rounds only.
- Club analytics: explicitly excludes `is_nine_hole`; complete-round and gross averages additionally require eighteen actual hole rows.
- Own course scoring breakdown, band average, stroke-index verdict and My hole scoring: all exclude nine-hole rounds, using the stated nine-hole flag and/or an eighteen-hole completeness rule.

### Played-hole analysis: nine-hole rounds are included, correctly, for holes actually played
- `get_course_hole_analysis` (How it defends par, verdict fact tiles/observation and the shared You-tab derivation) includes every played hole with actual gross. Each hole averages only rounds that played that hole. Its `total_rounds` caption nevertheless counts a nine-hole round as one round.
- `get_course_hole_ranks`, `get_course_hole_field`, own hole performance/nemesis, and the hardest/easiest-hole cache also include played holes from nine-hole rounds. That is valid for a per-hole average; it is not an eighteen-hole gross comparison.
- `get_course_field_sizes.course_rounds` and `get_course_hole_field.course_rounds` count those rounds as rounds, including nine-hole rounds.
- The hardest-hole lateral read inside `get_course_stats_detail` is also per played hole and can include nine-hole rounds; the main header/verdict aggregate does not.

### Older metadata and played membership: nine-hole rounds remain included
- `get_course_meta` includes nine-hole rounds in friend/viewer round counts and viewer best. Its `avg_over_par` also includes them and compares adjusted gross with a par taken from a hole-by-hole round. No current client reader of that `avg_over_par` field was found. Members do consume its viewer round count and course par/rating/slope.
- `stat_browse_base.played_members` includes a member with a raw mapped WHS round regardless of round length. This is a played-membership figure, not the scored average.

## 2. Etchinghill: 25 versus 16
The 25 and 16 are different pools by definition, not two renderings of one count:
- The chart's 25 is every round with at least one played, actual-gross hole.
- The header and verdict both read the same `rounds_tracked` value, which requires eighteen holes plus non-null gross and course par. This confirms why the verdict also says 16; it is not independent evidence inferred from the symptom.

Removing the eight nine-hole rounds leaves seventeen chart rounds. The seventeenth fails the tracked-round rule: it lacks a usable gross or complete course par in `gam_round_stats` (or has no corresponding evaluated stats row). The chart has no gross-score/course-par completeness requirement. The evaluator normally makes course par null when an eighteen-hole card is incomplete, which is the concrete mechanism behind that rule. The definitions alone cannot identify which of gross/par/evaluation is absent on that one row, but they do rule out a second nine-hole exclusion as the explanation.

## 3. Direction and size of the average error on the five named courses
For the displayed header/verdict `+x over par, on average`, there is **no nine-hole error in either direction and no strokes of nine-hole distortion** on Sidcup, Kingsnorth, Sundridge Park East, Ashford or Torquay: their recorded nine-hole rows have `holes_played = 9` and never enter the average. Their raw nine-hole shares (26.9%, 19.7%, 1.2%, 3.7% and 16.2%) therefore do not dilute or inflate that figure. Etchinghill's same-count verdict is consistent with this definition.

The separate legacy `get_course_meta.avg_over_par` is different: a nine-hole gross compared with an eighteen-hole par biases that average **downward**, not upward. It is a viewer-plus-friends pool, so the supplied all-member course counts cannot size its error. No current UI reader of that particular field was found; it is not the source of the visible `+23.9` figure.

## Reviewed-or-0.70 mapping gate: exact extent

### Directly gated reads
These definitions require either a human review timestamp or match confidence of at least 0.70:
- `get_course_hole_analysis`: returned zero rounds and no holes while all mappings failed the gate. How it defends par and the analysis-derived verdict tiles/You-tab field content were therefore absent.
- `get_course_meta`: returned zero friend/viewer rounds and null best/par/yards/rating/slope/average/hardest-hole metadata. This could make a connected member with rounds look as though they had never played the course and removed par-dependent figures.
- `get_course_field_sizes` and `get_course_hole_field`: other-player rounds/counts and per-hole field figures were absent or zero; the latter reported no usable mapping.
- `get_course_hole_ranks`: returned no hole ranks, removing ranked hardest-hole content from played-course tiles.
- `get_notable_difficult_courses` / `get_notable_friendly_courses`: only their mapped hardest-hole join was suppressed; the base stat-browse figures were not directly gated.

### Indirectly affected through the mapping trigger
The saved mapping-change trigger also refuses to backfill `gam_round_stats.course_id` or requeue rounds until the same gate passes. Consequently, rounds not already evaluated against the course stayed out of the header/verdict and batch figures, hero facts, Lately, stat-browse scored aggregates, course legends/record holders and latest-record caches. This is conditional on prior evaluation state, unlike the guaranteed empty direct reads above. Correcting all eighteen mappings and marking them reviewed allows the existing trigger to perform that backfill/requeue; no new mechanism is needed.

### Not gated
Club analytics, own course scoring breakdown, own hole performance/nemesis, stroke-index verdict and the hardest/easiest-hole cache read the raw mapping without that review predicate. Top 10 does not read WHS rounds. These surfaces were not hidden by the 0.70 failure itself.

## What wrote the bad mappings
Current repository writers cannot produce the reported end state (`golf_course_id` attached while method remains `no_match_found`, confidence 0 and no review):
- Both admin screens call `linkUnmatchedCourse`; since its introduction it has written `manual_admin`, confidence 1.0, `reviewed_at` and `reviewed_by` together with the course id.
- The backfill function always writes id, method and confidence together; successful automatic matches clear the gate by confidence.
- Echo writes a course id only for auto-apply methods and writes the corresponding method/confidence; review/no-match outcomes leave the actual course id null.
- The match-request edge function writes an alias and request status, not the map directly.

The remaining unaudited path is the live `upsert_whs_course_alias` / alias-trigger behavior, whose definition is not in the repository. Ben has been asked for that definition and `match_whs_course_to_golf_course`. No mapping-write fix has been made. Once confirmed, the proposed fix is to make that one existing attachment mechanism write method, confidence, matched time and actor/review fields atomically: human matches use confidence 1.0 with `reviewed_by = auth.uid()` and `reviewed_at`; automatic matches retain their real method/confidence. A server-side guard should reject a non-null course id paired with `no_match_found`/zero-confidence metadata so a future caller cannot silently recreate the state.

## D. Non-venue placeholders — implemented
- `CourseMatchingPage.fetchQueue`: added `.neq('match_method', 'not_a_venue')` after the null-course predicate.
- `InboxPage.useWorkbenchCount`: added the same exclusion so the entry count agrees with the filtered queue.
- New `src/test/courseMatchingNonVenue.test.ts`: two concrete source-rule tests, one for the queue and one for its count. No existing test was edited.

The separate Inbox unmatched list was **not changed**. `fetchUnmatchedCourses` reads `whs_unmatched_courses` directly and never joins or filters the map's `match_method`; therefore a `not_a_venue` course with an open/needs-catalogue triage row would still appear there, including its Done variants when resolved/ignored. Whether ids 2725/2726 currently have such triage rows cannot be established without querying data, which was not done.

## Validation — one batch at a time
1. Focused: `bunx vitest run src/test/courseMatchingNonVenue.test.ts` — **2/2 passed**, one file.
2. Related: `bunx vitest related src/features/admin/pages/CourseMatchingPage.tsx src/features/admin/pages/InboxPage.tsx --run` — **5/5 passed**, two files (`related.json`).
3. Typecheck: `oj typecheck -b --noEmit` — **passed**, no output/errors.
4. Full suite, foreground and sequential, each JSON committed before the next:

| Shard | Tests | Files | Commit |
|---|---:|---:|---|
| 1/4 | 3,183 | 853 | `4f243ddb9d` (also app/test/related/roadmap) |
| 2/4 | 3,234 | 831 | `6ae306c7e2` |
| 3/4 | 3,330 | 816 | `b7e6f99867` |
| 4/4 | 3,516 | 836 | `8c430e5e7a` |

Full-suite total: **13,263 passed / 1,101 files**. Baseline Brief 148: **13,261 / 1,100**. File-by-file reconciliation of all four JSONs against Brief 148 shows only new `courseMatchingNonVenue.test.ts`, **+2 tests / +1 file**. No existing test changed count; no unexpected failure occurred. Preview build log reported `build OK` after the edits.

No admin UI/device readback was attempted; validation is the focused/related/full suites, typecheck and build. The app was not published.
