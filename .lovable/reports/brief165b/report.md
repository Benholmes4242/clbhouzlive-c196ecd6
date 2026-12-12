# Brief 165b — Pasting a video title inserts it twice

## Fix (§1)
- `src/features/post-v2/components/video/VideoComposerFields.tsx`: the line-break paste branch of the title wrapper's `onPasteCapture` now calls `e.stopPropagation()` after `e.preventDefault()`. Nothing else changed.
- Search for other wrappers inserting pasted text around a `MentionsComposerInput`: `rg -n "onPaste" src` finds only this wrapper and `OtpSheetContent.tsx` (an OTP field, not a mentions input). No other fix applied.

## Tests (§2)
- New `src/test/brief165b.test.tsx`, 3 cases, real react-mentions (not mocked). With the fix removed temporarily, the "Round at " case failed with `"A Crappy Golfer's Guide to Breaking 80Round at "`, confirming it exercises the fault; fix restored. In jsdom the empty-title case passes either way, because react-mentions' second splice replaces the value rather than doubling it there.
- Focused + related: brief165b 3/3, composerTagging 12/12, pf3aVideoUi 13/13 (28/28).

## STOP before shards (§3)
The brief reconciles against "the Brief 165 total", but Brief 165 has none: it is stopped at 8/9 (`src/test/brief165.test.tsx:193:15`, case 8, footer button lookup) and its shards never ran. A full run would also hit that known failure. s1–s4 are held pending a ruling.
