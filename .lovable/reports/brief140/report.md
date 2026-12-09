# Brief 140 — report

## Cause (see stop.md, ae7be680c4; Ben's answers in his ruling)
Two client faults were reproduced on the coach page, and the server checks ruled the rest out. Dylan's live data has since been fixed by Ben.
1. If any of `get_my_coach`, `get_my_coach_requests` or `get_my_past_coaches` failed (all `retry:false`), the coach page showed no action and no retry. Dylan would see only the Coaching heading and Thomas's results.
2. `CoachNamingFlow` sent a golfer to the connect sheet whenever `useCoachHandicap().current` was null, including a failed read. Dylan has a full index history on the server, so a null there could only be the client's read failing. He would see the connect-your-handicap sheet instead of the dates.
Coach write failures were never tracked, so "no app_error" was not evidence.

## Fix (87b264baaa)
- A: if a relationship read fails, the action stays: "Name as my coach" (or "Switch coach" when a confirmed coach is known), with a "Try again" that refetches only the failed reads. A request or invite that loads later replaces it.
- B: the connect sheet opens only when the connection read succeeded and found no connection (`noConnection`). A failed read or unknown index goes to the dates step; server `no_handicap` handling is unchanged.
- C: `coachRpc` sends `trackError` with `coach_rpc <name> <code>` for `name_coach`, `respond_coach_link`, `propose_coach_dates`, `respond_coach_dates`, `cancel_coach_request`, `coach_add_golfer` and `remove_coach_golfer`. Members still see the same message.

## Test edits (authorised, ceb79da7f7), cb116NameCoach.test.tsx only
Old mock: `useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false })`
New mock: `useWhsConnection: () => state.conn`, where `state.conn` defaults to that same object, set in the hoisted state and reset to it in `beforeEach` so no test leaks into another.
In "no handicap opens connect before naming" and "unconnected fixture still opens Connect without naming or success", added `state.conn = { data: null, isLoading: false, isError: false, isSuccess: true };`, a read that succeeded and found no connection. Every other assertion is unchanged, including `state.current = null`.
Disclosed: the `beforeEach` reset line also gained `conn` so the default applies to every test. No assertion changed there.

## Runs
- Affected: 85 files, **1,672/1,672**.
- Shards (foreground, each JSON committed before the next): 3,148 (`e7457fdb3c`); 3,224 (`14c76215cd`); 3,309 (`e3b27ea1fc`); 3,513 (`9b10d2a883`). 0 failures.

## Reconciliation
| | Tests | Files |
|---|---|---|
| Brief 139 baseline | 13,175 | 1,090 |
| Addendum 16 (reported) | 13,183 | 1,091 |
| Now | 13,194 | 1,092 |
Comparing file by file with Addendum 16's committed shard JSON, the only change is `coachRename140.test.tsx`, 0 → 11. Against 13,175 / 1,090, there is also Addendum 16's `whsPacing16.test.ts` (+8 tests, +1 file).

## Device check (Ben)
A golfer whose request was declined opens the coach's page, taps Name as my coach, picks an earlier month and sends it.

No SQL, migrations or feed_config changes.
