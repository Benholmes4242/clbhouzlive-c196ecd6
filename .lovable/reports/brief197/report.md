# Brief 197 — Your courses fixes, part two

## Result

How it plays calls the mean **“average 18-hole score”**, or **“average 18-hole score, once a full round is in”** without a figure (source commit `5e1035e6d9`). The figure remains the server's avg_gross, formatted as before. No calculation or other tile changes. Tests find “typical” nowhere in the page's rendered text or the checked page/section source files.

## New tests

`src/test/brief197.test.tsx`: **6/6**, included in the related run and all-suite quarters. Covers the 85.3 figure and exact average label; the null figure and exact waiting label; unchanged other tiles; absence of “typical” on the mounted page with and without a figure, including an expanded hole; and absence in the checked page/section source files.

## Two authorised existing-test lines: before and after

Only `src/test/cb92HowItPlays.test.tsx`, the two lines expressly authorised by Brief 197:

1. Line 34, **“Sundridge East reads its tiles, rows, note and kicker”**:

```diff
-    expect(tiles()).toEqual(['81.7typical 18-hole score', '50%of holes made in par or better', '18hardest hole; your card makes it 5']);
+    expect(tiles()).toEqual(['81.7average 18-hole score', '50%of holes made in par or better', '18hardest hole; your card makes it 5']);
```

2. Line 65, **“null avg_gross gives a dash”**:

```diff
-    expect(tiles()[0]).toBe('–typical 18-hole score, once a full round is in');
+    expect(tiles()[0]).toBe('–average 18-hole score, once a full round is in');
```

Why: both encode the label this brief replaces. Names and counts are unchanged; no other assertion changed. Exact diff: `test-edits.diff`. Brief 196's approved two-line CB94 edit is documented in its own report. Its earlier failure blocked the joint run until approval, rather than being ignored or silently edited.

## Verification shared by both briefs

Brief 197 was already applied on top of Brief 196 when Ben approved the CB94 correction. These are **one final-state run covering both briefs**, not two independent full-suite runs. Both report folders contain identical `related.json` and `s1–s4.json`; do not add their totals together.

Related command: `bunx vitest related --run $FILES src/test/brief196.test.tsx src/test/brief197.test.tsx --maxWorkers=2 --reporter=json`, where `$FILES` is the non-test source list from `git diff --name-only c4cac1d507 HEAD -- src`: `src/components/business/insights/insightsUi.tsx`, `src/features/business/clubAnalytics/sections.tsx`, and `src/pages/ClubAnalyticsPage.tsx`.

**Related: 392/392 across 26 files.** All cases and all files pass.

Full-suite command: `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json`.

| Quarter | Passed/executed | Files | Original commit | Retained snapshot commit |
|---|---:|---:|---|---|
| 1 | 3,422/3,422 | 289 | 82541a4588 | e090b78fd0 |
| 2 | 3,530/3,530 | 289 | c626210839 | 69e0b4765f |
| 3 | 3,659/3,659 | 289 | bdf6a00a8f | 17a08d4815 |
| 4 | 3,763/3,763 | 286 | 5e48a946c3 | c236e9e50b |

Each quarter JSON was committed before the next quarter started. The resumed branch omitted those background commits; their exact JSONs were restored from the original commits, matched byte-for-byte against the task output files, and retained in four separate commits (each containing the same quarter in both report folders). No rerun was substituted. The runner requires `success === true`, zero failed test suites, zero failed cases, and every file marked passed.

## Full-suite totals and reconciliation

**14,352 tests / 1,151 files → 14,374/14,374 tests / 1,153 files.**

- `src/test/brief196.test.tsx`: 0 → 16 cases; one added file.
- `src/test/brief197.test.tsx`: 0 → 6 cases; one added file.
- Every existing filename and full case name/count is unchanged. No cases or files deleted or renamed.

`reconciliation.json` compares every file and every full case name against Brief 195's s1–s4, records the joint total, and identifies this brief's own contribution. Brief 196 contributes +16/+1 and Brief 197 contributes +6/+1; no intermediate full-suite result is claimed.

Final `oj typecheck -b --noEmit` exits 0 with no diagnostics (`typecheck.txt`). The latest preview build entry, 2026-12-14 16:12:59 UTC, is `build OK`.

## Not verified

No signed-in phone or fresh browser-picture check was performed for these briefs. Rendered values and interactions were exercised in tests with mocked reads, not against the live backend. Ben's signed-in phone confirmation remains open. No SQL, migrations, server changes, publishing or deployment.
