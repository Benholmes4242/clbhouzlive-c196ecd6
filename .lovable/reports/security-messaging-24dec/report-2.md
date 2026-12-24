# Security and messaging follow-up, part 2 (24 Dec 2026, after the live definitions)

Analysis only. No function source is recorded here; every statement for Ben is in chat, numbered. Nothing was run against the live database.

## Suite (follow-up cleanup, commit 1b0e9d74c7)
`bunx vitest run --shard=N/4 --maxWorkers=2`, each part saved before the next:
4,061 / 4,132 / 4,328 / 4,308 = 16,829 tests, 1,246 files, 0 failed (1c77e81d3f, 11d8bc391d, 7b2bf2be74, 399c963bf5).
Baseline 16,821 / 1,245. Delta +8 tests, +1 file: securityMessaging24Dec.test.tsx only.

## Callers of the five old messaging functions and nearby_golfers
Searched src and supabase/functions (generated types excluded): no caller of block_user, get_suggested_dm_users,
mark_message_read, mark_conversation_messages_read, user_is_conversation_participant or nearby_golfers.
- Blocking in the app is a direct write to user_blocks (useBlockActions.ts), awaited and checked; it does not pass through block_user.
  So the broken function does not by itself show that blocks were lost. The live row count and dates in user_blocks settle it.
- The new-message screen does not call get_suggested_dm_users.
- Read state is msg_mark_read; archive is msg_set_archive (boolean argument; generated schema has archived_at only, no is_archived).
- Triggers, policies, cron jobs and other database functions cannot be checked from the repository: query given to Ben.

## Dating the fault
No saved migration renames conversation_participants or drops message_read_receipts, so the repository cannot date it.

## nearby_golfers: which columns are written
- No app or edge code writes user_nearby_status at all. generate-handicap-insights reads lat/lng only.
- Saved history: visibility_mode is constrained to all / friends / hidden; the function tests for 'everyone', a value that
  constraint never allowed, so its 'everyone' branch can only match rows with no mode set.
- The hidden-visibility trigger and the cleanup job (cleanup-open-to-play edge function -> cleanup_expired_open_to_play)
  use open_to_play_active and open_to_play_expires_at. Nothing found writes open_to_play, the column the function reads.
- visible_nearby and is_hidden: no writer found anywhere in the repository.
- Recommendation: the function has no caller and its inputs have no writer; dropping it is cleaner than rewriting. Held for Ben's word.

## get_friend_leaderboard
- App reads (api.ts fetchFriendLeaderboard, generate-handicap-insights as the member) never use the passport id; friend_row_id is the key.
- Nightly job needs only is_self, friend_row_id, friend_connection_id, friend_handicap_index, last_round_played_at.
- Design given to Ben: one service-role-only function holds the read for a named owner; the member-facing function takes the
  owner from the session only and refuses any other id; neither returns the passport id. The nightly job's switch to the
  service-role function is held until Ben confirms it exists.

## Views without security_invoker (saved definitions only; live definitions requested)
- whs_friend_matches: no saved definition in the repository. Cannot say whether it filters by the caller. App reads at
  api.ts:489, 515, 942, 1002 all add an owner filter themselves, which is consistent with caller-side scoping.
- whs_friend_window_rankings (saved 2 May 2026): no caller filter; built on whs_friend_matches and whs_scores.
- user_course_activity (saved 3 Jan 2026): no caller filter; read for other members by design (friends' Top 100, featured signals).
- user_top100_progress_view (saved 29 Jul 2026): no caller filter.
- public_profiles (saved 25 Jun 2026): filters to is_public true-or-unset and gates handicap through can_view_handicap, so
  private profiles are left out in the saved copy.
Saved copies may be stale; nothing changed.

## Missing objects (report only, unchanged from part 1)
No app or edge caller found for request_business_verification, update_business_verification_status, create_creator_page,
cleanup_old_rate_limits, is_thread_member, is_hub_conversation_member or send_user_ping. Current business verification
uses business_verification_requests and the admin verification functions.

## Held
Nightly job switch; nearby_golfers decision; get_suggested_dm_users repair-or-drop; group conversations in the block archive step;
live view definitions; dependency check before the three drops.
