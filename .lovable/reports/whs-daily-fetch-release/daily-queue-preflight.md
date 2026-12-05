# WHS daily queue, worker and 07:00 release — preflight stop

Read-only audit. No application code, SQL, migration, schema or deployment changed.

## Stop point 1 — stored scores table and visibility

- Exact table: `public.whs_scores`.
- Confirmed writers: `_shared/eg-api.ts` `upsertScores()` upserts it on `(connection_id, whs_score_uid)`; both scheduled and manual sync report its returned `written` count as `scores_upserted`.
- The generated contract at `src/integrations/supabase/types.ts:21297-21400` has no `released_at`, `published_at`, `visibility`, `is_public` or equivalent column. Existing state columns concern evaluation and hole retrieval (`evaluator_version_last`, `hole_by_hole_fetched`), not social visibility.
- Ben therefore needs the deferred nullable `released_at timestamptz` DDL for `public.whs_scores`. No statement was written or run here.

## Stop point 2 — current single-connection downstream path

`sync-whs-due/index.ts` `syncOneConnection()` currently performs, in order:

1. `decryptVaultSecret()`.
2. `egAuth()`.
3. Parallel `egGetUserDetails()`, `egListScores()` and `egListFriends()`; score/friend failures are retained for partial-status handling.
4. `insertHandicapSnapshotIfChanged()` and `syncProfileHandicapIndex()`; the snapshot also has a live profile-sync trigger noted by the earlier audit.
5. Pre-upsert ID snapshot and `snapshotCounterFlags()`.
6. `upsertScores()`, which itself calls `upsertCoursesFromScores()` and fire-and-forget `requestCourseMapping()` before upserting `whs_scores`.
7. `requeueCounterFlips()`, which writes changed rounds to `gam_evaluation_queue`.
8. `upsertFriends()`.
9. `enrichScoresWithHoles()`, which writes `whs_score_holes` and `whs_scores`; successful enrichment re-enqueues affected rounds in `gam_evaluation_queue`.
10. Post-upsert newness diff; for established connections with new rounds, `maybeEnqueueAnalyticsPush()` inserts the existing `course_analytics_updated` notification. The existing notification trigger fans this out to push.
11. Update `whs_connections` with `last_synced_at`, status, error, reset failures, next-sync time and `initial_sync_complete`.

`last_attempted_at` is written by the outer `sync-whs-due` handler before calling this path, and separately by `sync-whs-one`.

### Auto-posting answer and blocker

There is no explicit auto-post edge-function call in `syncOneConnection()`. However, the generated database contract exposes `create_round_posts`, the client documents it as the source of round posts, and `auto_post_rounds` is a live setting. The repository contains no definition of that function or of the deployed insert triggers on `whs_scores`. The same missing live-trigger history was identified in `phase1-expanded-audit.md`.

Consequently the repository cannot establish whether `upsertScores()` synchronously enqueues evaluation, creates round posts, or causes other social writes through live triggers. Skipping the explicit TypeScript calls above is not enough to certify `deferEvaluation = true` as “write the rounds and nothing else.” Before call sites change, Ben must supply the deployed definitions of every trigger on `public.whs_scores` and every function those triggers call (including `create_round_posts` if implicated). If those triggers fire on write, the design needs Ben's ruling on their deferral mechanism; no extra schema or trigger change is authorised here.

## Stop point 3 — evaluator several hours after write

The core evaluator is largely play-date based rather than write-recency based:

- `loadMemberScoreLadder()` orders by `play_date`, then score id, explicitly not `created_at`.
- Feat rarity ordering also uses `play_date`, then score id.
- Counter settledness explicitly uses payload fields, with no time threshold.
- Badge, crown and unit-award social gates use `playDateFreshness()` and the two-day `LEGEND_NOTIFY_MAX_AGE_DAYS`, not `created_at`; a few hours' fetch-to-release delay does not itself make a recent round stale.

But the evaluator is not completely correct under an unchanged 07:00 release:

- `maybeEmitRateCoursePrompt()` calls `isDaylightHour(new Date(), tz)` and emits only from 08:00 through 20:59 in the member's timezone (`gam-evaluator/index.ts:2530-2542`, `2580-2595`).
- Its own comment says that outside that window it skips and relies on a later round/evaluation. A one-time 07:00 release evaluation therefore drops the prompt permanently for that round.
- Unit awards and their notification also use a play-date age gate (`index.ts:970-980`, `1035-1050`); this is not a write-recency bug, but rounds already more than two days old intentionally update bests without earning awards or notices.

Ben must rule whether the 07:00 release may change the evaluator's rate-prompt clock gate (and to what), or whether losing that prompt at 07:00 is intended. The brief says the evaluator runs unchanged and also asks for current behaviour end to end; both cannot be guaranteed for this prompt at 07:00.

## Stop point 4 — public versus member-own readers

No reader was changed. The full classification required before Phase E has not been produced in this preflight; Phase E remains blocked on all four stop points. The earlier expanded audit remains an inventory of derived stores, not this brief's required own-versus-social reader classification.

## Required from Ben before implementation resumes

1. Deployed `public.whs_scores` trigger definitions and their called function definitions, sufficient to identify evaluation, auto-post, notification and other social side effects.
2. A ruling on how any such trigger-driven work is deferred when `deferEvaluation = true`, without an unauthorised schema change.
3. A ruling on the evaluator's 08:00–20:59 rate-prompt gate for rounds released at 07:00.
