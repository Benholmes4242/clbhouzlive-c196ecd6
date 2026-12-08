# Brief 135 — final report

## Totals
Baseline (Brief 134): 13,066 tests / 1,083 files. Final: **13,077 tests / 1,084 files**, 0 failures.
Shards (sequential, JSON committed after each): 1 = 3,139 (e6f90178d5) · 2 = 3,184 (5aae57298c) · 3 = 3,294 (f3a66bc57a) · 4 = 3,460 (c12631ec48).
Affected rerun after stop 2 ruling: 460/460 across 27 files (69ace69ae5; affected-3.json).

## Reconciliation (+11 tests, +1 file)
- `src/test/postReviewPicker135.test.tsx` — new file, +12 (11 from stop 1 plus the guest pointerdown test from the stop 2 ruling).
- `src/test/wizardFixes134.test.tsx` — 23 → 22 (−1). Ruling stop 1 §3 option (a): removed the `tagged` entry `['src/features/composer-flow/ComposerFlowSheet.tsx', 'pw134-sheet']`; the list is parameterised, so one generated case goes. The picker is not a sheet.
- Every other file unchanged in count. `postOrReviewSheet.test.tsx` rewrites (authorised, quoted in stop2.md) kept its count; postReviewTab and postWizard128 authorised edits kept theirs.

## Stop 2 ruling
- GlobalBottomNavigation: prefetch member id from `useSupabaseSession().user?.id`; `useProfileData` removed from the nav (its only use). Key `['composer-review-suggestions', id]` unchanged.
- `QueryClientContext` check kept; prefetch skipped when `isGuestUser(user)`.
- No existing test edited.

## Chips
Intrinsic width, centred, never stretched; max-width calc(50% - 4px) with two, 100% with one; ellipsis only at max-width.

## CSS
Removed: every old post-or-review sheet rule. Kept: `.post-or-review-surface` and `.post-or-review-surface>div:first-child` (used by KeyboardSearchSheet.tsx:29).

## Tile heights
320×568, 390×844, 430×932: need a signed-in member (sandbox is signed out), as in Brief 134. Ben to check on device.

## Commits
fd4ff5ccbc (stop 1) · 0522af51d8 (stop 2) · 69ace69ae5 · e6f90178d5 · 5aae57298c · f3a66bc57a · c12631ec48 · this report.

No SQL, migrations, triggers or feed_config.
