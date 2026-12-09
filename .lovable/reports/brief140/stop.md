# Brief 140 — STOP: cause report (no app or test changes)

Baseline 13,175 / 1,090 is unchanged; nothing was edited. No SQL was run. A throwaway reproduction test (Dylan's exact state, built on the coachingStates122 harness) was run and then deleted. It is not committed.

## What the reproduction shows
In Dylan's state (no confirmed coach, `get_my_coach_requests` = `{pending:null, invites:[], past_pending:[]}`, no past coaches, a connected handicap with a current index), **the coach page path works in the client**. "Name as my coach" shows, then Continue, then the dates sheet. September 2024 can be picked. Send calls:
`name_coach {"p_coach_user_id":"tm","p_show_on_profile":true,"p_share_name":false,"p_start":"2024-09-01"}`
A declined row can't block the client, because declined rows never reach it: `coachRelationship` only looks at `invites`, `pending` and `mine` (coaching108Rules.ts:76-82).

So the block is in one of the conditions below. Each one is confirmed in code. Which one Dylan hit can't be told from the client.

## Confirmed causes, by path

**(a) Coach page: any one failed read hides every action.** CoachingSection.tsx:143-148:
`const relationshipReady = mine.isSuccess && !mine.isError && requests.isSuccess && !requests.isError;`
`const noRelationship = relationshipReady && relationship.kind === 'none';`
and the button needs `noRelationship && !formerSpell && pastQ.isSuccess && !pastQ.isError`. All three reads are `retry:false`. Reproduced: if `get_my_coach`, `get_my_coach_requests` or `get_my_past_coaches` fails, there's no button and no retry. Dylan would see only "Coaching", Thomas's results heading and the results card, with no way forward. (A failed `get_coach_results` still shows the button.)

**Handicap gate.** CoachSheets.tsx:169: `handicap.current == null || forceConnect ? <CoachConnectSheet/>`. `useCoachHandicap` returns `current: null` whenever the connection or trend read errors, or `fetchHandicapTrend` finds no snapshot or fallback index. Reproduced: with current null, tapping the button opens the "connect your handicap" sheet, not the dates. That matches "it will not allow me to continue". Also, CoachSheets.tsx:168 `if (handicap.loading) return null;` gives a tap that seems to do nothing while those reads are in flight.

**(b) Edit profile → find a coach.** CoachSheets.tsx:183: `disabled={c.relation === 'current' || c.relation === 'asked'}` with status text "Asked". The relation comes from the server's `coach_finder`, which isn't among the four reads Ben checked. **If `coach_finder` counts a declined golfer request as `asked`, Thomas's row is greyed out with "Asked" and can't be tapped.** That fits his words exactly. The client can't confirm it; Ben's read of `coach_finder('Thomas')` for Dylan would settle it. Otherwise the path goes through the same `CoachNamingFlow` as (a), handicap gate included.

**(c) Activity.** There's no Activity row for the golfer here. His own request creates a `coach_request` row for the coach only, and no declined notification type exists for the golfer (no "declin" sentence in coaching108Rules / copy). Activity offers no way back to Thomas.

## Other checks
- **Persisted cache:** the queries are session-scoped with a 60s staleTime and refetch on mount. A stale `pending` would show "Waiting for Thomas" with Cancel, not a block. No reproduction showed it lasting past the decline.
- **CoachPeriodPicker:** allows Nov 2020 up to the current month, so September 2024 can be picked (reproduced).
- **"No app_error, so it never reached the server" doesn't hold.** Coach writes never call `trackError`. A failing `name_coach` only shows the toast "Something went wrong. Please try again." (coachPeriodRules.ts:101) and leaves no `app_error`. A rejected or rolled-back `name_coach` (for example a unique key on golfer+coach meeting his declined row) would match "no new request, no app_error". Ben's `coach_period_error` checks don't exercise `name_coach` itself.
- **Brief vs code:** the brief's test expects `p_start '2024-09'`, but the client sends `'2024-09-01'` (monthKey, coachPeriodRules.ts:8), as every existing coach test does. Ruling needed on which the new test asserts.

## Screen text Dylan would see, by cause
- Failed read on the coach page: the Coaching heading and results only, no button.
- Handicap reads as null: the connect-your-handicap sheet (`coach.connectTitle` / `connectBody`), not the dates.
- `coach_finder` relation `asked`: Thomas's row greyed out with "Asked".
- Server rejects `name_coach`: toast "Something went wrong. Please try again."

## Needed from Ben (read-only)
1. `coach_finder` for Dylan: what `relation` Thomas has.
2. Whether `name_coach` raises for a golfer with a declined row to the same coach (unique constraint or status check).
3. Whether Dylan has a `whs_handicap_snapshots` row (or `whs_scores.handicap_index_at_time`).
4. The `p_start` format for the new test: `'2024-09'` or `'2024-09-01'`.
