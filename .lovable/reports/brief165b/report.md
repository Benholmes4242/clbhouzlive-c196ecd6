# Brief 165b — Pasting a video title inserts it twice

## Fix (§1)
- `src/features/post-v2/components/video/VideoComposerFields.tsx`: the line-break paste branch of the title wrapper's `onPasteCapture` now calls `e.stopPropagation()` after `e.preventDefault()`. Nothing else changed.
- Search for other wrappers inserting pasted text around a `MentionsComposerInput`: `rg -n "onPaste" src` finds only this wrapper and `OtpSheetContent.tsx` (an OTP field, not a mentions input). No other fix applied.

## Tests (§2)
- New `src/test/brief165b.test.tsx`, 3 cases, real react-mentions (not mocked). With the fix removed temporarily, the "Round at " case failed with `"A Crappy Golfer's Guide to Breaking 80Round at "`, confirming it exercises the fault; fix restored. In jsdom the empty-title case passes either way, because react-mentions' second splice replaces the value rather than doubling it there.
- Focused + related: brief165b 3/3, composerTagging 12/12, pf3aVideoUi 13/13 (28/28).

## STOP before shards (§3) — resolved
The earlier stop (no Brief 165 total to reconcile against) was resolved by Ben's ruling of 12 Dec 2026: Brief 165's shards ran first and reconciled at 13,579 / 1,121; these shards followed.

## Full suite — 12 Dec 2026
Command per shard: `bunx vitest run --shard=n/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief165b-sN.json`. Each JSON committed alone before the next shard started.

| Shard | Passed | Files | Commit |
|---|---|---|---|
| s1 | 3,259/3,259 | 281 | `5cdf943f9c` |
| s2 | 3,313/3,313 | 281 | `dfb868b696` |
| s3 | 3,436/3,436 | 281 | `822e7ce891` |
| s4 | 3,574/3,574 | 279 | `9ec1b4bca9` |

Reconciled by name against the Brief 165 shard JSONs (`reconciliation.json`): before **13,579 / 1,121**, after **13,582 / 1,122**. Sole delta: `src/test/brief165b.test.tsx` 0 → 3. No test deleted, renamed or rewritten. No deployment (client-only fix).
