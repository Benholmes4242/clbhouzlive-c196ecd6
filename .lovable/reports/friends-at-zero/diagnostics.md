# Friends surfaces: three diagnostics and one fix (16 Dec 2026)

No SQL run. No function body appears in this file.

## 1. The seven function definitions: held for Ben

The definitions are not in the repo, and the standing rule is that Ben runs every statement.
`sql/01-function-definitions.sql` is the guarded, read-only statement: any definition matching
`eyJ[A-Za-z0-9_-]{10,}` comes back as `WITHHELD - CONTAINS A KEY LITERAL`. It also covers four
more functions needed for section 3, the `whs_friend_matches` view, and three small counts.

What the Friends figure on Manage handicap counts is **not answered yet**. What the repo shows:
- `connect/ManageScreen.tsx:377` prints `counts.friends` from `whs_imported_counts(p_connection_id)`.
- `useImportedCounts.ts:11-13` records that the function runs with the caller's rights so that
  access rules on `whs_scores` and `whs_friends` still apply. That points to a count of
  `whs_friends` rows for the connection, which after the delete means England Golf friends who
  are connected clbhouz members. It is a comment, not the definition; the statement settles it.

## 2. Unreachable surfaces: all five were live and later disconnected

None was "never connected". Dates are commit dates (UTC).

| Surface | First connected | Last connection removed | What replaced it |
|---|---|---|---|
| FriendSheet | 19 May 2026 (`ebcea96d05`) | **7 Aug 2026, `9b415cbcd8`**: the last opener, in the friends' rounds feed, switched to the tap resolver. The profile handicap tap had gone on 5 Aug (`d7112d82b6`). | Compare sheet, or a message draft |
| Circle leaderboard group (`FullLeaderboardSheet`, `CircleRow`, `LeaderboardRow`, cohorts) | 22 May 2026 (`589a47da19`) | **24 Sep 2026, `c6a53881c4`**: the Circle section came off the handicap page. Its file was deleted on 16 Oct (`2639f1aaa0`), leaving the sheet with no importer. | Nothing |
| RecentlyPlayedFeed | 2 May 2026 (`5e74086f1f`) | **23 Sep 2026, `7526aebc54`**: removed from the handicap page | Nothing |
| FriendsRoundsSheet | 10 Sep 2026 (`3526679f69`), only ever inside RecentlyPlayedFeed | Went with its parent on **23 Sep 2026, `7526aebc54`**. Reachable for 13 days. | Nothing |
| Rank movement and weekly banner hooks | 21 May 2026 (`88d3694f3d`) | **10 Sep 2026, `b2f6dde7b7`**: last caller (the Circle section) stopped using them, two weeks before that section itself came off the page | Nothing |
| `create-whs-invite` | 1 May 2026 (`259cd18f7f`, client call) | **11 Dec 2026, `5b1e18d3da`** (Brief 163): the last reachable callers, the connected invite state and the invite card, were removed. | Brief 163 member invites |

Notes:
- The friend sheet has therefore been unreachable for four months, the leaderboard and friends'
  rounds for under three, and the England Golf invite for five days.
- `create-whs-invite` still has three callers in code (`FriendSheet.tsx:133`,
  `useMemberTapResolver.ts:84`, `RecentlyPlayedFeed.tsx:62`). Two sit in unreachable screens; the
  resolver's invite branch needs a non-member entry that no caller passes any more.
- Tests still cover the leaderboard group and the friends' rounds feed, which is why they compile and pass.

## 3. friend_rivalry

### The reading is confirmed, with one gap
- Only caller of `compute_friend_rivalries` in the repo: `friend-content-recompute/index.ts:135`.
- It runs only for members found by three lookups (`:98-127`): members featuring the poster's round
  (`find_users_featuring_poster`), and members with the poster in a rivalry row by member id or by
  friend row. With `friend_rivalry` empty the last two find nobody.
- The gap: the first lookup. If `friend_featured_round` holds rows, a member featuring the poster's
  round still gets `compute_friend_rivalries` called. So "cannot refill" holds only if
  `friend_featured_round` is empty too, or its lookup finds nobody. D3 in the statement counts it.
- Even then nothing new can enter `friend_featured_round` either: its only caller is the same job
  (`:132`), with the same starting set.
- How the table was first filled is not in the repo: no migration, no function and no schedule
  seeds either store. It was most likely a one-off run by hand.

### What it would take to fill from scratch
1. Something has to call `compute_friend_rivalries` (and `compute_friend_featured_round`) for a
   member without needing an existing row: once for every connected member, then again when a
   member's friends list changes (after a sync) and when a friend connects.
2. Whether that call alone is enough depends on the function's body, which is not in the repo:
   if it picks rivals from the member's current friends it works; if it only refreshes existing
   rows it does not, and the function needs changing too. D1 returns it.
3. The stored shared-round history starts empty either way. `gam-evaluator` appends to it one
   round at a time (`:3028-3040`), so past shared rounds would need a backfill, or the record
   starts from the day the row is created.
4. With an average under three friends per member, most members would get one rival or none.

### Everything that depends on friend_rivalry (all currently dead)
| What | Where | State |
|---|---|---|
| Five-in-a-row rival badge (`rival_sweep_5`) | `gam-evaluator/index.ts:3068-3075` | Unobtainable |
| "Rival played" notification, in-app and push | sent `gam-evaluator/index.ts:3090`; rendered `activity-v2/components/ledgerKinds.tsx:270`; tap targets `activityLinks.ts:167`, `_shared/notifRoute.ts:107` | Never sent |
| Stored per-rival results (win/loss by stableford and gross, 90-day count) | `gam-evaluator/index.ts:3009-3066` | Not recorded |
| Friend sheet head-to-head card and streak | `FriendSheet.tsx:84`, `parts/HeadToHeadCard.tsx` | Unreachable anyway |
| Rival crowns (`get_rival_crowns`) | migration `20260530113717` | No caller in the app |
| Rival overrides and dismissals | `lib/whs/api.ts:1059-1140`, hooks `:284-345` | No caller in the app |

Whether `rival_sweep_5` is in the badge catalogue, and whether anyone holds it, is D5.

### What does NOT depend on it (still works)
Shared rounds are computed live from each member's own rounds (`detect_shared_rounds`,
`count_shared_rounds_batch`; migration `20260803112511` reads `whs_connections` and `whs_scores` only):
- Compare sheet records, course by course, and the shared-round count on each row.
- The head-to-head row on a profile (`HeadToHeadEntryRow.tsx:32`).
- Messaging: the shared-ground strip, thread settings summary and inbox starters.
The weekly digest's rival line reads `user_rivals`, a different store (`gam-weekly-digest/index.ts:268-271`).

## 4. Fix: Compare sheet at zero friends
- `useCompareRecent.ts`: the list now carries a state: loading, failed, empty or ready. Rows
  already read stay on screen through a failed refresh.
- `CompareSheet.tsx`: "PLAYED MOST RECENTLY" shows only over a list that exists.
  - Empty: "Find any golfer by name to see how you compare."
  - Failed: "Couldn't load your recent players. You can still search by name." with "Try again".
  - Loading: neither the heading nor the empty line.
- The old sentence is no longer shown. Its stored key `handicap.compare.prompt` is left in the
  locale files, unused.
- Shape note: the hook still returns an array (the state rides on it) because an existing check
  replaces the hook with a plain array, and no existing check was to be edited.
- New checks: `src/test/compareRecentStates.test.tsx` (9).
- Not seen in the running app: no signed-in session is available on this backend.
