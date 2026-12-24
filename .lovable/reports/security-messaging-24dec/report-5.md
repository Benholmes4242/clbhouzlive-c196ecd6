# Security and messaging — resolved dependencies and remaining prerequisites

24 Dec 2026, 22:24 UTC. Analysis only. No live SQL, app changes, deployments or database function bodies were saved. This report supersedes the dependency and geocoding cautions in part 4, not its source read list.

## Leaderboard dependency resolved

Ben confirmed get_friend_rounds_since_last_visit(integer) calls get_friend_leaderboard with auth.uid() and uses seven named fields, none of them friend_passport_id. Its PL/pgSQL call resolves at runtime. Removing the passport output is compatible with that supplied caller; the dependency is not a blocker to statement 6.

Execution order still matters: Ben confirms statement 5's separate service-role function exists, the agent switches/tests/deploys snapshot-friend-leaderboard, then Ben runs statement 6. The current source still calls get_friend_leaderboard at snapshot-friend-leaderboard/index.ts:136–137. No confirmation of statement 5 was supplied in this update, so switching that caller now could break the nightly job. No switch occurred.

## Separate deferred bug — do not bundle

Ben reports get_friend_rounds_since_last_visit applies LIMIT to the single aggregate result rather than to its input rows. A positive requested limit therefore does not cap matching friend rounds. A later brief should limit an ordered input subquery before aggregation, preserving the specified ordering and validating boundary cases. Logged in roadmap.md only; no function was changed and no live definition was copied into a committed file.

## Typing table: recommend removal after Ben's checks

A fresh case-insensitive search of src and supabase/functions found no typing_indicators, typingIndicators or typing-indicators reference, excluding generated database types. This covers direct reads, writes and subscription declarations; the current realtime implementation was also read in full.

useTypingPresence.ts:35–41 subscribes to broadcast events on typing:{conversationId}; :67 sends a broadcast. ThreadV2Page uses that hook. It never subscribes to postgres_changes for the old typing table. Removing that table does not remove this implementation's typing mechanism. This is a repository audit, not proof about old clients, external consumers or live database dependencies.

Ben confirmed the SELECT policy calls user_is_conversation_participant(conversation_id, auth.uid()). The other three policies are user-id checks. Agree with dropping the unused table rather than repointing its policy, once Ben's live row-count and database-reference checks establish that no retained consumer requires it. Drop the table without CASCADE first; its policies disappear with it. Then drop the three unused legacy functions after confirming no other policy or dependency remains. A remaining dependency is a stop, not permission for CASCADE. No deletion has been run or claimed complete.

## Course history: latent bypass, approved direction

Ben reports 228 profiles, 1,919 activity rows and no non-public top100_visibility. These are dated audit figures, not app copy. No current private/friends-only choice is overridden on that evidence; the unrestricted view is still a bypass when such a choice is made.

The supplied helper is can_view_played_courses(p_owner uuid, p_viewer uuid default auth.uid()). It permits self, excludes missing/deleted owners, refuses private history to other viewers, and checks accepted friendships for friends-only history. Public history is visible even with a null viewer. The view should use that helper with each result's user_id and the real auth.uid(), filtering the complete existing result without changing its joins, columns or dates. Do not switch to security_invoker by default.

Correction to part 4: a service-role read with no member session does not become empty merely because auth.uid() is null. With all current members public, the helper permits their histories. The original empty-read concern was overstated; the helper definition settles it.

Recommended geocoding policy: use public/otherwise caller-permitted history only, and do not add a privileged path to private history by default. This background geocoding task improves course/club coordinates; it does not require bypassing a member's played-course choice. Today its coverage remains unchanged on Ben's supplied figures. Later a club whose only played evidence belongs to private/friends-only members may fall out of this task's candidate set; that is an explicit coverage trade-off, not a runtime failure. No alternative service-role path was built. This recommendation is not a new user-approved rule about every internal geocoding task.

The complete live view definition and current dependent functions/views are still needed to preserve the exact existing result when preparing replacement SQL. The helper is now known; do not request it again. Source table RLS is not a prerequisite to understanding this explicit filter, but remains relevant if an invoker change is later considered. Do not rerun completed statements or treat the approved direction as proof the view is changed.

## Missing objects — report-only status retained

No direct app or edge caller was found in the earlier audit for the seven stale functions below. This does not exclude database/policy/cron callers. No fix is bundled.

| Missing object(s) | Function(s) | Current assessment |
| --- | --- | --- |
| business_verification_events | request_business_verification; update_business_verification_status | Ben confirms these are stale; live app verification uses business_verification_requests. Removal vs rename of the old event table is unconfirmed. |
| creator_pages; creator_members; generate_creator_slug | create_creator_page | Saved 16 Jan 2026 migration explicitly drops them; historical removal, not a proven rename. Current creation uses business_accounts. |
| echo_rate_limits | cleanup_old_rate_limits | Saved history drops then recreates it; final removal/rename remains unconfirmed. |
| game_thread_participants | is_thread_member | Historical policy use; current indirect dependencies and removal/rename unconfirmed. |
| hub_conversation_members | is_hub_conversation_member | Current messaging uses conversation_members; similarity is not proof of a rename. |
| send_push_notification | send_user_ping | Missing function, no confirmed replacement relationship. Current push delivery is separate. |

onboarding-nudge-sequence's hardcoded command secret remains outstanding. Job 83's verified removal does not close it. Dead open-to-play endpoint/matrix removal still needs explicit approval.

## Checks and outstanding actions

- No tests added, deleted, renamed or changed; no suite rerun for analysis-only work. Last completed suite stays 16,829 tests / 1,246 files / 0 failed.
- No browser or live database behaviour exercised this turn.
- Wait for statement 5 confirmation before the nightly caller switch.
- Wait for Ben's typing-table rows and database-consumer results before table/function deletion SQL is finalized.
- Obtain the complete live course-view definition/current dependencies before preparing its exact replacement.
- Keep the aggregate-limit bug deferred to its own brief.