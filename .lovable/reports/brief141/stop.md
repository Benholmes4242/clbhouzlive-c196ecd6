# Brief 141 — STOP (existing test failures)

Baseline: 13,194 / 1,092 (Brief 140). App commit: `6b04ce2bed`. No SQL, migrations or `feed_config` changes. No existing test edited. Shards not run.

Affected run (`vitest related` over every changed source): **2 failures / 2,041 tests across 105 files**. New `coachSuggest141.test.tsx` passes 12/12.

## 1. `src/test/coach113.test.tsx` — "coach side combined waiting list, copy and RPCs"
`expected undefined to deeply equal { p_link_id: 'r2', p_accept: false }`

Cause: the test taps the coach's Decline on a dated request and expects `respond_coach_link(false)` at once. Brief 141 §2 makes Decline ask once (the "Decline {first}'s request?" sheet), so the RPC now goes only after the sheet's Decline. The app follows the brief; the test encodes the old one-tap decline.

Proposed (needs authorisation): in that test only, after the existing Decline click, click `[data-coach-decline-confirm]` before the `respond_coach_link` assertion. Assertion itself unchanged.

## 2. `src/test/coachLevels123.test.tsx:162` — "CSS token-only colours"
`expected '/* Brief 123: results by starting han…' not to match /#[0-9a-f]{3,8}\b|rgba?\(/i`

Cause: the test slices `coach.css` from `/* Brief 123` to the end of the file. I appended the Brief 141 styles (with the mock's literal colours) at the end, so they fell inside that slice.

Proposed (app-only, no test edit): move the Brief 141 rules into their own `src/features/coach/coach141.css`, imported by `coachSuggest141.tsx`. The test then passes unchanged. Not applied, per the stop rule.

## Notes for the report once resumed
- `coach_links_one_active` removal: no client change needed.
- `outgoingCopy.ts` had no `coach_request` title (it falls back to `clbhouz`); I added `coach_declined: 'Coach request'` only, as written. Ben may want `coach_request` added too.
- The coach's settled `coach_request` row reads its suggested month from `data.suggested_start` (or `proposed_start`/`new_start`); the brief doesn't name the field. Without one it reads "You suggested different dates. Waiting for {first}." Ben should confirm the field name.
- The coaching page has no card titled "Asked to be your golfer"; the three answers went on the existing dated request rows in "Waiting for you", whose heading is unchanged.
