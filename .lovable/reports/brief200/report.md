# Brief 200 — Edit business, Profile tab redesign

## Result

Built to the signed-off mock on `/business/:id/edit`, Profile tab only. No SQL, migration, server change, `feed_config` change, `get_suggested_feed_v3` change, deployment or publishing.

## Rulings applied (Ben, 14 Dec 2026)

- Verified tick: the app's tick as it is (standard small seal, 2px after the name), not the mock's 18px circle.
- Logo: keeps the app-wide 1px traced hairline ring, not the brief's 2px card-coloured ring.
- Loading label blocks: radius 4 (mock), not the brief's radius 8.

## Implementation

- §1 "What golfers see": group label, 120px cover with "Change cover", logo with letter fallback, name row with the verified tick.
- §2 Strength card stays when complete (`data-complete`), "x of 8", eight bars, funnel line only when a golfer has opened the profile (else "Golfers act on a profile they can trust."), chips or "See Insights".
- §3 Rows: 16px chevrons, 12px locks, read-only reasons on their own line.
- §4 Where: led by the 120px pin map with "Move pin" / "Place your pin"; no Map pin row; foot "Golfers get directions to this pin."
- §6 On your profile: hours run summary or "Hidden", facility pills, main-button foot lines.
- §7 Links: social squares in IG/TT/X/YT/f order with "N linked" (ellipsis when tight).
- §8 Centred save line with dot; error ink #FF6B60.
- §9 Sheets: Main button without Done, centred options, Book "Coming soon"; hours helper under the copy button.
- §10 Drop a pin: full-screen body-portalled layer, dark canon, no amber, Escape/Cancel close.
- §11 Loading shapes under the real frame, no spinner. §12 Failed / not-found notice cards (failed load offers Retry).
- New modules: `profileTabRules.ts`, `BusinessEditStates.tsx`. Header and tabs kept as today (§0).

Key commits: build + review `886c36bc7d`; approved corrections `34b9f36771`; quarters `6fad365316`, `a6951b3b24`, `e62bb93082`, `6225105113`.

## Existing tests changed (approved in full, 14 Dec 2026 19:45 UTC)

14 replacements in 3 files, 6 renames, no removals; applied diff byte-identical to the proposal (`cmp`). Each test, its quoted assertion and reason: `approved-edits.md`; diff: `test-edits.diff`.

Renames (old → new):
- be2: "uses Edit cover when a saved cover exists" → "uses Change cover when a saved cover exists" (§1 wording).
- be2: "does not render the things-left card when all eight checks are done" → "keeps the card, marked complete, when all eight checks are done" (§2).
- be3: "club-linked Address and Map pin open and Address saves" → "club-linked Address and Move pin open and Address saves" (§4).
- be3: "Map pin uses street before town and accepts zero coordinates" → "pin place uses street before town; a pinned page has Move pin and no Map pin row" (§4).
- be3: "Map pin is Not placed without coordinates and opens the existing pin drop" → "without coordinates Place your pin opens the existing pin drop" (§4).
- brief199 §12: "opens Address and Map pin, saves…" → "opens Address and Move pin, saves…" (§4).

## Tests and totals

Baseline (Brief 199): **14,482/14,482 tests across 1,154 files**.

Final: **14,530/14,530 tests across 1,155 files, 0 failing**.

Delta: **+48 tests, +1 file**, solely `src/test/brief200.test.tsx` (48 cases). By name: 54 added = 48 new + 6 renames; 6 gone = those 6 renames. No test case or file removed. Record: `reconciliation.json`.

Related: `bunx vitest run <17 related files> src/test/brief200.test.tsx --maxWorkers=2` → **388/388 across 18 files** (`related.json`).

Whole suite, sequentially for i = 1..4, each JSON committed alone before the next started:

`bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b200/s{i}.json`

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| s1 | 3,469 | 289 | 0 |
| s2 | 3,598 | 289 | 0 |
| s3 | 3,657 | 289 | 0 |
| s4 | 3,806 | 288 | 0 |

An earlier pre-approval sweep on the untouched tests was cancelled part-way when approval arrived; the four quarters above cover the whole suite and found no failure outside the approved list.

Typecheck 0; preview build OK 20:00:14Z.

## Not checked

- Signed-in phone verification (real business, real map tiles, real save) — pictures were checked in a temporary harness at 393×852 only, since removed.
- Nothing published.
