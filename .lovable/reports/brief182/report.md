# Brief 182 — Own handicap: a "Plus handicap" switch

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json` (related: `bunx vitest related --run <changed files> …`).

## Built
- §1 `EditProfileGolf.tsx`, `HandicapSheet`: `value` replaced by `plus` (starts `p.own.startsWith('+')`) and `digits` (`p.own` without a leading '+'); `saved = (plus && digits ? '+' : '') + digits`. Done is disabled on `p.busy || !validOwnHandicap(saved)` (not-connected only, as before); the action saves `saved` when it differs from `p.own`, otherwise closes. onChange runs `ownHandicapInput`; a leading '+' turns the switch on and is stripped. Placeholder "e.g. 12.4" off, "e.g. 1.2" on. inputMode, aria-label and the comma rule unchanged.
- §2 markup exactly as written: the tile is a div, the field sits in its own block label with the aria-hidden "+" before the input when on, and the `.ep7-plus` row holds the labels and the existing `bizc-switch`.
- §3 the four rules added verbatim to `edit-profile-167.css`.
- `golfRules.ts`, the save path, the connected branch and every other screen untouched. Brief vs mock: no disagreement found.

## Readings
- Switch on with an empty box saves '' (no lone "+"), so Done closes without saving for a member with no handicap.
- The connected branch's Done still ignores the own value, as before.

## Tests
The one authorised edit, in `test-edits.diff` — `brief179.test.tsx` "4. typing +1,2 shows +1.2 and is valid" → "4. typing +1,2 turns the plus switch on, shows 1.2 and saves +1.2": removed `expect(box().value).toBe('+1.2')` and `expect(validOwnHandicap(box().value)).toBe(true)`; now value '1.2', switch aria-checked 'true', Done enabled, save with '+1.2' (that last line unchanged).

New `src/test/brief182.test.tsx`, 11 cases: §6's nine, with one extra under 1 (markup structure) and one under 3 (switch on, nothing typed). 9 of 11 fail with the two source files restored.

| Run | Passed | Files | Commit |
|---|---|---|---|
| Focused (182, 179, EP3) | 49 / 49 | 3 | 4535509094 |
| Related | 459 / 459 | 20 | 8da448567b |
| Shard 1 | 3,298 / 3,298 | 285 | 674e2bf943 |
| Shard 2 | 3,368 / 3,368 | 285 | 3d675039c5 |
| Shard 3 | 3,630 / 3,630 | 285 | 3f241cfa73 |
| Shard 4 | 3,688 / 3,688 | 284 | see git log |

Suite: 13,973 / 1,138 → 13,984 / 1,139 (+11, +1 file). By name (reconciliation.json): `brief182.test.tsx` 0 → 11; `brief179.test.tsx` 12 → 12 with one case renamed; every other file identical. Typecheck (`oj typecheck -b --noEmit`) exit 0.

## Not checked
Signed in or on a real iPhone: the tile against the mock's two pictures and the keypad are unverified.
