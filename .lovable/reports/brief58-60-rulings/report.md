# Briefs 58–60 — final rulings closeout

Status: **CLOSED — Ruling 19 four sequential shards passed: 11,133 tests / 991 files, zero failures.** The historical shard-1 mock failure is resolved by Ben’s approved fixture-only edit; focused checks passed 188 tests / 15 files. Screenshots are Ben-owned. Phone captures and real push receipt are unverified and do not block closeout.

## Historical shard-1 stop — now resolved
`src/test/ep52SheetsCropperCoach.test.tsx:82:89` — `EP5.2 coach search states > shows the error line on failure`:

```text
AssertionError: expected null not to be null
```

Failing assertion: `await waitFor(() => expect(document.querySelector('[data-coach-search-error]')).not.toBeNull())`.
Its seeded error at line 80 is still returned from the old `from()` mock. Line 12's RPC mock always returns `{ data: null, error: null }`, so `search_coaches` produces a successful empty result and the page renders `data-coach-search-empty`, not the error element. At the original stop this was an untouched test outside the explicitly approved list; Ben has now authorized its fixture-only correction. No assertion should be removed or weakened.

Change subsequently approved and applied: route **only** `rpc('search_coaches')` to the existing `s.search` promise, leaving other RPCs returning `{ data: null, error: null }`. The existing pending/empty/error fixtures and all assertions remain unchanged. No source change is proposed; source already uses server errors correctly. Ben’s subsequent approval explicitly covers this handoff; the final focused run below confirms all three states without changing assertions.

## Applied rulings
- Brief 58: four inbox expectations now end in "on gross". The accepted reminders assertions, stable zoom reset, separate/re-exported counting helper and functions-local push rule remain.
- An unknown record category drops its label. The three fallback bodies are exactly "{taker} took your {course} record.", "Someone took your {course} record.", and "Someone took your course record." Known category copy remains unchanged.
- Rival played: fixed title "🎯 Your rival just played"; full name/course move to the body. Name-only and no-name fallbacks are tested.
- process-push-queue applies the 28-character guard immediately before each provider send. Long original titles open the body; existing body follows, with sentence punctuation. Short titles/body pass through unchanged. No queue or notifications title/body is updated. Existing sent/error bookkeeping, routing, badge count, idempotency, muted-type handling and authorization are unchanged.
- The guard recognises actual stored types `review_response` and `business_member_added`, their route aliases, comments and Top Ten comments/replies. Ordinary `comments_v2_notify` replies are stored as `comment` with `parent_comment_id`; they receive "💬 New reply" rather than "💬 New comment".
- Global-list count readers are untouched, as ruling 9 supersedes Brief 58 §6.3's switch instruction. No MediaPreviewViewer changes: Ben owns the phone pinch check.
- Brief 59: only the approved redundant Add-a-club click was deleted from ep3. Additional mode passes through the existing store/host/search and uses "Add this club?" / "Add club". Default home confirmation and mutation ownership are preserved. `pendingName` remains home-only at the editor entrypoint. All six locale coach words and the search fallback are "Golf coach"; academy stays "Golf academy".
- Brief 60: cb116 seeds `search_coaches` and replaces only the three approved direct-table filter assertions. The Brief 59 coach test's two results now come through that RPC. The already removed stale import, English-only empty-state key and optional contract fields are accepted and unchanged.

## Deploy confirmations
The deployment tool returned **Successfully deployed edge functions: process-push-queue, gam-notifications-dispatcher**.
- process-push-queue submitted source SHA-256: `5a959e509f45e4b963a8930ec522b066d942f434f90ba83d6649c62ebad7e0aa`.
- gam-notifications-dispatcher submitted source SHA-256: `4c6ad54cd4b286834d3bde5034c21b34ffae0a35bca014d66b398cd92e5a0449`.
This confirms deployment, not receipt of a live native push. No real queue was drained for testing. Existing queue-secret gate is unchanged; external secret configuration was not independently verified. The five original Brief 58 deployment confirmations remain in its report.

## Unchanged Top 100 count audit (ruling 9)
No SQL was run or written. This is a reader/repository-definition audit, **not a live database-definition verification**. Ben's manually applied server definitions may be newer than stored migration files. `_played_course_pairs` has no checked-in definition or direct client consumer; do not silently infer that an RPC uses it.

