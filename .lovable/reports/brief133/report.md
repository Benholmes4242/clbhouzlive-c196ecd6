# Brief 133 — A push never repeats its own text

## Result and scope
`outgoingPushCopy` retains the short-title early return exactly as before. For an overflowing title it trims, lowercases and removes trailing `. ! ?` for comparison only. If the normalised body equals or starts with the normalised title, it sends the original body alone; otherwise it retains the existing title-plus-body join. Queue rows and Activity titles remain untouched.

Added fixed outgoing titles: `reaction`, `like`, `post_like`, `review_like` → `❤️ New like`; `mention` → `@ You were mentioned`; `tag` → `🏷️ You were tagged`. Unknown types retain `clbhouz`. Comment/reply routing remains unchanged.

Verified input `Notascratchgolfer liked your review.` repeated as title and body gives **`❤️ New like` / `Notascratchgolfer liked your review.`**, with one sentence and its full stop.

No existing test edits were made. All six new title entries are checked against the actual outgoing helper and `PUSH_TITLE_MAX === 28` in the new file, preserving the no-existing-test-edit boundary; the existing `pushTitleLength.test.ts` ran unchanged. No SQL, migrations, trigger changes or `feed_config` changes. Ben's separate business-mention SQL was not touched.

## Test commands and totals
All commands used `bunx vitest run`, `--maxWorkers=2 --minWorkers=1 --reporter=json` and the recorded `--outputFile` path.

- New file: `bunx vitest run src/test/pushCopy133.test.ts --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=.lovable/reports/brief133/new-tests.json` — **12/12**.
- Affected: `bunx vitest run src/test/pushCopy133.test.ts src/test/brief58PushQueueGuard.test.ts src/test/pushTitleLength.test.ts --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=.lovable/reports/brief133/affected.json` — **46/46**, 3 files.
- Four full-suite commands, run sequentially: `bunx vitest run --shard=N/4 --maxWorkers=2 --minWorkers=1 --reporter=json --outputFile=.lovable/reports/brief133/sN.json` for N = 1, 2, 3, 4.

| Shard | Passed / executed | JSON record commit |
| --- | --- | --- |
| 1 | 3,139 / 3,139 | `374959ca83` |
| 2 | 3,184 / 3,184 | `cfcd30e465` |
| 3 | 3,294 / 3,294 | `c3eb3bba78` |
| 4 | 3,426 / 3,426 | `f12748b326` |

Each shard JSON was verified and committed before starting the next. No failures or reruns. Latest preview build telemetry: **build OK**; no manual build or typecheck run.

## Baseline and reconciliation
Verified Brief 132 after-total, report commit `afb757aee4`: **13,031 tests / 1,081 files**.
Brief 133 after-total: **13,043 passed / 13,043 executed, 1,082 files**.
Sole delta: **+12 tests / +1 file**, `src/test/pushCopy133.test.ts`. `reconciliation.json` compares every filename and assertion count with Brief 132's four JSON records; no missing, duplicate or unexpected files and no existing-file count changes.

New cases:
1. reaction sends New like and the review sentence once with its full stop
2. a body starting with the long title keeps its detail without joining the title
3. a short title with a different body stays untouched
4. a long comment title still joins its different body
5. comparison trims, case-folds and removes trailing sentence punctuation without changing the sent body
6. an unknown long sentence type uses clbhouz and retains the repeated body only once
7–12. reaction / like / post_like / review_like / mention / tag uses the approved fixed title within PUSH_TITLE_MAX

No test deleted, renamed or rewritten; therefore there are no old assertions to quote.

## Deployment and remaining check
`process-push-queue` deployment tool returned **Successfully deployed edge functions: process-push-queue**.
Submitted source SHA-256: `cfcf4243cbab20ccbad4f8f130bed6361bcc3a71b5611a297db166e0fc0508d9`.
This is a successful deployment response, not proof of device delivery. No notification was generated against a real member for testing. Ben checks on device: a like on his review arrives as `❤️ New like` / `{name} liked your review.` with the sentence once.

## Commits
- Implementation and new/affected passing evidence: `0aac5b655a`
- Sequential records: `374959ca83`, `cfcd30e465`, `c3eb3bba78`, `f12748b326`
- Report commit: `0cffcb20ef24a667bb29c7e87e4f05f82939e2de` (this hash was appended in a subsequent bookkeeping commit).