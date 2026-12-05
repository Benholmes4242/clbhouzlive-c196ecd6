# WHS Phase 1 — expanded score-derived data audit (Addendum 3)

Read-only. No app code, SQL or migration changed.

## Headline
Gating `whs_scores` + handicap snapshots is not enough. Sync also writes `whs_score_holes`, `user_profiles.eg_handicap_index`/`manual_handicap_index` (two writers: `syncProfileHandicapIndex` and trigger `sync_user_profiles_handicap_from_snapshot`), `whs_friends` last-round/handicap columns, `whs_courses` last-seen rating/slope/marker, and course-mapping rows. The evaluator then derives `gam_round_stats` (including updates to already-released rows via `delta_index`), `gam_round_awards`, `gam_round_feat_rarity`, `gam_member_unit_bests`, `gam_user_milestones`, `gam_user_badges`, `gam_streaks`, `gam_course_legends`, `gam_legend_pulse_events`, `gam_user_level_events`, `friend_rivalry`, `friend_featured_round`. Persisted caches: `discover_rail_cache`, `course_tee_sets` (+history), `whs_ai_insights`, `whs_ai_recommendation_history`, `whs_friend_leaderboard_snapshots`, `whs_friend_handicap_snapshots`. Delivery: `notifications`, `gam_notification_outbox`, `push_notification_queue`. Artifact: public `share-cards` bucket (`round/<postId>.png`, 1-year cache).

## Why a released_at filter alone fails
Scores and most derived rows are upserted/updated in place, so a timestamp filter cannot keep the previously released version visible while a pending correction exists. Mutable stores need pending/live versions behind the existing name, all switched by one global publication generation at 07:00.

## Cannot be closed by a database view
Public share-card images, delivered pushes, and AI insights returned directly by the generator need producer-side holds.

## Blocker on certifying completeness
Repository migrations lack definitions for several live objects (friend handicap snapshot writer, level-event emitter, tee-set history writer, original score triggers, visibility helpers, several share/record RPCs) and the deployed dependency graph. A read-only definition export from Ben is needed before the inventory can be called exhaustive.

## Open decisions for Ben
1. Timezone/DST for the 07:00 boundary.
2. Whether evaluation runs pre-release on private versioned stores, or is deferred until after release (simpler; awards/notifications appear minutes after 07:00).
3. Scope: is the share-card/push/AI hold in Phase 1 or a later phase.
