# Brief 242: remove the app-wide fetch block

Saved 21:07 UTC, 21 Dec 2026 (724a833d19). No database change, no deploy.

## Lines removed
- src/utils/r2OnlyUpload.ts: old lines 80-111 (the TODO comment, `r2PolicyEnforced`, `enforceR2OnlyPolicy`). `uploadToR2Only` and `deleteFromR2Only` unchanged.
- src/hooks/useImageUploadSafeguard.ts: deleted (20 lines).
- src/App.tsx: line 61 import and the call at 1121-1123.

## Item 2 search
`window.fetch =`, `globalThis.fetch =`, `XMLHttpRequest.prototype`, `storage/v1` across src: the only hit was r2OnlyUpload.ts. XMLHttpRequest is used (not patched) by cloudflareUpload.ts, useMediaUpload.ts, reviewUploadController.ts. The Supabase client's `guestAwareFetch` does not block storage. Nothing depended on the block.

## Tests
New: src/test/brief242.test.ts (4). No existing test edited.
Before (Brief 240): 16,381 / 1,228 files / 0 failed.
After: 16,428 / 1,230 files / 5 failed (+43 brief241, +4 brief242).
Parts: 3,939 (2 failed) / 4,042 / 4,269 (2 failed) / 4,178 (1 failed).
All five failures come from Brief 241's new get_status_marks read, in tests that count reads:
wagrAmBadge.test.tsx:31 (2), exploreSheetShell.test.tsx:86, likesSheetTiers.test.tsx:65, competitionBoards.test.tsx:73.

## Preview
Not done: a signed-in session cannot be made for this project from here.
