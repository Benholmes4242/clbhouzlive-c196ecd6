# Friends surfaces at zero, one and two-or-three: audit (16 Dec 2026)

Read-only. No code changed, no SQL run, nothing proposed. Behaviour is read from the code
as it stands; nothing was observed with a signed-in session (none is available on this backend).

## Limits of this audit
Bodies of these database functions are not in the repo, so what they return at each count is unconfirmed:
`get_friend_hybrid_snapshot`, `whs_imported_counts`, `get_my_handicap_friends_on_clbhouz`,
`get_friend_leaderboard_rank_deltas`, `get_friend_leaderboard_weekly_banner`, `get_friend_recent_rounds`,
`compute_friend_rivalries` (live version). `get_friend_leaderboard` is read from migration `20260612095604`;
the live version may differ.

## 1. Screens a member can reach today

### 1.1 Compare sheet, "Played most recently" list
`sections/compare/CompareSheet.tsx:371-411`, fed by `useCompareRecent.ts:34-45` (get_friend_leaderboard: whs_friends via whs_friend_matches, plus whs_friend_handicap_snapshots).
- Zero: the heading "PLAYED MOST RECENTLY" (`:371-375`) with no rows, then "Search anyone, or pick someone who played recently" (`:400-410`, en common.json:1987). A heading with nothing under it and a sentence pointing at an empty list. Does not throw.
- Loading and a failed read render exactly the same as zero: `useCompareRecent.ts:34` takes `data` only and ignores loading and error.
- One: heading plus one row (name, "when . course", shared rounds, index or "-"). "Most recently" over a list of one.
- Two or three: reads normally (cap is six).
- The row's context line is joined with a literal " . " (`useCompareRecent.ts:71`).
- This list was already members-only before the delete (`:39`), so the delete did not shrink it.

### 1.2 Message thread settings, the other person's index
`pages/messaging-v2/ConversationSettingsSheet.tsx:444-449, 603`. Prints "Index 12.3" only when that person is in the viewer's friends list; otherwise the line is absent. Zero: no line. No break at any count. The index of the same person shows or hides depending on England Golf friendship alone.

### 1.3 Manage handicap, "Your record"
`connect/ManageScreen.tsx:377`, from `whs_imported_counts` (`useImportedCounts.ts:26-45`).
- Prints the number as returned: "0" at zero, "1" under the plural label "Friends" at one.
- If the function counts whs_friends rows, a member with dozens of England Golf friends now reads 0 to 3 beside their Rounds and Courses totals, with nothing saying it means friends on clbhouz. Unconfirmed: body not in repo.
- A member with zero rounds gets "--" in all three and the read repeats every 2.5s without end (`useImportedCounts.ts:23, 39`).

### 1.4 First sign-in final screen, "golf friends are already here"
`features/onboarding/WelcomeFirstLook.tsx:27, 35, 50`, from `get_my_handicap_friends_on_clbhouz`.
- Zero or failed read: the block is absent. Hides cleanly.
- One: "1 golf friend is already here" with a "Follow all" button for one person.
- Two or three: reads normally.

### 1.5 Tapping another member's handicap figure on their profile
`pages/ProfilePageV2.tsx:1226` to `friend-sheet/useMemberTapResolver.ts:120-165`. Reads `get_friend_hybrid_snapshot`, then opens Compare or a message draft. Does not depend on the friends count in client code. A failed read makes the tap do nothing, silently (`:134-137`).

## 2. Built but unreachable (no screen opens them; tests keep them alive)

