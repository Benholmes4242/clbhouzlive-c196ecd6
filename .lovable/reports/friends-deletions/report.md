# Unreachable friends surfaces: deletions (16 Dec 2026)

No SQL run. Cut-off for the 90-day check: 17 Sep 2026.

## 1. The check, surface by surface

| Surface | Last connection removed | Inside 90 days? | Action |
|---|---|---|---|
| FriendSheet | 7 Aug 2026, `9b415cbcd8` (profile tap 5 Aug, `d7112d82b6`) | No | Deleted |
| Rank movement and weekly banner hooks | 10 Sep 2026, `b2f6dde7b7` | No | Deleted |
| Circle leaderboard group | 24 Sep 2026, `c6a53881c4` (parent file deleted 16 Oct, `2639f1aaa0`) | **Yes** | Held, then deleted on Ben's answer |
| Friends' rounds (feed, sheet, row) | 23 Sep 2026, `7526aebc54` | **Yes** | Held, then deleted on Ben's answer |
| `create-whs-invite` | 11 Dec 2026, `5b1e18d3da` (Brief 163) | **Yes** | Held, then deleted on Ben's answer |

The two September commits are titled "Changes" and carry no reason. All three were reported and held;
Ben released all three on the "Held deletions" card (16 Dec 2026).

## 2. What was deleted
1. `friend-sheet/FriendSheet.tsx`; `FriendSheetProvider.tsx` (its only job was to mount the sheet), its
   wrapper in `src/App.tsx`, and the import and dead `openHybridSheet` line in `ProfilePageV2.tsx`.
2. `friends-leaderboard-v2/FullLeaderboardSheet.tsx`, `CircleRow.tsx`, `LeaderboardRow.tsx`;
   `lib/whs/utils/buildLeaderboardCohorts.ts`.
3. `recently-played/RecentlyPlayedFeed.tsx`, `FriendsRoundsSheet.tsx`, `FriendRoundRow.tsx`.
   (`explore-tab-new/FriendRoundRow.tsx` is a different, live row and is untouched.)
4. `useFriendLeaderboardRankDeltas`, `useFriendLeaderboardWeeklyBanner`, their types, and the cache
   refreshes for their two keys (`invalidateHandicapPrivacyCaches.ts`, `useFriendship.ts`, `useFriendActions.ts`).
5. `supabase/functions/create-whs-invite`, removed from the repo and from the live backend. With it:
   `callCreateInvite` in `lib/whs/api.ts`, and the invite branch of `useMemberTapResolver.ts`
   (the `whsOnlyEntry` argument and the `'invite'` outcome). Nothing passed that argument.

Left in place, now with no importer in the app (not named; say if they should go):
- `friend-sheet/parts/`: `HeadToHeadCard`, `LatestPostCard`, `SheetActionFooter`, `UnsyncedPitchCard`,
  `_shared/deriveH2H`; and `SheetHeader`, `TheirFormSection`, `_shared/Eyebrow`, which existing checks
  still render (`canonicalSharedHeads`, `removeBadges1`).
- `friends-leaderboard-v2/useCircleClubs.ts` (an existing check in `brief173` exercises it) and `sections/SeeAllRow.tsx`.
- `useFriendRivalries` / `fetchFriendRivalries`, and the leaderboard and friends'-rounds readers in `lib/whs/api.ts`
  that existing checks exercise. `fetchFriendLeaderboard` is still used by the Compare list.
- `CreateInviteResponse` in `lib/whs/types.ts`, `deriveSheetStateFromWhsEntry`, and `fetchSentInvites`.
- Twelve check files still replace `FriendSheetProvider` with a stand-in. Inert; not edited.
- Two comments in `snapshot-friend-leaderboard/index.ts` name the deleted cohorts file.

Still used and untouched: `useMemberTapResolver.ts` (profile handicap tap, Compare routes),
`_shared/deriveSheetState.ts`, `_shared/formatName.ts`, `_shared/tokens.ts`.

## 3. Nightly snapshot job
- Statement for Ben: `sql/02-unschedule-snapshot-job.sql`. It looks first, unschedules
  `snapshot-friend-leaderboard-daily`, fails loudly if the job count is not what it expects, and names the undo.
