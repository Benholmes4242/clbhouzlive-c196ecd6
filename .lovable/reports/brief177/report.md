# Brief 177 — Review confirmation buttons match the post confirmation

Command for every run: `bunx vitest run … --maxWorkers=2 --reporter=json`.

## Result
Full suite **13,898 / 1,133 → 13,913 / 1,134** (+15 cases, +1 file). Every case passes.
- `src/test/brief177.test.tsx`: 0 → 15 (new). Sole difference; see `reconciliation.json`.
- `src/test/reviewConfirmationRedesign.test.tsx`: 20 → 20, same case names (only button names inside three cases changed).

| Run | Passed | Files | Commit |
|---|---|---|---|
| brief177.test.tsx | 15 / 15 | 1 | 38896bd32a |
| Related | 3,403 / 3,403 | 186 | 2d45689406 |
| Shard 1 | 3,307 / 3,307 | 284 | 73f2a7054b |
| Shard 2 | 3,316 / 3,316 | 284 | 22c2cf64e2 |
| Shard 3 | 3,614 / 3,614 | 284 | 4d949e00ff |
| Shard 4 | 3,676 / 3,676 | 282 | 12a790dc71 |

## Files changed
- `src/features/review-v2/components/ReviewReceipt.tsx` — footer only: `.pw-outcome-buttons` with `data-single`; live and shared gives outline "Back to course" (`action('back')`) then white "View post" (`action('clubhouse')`); every other state one white button with the unchanged handler. The `rw-btn` button and the `receipt-clubhouse` link are gone. Footer div, ref and measuring kept.
- `src/features/review-v2/components/reviewReceipt.css` — `.receipt-footer` border-top and padding only; `.review-receipt .receipt-clubhouse` rule deleted. `.receipt-content` untouched. No button styles added.
- `src/locales/{en,en-XA,de,es,ja,ko}/courses.json` — `review.wizard.receipt.clubhouse` = "View post"; new `backCourse` = "Back to course" directly after `back`. All six files held plain English for the neighbours, so plain English is used.

## Authorised test edits (test-edits.diff)
`src/test/reviewConfirmationRedesign.test.tsx`, button names only:
- "close and primary return to the course with separate actions": 'Back to Royal Norwich' → 'Back to course'.
- "share off is saved and never links to Clubhouse": 'See it in the Clubhouse' → 'View post'.
- "uploading has count/bar; publishing fills bar; published flips in place": both 'See it in the Clubhouse' → 'View post'.
No test deleted or renamed; no other test edited.

## brief177.test.tsx (15 cases)
The eight listed. Case 6 runs for three states and case 8 once per locale, which is why eight items make fifteen cases. Case 1 also checks the computed 52px / 15.5px / 600 / no-transform / 8px gap from post-wizard128.css.

## Brief vs mock
No disagreement found: the mock's four footers match §1 (order, outline/white, single full-width button, wording).

## Not checked
Nothing was checked signed in or on a real phone; the footer against the mock on a device is unverified.
