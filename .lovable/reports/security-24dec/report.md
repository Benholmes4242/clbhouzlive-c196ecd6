# Security brief, 24 Dec 2026 — app findings and the two code changes

No function source is in this file. Nothing was run against the live database. Statements for Ben were pasted in chat.

## Item 1 — get_friend_leaderboard: every consumer

| Caller | Runs as | Passes | Reads friend_passport_id? |
|---|---|---|---|
| `src/lib/whs/api.ts:1068` `fetchFriendLeaderboard` (through `useFriendLeaderboard`) | signed-in member | the viewer's own id (`useCompareRecent.ts:40` viewerUserId, `ConversationSettingsSheet.tsx:444` user.id) | maps it into `FriendLeaderboardEntry` at `api.ts:1077`; no component, hook or rule reads the mapped field |
| `supabase/functions/generate-handicap-insights/index.ts:270` | was service role, now the member's own sign-in (changed this pass, deployed) | the verified session's id | no |
| `supabase/functions/snapshot-friend-leaderboard/index.ts:136` (nightly job) | service role, no member, `auth.uid()` is null | each `owner_user_id` from `whs_friend_matches` | no (reads is_self, friend_row_id, friend_connection_id, friend_handicap_index, last_round_played_at) |

- Nothing in the app uses `friend_passport_id` from this function. `friend_row_id` is already the key used for non-member friends, so no surrogate is needed.
- A plain "raise when auth.uid() is null" stops the nightly snapshot job. It needs a ruled service-role path (decision for Ben).
- The same identifier reaches the browser by two other routes, outside this function: `api.ts:946` selects `friend_passport_id` from `whs_friend_matches` directly, and `fetchFriendsActivity` maps it at `api.ts:612` and `:652` (types.ts:233, :370). Nothing displays it. A member's own number is shown to them only, as "England Golf ID" (`ManageScreen.tsx:410`).

## Item 2 — nearby_golfers
No caller anywhere: no app code, no edge function. The only mention is fixed sample data in `src/review-island/overrides.ts`. No admin surface passes 'all'. Choice: remove 'all' as a value altogether. Nothing reads latitude or longitude, so distance alone would serve; precision not changed.

## Item 3 — get_top100_friends_snapshot
One call site, `src/hooks/useTop100FriendsSnapshot.ts:28`, and that hook is mounted nowhere (only its types are imported, by `src/lib/top100DebugHelpers.ts`). No surface, signed-in or guest, calls the function.

## Item 4 — operator log detail (built, deployed)
`sync-whs-one/operator.ts`: `redactLongRuns` replaces any unbroken run of 20 or more letters, digits, `+ / _ =` with `[redacted]` before the 200-character cap. A mistyped member id is kept (its longest unbroken run is 12). A 32-character id typed without hyphens is redacted too.

## Item 5 — whs_connect_failed reason (built)
New `src/lib/whs/connectFailReason.ts`; all four events in `WhsConnectScreen.tsx` send `reason`: the server's code when it is one of nine listed codes, else `linked_elsewhere`, `unlisted_code`, `timeout`, `network` or `client_error`. Never a message, a number or an identifier. Needs publishing to reach members.

## Item 6 — thirteen retired functions
No app or edge-function code calls any of them; nine appear only in the generated types file. What code cannot show: triggers, scheduled jobs and other database functions that still name them (checks given to Ben).

## Item 7 — decrement_slots_if_available
One caller remains: `supabase/functions/approve-join/index.ts:170`, with the member's own token. The app never calls `approve-join`. Since the function was closed, a call to it adds the participant, then fails with "Slot update error" before the request is marked approved.

## Tests
New `src/test/security24Dec.test.ts` (25 checks). No existing test changed.

## Final verification — 24 Dec 2026

Command for each part: `bunx vitest run --shard=N/4 --maxWorkers=2` (JSON reporter).

| Part | Tests | Files | Failed | Sequential save commit |
|---|---:|---:|---:|---|
| 1 | 4,056 | 311 | 0 | 4ab6a45d2d |
| 2 | 4,103 | 311 | 0 | 80786a6e2d |
| 3 | 4,313 | 311 | 0 | 8bb5a98ca0 |
| 4 | 4,315 | 311 | 0 | b349d1d3af |
| Total | 16,787 | 1,244 | 0 | |

Before: 16,762 tests / 1,243 files / 0 failed (Brief 253). After: 16,787 / 1,244 / 0. The entire delta is the 25 new checks in security24Dec.test.ts. No existing test was deleted, renamed or rewritten.

Each part was committed before the next started. Those commits are available as Git objects but did not remain in the active history after the background task; their saved summaries have been recovered with git show, not rerun.

Final `oj typecheck -b --noEmit`: exit 0. Independent security code review: clean, 0 critical and 0 high. No browser check or real failed-connect analytics check; no successful operator request with a long input was exercised. No new security scan was requested or run.

## Still open

Items 1 and 2 require Ben's live function definitions before replacement statements can be prepared. The nightly snapshot service-only path, retiring approve-join, deleting the unused Top 100 friends hook and handling the other passport reads require Ben's decisions. Database redaction, secret rotation, function drops and privilege/dependency checks remain Ben's actions from the statements already pasted in chat. Publishing is required for the analytics change to reach members. No SQL or migration was run or written here.