- Not changed: the `snapshot-friend-leaderboard` function itself, and its row in the admin Health job names
  (`health/jobNames.ts:58`). Two existing checks read the function's source.
- The table is untouched. References found in the repo:
  - writer: `snapshot-friend-leaderboard/index.ts:147` and `:177`;
  - readers: `get_friend_leaderboard_rank_deltas` and `get_friend_leaderboard_weekly_banner`, database
    functions whose only callers were the two deleted hooks. Their bodies are not in the repo.
  - nothing else in `src` or `supabase/functions`.
- What the database itself holds (views, functions, triggers, foreign keys, access rules, jobs) cannot be
  read from the repo: `sql/01-read-only-references.sql` lists it, names only.

## 4. friend_rivalry after the deletion
Readers left:
- `friend-content-recompute/index.ts:110` and `:120`: reads it to find whom to refresh.
- `gam-evaluator/index.ts:3000` and `:3044`: reads it to record a shared round, award the badge and send "rival played".
- `get_rival_crowns` (migration `20260530113717:44`): no caller in the app.
- `fetchFriendRivalries` in `lib/whs/api.ts`: no caller in the app now.
- No screen reads it.

Writers:
- `compute_friend_rivalries`, called only from `friend-content-recompute/index.ts:135`: creates and replaces rows.
- `gam-evaluator/index.ts:3035` and `:3061`: updates existing rows only, never creates one.
- Rival overrides and dismissals (`api.ts:1059-1140`) lead to a recompute; no caller in the app.

So yes: `friend-content-recompute` now writes rivalry rows that no screen shows. Its other half,
`compute_friend_featured_round`, writes `friend_featured_round`; whether any screen still reads that
store was not part of this pass.

## 5. create-whs-invite: England Golf route only
Stated from the code, not assumed:
- It did one thing: insert a row into `whs_invites` for one England Golf friend and return a link.
- Its only callers were `callCreateInvite`, used by the friend sheet, the friends' rounds feed and the tap
  resolver's invite branch. All are gone.
- The clbhouz invite system is separate code and separate stores: `send-member-invite`, `invite-request`,
  `invite-optout`, `admin-invite-manage`, `send-business-invite`; tables `member_invites`,
  `member_invite_sends`, `generic_invite_codes`, `generic_invite_sends`, `invite_link_joins`,
  `invite_email_optouts`. None imports, calls or reads anything of `create-whs-invite` or `whs_invites`.
  `InviteFriendsSheet` still uses `shareInvite` from `lib/whs/share.ts`, which is untouched.
  `brief163.test.tsx` passes unchanged.
- `whs_invites` and its rows are not touched. R7 in `sql/01-read-only-references.sql` counts them.
- Existing behaviour, unchanged, to know about: `delete-whs-data/index.ts:69` and
  `delete-account/index.ts:516` delete a member's own `whs_invites` rows (as inviter) when they
  disconnect or delete their account. If those rows are join-attribution records to keep, that needs a ruling.

## 6. Still open
- The five-in-a-row rival badge stays unobtainable; filling `friend_rivalry` from scratch still waits on
  the definitions (`../friends-at-zero/sql/01-function-definitions.sql`, D1 and D3).
- Dependents of `friend_rivalry` and of shared-round results: `../friends-at-zero/diagnostics.md` section 3.
  That list stands, minus the friend sheet's head-to-head card, which no longer exists.

---

# Five follow-up items (16 Dec 2026, second note)

## F1. Friends figure removed from "Your record"
- `connect/ManageScreen.tsx`: the block now shows Rounds and Courses only.
- `whs_imported_counts` is untouched. Its one caller in the repo is `useImportedCounts.ts:26`, used by:
  - `ManageScreen.tsx:89`: Rounds, Courses, and "See all {rounds}";
  - `WelcomeAboardScreen.tsx:97`: rounds and courses on the connected screen;
  - `WelcomeFirstLook.tsx:26`: first sign-in's first look.
  After this change no screen reads its `friends` value. No edge function calls it.
  Database-side callers cannot be read from the repo.

## F2. Recompute path
- `sql/03-drop-recompute-trigger.sql`: looks first (its output is the undo), drops
  `trg_notify_friend_content_recompute` on `public.whs_scores`, fails loudly on anything unexpected.
  No function is dropped.
