# Brief 120 — approval needed

The changes are built. All affected tests ran: **2,540/2,551 passed across 153 files**. Six existing expectations and five assertions in the new test file need the following narrowly scoped corrections. No app changes or count changes are proposed.

## Proposed corrections — not applied

Exactly eleven failing cases; no renames, deletions, fixture changes or app changes proposed.

1. `coach108.test.tsx:70 (singular down)`: replace only expected `"Thomas's golfer is down 0.6"` with `"1 of Thomas's 14 golfers is down 0.6"`. Keep all other assertions and fixtures.
2. `coach108.test.tsx:70 (plural up)`: replace only expected `"Thomas's golfers are up 0.6 on average"` with `"2 of Thomas's 14 golfers are up 0.6 on average"`. Keep all other assertions and fixtures.
3. `coach108.test.tsx:70 (singular level)`: replace only expected `"Thomas's golfer is level"` with `"1 of Thomas's 14 golfers is level"`. Keep all other assertions and fixtures.
4. `coach108.test.tsx:70 (plural level)`: replace only expected `"Thomas's golfers are level on average"` with `"2 of Thomas's 14 golfers are level on average"`. Keep all other assertions and fixtures.
5. `coach108.test.tsx:72 (own headline)`: replace only expected `"Your golfer is down 1.8"` with `"1 of your 14 golfers is down 1.8"`. Keep all other assertions and fixtures.
6. `coach108.test.tsx:111 (pending toast)`: replace only expected `"Thomas will be asked to confirm. Your progress counts from today once they do."` with `"Thomas will be asked to confirm."`. Keep all other assertions and fixtures.
7–8. `switchesCoachCopy120.test.tsx:51`, default/slate “has no amber, slate, primary or input paint”: the current `expect(root.outerHTML).not.toMatch(/amber|slate|bg-primary|bg-input/)` matches **slate inside translate**. Filter root and thumb classes to background utilities before using the same prohibited-colour matcher; retain both cases and the prohibition.

9–11. `switchesCoachCopy120.test.tsx:113`, pro/business/undefined subline cases: replace only the exact second-argument matcher `{ name: 'Jay Kelly' }` with `expect.objectContaining({ name: 'Jay Kelly' })`. Keep the exact expected key, real provider, name and resource assertions; react-i18next adds `ns`, `lng`, `lngs` and `keyPrefix` to its bound call.

Full errors and counts are recorded in `.lovable/reports/brief120/report.md` and its focused evidence. Expected full-suite total is 12,538 / 1,069; it is not yet verified.
