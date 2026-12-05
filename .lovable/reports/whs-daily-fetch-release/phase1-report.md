# WHS sync — Phase 1 audit report (STOPPED before edits)

## Stop condition

The brief says that after `ALTER TABLE whs_scores RENAME TO whs_scores_all`, creating a filtered view named `whs_scores` leaves every existing query correct and untouched. That is not true for stored PostgreSQL objects: views, functions and triggers bound to the table's OID continue to reference `whs_scores_all` after the rename. They do not automatically rebind to the replacement view named `whs_scores`.

Without recreating those stored readers, the release predicate is bypassed, especially by `SECURITY DEFINER` functions. This contradicts the brief's central guarantee that no unreleased score can leak. Phase 1 stopped before application edits or SQL handover, under the standing rule to stop when a brief clause contradicts the codebase.

## Stored readers found in source history

Thirty-six migration files reference `whs_scores`; 33 stored view/function definitions were identified by the source audit. These include:

- `whs_friend_course_bests` and `whs_friend_window_rankings` views.
- `get_friend_leaderboard`, `get_course_hole_analysis`, `get_rival_crowns` and `get_notable_difficult_courses`.
- `user_whs_played_golf_course_ids`, `handle_whs_mapping_change`, `gam_user_courses` and `refresh_discover_feats`.
- `get_under_threat`, `count_shared_rounds_batch`, `get_publication_stats` and `reaction_target_owner`.
- The course refresh/cache functions in `20260908074740_3701a1d7-036b-4b19-80a4-390b2532be20.sql`.

Migration history does not contain the original table definition or every live trigger. A safe handover needs a live catalog/definition inventory; none was obtained because no SQL was run.

## Application writer audit (read-only)

Direct TypeScript writers that would need `whs_scores_all`:

- `_shared/eg-api.ts`: batch and row-by-row score upserts; three enrichment updates.
- `gam-evaluator/index.ts`: evaluator-version update.
- `delete-account/index.ts` and `delete-whs-data/index.ts`: score selects used for hole deletion and score deletes.

Internal sync reads that must include unreleased rows: `sync-whs-due`, `sync-whs-one`, `backfill-whs-holes`, and `_shared/counter-requeue.ts`. Member-facing readers remain on `whs_scores`.

## Additional early-visibility paths found

- Live index: `user_profiles.eg_handicap_index`; fetch currently writes it through `syncProfileHandicapIndex` and clears `manual_handicap_index`.
- `insertHandicapSnapshotIfChanged` also inserts into `whs_handicap_snapshots`, which is read directly by the member handicap trend/chart in `src/lib/whs/api.ts`. Staging only `pending_handicap_index` while continuing snapshot inserts would still move visible figures early.
- `upsertFriends` writes `friend_handicap_index`, `last_round_played_at`, `last_round_course_name` and `last_round_adjusted_gross`; friend/activity surfaces read these values directly. They also need staging if “nothing a member can see changes between releases” is applied literally.
- `friend-content-recompute` documents a live `trg_notify_friend_content_recompute` trigger on score insert, but its definition is absent from migration history. Immediate downstream triggers must be included in the live audit.

## Hole readers found

Direct readers/writers are `_shared/eg-api.ts`, `gam-evaluator`, `backfill-whs-holes`, both deletion functions, `src/lib/whs/api.ts`, `usePostRounds`, `useCircleLatestRounds`, `useRoundHoleShapes`, and `useHolePhotoQueue`. Most browser paths derive IDs from a score read, but a direct unreleased-ID policy check is still required before deciding that no second hole view is needed.

## Required ruling

Authorize an expanded Phase 1 handover that recreates every live stored score reader against the filtered view, repoints all writers, and stages snapshot/friend round values as well as the profile index. The alternative original-scope handover is not safe to deliver.

No application files or tests were changed, no SQL was run, no migration was written, and nothing was deployed.
