# Brief 135 — STOP (first affected run)

Baseline: Brief 134's verified total of **13,066 tests / 1,083 files** (report a6cf7f5ac0).

## What's built (not yet verified by a passing run)
- `PostReviewPicker.tsx` + `post-review-picker.css`: portal, Z.postPicker 1410, blur backdrop with an opaque fallback, two equal flex tiles measured to the nav top, copy and buttons, chips fixed at open, 250px tight rule, narrow (<360) and wide (≥430) rules, motion (220 in, 180 out, 40ms stagger, no scale, reduced-motion fade), dialog semantics, focus on the Review tile, Escape, backdrop and gap tap, swipe down over 80px or a flick, sheet-history marker, body scroll lock, and anchored Library and Camera inputs. The ComposerFlowSheet header block is copied word for word.
- `ComposerFlowSheet.tsx`: same name, props and file; renders the picker; pendingNav and afterSheetHistorySettled are unchanged.
- Nav: the post slot uses ink/dim (both amber values removed, comment rewritten), a lucide Camera row `camera`, and while open X plus Close, aria-label t('close'), aria-expanded, the other items at opacity .28, pointer-events none and tabIndex -1. It is raised to Z.postPicker + 1 and forced visible. Suggestions are prefetched on pointerdown.
- `prefetchReviewSuggestions` in useReviewSuggestions.ts uses the same key and queryFn.
- Locale keys picker.* and nav.close are in all six files. CSS removed: every rule except `.post-or-review-surface` and `.post-or-review-surface>div:first-child`, which KeyboardSearchSheet.tsx:29 uses.

## Affected run (27 files): 421/449, 28 failures
Expected under the brief's authorised edits, not yet applied:
- postReviewTab "renders POST, the arrows and REVIEW…": `expected [ 'post', 'camera', 'review' ] to deeply equal [ 'post', 'arrows', 'review' ]` (postReviewTab.test.tsx:29).
- postWizard128 :55 and :63: the old sheet's structure (`expected [] to deeply equal [ 'review', 'post' ]` at :57; `expected to have a length of 2 but got +0`).

**Unexpected, needing a ruling:**

1. **No QueryClient (12 tests).** navSq1 (2), navTourLiveLabel (3), postReviewTab "labels the tab…" (1) and roundsGateNav (6): `Error: No QueryClient set, use QueryClientProvider to set one at GlobalBottomNavigation (src/components/GlobalBottomNavigation.tsx:169:23)`. The cause is the app: the new prefetch calls `useQueryClient()`, and these tests render the nav without a provider.
   *Proposed app fix, no test edit:* read the client with `useContext(QueryClientContext)`, which doesn't throw, and skip the prefetch when there's none. The nav would render without a provider, as it did before.

2. **postOrReviewSheet mock (12 tests).** Every test in the file fails with `[vitest] No "pushSheetEntry" export is defined on the "@/components/ui/sheetHistory" mock` (mock at postOrReviewSheet.test.tsx:21). Before, the mocked BottomSheet held the marker; the picker now calls pushSheetEntry and releaseSheetEntry itself, as the brief requires. The brief authorises edits to this file's assertions on the old sheet, not to its mock.
   *Proposed test edit, for authorisation:* add `pushSheetEntry: () => null, releaseSheetEntry: () => {}` to that mock line, then rewrite the old-sheet assertions as authorised.

3. **wizardFixes134.test.tsx:200 (1 test).** "src/features/composer-flow/ComposerFlowSheet.tsx uses the canvas sheet surface": `expected '/**\n * ComposerFlowSheet — direct Po…' to contain 'pw134-sheet'`. Brief 135 replaces the BottomSheet with the full-screen picker, so the canvas sheet class has nowhere to go. The two briefs conflict here.
   *Options:* (a) authorise removing the ComposerFlowSheet entry from that `tagged` list; or (b) keep a `pw134-sheet` mention in ComposerFlowSheet. Option (b) satisfies the text check without being a sheet, so I don't recommend it.

## Open conflict with the mock
- Chip max-width. The brief says `calc(50% - 4px)`; the mock's `.qcp` has `max-width:100%`, and its caption reads "One course takes the full row." As built: `calc(50% - 4px)` when there are two chips, and 100% when there is one. Please confirm or rule.

No SQL, migrations or feed_config. The full shards have not been run.
