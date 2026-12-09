# Brief 141 — report

Stop `9e12a87e5d`; ruling applied in `05b7d122e7`.

## Ruling
1. `coach113.test.tsx` (~105), authorised: before the unchanged assertion, added
   `fireEvent.click(el('[data-coach-decline-confirm]'));`
   Old line: `fireEvent.click(el('[data-coach-request=past] [data-coach-decline]')); await waitFor(...)`
   New line: `fireEvent.click(el('[data-coach-request=past] [data-coach-decline]')); fireEvent.click(el('[data-coach-decline-confirm]')); await waitFor(...)`
   Assertion `{ p_link_id: 'r2', p_accept: false }` unchanged.
2. Every Brief 141 rule moved from `coach.css` to `src/features/coach/coach141.css`, imported by `coachSuggest141.tsx`. No test edit.
3. Push titles (`process-push-queue/outgoingCopy.ts`): coach_request, coach_invite, coach_declined → 'Coach request'; coach_confirmed → 'Coach confirmed'; coach_dates → 'Coaching dates'. All ≤ PUSH_TITLE_MAX (28). Brief 133 dedupe unchanged. Deployed `process-push-queue`, source SHA-256 `9c2578da6ec98b9a2e6d5d47779849c7c26d13fe971a13255dd56eeee4339b66`.
4. `suggestedMonthOf` reads `data.suggested_start` only (proposed_start/new_start dropped); with valid `suggested_end` the copy reads "{start} to {end}". Fallback kept.
5–6. Accepted as built.

## Runs
Affected: 2,041/2,041 across 105 files.

| Shard | Tests | Commit |
|---|---|---|
| 1/4 | 3,161 | `295db304ea` |
| 2/4 | 3,226 | `93d98b54d0` |
| 3/4 | 3,311 | `74cf9e8cf4` |
| 4/4 | 3,508 | `e010fb6298` |

13,194 / 1,092 → **13,206 / 1,093**. File-by-file against Brief 140's shard JSON: only `coachSuggest141.test.tsx` 0 → 12.

No SQL, migrations or feed_config changes.
