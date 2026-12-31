# Brief 284 — top post no-bounce: final verification

Exact supplied patch commit: `18f7f1992a` (four files only).
SHA-256: `513bc6939e8a3fc99dcb9355680775804aa1a4a84a0a5e296e8c92c17fc77d83`.
Strict hunk replay; required diff check printed nothing immediately after the patch commit and on final recheck.

## Requested checks, in order

1. `bunx vitest run src/test/brief284.test.tsx src/test/brief283.test.tsx src/test/brief254.test.tsx --maxWorkers=2`: 3 files / 51 passed / 0 failed / 0 skipped. New Brief 284 5/5; unchanged Brief 283 12/12; unchanged Brief 254 34/34.
2. Platform compilation: `build 2026-12-31T11:49:19Z — build OK`. Final `oj typecheck -b --noEmit`: exit 0. Project instructions prohibit `tsc`; these are the permitted compilation checks.
3. `bunx eslint src/components/feed/scrollIdle.ts src/components/feed/stableDrops.ts src/components/feed/feedShapeHold.ts src/test/brief284.test.tsx`: exit 0, no output.
4. Full suite: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief284-no-bounce/partN.json`; `--bail=1` for parts 2–4 only, so part one's inherited failure stays unsuppressed.

| Part | Files | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|
| 1 | 320 | 4,134 | 4,133 | 1 | 0 |
| 2 | 320 | 4,229 | 4,229 | 0 | 0 |
| 3 | 320 | 4,405 | 4,405 | 0 | 0 |
| 4 | 318 | 4,377 | 4,377 | 0 | 0 |
| Total | 1,278 | 17,145 | 17,144 | 1 | 0 |

All 1,278 file entries are unique across the four parts. Zero runtime-error suites. Each part was committed before the next started: part 1 `f2d6d9cf76`, part 2 `cc2e572aad`, part 3 `7523d19494`, part 4 `1749fc7506`.

The only failure is `src/test/honoursStageB.test.ts:135:71`, "handicap erasure touches every table it did before, minus the dropped ones":

```text
AssertionError: expected [ 'comments_v2', …(28) ] to deeply equal [ 'comments_v2', …(30) ]
```

This is the supplied brief's known inherited Phase 4 invite-erasure failure. Neither that test nor `whsErasure.ts` was changed. Full stack is recorded in part1.md. Every other test passed, including all five new Brief 284 cases.

## Count reconciliation

Before: 1,277 files / 17,140 tests / 17,139 passed / one inherited failure / zero skipped.
After: 1,278 files / 17,145 tests / 17,144 passed / the same inherited failure / zero skipped.
Only delta: new `src/test/brief284.test.tsx`, five supplied cases T1–T5. Cross-checked every file's case count against the saved prior suite. No existing test edited, renamed or deleted; no other per-file count delta.

## Scope and verification limits

No SQL, migrations, generated types, feed_config, round_pool_cap, CardFeed, LightCardFeed, SettledSlot, caller or hold-rule changes. SCROLL_IDLE_MS stays 250; LATE_READ_CAP_MS stays 1500. No publication or deployment.

Chromium served-module fixture passed drag 70, idle correction 120 and touch-stop 50. This is not a signed-in feed check. `lovable auth-session --json --self` refused because the project uses a user-managed backend; live signed-in Clubhouse and profile scrolling remain unverified.