- Callers found in the repo:
  | Function | Called from |
  |---|---|
  | `notify_friend_content_recompute` | the trigger only. `gam-evaluator/index.ts:533` mentions it in a comment. No migration in the repo defines it or the trigger. |
  | `compute_friend_rivalries` | `friend-content-recompute/index.ts:135` only |
  | `compute_friend_featured_round` | `friend-content-recompute/index.ts:132` only |
  | `find_users_featuring_poster` | `friend-content-recompute/index.ts:101` only |
  The rival override and dismiss paths in `lib/whs/api.ts` have no caller in the app; whether the database
  functions behind them call `compute_friend_rivalries` is P1 in `sql/04-read-only-before-drops.sql`.
- Not done, deliberately: the `friend-content-recompute` edge function is still deployed. Removing it
  before the trigger is dropped would leave every score write calling a missing function. Once the
  trigger is gone it has no caller at all.

## F3. The six rival_sweep_5 holders
- Deactivating did not delete anything: nothing in the repo removes a `gam_user_badges` row when its
  catalogue row goes inactive. `is_active` is read in two places only, both deciding what can be
  *awarded* (`gam-evaluator/index.ts:1543`, `:1640`).
- It also hid nothing, because no screen shows individual badges to anyone: badges came off the profile
  hero, Activity and notification settings under REMOVE_BADGES_1, and the Trophy Room is retired.
- The one place a badge figure exists is "Badges earned" in `AchievementsPane.tsx:86`. It counts
  `gam_user_badges` rows with no catalogue join and no active filter, so the six still count there.
  But no tab or link in `ProfilePageV2.tsx` selects its `achievements` case (`:1037`), so it does not
  appear to be reachable. Not confirmed in the running app (no signed-in session).
- So the six have not lost anything since deactivation, and there is currently nowhere to show it.
  Showing it needs a decision on where.

## F4. Rival overrides
Needs the live rows: P2 in `sql/04-read-only-before-drops.sql` returns, of the overrides held, how many
point at a friend row that is gone, a rival account that is gone, a rival who is no longer in that
member's friends, or nothing at all.

## F5. Dropping the three columns: NOT confirmed, held
- The confirmation fails on the repo alone: `refresh_discover_feats` (migration `20260726135559:82-93`)
  reads `friend_thumbnail_url` from `whs_friend_matches` and returns it as `holder_avatar`. That is a
  third database object beyond the view and `get_friend_leaderboard`. The live version may differ.
- The view's definition is not in the repo at all (no migration creates `whs_friend_matches`), and the
  repo copy of `get_friend_leaderboard` may not be the live one. A rewrite written blind could change
  what the view returns, so none is written yet.
- P3 to P6 in `sql/04-read-only-before-drops.sql` list every function, view, index, constraint and access
  rule naming the three columns, what depends on the view, its options, owner and grants, and return the
  definitions to start from (key-literal guard applied). With that output the rewrite and the column-drop
  statement follow.
- App and edge functions: nothing reads any of the three. `lib/whs/api.ts` sets `friend_thumbnail_url: null`
  on four outgoing shapes and never reads it; `upsertFriends` writes none of them; two existing checks pin that.

---

# Check totals (whole suite, four quarters, each saved in its own commit)

