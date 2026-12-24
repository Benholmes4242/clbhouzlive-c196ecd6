# Security and messaging follow-up — 24 Dec 2026

## Status

Partial: safe app changes and approved endpoint removal are complete. Live database rewrites are held for definitions, current column/constraint evidence and dependencies. No live SQL, migrations or database function source was written or executed. No publishing.

## Blocking: the current app is not the old function

- A search of src and supabase/functions (excluding generated types and tests) finds no call to block_user, get_suggested_dm_users, mark_message_read, mark_conversation_messages_read or user_is_conversation_participant.
- src/hooks/useBlockActions.ts:42 writes user_blocks directly. The insert is awaited and checked before success. Failure says “Couldn't block user” and returns false. Friendship/follow cleanup happens in separate requests, so an error there cannot roll back the earlier block insert. This is code evidence, not proof of live RLS/triggers or every historical client.
- No conversation archiving occurs in that hook. We did not silently invent a new archiving mechanism or replace the block path with the known-broken RPC.
- src/pages/messaging-v2/ConversationSettingsSheet.tsx:478–479 now checks the returned boolean before closing/navigating. Previously it navigated after a failed block, despite the hook's error toast. The other Clubhouse drawer already checks the boolean.
- The brief's assertion that every member block failed is not established for this current app. The old RPC can be broken while direct insert callers remain independent. A published historical version or a trigger could change that; live verification is still needed before messaging members.

## Read state

- The current thread uses msg_mark_read (src/hooks/messaging/useThread.ts:185), not either old receipts function. It clears cached unread counts only after a successful response; refusal preserves them.
- Generated conversation_members columns include actor_type, actor_id, archived_at, last_read_at, last_read_message_id and left_at. They do not include user_id or is_archived. A table-name-only substitution is therefore unsafe.
- Generated messages columns do not include delivery_status. This contradicts the supplied schema description; live column evidence is required before writing that field.
- Current Seen grammar uses last_read_message_id, last_read_message_at and last_read_at in src/pages/messaging-v2/threadRules.ts:179–214. A saved 2 September msg_send migration updates conversation_members.last_read_message_id. This confirms the repository's mechanism, not the deployed msg_mark_read implementation.
- No receipts table is recreated. Actual database read-state changes and block-plus-archive transactional tests remain held, not simulated as live proof.

## Approved cleanup

- Deleted src/hooks/useTop100FriendsSnapshot.ts. Its only remaining importer was a type-only debug helper; the same debug-only shapes now live there. No existing test deleted, renamed or rewritten.
- Deleted supabase/functions/approve-join/index.ts and removed approve-join from the live functions. A subsequent unauthenticated HTTP probe returned 404 NOT_FOUND.
- src/lib/whs/api.ts:516 explicitly selects only the friends activity fields it uses, not '*'. The featured-round select also omits the passport. Activity, featured-round and leaderboard mappers no longer retain friend_passport_id. Corresponding three client interfaces lose that field. The unrelated own connection/invite identifiers remain unchanged.
- This does not remove a server column or change the current member leaderboard return signature. Until Ben applies the database rewrite, its response may still contain the passport identifier before the browser mapper discards it. The client changes alone do not close the server disclosure.

## Remaining authorization work

- Accepted: the nightly snapshot gets its own service-role-only function, no privileged branch inside the member RPC. The snapshot caller is intentionally unchanged until that RPC exists; changing it now would break the job.
- get_friend_leaderboard still needs identity from auth.uid(), real-viewer visibility and no passport return. nearby_golfers needs the ruled identity, no all option, 50 km ceiling and rounded-distance/no-coordinate return. Live definitions have not been recovered in this turn; no guessed replacement is sent.
- Ben's reported drops, revoked privileges, unscheduled jobs and zero redaction count are accepted as his status update, not rerun or independently verified here.

## How long: what can and cannot be dated

- Saved block_user migration: 5 February 2026, 07:55:49; it already references conversation_participants.
- Saved actor-identity changes still reference conversation_participants on 26 June 2026, 14:08:30.
- Saved messaging code references conversation_members on 11 July 2026, 15:13:59; a 2 September migration writes its last_read_message_id.
- No saved migration matches the rename of conversation_participants or drop of message_read_receipts. These are historical source timestamps, not proof of the deployed rename date or continuous outage. The live migration ledger is needed. Do not state a duration or recommend a member notice from these bounds alone.

## Wider sweep — report only

The brief names eight distinct absent objects (although it says nine). No direct app or edge-function caller of any of the seven named functions was found by the complete literal-name search. Indirect database/policy/trigger/scheduled callers are not excluded by that result.

| Missing object | Named function(s) | Current app path / historical evidence | Classification |
|---|---|---|---|
| business_verification_events | request_business_verification, update_business_verification_status | Current verification sheet reads/writes business_verification_requests; admin uses verification edge functions. Old event table created 11 Dec 2025. | No direct caller found; rename vs removal unconfirmed. Live verification remains important; indirect writers need checking. |
| creator_pages | create_creator_page | Current business creation writes business_accounts. Old creator_pages dropped 16 Jan 2026. | Historical removal, not a demonstrated rename. |
| creator_members | create_creator_page | Same path; old creator_members dropped 16 Jan 2026. | Historical removal, not a demonstrated rename. |
| generate_creator_slug | create_creator_page | Old function explicitly dropped 16 Jan 2026. | Historical removal; surviving overload may be debris. |
| echo_rate_limits | cleanup_old_rate_limits | No direct caller. A 5 Feb 2026 migration drops then recreates echo_rate_limits. | Saved drop is NOT proof of final removal; live removal/rename unconfirmed. |
| game_thread_participants | is_thread_member | No direct caller. Historical policies name is_thread_member; table existed in Oct 2025. | Policy dependency can make it reachable indirectly; current policy state and removal date unconfirmed. |
| hub_conversation_members | is_hub_conversation_member | No direct caller; table created 6 Jan 2026. Current messaging uses conversation_members. | A similar current table does not prove a rename; live dependency/removal unconfirmed. |
| send_push_notification | send_user_ping | No direct caller; current push flow is separate. | Missing function, no confirmed replacement relationship. |

None of those functions or objects was changed.

## Checks and counts

- Before: 16,821 tests / 1,245 files / 0 failed (Brief 254).
- Added securityMessaging24Dec.test.tsx: 8 tests; no existing test altered.
- Focused command: bunx vitest run src/test/securityMessaging24Dec.test.tsx src/test/security24Dec.test.ts src/test/egMemberFriendsOnly.test.ts src/test/messages159.test.tsx --maxWorkers=2. Result: 61 tests / 4 files / 0 failed. Database guard: zero database requests or realtime connections.
- Local tests exercise direct block persistence in a stand-in store, failed insert messaging, independent cleanup, current unread-cache success/refusal, and passport omission. They do not prove a live database row survives archiving.
- Latest platform check: build OK after all source/test changes.
- Independent review: clean, 0 findings.
- Full suite: running in four sequential shards, each recorded by commit before the next. Expected delta +8 tests/+1 file: 16,829 / 1,246. Actual totals await completion; do not treat the expected count as a result.
- No signed-in browser journey or live block/read write was exercised. Live SQL was prohibited and no member test session was supplied.

## Holds

1. Live definitions with key-literal guard, column/constraint evidence and policy dependencies.
2. Exact rename/drop date from live migration history.
3. Database block persistence and read-state tests for Ben to run after safe rewrites.
4. Dedicated nightly RPC creation before snapshot caller change/deploy.
5. Full-suite completion and final reconciled count.
