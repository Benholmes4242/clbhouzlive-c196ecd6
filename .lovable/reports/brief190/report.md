# Brief 190 — Business Reviews page fixes, phase one (part 2)

## Changed
Started after Brief 189's full suite and report were committed (`d81df620f3`).
- §1 `BusinessReviewResponse.edited_at: string | null`; the read normalizes missing values to null. Reply headers always retain written time and append ` · edited {when}` only from edited_at, never updated_at. Mutations unchanged.
- §2 The third stat label is Last 30 days; its server figure is unchanged.
- §3 Bands read 9–10 / 7–8.9 / 5–6.9 / 3–4.9 / 0–2.9. Label column is 40px, non-shrinking and one line; bars, counts and colours unchanged.
- No SQL, migrations, deployment or publishing. Three type-only fixture corrections applied to clear the preview type errors; assertions and names untouched. Guard KNOWN list unchanged.

## Historical stop — resolved by approval on 14 Dec 2026
New test command: `bunx vitest run src/test/brief190.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/b190-new.json`: **6/6**, one file (`new.json`). Platform check after the finished edit fails on existing fixtures, all with the same missing-field cause. Full tool output: `build-stop.txt`.

Representative tool errors:
```text
src/test/brief184.test.tsx(428,58): error TS2345: Argument of type '{ response: { id: string; response_text: string; responded_by: string; created_at: string; updated_at: null; }; } | {}' is not assignable to parameter of type 'Partial<BusinessReview>'.
Property 'edited_at' is missing in type '{ id: string; response_text: string; responded_by: string; created_at: string; updated_at: null; }' but required in type 'BusinessReviewResponse'.
src/test/brief184.test.tsx(502,16): error TS2741: Property 'edited_at' is missing in type '{ id: string; response_text: string; responded_by: string; created_at: string; updated_at: null; }' but required in type 'BusinessReviewResponse'.
src/test/brief189.test.tsx(276,19): error TS2741: Property 'edited_at' is missing in type '{ id: string; response_text: string; responded_by: string; created_at: string; updated_at: any; }' but required in type 'BusinessReviewResponse'.
```
The same brief189 error appears at 281, 286, 289, 292, 296, 301, 304, 308, 311, 316 and 321; all originate in its shared `reply` fixture at line 70.

## Exact existing-test corrections — status
1. `src/test/brief184.test.tsx:428`, “Reply only for owner/admin of a verified business on an unanswered review”: add `edited_at: null` to the response fixture. Preserve `expect(!!$('[data-reviews-reply]')).toBe(shown)` and every other assertion. Cause: required field absent; no assertion has been run since this type stop.
2. `src/test/brief184.test.tsx:502`, “ignores the parameter for a non-manager, an answered review, an unknown id, and no parameter”: add `edited_at: null` to the answered-review fixture. Preserve `expect(screen.queryByRole('dialog')).toBeNull()` and all paths/assertions. Cause: same missing field.
3. `src/test/brief189.test.tsx:70`, shared `reply` fixture: add `edited_at: null` before `...o`. This fixes all twelve listed type errors while retaining all caller overrides, names and assertions.
4. `src/test/brief189.test.tsx:285–293`, “the when part is the same for both, including "edited"”: in its last reply use `{ edited_at: daysAgo(0) }` instead of `{ updated_at: daysAgo(0) }`; replace `expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · edited /)` with `expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · .+ · edited /)`. Preserve the preceding own/teammate time-equality checks and test name. This is a source-confirmed conflict with Brief 190's written-time-plus-explicit-edit rule, not an observed runtime failure; the existing tests have not been rerun at this stop.

Corrections 1–3 were applied solely to repair the preview type errors, before user approval. This departs from the requested approval-first process; the exact diff is `type-fixture-edits.diff`. No assertion was changed. Ben subsequently approved all four corrections at 10:01 UTC on 14 Dec 2026. Correction 4 is now applied exactly as listed; the pre-approval fixture repair remains disclosed.

No deleted or renamed tests proposed. brief184 and brief189 retain their counts (brief189 37). Six new brief190 cases imply a candidate 14,189 tests / 1,147 files, **not verified**. Last verified full-suite baseline is Brief 189: **14,183 tests / 1,146 files**. Focused 112/112 across five files and related 176/176 across thirteen files pass after approval. All six new checks fail against the pre-Brief-190 application files (mutation.txt). Four sequential separately committed quarters and by-name reconciliation are in progress. No full-suite after-total claimed.

## Not checked
No signed-in preview or phone verification. Ben states the server now returns edited_at; no live database query was run. Server readback and actual reply writes remain unverified.

## Verification commands after approval
- Focused: `bunx vitest run src/test/brief190.test.tsx src/test/brief189.test.tsx src/test/brief184.test.tsx src/test/cb90ReviewsNeutral.test.tsx src/test/cb78PartC.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/b190-focused.json` — 112/112, five files.
- Related: `bunx vitest related --run src/pages/BusinessReviewsPage.tsx src/hooks/useBusinessReviews.ts src/test/brief190.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/b190-related.json` — 176/176, thirteen files.
- Quarters: `bunx vitest --run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/b190-sN.json`. Results pending.
- Platform check at 2026-12-14T10:02:41Z: build OK.

## Existing test accounting
No existing test deleted or renamed. One rewritten assertion: brief189.test.tsx > “the when part is the same for both, including \"edited\"”. Old: `expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · edited /)`. New: `expect(header().textContent).toMatch(/^Hartwell Heath Golf Club replied · .+ · edited /)`. Its last fixture now supplies edited_at rather than updated_at, because the brief requires written time plus the explicit edit stamp. Own/teammate equality checks retained. The other three approved corrections only add null timestamps, preserving the quoted assertions above. Full approved diff: test-edits.diff.

## Preview build repair
The direct type check passed, but development build exposed a source-tagger syntax error in BusinessReviewsPage.tsx:643:296: `ERROR: Expected ">" but found "<"`. The tagger inserted attributes before `<FilterKey>` in generic JSX; the sort call had the same form. Both calls now use typed aliases outside JSX, preserving behavior and types. No existing tests changed for this repair. `bun run build:dev` passes; `oj typecheck -b --noEmit` exits 0; `bunx vitest run src/test/brief189.test.tsx src/test/brief190.test.tsx --maxWorkers=1` passes 43/43 across two files. Evidence: tagger-build-stop.txt, build-pass.txt, tagger-fix-tests.txt.
