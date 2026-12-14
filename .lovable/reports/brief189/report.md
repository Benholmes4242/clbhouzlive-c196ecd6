# Brief 189 — Business Reviews page fixes, phase one (part 1)

## Changed
- §1 Independent All / Awaiting reply filter and Most recent / Lowest rated sort groups, one selected per group, separated by a 1px × 18px hairline with 4px margins. Neither resets the other or course scope. `?filter=unreplied` and `?reply=` preserved.
- §2 Collapsed review text replaces line-break runs and surrounding whitespace with a single space; expanded text retains the original paragraphs. Clamp detection uses the collapsed text.
- §3 Summary reads `out of 10 · {count} review(s)`.
- §4 Reply attribution reads You only for the responding viewer, otherwise the full business name, with truncation. Unknown business name temporarily reads Replied. Time presentation is unchanged in this brief.
- Only `src/pages/BusinessReviewsPage.tsx` changed. No SQL, migrations, server changes, deployment or publishing; protected feed helpers and button guard KNOWN list untouched.

## Existing test edits
None. No existing test deleted, renamed or rewritten. New `src/test/brief189.test.tsx`: 37 cases. Mutation check against `30fdbe507c`: 33 fail without the changes; four preserved-behaviour checks pass (`?reply`, More detection, text without line breaks, own-reply Edit/Delete). Evidence: `mutation.txt`.

## Tests
Commands: `bunx vitest run <focused files> --maxWorkers=2 --reporter=json`; `bunx vitest related --run src/pages/BusinessReviewsPage.tsx src/test/brief189.test.tsx --maxWorkers=2 --reporter=json`; `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b189-sN.json`.

| Run | Passed / executed | Files | Commit |
|---|---|---|---|
| Focused | 205 / 205 | 11 | 5be2cd3764 |
| Related | 108 / 108 | 5 | 3eff91df85 |
| Shard 1 | 3,404 / 3,404 | 287 | db7ea7e650 |
| Shard 2 | 3,443 / 3,443 | 287 | 3d657a4854 |
| Shard 3 | 3,644 / 3,644 | 287 | a826c38860 |
| Shard 4 | 3,692 / 3,692 | 285 | 21747fa507 |

Full suite: **14,146 tests / 1,145 files → 14,183 tests / 1,146 files**. Sole delta: `brief189.test.tsx` +37 tests / +1 file. All existing names and counts unchanged; no duplicate or missing files. By-name evidence: `reconciliation.json`. Each quarter JSON committed separately before the next started.

An initial quarter-two run was cancelled after 19 seconds to keep Brief 190's prepared, unbuilt tests outside this inventory. No result from that cancelled run is used. Brief 190's tests remained under `/tmp` for all accepted quarters.

Typecheck: `oj typecheck -b --noEmit`, exit 0 during the build. Newest platform check at 2026-12-14T09:53:06Z: build OK. No unexpected test failure.

## Readings and not checked
- Divider margins add to the row's existing 8px gap, giving 12px clearance each side.
- Narrow phones retain the old row's sideways scrolling.
- Before the business name loads, a teammate's reply reads `Replied · {when}`.
- No signed-in preview or phone verification; actual server reads, reply writes, device clamp behaviour and long-name truncation remain unverified.
