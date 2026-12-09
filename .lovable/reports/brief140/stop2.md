# Brief 140 — STOP 2: two CB116 tests encode the gate that ruling B removes

Baseline 13,175 / 1,090. Shards not run.

## Built (per ruling A, B, C)
- A: `CoachingSection.tsx`: if `get_my_coach`, `get_my_coach_requests` or `get_my_past_coaches` fails and no request or confirmed coach is known, it shows "Name as my coach" (or "Switch coach" when `mine` loaded with a coach) plus a quiet "Try again" that refetches only the failed reads. A pending request or invite that loads replaces it.
- B: `useCoachHandicap` gains `noConnection = connection.isSuccess && !connection.isError && !connection.data`; `CoachNamingFlow` opens `CoachConnectSheet` only on `noConnection || forceConnect`. Server `no_handicap` handling is unchanged.
- C: `coachRpc` calls `trackError({ kind: 'error', error, message: 'coach_rpc <name> <code>' })` for the seven write RPCs; caller toasts are unchanged.
- New `src/test/coachRename140.test.tsx`: 11/11 pass.

## Failure
`vitest related` on the three changed files: **2 failed / 1,670 passed of 1,672 across 85 files**, both in `src/test/cb116NameCoach.test.tsx`:
- `CB116 coach naming > no handicap opens connect before naming`: `Error: Missing [data-coach-connect]`
- `CB116 coach naming > unconnected fixture still opens Connect without naming or success`: `Error: Missing [data-coach-connect]`

Cause: both set `state.current = null` with the file's mock `useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false })`, a **connected** golfer whose index is unknown. They assert the connect sheet, which is exactly the behaviour ruling B removes ("If … the current index is unknown, go to the dates step"). The mock also has no `isSuccess`, so no CB116 fixture can express "known no connection".

## Proposed (needs authorisation; no test was edited)
In `cb116NameCoach.test.tsx`, for those two tests only, express "known no connection" instead of "unknown index": add a hoisted `state.conn` (default `{ data: { id: 'conn' }, isLoading: false, isError: false, isSuccess: true }`) used by the `useWhsConnection` mock, and in the two tests set `state.conn = { data: null, isLoading: false, isError: false, isSuccess: true }` in place of (or alongside) `state.current = null`. All other assertions stay unchanged. Alternatively, Ben may rule that an unknown index still gates, which would reverse part of B.
