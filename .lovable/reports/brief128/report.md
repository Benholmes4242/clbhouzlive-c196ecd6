# Brief 128 — Post wizard checkpoint and stop

**Status: stopped at the affected gate; no full-suite shard or rerun started.**

## Counts and records
- Verified before-total: **12,937 tests / 1,077 files**, Brief 129, report commit `160494be25`.
- Affected command: `bun x vitest run $(cat .lovable/reports/brief128/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief128/affected-run1.json`.
- Executed affected total: **8,509 tests / 610 files**; **8,476 passed / 33 failed / 0 pending**.
- New `src/test/postWizard128.test.tsx`: **60 cases, 59 passed / 1 failed** (the actor selector expected an accessible name without the avatar's repeated name).
- Expected after-total, **not full-suite verified**: **13,003 tests / 1,078 files**. Sole inventory delta is +66 tests / +1 file, postWizard128: the initial +60 and six cases for Ben's confirmed notification ruling. `affected-reconciliation.json` is the original 60-case gate reconciliation, not a new full run.
- At the original gate no existing test was edited, deleted, renamed or rewritten. The notification follow-up changes two postWizard128 cases directly encoding Ben's superseded rule and adds six cases; every change is disclosed below. No prior failure-correction proposal has been applied.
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

## post_with trigger answer — confirmed by Ben, 8 December
Ben reported running the server change himself. Tag notifications go only to visible recipients: never Only you; Followers only for tagged members who follow the author or are accepted friends. They send only after publication (upload completion or scheduled release), with "{name} tagged you in a post." No SQL or trigger changes were made here and no client-side follower eligibility read was introduced.

`NOTIFIED_OUTCOME_VISIBILITIES = ['anyone']` is the single shared, one-line presentation rule in wizardOutcome.ts. Everyone shows Notified with "{names}, tagged" and the mentioned sub-line; Followers and Only you show Tagged with names only. Scheduled outcomes use the same rule and suffix. Edit outcomes remain unchanged.

### Notification-only verification and exact test disclosures
Command: `bun x vitest run src/test/postWizard128.test.tsx -t 'posted facts retain|Only you reports|Followers reports|scheduled notification facts|restricted mention-only|scheduled facts omit|edit facts omit|absent facts never' --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief128/notification-ruling-run.json`.

Result: **11/11 executed cases passed, 0 failed, 55 skipped**, one file; inventory **60 → 66**. Original affected gate and all 33 failures remain held, not rerun. Latest preview signal after the code change: **build OK** at 2026-12-08T13:13:17Z. No manual build/typecheck or full-suite shard was run.

Two rule-encoding cases updated under Ben's new brief:
- `posted facts retain actual round figures and only supplied hole tags`: replaced `expect(facts.find(r=>r.label==='Notified')?.sub).toBeDefined()` with exact `{label:'Notified',value:'Thomas and Billy, tagged',sub:'Danny, mentioned'}` and absence of a Tagged row; actual round and hole assertions are unchanged. Why: verify the precise Everyone outcome now ruled by Ben.
- `Only you follows Ben’s temporary no-notification constant` → `Only you reports tagged names without notification claims`: replaced `expect(PRIVATE_POST_TAGS_NOTIFY).toBe(false)` and `expect(outcomeFacts({...result,visibility:'private'}).some(f=>f.label==='Notified')).toBe(false)` with exact `{label:'Tagged',value:'Thomas and Billy'}` plus no Notified row or mentioned sub-line. Why: Ben replaced temporary row omission with a Tagged row. Net count 1 → 1.

Six added cases, with no deletions:
- `Followers reports tagged names without claiming recipient eligibility`: exact `{label:'Tagged',value:'Thomas and Billy'}`, no Notified row or sub-line (+1).
- `scheduled notification facts follow the same anyone visibility rule`: exact `{label:'Notified',value:'Thomas and Billy, tagged',sub:'Danny, mentioned'}`, no Tagged row (+1).
- `scheduled notification facts follow the same followers visibility rule`: exact Tagged names, no Notified row (+1).
- `scheduled notification facts follow the same private visibility rule`: exact Tagged names, no Notified row (+1).
- `restricted mention-only followers facts never claim notifications or invent tagged names`: no Tagged/Notified row or sub-line when taggedNames is empty (+1).
- `restricted mention-only private facts never claim notifications or invent tagged names`: same absence rule for Only you (+1).

Full-suite accounting: last verified **12,937/1,077** → initial unverified **12,997/1,078** → current expected **13,003/1,078**; sole delta this follow-up **+6 tests / 0 files**, all named above. Full execution remains blocked by explicit approval of the existing stop-report corrections. Signed-in end-to-end verification remains unavailable as documented below; these helper tests do not claim to verify server delivery.

## Remaining device verification
Signed-in access was refused by `lovable auth-session --json --self`:
```text
gateway error (failed_precondition): this project's Supabase backend is user-managed; Lovable does not sign its tokens, so no session can be minted for it
```
The requested real 390/320 screenshots and end-to-end publish/edit/readback were unavailable. No signed-out or synthetic fixture rendering is claimed to verify the real composer. Ben checks all 26 states on device after publishing, prioritising keyboard-up hero/islands, the round card against the same feed round, and edit save retaining its photos.

No SQL, migrations, feed_config, round_pool_cap, server deployment or publishing changes were made.