| Reader / surface | Label shown today | RPC / column | Played-set evidence |
| --- | --- | --- | --- |
| Friends snapshot (`useTop100FriendsSnapshot`) | No current rendered label: the hook has no active UI caller; retained types/debug helpers are not screens | `get_top100_friends_snapshot(target_user_id)` → `me/friends.total_top100_played` | Stored latest definition `20251202213037…` joins `user_course_activity` to course memberships. That is the activity-source path (ticks/reviews/tracked rounds per the ruling), **not WHS-only**. Current live underlying view not verified. Stored January 2026 view remains ratings-only, so the live tick/round coverage must not be claimed from that obsolete file. |
| Fast climbers (`useFastClimbers`) | No current rendered label: no active UI caller | `get_fast_climbers(days_param, limit_param)` → `total_top100_played`; `courses_logged_recently` is a separate recent figure | Stored latest definition `20260113113951…` counts `course_ratings` joined to memberships for both recent and all-time figures. **Ratings-only in that stored definition**, neither `_played_course_pairs` nor WHS-only; any later manual replacement is unverified. |
| Friends progress (`useFriendsTop100Progress`) | No current rendered label: no active UI caller | Direct `user_course_activity(user_id, course_id)`; selected-list `courses_played_in_list`, all-active-list `total_top100_played` | Client explicitly reads activity and active memberships and distincts the all-list total. **Activity-source path, not WHS-only**. Actual live view's tick/round coverage is unverified. |
| Profile Courses global standing | "You have played {n} of the World Top 100 — …" | `useTop100ProgressForUser.total_played_top100` ← `user_top100_progress_view.courses_played_in_list` for `list_slug = global`; max-list fallback if global absent | The repository's explicit applied-definition record `docs/sql/2026-10-22-top100-progress-view-played.sql` says Ben ran a **rating OR WHS-played-course** union. It is neither ticks-inclusive activity nor WHS-only. The older July migration is ratings-only; the October applied record supersedes it. No later definition verified. |
| Achievement tiers / global tier helpers | Tier names and `{threshold} Club`, plus `GB&I Top 100`, `Europe Top 100`, `USA Top 100`, `Global Top 100` for list completions; labels come from existing achievement configuration | `useProfileAchievements` prefers `totalTop100Played`, then `total_played_top100`, both from the same global view row; per-list completions read each list's `played` | Same **rating OR WHS** documented view source as global standing; no new all-list derivation. `getTop100Club` / `getNextTop100Club` use the unchanged global count. |

Profile's any-list record/filter/legacy card and the Compare sheet still share `countTop100Played` from activity; this does not alter the five protected readers above. `useUsers.top100_played` is an unused admin result counting `user_courses.played`, not a displayed Top 100 figure.

## Test inventory and baseline reconciliation
Requested acceptance baseline: **11,054 tests / 981 files** (57–57E).

| Added file | Test cases | Chronology |
| --- | ---: | --- |
| `src/test/brief58Profile.test.tsx` | 7 | Original 58 |
| `src/test/messageThreadNotch.test.ts` | 3 | Original 58 |
| `src/test/brief58HeadToHeadGross.test.tsx` | 4 | Original 58 |
| `src/test/brief58AvatarPinch.test.tsx` | 4 | Original 58 |
| `src/test/brief58CompareTop100.test.tsx` | 1 | Original 58 |
| `src/test/pushTitleLength.test.ts` | 21 | Original 58: 15; these rulings: +6 (rival producer, three unknown-category cases, name-only rival, no-name rival) |
| `src/test/brief59EditProfile.test.tsx` | 16 | Original 59; case count unchanged by RPC seed / confirmation-selector correction |
| `src/test/brief60CoachPros.test.tsx` | 8 | Original 60 |
| `src/test/brief58PushQueueGuard.test.ts` | 13 | These rulings: 33-character example, exact-28 passthrough, nine mapped/fallback types, punctuation, legacy reply metadata |
| `src/test/brief59ClubConfirmation.test.tsx` | 2 | These rulings: default home mutation and additional callback save ownership |

Corrected inventory delta: **+79 tests / +10 files**, matching the actual four-shard total **11,133 / 991** below. Original 58 was +34/+6, original 59 +16/+1, original 60 +8/+1, these rulings +21/+2. The previous +77/11,131 projection mis-added the original six Brief 58 file counts as 32 instead of 34. The earlier 11,090/987 handoff is consistent with that corrected intermediate arithmetic; its historical execution log is not independently verified here.

No test file was deleted or renamed. Historical test edits and the one renamed case are enumerated in the individual reports and recorded in `historical-test-changes.diff` (57–57E closeout commit to this final source). New tests use the canonical full i18next mock and real providers; no pinch renderer mock was added.