- Friend sheet: `friend-sheet/FriendSheet.tsx`. Mounted by the provider in `App.tsx:89`, but `openHybridSheet` is taken at `ProfilePageV2.tsx:173` and never called anywhere. It is the only client reader of friend_rivalry (`FriendSheet.tsx:84`). If it were opened today: rivalries come back empty (`api.ts:966`), so it shows either a large duel count with no last-duel line (last duel is read from the rivalry row, `deriveSheetState.ts:50-62`) or "No duels yet", and the footer still offers "See rivalry" (`FriendSheet.tsx:413`).
- Circle leaderboard: `friends-leaderboard-v2/FullLeaderboardSheet.tsx`, `CircleRow.tsx`, `LeaderboardRow.tsx`, `buildLeaderboardCohorts.ts`. Imported by nothing. If mounted at zero: "Your circle", "1 active", "ALL ACTIVE · 1" and the member ranked first of one (`FullLeaderboardSheet.tsx:88-92, 139`; self is always active, `buildLeaderboardCohorts.ts:44`).
- Friends' rounds: `recently-played/RecentlyPlayedFeed.tsx`, `FriendsRoundsSheet.tsx`, `FriendRoundRow.tsx`. Imported by nothing. If mounted at zero: kicker, heading and one empty sentence (`RecentlyPlayedFeed.tsx:111-116`).
- Hooks with no caller: `useFriendWindowRankings`, `useFriendCourseBests`, `useFriendFeaturedRound`, `useFriendLeaderboardRankDeltas`, `useFriendLeaderboardWeeklyBanner`, `useFriendRecentRounds`, `useUserRivalOverrides`, `useSentInvites` (`lib/whs/hooks.ts:170-470`). The rank-delta and weekly-banner pair are the only client path to whs_friend_leaderboard_snapshots.
- Launch sheet card "Rivalries: Head-to-head with friends from your scorecard" (`gam/launch/LaunchSheet.tsx:115-118`); `LaunchSheetMount` is imported by nothing.
- Invite path (`create-whs-invite`, `callCreateInvite`): reachable only from the three unreachable surfaces above.

## 3. The friend sentence in whs_ai_insights

- No screen reads it. In `src` the only mentions are the type (`lib/whs/insights/types.ts:33`) and the generated database types. Nothing in the app calls `generate-handicap-insights` either. So blanking it changed nothing a member can see, and no screen assumes it is non-empty.
- The writer tolerates empty: only the scoring profile is required (`generate-handicap-insights/index.ts:337-339`); the cached path falls back to '' (`:781`).
- Zero friends: no friend context (`:593-598`), the prompt asks for an empty string (`:695-696`). Nothing enforces it: whatever text the model returns is stored (`:337, 396`).
- One friend: the "closest rival" framing fires if that one friend is up to 1.0 better (`:607-626`): a rival chosen from a field of one. The hot-streak framing needs a handicap snapshot at least 30 days old for that friend.
- The "nudge" framing needs three friends active in the last seven days (`:654`): out of reach for most members now.

## 4. Jobs behind the screens

- Nightly rank job, `snapshot-friend-leaderboard/index.ts`. Candidates are members with at least one friend row (`:113-121`), so zero-friend members are skipped. A member with one friend gets one stored row: that friend at rank 1 of 1 (self is excluded, `:64, 73-80`). The table is empty now and refills on the next run with these. No reachable screen reads it.
- friend_rivalry stays empty. The only caller of `compute_friend_rivalries` is `friend-content-recompute/index.ts:135`, and it only runs for members who already have the poster in a rivalry row or a featured round (`:98-127`). With the table empty, the rivalry half has nothing to start from.
- Consequences in `gam-evaluator/index.ts:2998-3003`: with no rivalry row the loop skips, so no shared-round result is recorded, the five-in-a-row badge (`:3072-3077`) cannot be earned, and the "rival played" notification (`:3091`, rendered at `activity-v2/components/ledgerKinds.tsx:270`) is no longer sent to anyone. Silent; nothing throws.

## 5. Direct answers
- Throws: none found.
- Empty container with a heading: Compare's "Played most recently" (1.1).
- Hides itself: first sign-in friends block (1.4), thread index line (1.2).
- Makes no sense with one: nightly rank of 1 of 1 (stored, not shown); closest-rival sentence from one friend (stored, not shown); "Follow all" for one (1.4); "1" over "Friends" (1.3).
- Ranks against an empty set: nothing reachable. The circle leaderboard that would rank a member first of one is unmounted.
- Not covered: Explore's circle shelf, the Friends scope on leaderboards and the profile friends count read clbhouz's own friendships, not the five stores, so the delete did not touch them.
