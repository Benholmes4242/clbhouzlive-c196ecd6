# Brief 113 — STOP (focused files)

Build commit 12f358c59d. New coach113 76/76. 26 other focused files pass with unchanged counts. Three existing files fail 12 cases; no test edited.

## Failures (exact)
| File | Case | Error |
|---|---|---|
| coach108 | signed-out has no section or reads | expected <section class="coach108" …> to be null |
| coach108 | name sheet has no share and pending result does not claim confirmation | expected "spy" to be called with arguments: [Array(1)] |
| coach108 | add uses the existing member search and keeps the sheet open | expected "spy" to be called with arguments: ['Billy will be asked to confirm.'] |
| cb116NameCoach | no_handicap refusal keeps flow open with connect and no toast or invalidation | Missing [data-coach-connect] |
| cb116NameCoach | names with chosen switches and invalidates all dependent reads | expected "spy" to be called at least once |
| cb116NameCoach | server no_handicap opens connect and no success toast | Missing [data-coach-connect] |
| cb116NameCoach | naming refusal own_business / not_a_coach / not_signed_in (3) | expected "spy" to be called at least once |
| brief60CoachPros | a pro is named with p_coach_user_id only | expected undefined to be truthy |
| brief60CoachPros | a business is named with p_business_id only | expected undefined to be truthy |
| brief60CoachPros | switching between a pro and a business invalidates both coach ids | expected "invalidateQueries" to be called with arguments |

## Cause
- 11 cases: Brief 113 2(a)/3(b) put the "Since when?" step before the send. The name button (data-coach-name-action) and add-golfer results now open that step; name_coach / coach_add_golfer is sent by the step's "Send to {First}" button (data-coach-period-send).
- coach108 signed-out: Brief 113 4(a) opens results to guests, so the section now renders the results card for a signed-out visitor (no relationship or owner reads).

## Proposed test-only changes (awaiting authorisation)
1. In each of the 11 naming/adding cases, add one click on `[data-coach-period-send]` after the existing name/add click; assertions unchanged.
2. brief60 "…only" cases: expected args gain `p_start: <this month>` (still no other target id).
3. coach108 signed-out: assert the results card renders and get_my_coach / get_my_coach_requests / get_coach_golfers are never called, instead of "no section or reads".

## Rerun after approved edits — STOP 2
Approved edits applied exactly (11 added send clicks, brief60 p_start/no p_end, coach108 signed-out case renamed and rewritten). brief60CoachPros 8/8. coach108 65/67, cb116NameCoach 43/44. The three remaining failures are exact-argument checks that were not in the approved list; the call now carries the Brief 113 period start:
- coach108:110 `expect(s.calls).toContainEqual(['name_coach', { p_coach_user_id: 'thomas', p_show_on_profile: true }])` — received adds `p_start: "2026-12-01"`.
- coach108:112 `expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy' }])` — received adds `p_start: "2026-12-01"`.
- cb116NameCoach:64 `expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false }])` — received adds `p_start: "2026-12-01"`.
Proposed: add `p_start: <this month 'YYYY-MM-01'>` to each of these three expected objects (no p_end), nothing else.