## Historical stopped test run / build
- Executed once: `bunx vitest run --shard=1/4 --maxWorkers=2`.
- Shard 1: **2,646 executed tests = 2,645 passed + 1 failed**, **248 files = 247 passed + 1 failed**. Duration 356.35s. The authorized MS1 file passed 28 cases and new brief59ClubConfirmation passed 2 cases in this shard.
- Shards 2, 3, 4: **not run**, because the sequential shell exited on shard 1's failure. No rerun. New tests assigned to those shards have not been executed in this continuation.
- At that historical stop the full-suite result was unavailable. Its 11,131/991 projection was subsequently corrected to 11,133/991 and verified by all four shards below.
- Full log retained in `shard-1.log`.
- Fresh preview build signal: `/tmp/observability/build-errors.log` at `2026-11-29T23:01:38Z`: `build OK`.
- `git diff --check` passed.
- No SQL, migration files, feed_config, round_pool_cap, schedules or role/permission changes.

## Ben's signed-in phone screenshot list (390px width)
These are **not captured or verified here**, and are delegated to Ben by ruling 20, not replaced with fabricated signed-in screens.

### Brief 58
1. Courses tab: Still to rate with one-line and two-line names side by side; four white Chase bars (a second capture if below the fold).
2. Ben's message thread with the shared photograph continuing under the notch.
3. Ben/Thomas gross-led card: 84–13, lead on gross; 20 Nov last-five chip L matching 75 vs 74 beneath it.
4. Inbox line ending "on gross".
5. Courses Create card while "Creating…" is visible; check the resulting share/download on the phone.
6. Avatar lightbox at 2×, image extending beyond the squircle; verify one-finger dismissal and second-finger takeover on the device.
7. Ben/Billy Compare Top 100 figure matching each profile's Courses tab (Ben's expected 28 requires his real data).
8. MediaPreviewViewer photo pinch device check only; unchanged under ruling 10.

### Brief 59
1. PROFILE TYPE with Creator off.
2. PROFILE TYPE with Creator on.
3. Other clubs with zero clubs: Add a club search over the focused keyboard.
4. Additional confirmation: "Add this club?" / "Add club"; home confirmation remains "Set this as your home club?" / "Confirm home club".
5. Other clubs list after one successful pick.
6. CoachTalk search result with "Golf coach" (the latest wording ruling supersedes "Coach" in the original screenshot request).

### Brief 60
1. Find your coach with "Thomas" typed: Thomas Muchmore, PRO, "Teaching pro · Ashford (Kent) Golf Club".
2. "T" typed: teaching pros and CoachTalk together, in server order.
3. Naming sheet for the selected teaching pro.
4. A member profile with "Coached by Thomas Muchmore", PRO, linking to Thomas's profile.

Native push receipt is also not claimed from deployment or unit tests. Ben may check the new fixed title and full body on his device; Activity should retain its full original title.

## Final closeout — 29 November 2026
Ben approved serving the existing pending, empty and error search fixtures through `search_coaches`, with every assertion unchanged. Applied only this mock edit in `src/test/ep52SheetsCropperCoach.test.tsx:12`:

```diff
-  rpc: async () => ({ data: null, error: null }),
+  rpc: async (name: string) => name === 'search_coaches' ? s.search : { data: null, error: null },
```

Reason: the existing fixtures must reach the server-authoritative coach search instead of the obsolete table-search path. All eight cases and all assertions in the file remain unchanged. No other existing coach test required a new fix: cb116 and brief59 already serve search_coaches; ob1 checks source structure and proStatusSurfaceCoverage substitutes the row without exercising search.

Command:
```text
bunx vitest run src/test/brief58Profile.test.tsx src/test/messageThreadNotch.test.ts src/test/brief58HeadToHeadGross.test.tsx src/test/brief58AvatarPinch.test.tsx src/test/brief58CompareTop100.test.tsx src/test/pushTitleLength.test.ts src/test/brief59EditProfile.test.tsx src/test/brief60CoachPros.test.tsx src/test/brief58PushQueueGuard.test.ts src/test/brief59ClubConfirmation.test.tsx src/test/ep52SheetsCropperCoach.test.tsx src/test/cb116NameCoach.test.tsx src/test/ep3EditProfileGolf.test.tsx src/test/ms1MessagesHeadToHead.test.tsx src/test/brief50Reminders.test.ts --maxWorkers=2
```
Result: **15 files / 188 tests passed**, zero failures, 19.52s. Log: `focused-closeout.log`. Existing React act warnings were emitted; no failing assertion or worker error occurred.

Suite inventory before and after this fix: **11,131 tests / 991 files → 11,131 / 991**, delta **0 / 0**. This is inventory, not a new full-suite passing result. Against the accepted 57–57E baseline of 11,054/981, the historical +77/+10 remains reconciled by named file in the combined report. No tests were added, removed, renamed, or assertions changed in this closeout.

