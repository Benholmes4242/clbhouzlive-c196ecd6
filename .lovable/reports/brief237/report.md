# Brief 237: six small fixes

STOP on item 4: two existing test files fail under the database guard. Neither was edited.

## The stop
- `src/test/viewPost1Composer.test.tsx` (3 tests, part 1): time out at 15,000ms.
- `src/test/wizardFixes134.test.tsx` (2 tests, part 4): time out.
Cause: both stand in for the composer's state with `setCourses: vi.fn()` created on every render (viewPost1Composer.test.tsx:14, wizardFixes134.test.tsx:15). The composer's course-suggestion step (StageComposer.tsx:461-481) re-runs whenever `setCourses` changes, so in these two files it repeats its rounds read (`gam_round_stats`, composerGolfReads.ts:10) without end. Before the guard each repeat waited on the live database, which paced the loop and let the tests finish; refused instantly, the loop starves the test. In the app `setCourses` is stable, so the app does not loop.

## Changes
1. Command centre: fourth Right now tile is "Monthly", round(mau / members x 100)%, "of all members", no delta, spark = each day's mau / members, dash with no members. "WAU/MAU" removed. At 390px "of all members" wraps to two lines inside the tile.
2. Top 100 lists block: every list the read sends, in its order; locked bronze until earned, tier medal towards next_at, gold "{value} · gold". Earned lists stay as tiles. Hidden only with no lists.
3. `tee_times` and `hole_stats` added to the checked actions. sportradar-sync redeployed and called at 16:54 UTC: 401 signed out, 401 public key.
4. Guard: `src/test/dbGuard.ts`, installed by `src/test/setup.ts`; one summary line a run from `src/test/dbGuardSummary.ts` (vitest.config.ts globalSetup).
5. Review undo: snapshot by prefix with exact keys, each restored to its own key, caches the step created are dropped, prefixes invalidated. Nothing in the app calls this hook today; only tests do.
6. Contact us wording, three places.
7. Unnamed businesses: create step already disabled Continue on an empty trimmed name (now tested); Edit business shows "Add your business name" and never sends an empty name; the database's refusal goes to the error toast.

## Tests
`bunx vitest run --shard=N/4 --maxWorkers=2`, each part committed before the next.
| Part | Commit | Tests | Failed | Guard refused |
| 1 | f5784aea88 | 3,930 | 3 | 13,022 requests, 1 realtime connection, 38 files |
| 2 | e06d19256c | 4,000 | 0 | 630 requests, 34 files |
| 3 | 19caedfaf3 | 4,268 | 0 | 388 requests, 32 files |
| 4 | 882d03f6f8 | 4,162 | 2 | 9,521 requests, 30 files |
Before 16,327 / 1,225 / 0. After 16,360 / 1,226 / 5 failed. +33, all in src/test/brief237.test.tsx.
The two looping files account for 12,664 of part 1 and 9,114 of part 4.
Run after the parts: a CSS-only change to the Monthly tile; adminCommandCentreV3, brief205, brief211 and brief237 re-run and pass (92).

Authorised test changes:
- brief235.test.tsx part 1: three assertions now expect all four lists (`['global', 'gb-i', 'europe', 'usa']`, lines incl. `'27 · bronze'`, labels incl. `'GB&I'`).
- brief235.test.tsx: "the Top 100 lists block is hidden when every list is earned" renamed "…when the read sends no lists"; fixture is `top100_progress: []`; asserts the block is absent and Titles present.
- brief169.test.tsx 237, 243, 245: "your requests" wording.
