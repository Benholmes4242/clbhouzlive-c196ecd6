# Brief 196 — Your courses fixes, part one

## Result

All three scoped fixes are complete (source commit `d5533f4a5e`):

1. Course chip counts use `toLocaleString('en-GB')`: 1751 and 1594 render as **1,751** and **1,594**. Labels and shared RailChips are unchanged.
2. `splitShareLabels(counts)` computes each split together. Sub-1% rows retain their existing labels (`0%`, `<0.1%`, or one decimal); remaining rows use largest remainder, with earlier-row tie priority, to share 100 minus the rounded combined true sub-1% share. Zero-total rows are all `0%`. It is used by How it plays (including ace/albatross when shown), expanded per-hole rows and Who plays here. Shared `splitShares` gains optional points/total arguments; its Insights defaults and single-value `howItPlaysShare` stay unchanged.
3. Rank 1 reads **“Hole {n} plays hardest”**; all other ranks retain their ordinal wording.

Sub-1% labels are deliberately retained: the displayed labels are not promised to sum arithmetically to precisely 100.0% when fractional or `<0.1%` labels are present. The whole-number allocation follows §2's explicit rule.

No change to useClubCourseAnalytics, useClubCourseLink, server functions, feed_config, get_suggested_feed_v3, RailChips or locked profile reads.

## New tests

`src/test/brief196.test.tsx`: **16/16**, included in the related run and all-suite quarters. Covers both formatted chip values; the exact East outcome and handicap-band labels; zero/empty/single splits; earlier-row ties; preserved under-1% labels; combined small-share rounding; random 2–8-row splits without sub-1% rows; unchanged single-value and Insights behaviour; all three rendered splits including ace/albatross; and rank-1 versus rank-4 wording.

## Existing test edited

Only `src/test/cb94CardAgainstCourse.test.tsx`, after Ben's **“Approve the edit”**, committed `271120189f`. Case: **“renders the brief-provided Sundridge result in harder/easier rank order without reading raw rows”**.

```diff
-    const expected = [['18', '1st', '5'], ['15', '7th', '11'], ['4', '8th', '4'], ['10', '12th', '7']];
+    const expected = [['18', 'hardest', '5'], ['15', '7th hardest', '11'], ['4', '8th hardest', '4'], ['10', '12th hardest', '7']];
-      expect(el.textContent).toContain(`Hole ${hole} plays ${rank} hardestYour card makes it ${index}`);
+      expect(el.textContent).toContain(`Hole ${hole} plays ${rank}Your card makes it ${index}`);
```

Why: rank 1 no longer says “1st hardest”; the full-line assertion still checks all four rows and card indices, including unchanged 7th/8th/12th wording. Name and case count unchanged. Exact diff: `test-edits.diff`. The initial failure in `stop.md` is resolved by that approval; no other existing test was edited for Brief 196. Brief 197's two separate CB92 edits are documented in its own report.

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