Command: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`

| Quarter | Checks | Failing | Files |
|---|---|---|---|
| 1 | 3,528 | 0 | 293 |
| 2 | 3,632 | 0 | 293 |
| 3 | 3,741 | 0 | 293 |
| 4 | 3,876 | 0 | 290 |
| **Total** | **14,777** | **0** | **1,169** |

Baseline (Compare empty state): 14,779 / 1,169. Difference: -2 checks, 0 files. By name, both in
`src/test/proLabelCoverage.test.ts`, removed because the files they pointed at were deleted:
- "PRO member-name coverage wired: …/friends-leaderboard-v2/LeaderboardRow.tsx"
- "PRO member-name coverage wired: …/recently-played/FriendRoundRow.tsx"
  Each asserted the listed file renders the PRO label beside a member name.

Rewritten, count unchanged: `egMemberFriendsOnly.test.ts` "no screen or reader reads the stored link"
no longer opens the deleted `FriendSheet.tsx`; it still asserts `api.ts` never reads `friend_thumbnail_url`.

No check added. Removing the Friends figure from "Your record" changed no check.
Full list: `reconciliation.json`.

---

# Four things (16 Dec 2026, third note)

## G1. Feat holder photo: correction, no blank avatars expected
- My F5 line was wrong. In the project's copy of `refresh_discover_feats` (`20260726135559`) the photo is
  `up.profile_photo_url AS friend_thumbnail_url` (line 41), i.e. the clbhouz profile photo. The inner
  lookup on `whs_friend_matches` (lines 82-88) fetches `friend_name` and `friend_thumbnail_url` and
  neither is used. So the nulling at 09:00 cannot blank a feat avatar, if the live function matches.
- F1 and F2 in `sql/05-read-only-feats-and-invites.sql` confirm the live function and the stored feats.
- The function still names the column, so it still blocks the column drop. That is a database change
  (Ben runs it), no app change; the rewrite follows P6.
- Other photo sources checked: `get_friend_leaderboard` returns both; the app ignores the England Golf one
  (`api.ts` sets it null; `useCompareRecent.ts:72` reads `friend_profile_photo_url`). `refresh_hero_stories`
  passes `holder_avatar` through from the feats cache. No app file reads `holder_avatar` directly.

## G2. Invites on disconnect: HELD, the ruling does not fit the table as typed
- `whs_invites.invitee_passport_id` and `invitee_name` are required (not nullable) in the generated types,
  so they cannot be emptied. `inviter_connection_id` is also required, and disconnecting deletes that
  connection a few lines later; the table's definition and its link rule are not in the project.
- `delete-whs-data/index.ts:70` also deletes `whs_invite_completions` rows for inviter or invitee, which
  hold `invitee_passport_id` too. Not covered by the ruling.
- Nothing changed in `delete-whs-data` or `delete-account`. I1 and I2 in the same file return what is needed.

## G3. Badge display for the six rival_sweep_5 holders: OPEN
Parked by Ben until the badge surface itself is looked at. Not resolved.

---

# Two corrections and a stop (16 Dec 2026, fourth note)

## H1. Feat holder photo: confirmed, no change
- No app change and no database change today. F1 and F2 are no longer needed.
- For the record: `refresh_discover_feats` aliases `up.profile_photo_url AS friend_thumbnail_url`
  (`20260726135559:41`). The value is the clbhouz profile photo; only the alias carries the England Golf
  column's name, which is why it reads like an England Golf photo when it is not.
- To do with the column drop, not before: rename that alias to an honest name (for example
  `holder_photo_url`) in the same statement that removes the unused `whs_friend_matches` lookup
  (lines 82-88), and check every reader of the alias first.

## H2. Invites on disconnect: ruling WITHDRAWN
- `delete-whs-data/index.ts:69`, `delete-account/index.ts:516` and `whs_invite_completions` stay exactly
  as they are. Nothing was changed in either function at any point.
- I1 and I2 are not needed. G2 above is closed, not held.
- `sql/05-read-only-feats-and-invites.sql` is superseded in full; kept for the record, nothing in it need run.

## H3. Column drop: PARKED, not cancelled
- `friend_gender`, `friend_thumbnail_url` and `friend_privacy_mode`: null on every row, nothing writes
  them, inert. The drop moves to the credential and schema hardening pass.
- P3 to P6 in `sql/04-read-only-before-drops.sql` are held with it and need not run today.
- Carried into that pass: P3-P6, the `refresh_discover_feats` alias rename (H1), and the
  `whs_friend_matches` rewrite, whose definition is not in the project.

## H4. Wanted today: the trigger drop only
- Waiting on P1 (callers of the recompute) from `sql/04-read-only-before-drops.sql`.
- Then `sql/03-drop-recompute-trigger.sql`, unchanged. Ben runs it.

## Still open, unchanged
- `sql/02-unschedule-snapshot-job.sql` (Ben runs it).
- Function definitions D1-D5 (`friends-at-zero/sql/01-function-definitions.sql`).
- G3, badge display for the six `rival_sweep_5` holders.

No app code changed in this note. Suite stands at 14,777 / 1,169, 0 failing.
