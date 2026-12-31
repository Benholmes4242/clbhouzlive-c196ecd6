# Brief 284 — top post no-bounce

Patch SHA-256: `513bc6939e8a3fc99dcb9355680775804aa1a4a84a0a5e296e8c92c17fc77d83`.
Exact patch commit: `18f7f1992a`. Strict hunk replay, four files; required diff check printed nothing.

1. `bunx vitest run src/test/brief284.test.tsx src/test/brief283.test.tsx src/test/brief254.test.tsx --maxWorkers=2`: 3 files / 51 passed / 0 failed / 0 skipped; 5 + 12 + 34. No database requests.
2. Platform build-errors.log: `build 2026-12-31T11:49:19Z — build OK`. This is the required compilation check instead of the brief's `tsc`, which project instructions prohibit.
3. `bunx eslint src/components/feed/scrollIdle.ts src/components/feed/stableDrops.ts src/components/feed/feedShapeHold.ts src/test/brief284.test.tsx`: exit 0, no output.
4. Full suite in progress; inherited `honoursStageB.test.ts:135:71` remains unsuppressed. Any other failure stops.

Tests before: 1,277 files / 17,140 tests. After expected: 1,278 files / 17,145 tests. Delta: only new `src/test/brief284.test.tsx`, five supplied tests T1–T5. No existing test edited, renamed or deleted; no erasure changes.

No SQL, migrations, generated types, feed_config, round_pool_cap, caller files, hold rules or deployment changes. Signed-in live scrolling is not verified; focused tests exercise the supplied anchor behaviour.

Additional Chromium check: served `stableDrops.ts` / `scrollIdle.ts` modules in an isolated same-origin fixture preserve drag 70, idle correction 120 and touch-stop 50. This is not signed-in Clubhouse/profile proof. `lovable auth-session --json --self` refused: the user-managed backend does not provide Lovable-minted sessions. No credentials or live member writes used.
