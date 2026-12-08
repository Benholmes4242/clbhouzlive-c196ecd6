# Brief 128 — Post wizard checkpoint and stop

**Status: stopped at the affected gate; no full-suite shard or rerun started.**

## Counts and records
- Verified before-total: **12,937 tests / 1,077 files**, Brief 129, report commit `160494be25`.
- Affected command: `bun x vitest run $(cat .lovable/reports/brief128/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief128/affected-run1.json`.
- Executed affected total: **8,509 tests / 610 files**; **8,476 passed / 33 failed / 0 pending**.
- New `src/test/postWizard128.test.tsx`: **60 cases, 59 passed / 1 failed** (the actor selector expected an accessible name without the avatar's repeated name).
- Expected after-total, **not full-suite verified**: **12,997 tests / 1,078 files**. Sole inventory delta is +60 tests / +1 file, postWizard128. `affected-reconciliation.json` reconciles every affected filename and count against Brief 129; every existing affected-file count is unchanged.
- No existing test was edited, deleted, renamed or rewritten. No test delta is hidden behind the failure report.
- Implementation, affected JSON, exact failures, reconciliation and stop proposal: **`2853397a54`**.
- Full-suite record commits: **none**, because the affected gate failed. Four foreground sequential shards remain pending; each must be confirmed and committed before the next when authorised.
- This report's commit hash is supplied in the closing chat summary.

## Implemented presentation
- Review-first unboxed entry sections, up to two photo suggestions, stacked library/camera actions and separate input ownership. Existing file handoff and analytics remain.
- First-slide hero, fold-observed back/close island and disabled/enabled Preview, empty-media hero, full-width shot chips, top-right pencil and video duration/play presentation.
- One strip hint with in-place Everyone action, unboxed mention-aware caption, course title/source/suggestion heads, attached-round card using shared HoleMarks from actual shape strokes, and OUT/IN only for 18-hole shapes.
- Post-only Tagged section with tagged-first squircle avatars, canonical hairline, tick, max-eight controls, inline search and caption offers. Review PlayedWithSection's body and appearance remain untouched.
- Inline audience/actor choices, schedule/drafts rows, single-video cover frame grid and shared card/head appearance; matching route/edit loading silhouette.
- Batched draft-media thumbnails/counts, lowest display-order selection, stripped mention captions, remote video poster/first-frame handling and preserved restoration/deletion flow.
- Full-bleed posting/posted/scheduled/failed/edit-saved outcomes; submit-time tagged/mentioned/audience/round facts, confirmed upload hole facts, independent local object URLs and retained remote edit media. Shared review success shell is untouched.
- Canonical dark chrome material moved unchanged to launch-safe glass.ts and re-exported from ChromeIsland, avoiding header/media hooks in the loading silhouette.

## Deletions
- Deleted app file: `src/features/post-v2/components/ActorSheet.tsx` (no remaining app importer; inline actor choices replace it).
- Deleted unreferenced `VisibilitySheet` export/body from `GolfPostSections.tsx`; it was not a standalone file. Inline visibility choices replace it.
- Entry ChoiceBox/icon/OR presentation and obsolete composer header presentation removed. No tests or upload-controller files deleted.

## Stop evidence and proposed corrections
`.lovable/reviews/brief128-stop.md` names all **33** failures with runner error text and locations, and proposes narrowly scoped corrections. Complete original failure messages are preserved in `failures.json`.

Failures by file:
| File | Failures |
| --- | ---: |
| brief23PostStrip.test.tsx | 8 |
| clubhouseExploreHeadingCanon.test.tsx | 1 |
| pf3aVideoComposerMounted.test.tsx | 1 |
| postFlowScreens.test.tsx | 7 |
| postOrReviewSheet.test.tsx | 7 |
| postPageFollowup.test.tsx | 1 |
| postUploadCoverCorrections.test.tsx | 1 |
| postWithErrorSurface.test.ts | 5 |
| postWizard128.test.tsx | 1 |
| features/post-v2/__tests__/postPhase3.test.ts | 1 |

The proposals are **not applied**. They include complete mocks, current selectors/input ownership, five cover frames, taggedNames, new single-line/hero/outcome contracts, the new test's incorrect actor selector, and restoration of the existing canonical inline TITLE spread in BottomSheet (an app correction preserving the same requested visual values, not a test edit). Dependent passing cancel fixtures and the vacuous old completion-fact selector are explicitly named rather than silently changed.

`reviewPlayedWith` and the other existing review tests in the affected selection passed untouched. The latest preview log reports **build OK**; no manual build or typecheck was run.

## post_with trigger answer
**Not confirmed.** No live-trigger definition is present in the repository, and no SQL was run. Ben ruled to continue while omitting Notified for Only you, centralised in **`PRIVATE_POST_TAGS_NOTIFY = false`** in wizardOutcome.ts. This is a one-line change after his live-trigger confirmation; absence of confirmation is not claimed as proof that the server does not notify.

## Remaining device verification
Signed-in access was refused by `lovable auth-session --json --self`:
```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it
```
The requested real 390/320 screenshots and end-to-end publish/edit/readback were unavailable. No signed-out or synthetic fixture rendering is claimed to verify the real composer. Ben checks all 26 states on device after publishing, prioritising keyboard-up hero/islands, the round card against the same feed round, and edit save retaining its photos.

No SQL, migrations, feed_config, round_pool_cap, server deployment or publishing changes were made.