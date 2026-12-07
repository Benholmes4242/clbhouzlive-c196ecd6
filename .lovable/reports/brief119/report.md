# Brief 119 — implementation checkpoint; two leaderboard details held

## Baseline and test status
Last verified full suite: **12,751 tests / 1,071 files**, Brief 122 report commit `7e1678ff80`.
No existing test was edited, renamed or deleted in this checkpoint. Added `src/test/top100Tab119.test.tsx`, not yet executed; its final inventory and the after-total remain unverified. No affected gate or full-suite shard has run for Brief 119. Run the complete affected gate only after the held rules and their tests are completed, then stop once with every failure and proposed correction, without changing existing tests.

## Implemented independently of the held choices
- Four-column ov48/cp82 list picker; existing persistence/default/placeholder course behavior retained.
- Head86 on comparison, near, Waiting, leaderboard and The list; ct118 lead/divider styles reused; 34px section seams and moved list-only search/view controls.
- Comparison leads identify the active qualifying set; Official/Golfers/conditional-agree key; uppercase axes; rating counts on chart and sheet rows; green/red variables updated.
- Every eligible near course retained in its original order, with two rating pips and foot-aligned Rate it.
- Board-owned hundred figures and sheet-style bar with first-arrival visibility; standalone YourHundredBlock left intact but no longer mounted by this page. Leaderboard sentence suffix and avatar choice remain held, not completed.
- Official cards lead with rating and the supplied comparison position; rated no-rounds cards retain four sub-scores and the new no-rounds line; unrated copy and browse siblings retained. Top100 card uses a native button without changing browse's Button.
- Remembered comparison/near shells now use shared head bones, five chart rows and three rail photos; list/card row shells retained.
- Display-only rules live in top100Tab119Rules, whose header records the existing comparison and career-board authority. Neither helper ranks courses or performs additional reads.

No SQL, migrations, feed_config changes, publishing or deployment.

## Held decisions
Exact brief/mock quotes and the ring discrepancy are in `.lovable/reviews/brief119-questions.md`; both questions are open.
1. Below-five placed member: brief appends the behind figure for every placed non-leader; mock's below-five sentence omits it. Neither conflicting alternative has been adopted for that state.
2. Card avatar: current 34px avatars pass hideRing; standing rule requires a traced hairline. Current appearance retained pending Ben's ruling. Sheet remains explicitly frozen.

## Frozen differences and verification limits
The mock's Inter font is not adopted; shared heads inherit the system stack. The existing detail panel, leaderboard sheet, Waiting cards/sheet, list rows, played tick/pill, and shared score-strip appearance remain authoritative over fixture drawings. No attempt is made to restyle their geometry from the mock. Existing list-card photo/body geometry is preserved where the brief does not change it.

Latest preview signal checked: **build OK at 2026-12-07T21:15:50Z**. No manual build/typecheck. No browser/device flow has yet been verified for Brief 119. Live near counts for GB&I/Global, the per-list list of newly shown sub-scores, board-versus-progress figures, and 390px/320px captures remain pending. Signed-in access had previously been refused for this user-managed Supabase project; no signed-in check is claimed.

## Remaining work
Finish the two held choices and remaining new tests; run all affected files once and report every failure together; only after authorized corrections and a clean gate, run four sequential JSON shards and reconcile every file by name; obtain available public captures/counts and clearly report unavailable signed-in checks; finish the final report with its commit hash.
