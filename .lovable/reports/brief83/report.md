# Brief 83 — The verdict

## Approved test fix
`src/test/courseVerdict83.test.tsx` (new file): Par 4 sample average `hole(1, 4, 0.93)` → `hole(1, 4, 0.9)`, so the Par 4 mean is (0.90 + 1.30) / 2 = 1.10; expected text `+1.12 a hole` → `+1.10 a hole`. No other edits; no app code changed.

## Checks
Focused: 32/32 (courseVerdict83, courseVerdict, courseDetailHeadingCanon, courseTitleNameVerdict, eyebrowColourCanon).
Shards, one per call, sequential, foreground, JSON: 2,845/258; 2,761/258; 2,829/258; 3,113/257. Zero failures, zero skips.

## Reconciliation (against Brief 82: 11,539 / 1,030)
| File | Before | After | Δ |
|---|---|---|---|
| src/test/courseVerdict83.test.tsx (new) | – | 9 | +9 |
| All other 1,030 files | 11,539 | 11,539 | 0 |
| **Total** | **11,539 / 1,030** | **11,548 / 1,031** | +9 / +1 |

No tests removed or renamed; no existing test edited. Screenshots unavailable (course pages require sign-in).