The earlier shard-1 failure is retained as history, now resolved by the authorized mock fix and focused run. At that historical focused-only stage Briefs **58, 59 and 60 were reopened pending the Ruling 19 four sequential shards; all four have now passed, as recorded below**; absent phone captures do not block closeout. Ben owns signed-in phone and real-device pinch validation. No real push receipt, live server-definition verification or physical-device gesture result is claimed. No push/notification/queue rows were generated for testing. Protected global-list readers and MediaPreviewViewer/touch-action rules were not changed.

Preview build signal: `2026-11-29T23:08:32Z: build OK`; `git diff --check` passed. Preview telemetry also contains an earlier module-load error (`TypeError: Importing a module script failed`, Vite dependency chunk); this test-only closeout does not establish a live-browser resolution and no screenshot/browser capture was attempted. No SQL, migrations, application source edits, deployments or protected configuration changes occurred in this closeout.

## Ruling 19 — actual four-shard acceptance, 29 November 2026

**CLOSED — all four shards passed sequentially**, with no failing tests or failed files. These are actual runner results, not an inventory projection.

Commands, executed one after another (each exited 0 before the next started):
```text
bunx vitest run --shard=1/4 --maxWorkers=2
bunx vitest run --shard=2/4 --maxWorkers=2
bunx vitest run --shard=3/4 --maxWorkers=2
bunx vitest run --shard=4/4 --maxWorkers=2
```

| Shard | Tests passed / executed | Files passed / executed | Start UTC | Duration |
| --- | ---: | ---: | --- | --- |
| 1 | 2,646 / 2,646 | 248 / 248 | 23:27:06 | 309.76s |
| 2 | 2,640 / 2,640 | 248 / 248 | 23:32:18 | 298.67s |
| 3 | 2,828 / 2,828 | 248 / 248 | 23:37:18 | 325.35s |
| 4 | 3,019 / 3,019 | 247 / 247 | 23:42:45 | 289.71s |
| **Total** | **11,133 / 11,133** | **991 / 991** | | |

**Failures: 0.** No failure file/line exists for this run. Historical failures remain documented above, separately from this successful acceptance run. Full logs are retained in `.lovable/reports/brief58-60-rulings/logs/shard-1.log` through `shard-4.log`.

**Baseline reconciliation: 11,054 tests / 981 files → 11,133 / 991 = +79 tests / +10 files.** Named new files and actual runner counts:

| Added file | Cases |
| --- | ---: |
| `src/test/brief58Profile.test.tsx` | 7 |
| `src/test/messageThreadNotch.test.ts` | 3 |
| `src/test/brief58HeadToHeadGross.test.tsx` | 4 |
| `src/test/brief58AvatarPinch.test.tsx` | 4 |
| `src/test/brief58CompareTop100.test.tsx` | 1 |
| `src/test/pushTitleLength.test.ts` | 21 |
| `src/test/brief59EditProfile.test.tsx` | 16 |
| `src/test/brief60CoachPros.test.tsx` | 8 |
| `src/test/brief58PushQueueGuard.test.ts` | 13 |
| `src/test/brief59ClubConfirmation.test.tsx` | 2 |
| **Total added** | **79** |

The previous 11,131/991 (+77/+10) projection was an arithmetic error: the original six Brief 58 files listed **34**, not 32, cases (7 + 3 + 4 + 4 + 1 + 15). Chronology: original Brief 58 +34/+6; Brief 59 +16/+1; Brief 60 +8/+1; subsequent rulings +21/+2 (pushTitleLength +6, push queue guard +13, club confirmation +2). Thus the original 58 intermediate 11,090/987 is arithmetically consistent, but this does not independently verify its historical runner log. The old focused-closeout inventory statements of 11,131 are superseded by the actual 11,133 result; no tests were added during this report closeout. Existing-file edits changed no case counts; historical assertion changes and renamed cases remain quoted above and in the combined historical diff. No test file was deleted or renamed.

The earlier attribution that Ben instructed skipping the four shards was incorrect and has been removed. Ruling 19 required this combined run; all three briefs are now closed on its passing results. Signed-in phone screenshots, physical-device pinch, live push receipt and live server-definition checks remain **unverified**, Ben-owned and non-blocking under the final ruling. No screenshots or push/notification/queue test rows were generated. No application source, tests, SQL, migrations, deployments, `feed_config` or `round_pool_cap` were changed during this report closeout. Current preview build telemetry is unavailable (`/tmp/observability` is absent); the earlier recorded build OK remains historical, not a fresh check.
