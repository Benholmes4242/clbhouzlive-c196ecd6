# Brief 134 — report (after Ben's ruling on stop 9f84364156)

## Ruling applied
1. Skeleton kicker in `SkeletonSection` (ReviewCourseSearchSheet.tsx) no longer carries `data-eyebrow`; class and `style={{ color: A.INK }}` kept. No test edit.
2. The three in-run corrections stand as made (data-skeleton-list; review-mode-scoped CSS; see stop.md).
3. Option B: a strip tile only sets the hero shot, with or without a course. The no-course branch that opened the editor is removed (StageComposer.tsx `openShot`). Pencil = editor, chip = tag sheet.
   - Authorised edit, `src/test/pf3aVideoComposerMounted.test.tsx:83`. Old: `fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));` New: `fireEvent.click(screen.getByRole('button', { name: 'Edit photo 2' }));`. The pencil's accessible name is `Edit ${kind} ${i + 1}` with kind `photo`, so it's `Edit photo 2`, as the ruling expected. The test passes.
   - New test in `wizardFixes134.test.tsx`: "Ben ruling (Brief 134 Option B): a tile tap with no course › changes the photo at the top and opens no dialog". To make room for it, the file's own `useStageComposer` mock now reads `media` from its hoisted state, which defaults to the same single photo. This is a new file in this brief, so no prior assertion changed.

## Runs
- Affected: 86 files (Brief 134's 85 plus brief18EyebrowInk), 934/934 passed, no failures. Commit 3b5bca07fb.
- Shards, sequential, each JSON committed before the next: 1: 3,139/271 files; 2: 3,184/271; 3: 3,294/271; 4: 3,449/270. All passed.

## Totals
Before (Brief 133): 13,043 tests / 1,082 files. After: **13,066 tests / 1,083 files**.
Reconciliation by file: the only difference is `src/test/wizardFixes134.test.tsx`, which is new with 23 tests (22 in the brief plus 1 for the ruling). Every other file has the same count.

## Step 2 measurements (320×568, 390×844, 430×932)
Not taken. The review score step needs a signed-in member and a course, and the sandbox browser is signed out, so the courses page lists no course links to open. Ben needs to check this on a device.

No SQL, migrations or feed_config.
