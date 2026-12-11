# Brief 161 — STOP at shard 3

Baseline: **13,519 tests / 1,115 files** (Brief 160). Expected inventory after this brief: **13,544 / 1,116**, solely `src/test/brief161.test.tsx` (+25 tests / +1 file). No existing test was edited, deleted or renamed.

## Completed checks

- Focused: **25/25**, `src/test/brief161.test.tsx`.
- Typecheck: `oj typecheck -b --noEmit` passed.
- Related: **1,177/1,177**, 63 files in the explicit invocation; saved in `related.json`.
- Shard 1: **3,243/3,243**, 279 result files; `s1.json`, commit `282747779a`.
- Shard 2: **3,333/3,333**, 279 result files; `s2.json`, commit `133db1f580`.

## Unexpected failure — stopped

Shard 3: **3,393/3,394**, 279 result files; `s3.json`.

- File: `src/test/fixOverflowSource.test.ts`
- Line: **66**
- Case: `FIX_OVERFLOW_1 scoped source contracts all non-test inline grids declare columns except the three wizard-owned files`
- Assertion: `expect(violations).toEqual([])`
- Actual: **two violations**. Both are new Brief 161 inline `display: 'grid'` style objects in `src/components/courses/RequestCourseSheet.tsx`: the 32px Close button and the 56px outcome icon circle. Neither declares one of the source contract's required column properties.
- Tool words: `AssertionError: expected [ …(2) ] to deeply equal []`

Per the standing rule, there was no retry, no application fix, no existing-test edit, no shard 4 and no deployment after this failure. The requested ruling is whether to add `gridTemplateColumns: 'minmax(0, 1fr)'` to those two Brief 161 grid style objects only, leaving the source-contract test and every assertion unchanged.
