# Brief 119 — implemented; affected gate stopped for authorization

## Baseline and test status
Last verified full suite: **12,751 tests / 1,071 files**, Brief 122 report commit `7e1678ff80`.
No existing test was edited, renamed or deleted. Added `src/test/top100Tab119.test.tsx`: **51/51 passed**. Full-suite before: **12,751 / 1,071**; expected inventory after: **12,802 / 1,072**, solely this new file's +51 tests/+1 file. This is not a verified full-suite after-total. Every affected filename/count reconciles to Brief 122 in `affected-reconciliation-by-file.json`.

The complete affected gate stopped at **1,467/1,486 passed across 105 files; 19 failed, zero pending**. No correction, rerun or full-suite shard followed. All exact errors, locations, original assertion lines and 19 unapplied proposals are in `.lovable/reviews/brief119-stop.md`; complete messages/stacks are retained in `affected.json` and `failures-by-case.json`. No existing test inventory delta.

```text
bunx vitest run $(cat .lovable/reports/brief119/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief119/affected.json > .lovable/reports/brief119/affected.log 2>&1
```

## Implemented independently of the held choices
- Four-column ov48/cp82 list picker; existing persistence/default/placeholder course behavior retained.
- Head86 on comparison, near, Waiting, leaderboard and The list; ct118 lead/divider styles reused; 34px section seams and moved list-only search/view controls.
- Comparison leads identify the active qualifying set; Official/Golfers/conditional-agree key; uppercase axes; rating counts on chart and sheet rows; green/red variables updated.
- Every eligible near course retained in its original order, with two rating pips and foot-aligned Rate it.
- Board-owned hundred figures and sheet-style bar with first-arrival visibility; standalone YourHundredBlock left intact but no longer mounted by this page. The signed-off below-five suffix and card-only hairline rulings are implemented and tested.
- Official cards lead with rating and the supplied comparison position; rated no-rounds cards retain four sub-scores and the new no-rounds line; unrated copy and browse siblings retained. Top100 card uses a native button without changing browse's Button.
- Remembered comparison/near shells now use shared head bones, five chart rows and three rail photos; list/card row shells retained.
- Display-only rules live in top100Tab119Rules, whose header records the existing comparison and career-board authority. Neither helper ranks courses or performs additional reads.

No SQL, migrations, feed_config changes, publishing or deployment.

## Resolved decisions
Ben resolved both questions; the original differences and rulings are in `.lovable/reviews/brief119-questions.md`.
1. Placed members below five omit behind; placed non-leaders at five or more append the exact leader-minus-viewer figure. The new tests cover values 1, 4, 5 and 24, and both first-place cases.
2. Card avatars use canonical `hairlineRing`, no `hideRing`; 34px size, overlap and separation wrappers unchanged. The sheet remains explicitly frozen, including its existing ringless avatars. The new caller/structure test verifies the opt-in and frozen sheet distinction without jsdom colour assertions.

## Frozen differences and verification limits
The mock's Inter font is not adopted; shared heads inherit the system stack. The existing detail panel, leaderboard sheet, Waiting cards/sheet, list rows, played tick/pill, and shared score-strip appearance remain authoritative over fixture drawings. No attempt is made to restyle their geometry from the mock. Existing list-card photo/body geometry is preserved where the brief does not change it.

Latest preview signal checked: **build OK at 2026-12-07T21:15:50Z**. No manual build/typecheck. No browser/device flow has yet been verified for Brief 119. Live near counts for GB&I/Global, the per-list list of newly shown sub-scores, board-versus-progress figures, and 390px/320px captures remain pending. Signed-in access had previously been refused for this user-managed Supabase project; no signed-in check is claimed.

## Remaining work
Await permission for the 19 proposed corrections, then rerun the complete affected gate. Only after a clean gate, run four sequential JSON shards and reconcile every file against **12,802 / 1,072**; obtain available public captures/counts and clearly report unavailable signed-in checks. No browser/device flow, live near count, newly-visible-subscore catalogue or signed-in board-versus-progress check is claimed at this stop.

## Approved corrections — selector clarification pending
Ben approved all 19 corrections with no app changes. Applied the other **18** exactly within their authorized scope across seven test files. Correction #13 is held: the proposal incorrectly names `.ov48-h2`, but `src/components/courses/course-detail/about/lower86Bits.tsx:16` renders `<h2 id={id} className="cp86-title">{title}</h2>`. Narrow permission has been requested to use `.cp86-title`; neither proposed nor replacement selector has been applied to that case.

No affected rerun or full-suite shard started while #13 awaits that ruling. Before/expected after this correction pass remain **12,802 / 1,072**, with no count delta, no added/deleted tests and no app edits. Four case-name changes (including one parameter-expanded name) and every modified assertion are disclosed in `rulings/test-change-audit.md`, alongside original assertions, reasons and exact diffs. Latest preview signal: **build OK at 2026-12-07T21:39:07Z**.
