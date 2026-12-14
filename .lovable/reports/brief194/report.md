# Brief 194 — Insights page redesign (phase two)

## Current result

The Insights page is rebuilt against the signed-off mock (`insights_page_mock.html`, saved here as built against): headline outside the card, From seen to acted with shares, one Profile visits card holding the sources, Your posts with tiles, Your followers holding Who they are, Reviews, On the course, one post button and the mock's loading shapes. Every figure comes from reads the page already made; no hook query or parsing changed. No SQL, migration, server function, `feed_config` or `get_suggested_feed_v3` was touched. Shared RailChips are untouched and nothing was added to buttonBaseClassGuard's KNOWN list.

Rulings applied:
- **Period chips (§0.1 stop):** no shared chip ground or size draws the mock's 32px solid-white chips. Ben ruled "Draw them on this page"; they are drawn locally to the mock's values.
- **§12 list:** Ben approved items 1–53 with four changes (nowrap kept on `.ins-chg` and asserted; `reachPct` and its case deleted; the retired Engagement card deleted with cb88; wording no longer shown deleted).
- **"Remove tests and wording":** two brief192 "copy exists" cases and their two keys removed (42 keys in each of `en` and `en-XA` in all).
- **"Delete the empty group":** the empty `CB86 inset` describe left by the approved removals was deleted after it failed quarter 2 as a file (`Error: No test found in suite CB86 inset`) on the first run.
- Accepted by Ben as built: the local chips, the shared header's 10% edge, unchanged no-access and not-found screens, "1 follows you", and the followers tile alone when only the engagement read fails.

## New tests

`bunx vitest run src/test/brief194.test.tsx --maxWorkers=2 --reporter=json` — **66/66**, `new.json`.

## Existing tests edited, removed or renamed

Full before/after for every item is in `approved-edits.md`; the exact change is `test-edits.diff` (reproducible with `apply-test-edits.py`, `edits.json`, `removals.json`). By name, from `reconciliation.json`:

**Removed (28 cases)**
- `cb88InsightsEngagement.test.tsx` — whole file, 18 cases (card retired; `ratioOf` rules now covered in brief194).
- `brief192.test.tsx` (6): "29/26/18/7 of 80 is the biggest group, not most"; "30/10/5 of 45 is most"; "exactly half (13 of 26) is the biggest group"; "one more than half (14 of 27) is most"; "the new title copy exists"; "the new fine print copy exists".
- `cb84InsightsAudience.test.tsx` (1): "one band only switches the title to the one-band variant".
- `cb86InsightsFollowers.test.tsx` (3): "2% minimum, empty at 0, singular count"; "absent when has_posts is false or followers is 0"; "reached of followers with bar width" (and the then-empty `CB86 inset` group).

**Renamed with rewritten assertions (15 cases)**
- brief192: "saw above 0 keeps the saw variant, the opened clause and the top post" → "…and the opened clause; the top-post clause is gone"; "one band: no Their handicaps kicker or rows; title, tiles, regions and fine print stay" → "…; tiles, regions and fine print stay"; "a row older than the period adds the second sentence inside the same paragraph" → "…says so on its own row, not in the fine print".
- businessHeadingCanon: "an Insights panel eyebrow and title sit at canon with the 5px gap" → "an Insights panel eyebrow sits at canon; its title takes the Brief 194 mock values".
- cb82: "top-post line cuts at 40 characters with …" → "clipPreview cuts at 40 characters with …; the headline no longer prints the top post"; "no visits sub-line at 0" → "the opened row keeps its sub-line at 0 visits".
- cb83InsightsLoading (3): "waits for the funnel / insights / posts read before drawing both cards" → "…the card".
- cb83InsightsVisits: "no sources card when the funnel has no visits" → "no sources block…".
- cb85: "nothing posted uses the period key and drops the right kicker" → "never posted uses the never title and drops the right kicker".
- cb86: "total 0 shows only kicker and none title" → "no followers shows only the kicker, the none title and its line".
- cb89: "…sections 1–6 and REVIEWS render, reviews last" → "…the remaining sections and REVIEWS render, reviews after posts"; "…width avg×10; white at every score" → "…width on the 5–10 scale; white at every score".
- cb99: "course card follows Reviews; sections one to seven still settle" → "…the remaining sections still settle".

**Edited, name unchanged:** the remaining approved items in brief192, cb82, cb831InsightsPostCount, cb83InsightsLoading, cb83InsightsVisits, cb84, cb85, cb86 (including the nowrap assertion), cb89, cb99, brief18EyebrowInk and its fixture `brief18EyebrowSites.json` — each quoted before and after in `approved-edits.md`.

## Related checks and quarters

Related: `bunx vitest related --run <the 13 changed non-test files under src> src/test/brief194.test.tsx --maxWorkers=2 --reporter=json` — **8,335/8,335 across 552 files**, `related.json`.

Full suite: `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json`.

| Quarter | Tests passed/executed | Files | Original commit | Retained snapshot commit |
|---|---:|---:|---|---|
| 1 | 3,402/3,402 | 288 | ff5e6938c8 | 917958bb47 |
| 2 | 3,528/3,528 | 288 | ccaf217330 | 0c3dfbc7d8 |
| 3 | 3,655/3,655 | 288 | e7d760ca51 | ef59db2fe7 |
| 4 | 3,754/3,754 | 286 | 5131ec6490 | 6cbab763be |

Each quarter was committed before the next began; the run stopped on any failed case or failed file. The resumed snapshot did not keep those commits on the branch, so each exact committed JSON was restored and committed separately (retained results, not reruns).

Two earlier runs are not the reported result: one cancelled at Ben's "Remove tests and wording", and one that stopped at quarter 2 on the empty `CB86 inset` group. That stop was mine: my focused check counted cases, not files, and missed it.

Full suite: **14,301 / 1,150 → 14,339/14,339 tests across 1,150 files**. Files: +1 (`brief194.test.tsx`), −1 (`cb88InsightsEngagement.test.tsx`). Cases: +66 new, −28 removed (18 + 6 + 1 + 3) = +38. The 15 renames are count-neutral. `reconciliation.json` compares every full case name and file against Brief 193's four quarters; no other file or name changed.

`oj typecheck -b --noEmit` exited 0 (`typecheck.txt`). Platform check 15:06:53 UTC: build OK.

## Not verified

- The side-by-side picture check against the mock ran before the local chips and three small spacing fixes went in; it was not re-photographed afterwards.
- Nothing was checked signed in or on a phone. Nothing was published.
