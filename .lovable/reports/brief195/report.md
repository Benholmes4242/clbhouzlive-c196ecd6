# Brief 195 — Insights: two small fixes

## Current result

Both front-end fixes are complete:
- `src/components/business/insights/insightsUi.tsx`: `splitShares` works out each split together using largest remainder. It floors the shares, then allocates remaining percentage points to the largest remainders, breaking ties by row order. Positive-total splits sum to 100%; zero-total splits show all zeros. `SplitBar` uses these values for both How they found you and On the course. Single-value `sharePct`, counts, segment widths, colours and row order are unchanged.
- `src/index.css`: `.ins-linkr` has `padding: 12px 0 0`, removing the course link row's side inset.

No SQL, migration or server change. Nothing published or deployed.

## New tests

`src/test/brief195.test.tsx`: **13/13**, also included in the related run and the four quarters. Covers 9/15 → 38/62; equal thirds → 34/33/33 with earlier-row tie priority; 2/1 → 67/33; single row; zero total; random integer-count splits of one to six rows; unchanged single-value rounding; both rendered split bars; and the course link row's exact padding and presence.

## Existing test edited

Only `src/test/brief194.test.tsx`, line 460, was edited, after Ben's “Approve the edit”. Test: **“the split: members and visitors always, no-home-club only above 0, with shares”**.

```diff
-    expect(all(c, '[data-card="course"] [data-share]').map(s => s.getAttribute('data-share'))).toEqual(['97', '1', '3']);
+    expect(all(c, '[data-card="course"] [data-share]').map(s => s.getAttribute('data-share'))).toEqual(['97', '1', '2']);
```

Why: the 147/1/4 fixture formerly rounded to 101%; together its shares now total 100%. Name and all other assertions unchanged; Brief 194 remains 66 cases. No existing case or file deleted, renamed or rewritten. Exact diff in `test-edits.diff`; historical failure and proposed correction in `stop.md` (resolved by approval).

## Related checks and quarters

Related command: `bunx vitest related --run src/components/business/insights/insightsUi.tsx src/index.css src/test/brief195.test.tsx --maxWorkers=2 --reporter=json` — **266/266 across 12 files**, `related.json`.

Full-suite command: `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json`.

| Quarter | Passed/executed | Files | Original commit | Retained snapshot commit |
|---|---:|---:|---|---|
| 1 | 3,402/3,402 | 288 | 395402d3fb | 5648b247e0 |
| 2 | 3,528/3,528 | 288 | d68eef1bd7 | 3db7244177 |
| 3 | 3,655/3,655 | 288 | 18a33a7a9c | 44e47174eb |
| 4 | 3,767/3,767 | 287 | 92c48fe681 | 0fc2676435 |

Each JSON was committed before the next quarter started. The resumed snapshot did not retain those commits on the branch; the exact results were subsequently retained in four separate commits, not rerun. All cases and all files pass; the runner checks both.

## Totals and reconciliation

**14,339 tests / 1,150 files → 14,352/14,352 tests / 1,151 files.** Sole delta: `src/test/brief195.test.tsx` adds 13 cases and one file. All existing filenames and full case names/counts are unchanged. `reconciliation.json` compares every file and case name against Brief 194's s1–s4 records.

`oj typecheck -b --noEmit` exited 0; `typecheck.txt` is empty because the successful command emitted no diagnostics.

## Not verified

No signed-in or phone check was performed for Brief 195. Rendered split values were exercised with mocked reads in the page tests; the padding was checked in the stylesheet, not in a fresh phone screenshot. Ben's signed-in phone confirmation remains open.
