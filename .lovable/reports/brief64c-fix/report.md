# Brief 64C fix — By event chips and batch 64–64C acceptance

Status: **CLOSED under Ben’s acceptance** — accepted four-shard run on 6cba82ed21: 11,253 tests / 1,003 files, zero failed/skipped. News-only close-out audit and 90/5 affected checks passed; see the final close-out section below. Historical checks/projections are retained as history.

## Ruling implemented
- All and event chips in NewsTab are plain `<button type="button" className="lb63-chip" aria-pressed={…} onClick={…}>`, with unchanged children, handlers and aria state. The `.lb63-chips` container is unchanged.
- The guard found a real defect: shared Button adds inline-flex/items-center/justify-center/gap-2, beating the canonical single-class `.lb63-chip` rule. No guard assertion, KNOWN set or liveTab63.css was changed. No doubled selector or LeaderboardTab change.
- User's batch-wide audit was applied to every layout-owning control added in 64–64C, including already-scoped News rules: native buttons prevent any Button-base layout/typography/icon utilities from competing with their owned CSS. Existing default/legacy branches remain unchanged. Existing press opacity is retained through the existing :active rule or `active:opacity-70` where Button previously supplied it. No size feedback added.
- No CSS, read/write authority, query, filter, ordering, count rule, translation, SQL, migration, feed_config or round_pool_cap change.
- Local native-layout ownership is recorded in NewsTab's existing module comment; cross-cutting root AGENTS rule continues to point to local News/story headers.

## Batch audit — every converted element named
13 JSX button sites converted in total (two chip kinds plus eleven additional sites):

| File / element | Layout-owning class | Change |
| --- | --- | --- |
| NewsTab — All chip | lb63-chip | Native; exact canonical class |
| NewsTab — event chip | lb63-chip | Native; exact canonical class |
| NewsTab — hybrid archive/search-result row | nw64-archive-row | Native; same date/headline/read state/onOpen/aria |
| NewsTab — Search stories entry | nw64-search | Native; same search-open handler/aria |
| NewsTab — Show older stories | nw64-older | Native; same archive paging |
| NewsListRow | nw64-row | Native; same story navigation/meta/thumbnail |
| NewsPairCard | nw64-pair-card | Native; same pair image/title/meta |
| NewsEventGlass | nw64-glass | Native; same aria, keyboard propagation stop and tournament door |
| StoryBody — hybrid PlayerBlock | st64-player | Native; same player/board score/identity/navigation |
| OverviewHybridSections — embedded full-board footer only | st64-full-board | Native; existing HybridBoard default rows untouched |
| ReactionAction — cardLabel like only | st64-eng-action | Native; same pressed state/toggle/propagation; guest remains inert span |
| StoryEngagementBlock — cards Comment action | st64-eng-action | Native; same comment-sheet handoff/count |
| StoryEngagementBlock — cards discussion action | st64-discussion | Native; same empty/one/many descriptor and sheet handoff |

The only remaining Button **introduced by this batch** is SearchFieldBox's Cancel trailing control (`nw64-cancel`): its class rule sets none of display, gap, justify-content or align-items, so it is correctly left alone. Existing board row Buttons and default/legacy engagement were not introduced by this batch and are untouched. Stat/round block buttons were already native. `git diff 23016823e1 HEAD -- src` confirms this audit.

## Focused checks
Command: `bunx vitest run src/test/brief64News.test.tsx src/test/brief64Story.test.tsx src/test/newsIslands.test.tsx src/test/buttonBaseClassGuard.test.ts src/test/noPressScale.test.ts --maxWorkers=2`
Actual: **90 passed / 5 files, 0 failed, 0 skipped**.
- brief64News: 36
- brief64Story: 39
- newsIslands: 11
- buttonBaseClassGuard: 2 (unchanged)
- noPressScale: 2 (unchanged; scan 6.789s)
Evidence: focused.log.

### One new test, no rewritten assertions
`src/test/brief64News.test.tsx`: **35 → 36**, +1:
`All and event chips are native buttons with canonical b-small children and no Button base classes`.
Quoted assertions include:
```tsx
expect(chips).toHaveLength(4);
expect(chip.tagName).toBe('BUTTON');
expect(chip.getAttribute('type')).toBe('button');
expect(chip.className).toBe('lb63-chip');
expect(Array.from(chip.children, child => child.tagName)).toEqual(['B', 'SMALL']);
expect(chip.classList.contains(base)).toBe(false);
expect(chips.map(chip => chip.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false']);
expect(chips.map(chip => chip.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false']);
expect(view.container.querySelectorAll('[data-news-archive-row]')).toHaveLength(5);
expect(view.container.querySelectorAll('[data-news-archive-row]')).toHaveLength(10);
```
The base-class loop concretely checks `inline-flex`, `items-center`, `justify-center`, `gap-2`. Native/canonical child structure is asserted in the brief64News test; actual CSS stacking is verified in the browser below rather than treating jsdom as a CSS layout engine. All previously passing assertions remain unchanged; no test deleted, renamed or rewritten for this fix.

## Real browser acceptance
Real published `/tour/news`, signed out, at **438×970** (current viewport) and **320×844**:
- Nine actual All/event chips, each `BUTTON`, class exactly `lb63-chip`, direct children B/SMALL, no Button base classes.
- Every chip computes `display:flex`, `flex-direction:column`, `align-items:flex-start` from unchanged liveTab63.css. Bounding rectangles confirm small starts below b and their left edges align. Both screenshots inspected.
- Clicking the first event selects its aria-pressed state, deselects All and reads back **one matching archive row**; All restores **ten rows**. Verified at both widths; shared top/pair sections remain independent.
- Search opens; Cancel restores the band. No horizontal overflow or runtime errors. No fixture or server mutation was required for these checks.
Evidence: browser.log. Temporary screenshots are under /tmp/browser/brief64c-fix.
Latest preview build: **build OK** (13:01:57 UTC); git diff --check clean. No manual build/typecheck run.

## Previous stopped attempt — retained, not counted as acceptance
Commit e489c747d0:
| Shard | Tests passed | Failed | Skipped | Files passed | Files failed |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 2,686 | 0 | 0 | 251 | 0 |
| 2 | 2,660 | 0 | 0 | 251 | 0 |
| 3 | 2,841 | 1 | 0 | 250 | 1 |
| 4 | Not run | — | — | — | — |
Partial execution: 8,187 passed + 1 failed = 8,188 tests / 753 files; not a full suite. The failure was `src/test/buttonBaseClassGuard.test.ts:115:56`, assertion `expect(found.filter((entry) => !KNOWN.has(entry))).toEqual([])`, receiving two `src/features/tourhub/news/NewsTab.tsx:lb63-chip` entries. Original logs remain in ../brief64c/shard-1.log through shard-3.log and shards-summary.log. This fix changes code, not that test, and reruns every shard from 1.

## New acceptance run — one commit, sequential commands
Commit **6cba82ed21**:
1. `bunx vitest run --shard=1/4 --maxWorkers=2`
2. `bunx vitest run --shard=2/4 --maxWorkers=2`
3. `bunx vitest run --shard=3/4 --maxWorkers=2`
4. `bunx vitest run --shard=4/4 --maxWorkers=2`
Runner checks the same HEAD before every shard and stops on first non-zero result. Actual counts pending; no full-suite pass claim yet.

## Full-suite inventory reconciliation by named file
Last accepted full suite before 64–64C: **11,178 tests / 1,001 files** (63–63D).
Projected inventory after this fix: **11,253 tests / 1,003 files**, not an executed pass result until all four shards complete.

| Named file | Before batch | After batch | Exact delta |
| --- | ---: | ---: | --- |
| src/test/brief64News.test.tsx | absent | 36 | New file: 64 +23, 64A +12, this fix +1 |
| src/test/brief64Story.test.tsx | absent | 39 | New file: 64B +30, 64C +9 |
| src/test/newsIslands.test.tsx | 11 | 11 | 0; six expressly authorized Brief 64 updates |
| All other test files | unchanged | unchanged | 0 |
| Suite | 11,178 / 1,001 | projected 11,253 / 1,003 | +75 tests / +2 files |

Every new case is named in ../brief64c/report.md, with this one fix case named above. The six original authorized newsIslands changes are quoted before/after in that report and named/explained in ../brief64/report.md. Five case renames, one retained name with selector correction; no retired/deleted tests or files. No additional assertion edits in this fix. The earlier projected 11,252 / 1,003 becomes 11,253 / 1,003 solely because of the one new chip regression.

## Remaining verification limits
Member production likes/comments persistence remains unverified, as recorded in 64B/64C. No signed-in production or live event-state screenshot claim is added by this fix. Conwy's real image-less content and labelled image-error check remain documented in ../brief64c/report.md.

## Accepted close-out — 30 November 2026

Status: **CLOSED under Ben's acceptance**. The accepted sequential full-suite run on **6cba82ed21da3d57741d544c8224bc8ced8a6472** stands. This close-out changes only `src/features/tourhub/news/news64.css` and documentation; no source outside News changes and no new full shard run is required under the close-out ruling.

### Accepted sequential shard table

| Shard | Exact command | Tests passed | Failed | Skipped | Files passed | Files failed/skipped |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | `bunx vitest run --shard=1/4 --maxWorkers=2` | 2,687 | 0 | 0 | 251 | 0 / 0 |
| 2 | `bunx vitest run --shard=2/4 --maxWorkers=2` | 2,660 | 0 | 0 | 251 | 0 / 0 |
| 3 | `bunx vitest run --shard=3/4 --maxWorkers=2` | 2,842 | 0 | 0 | 251 | 0 / 0 |
| 4 | `bunx vitest run --shard=4/4 --maxWorkers=2` | 3,064 | 0 | 0 | 250 | 0 / 0 |
| Batch | Four shards run sequentially, from shard 1 | **11,253** | **0** | **0** | **1,003** | **0 / 0** |

Evidence: `.lovable/reports/brief64c-fix/shard-1.log` through `shard-4.log` and `shards-summary.log`, inspected again for this close-out. The failed earlier attempt on e489c747d0 remains historical, not acceptance.

Full-suite reconciliation: **11,178 / 1,001 before → 11,253 / 1,003 accepted → 11,253 / 1,003 after close-out**, +75 tests/+2 files for the batch, **0/0 for this close-out**. `src/test/brief64News.test.tsx`: absent → 36 (64 +23; 64A +12; authorised chip fix +1). `src/test/brief64Story.test.tsx`: absent → 39 (64B +30; 64C +9). `src/test/newsIslands.test.tsx`: 11 → 11, six already-authorised updates (five case renames, one retained name with selector correction), quoted in the historical Brief 64/64C reports. All other test files retain their inventory. No test deleted, renamed, rewritten, added or edited in this close-out.

### Eleven additional native controls — scope and a/b/c/d audit

Line numbers identify JSX opening tags in the close-out source. Full classes are shown; `active:opacity-70` is retained where previously added.

**A** = file and control touched by the indicated original brief, verified against the original implementation commits (`ab9f286eaf` = 64; `8005d445b9` = 64A; `c28c71c379` = 64B; `e489c747d0` = 64C). **B** = opacity .7 on `:active`, opacity-only 120ms transition, no size-changing feedback. **C** = visible 2px semantic `--ring` keyboard-focus outline, inset -2px to avoid clipping by list/card parents. **D** = accessible label or existing text retained, as individually specified. Each row passes A/B/C/D; no out-of-brief conversion found, **none reverted**.

| File:line | Full class | What it is | A: original brief | B | C | D: unchanged label/text |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/tourhub/news/NewsTab.tsx:264` | `nw64-archive-row active:opacity-70` (optional `read`) | Hybrid archive row and reused search-result row | 64; search reuse 64A | Pass | Pass | `aria-label="Read ${story.headline}"`; date, headline and metadata unchanged |
| `src/features/tourhub/news/NewsTab.tsx:556` | `nw64-search active:opacity-70` | Search stories entry | 64 | Pass | Pass | `aria-label="Search stories"`; `news.hybrid.searchPlaceholder` text unchanged |
| `src/features/tourhub/news/NewsTab.tsx:576` | `nw64-older active:opacity-70` | Show older stories action | 64 | Pass | Pass | Existing `news.page.showOlder` / `Show older stories` text unchanged |
| `src/features/tourhub/news/NewsListRow.tsx:27` | `nw64-row active:opacity-70` | Shared story list row | 64 | Pass | Pass | Existing kicker, headline and metadata text unchanged |
| `src/features/tourhub/news/NewsPairCard.tsx:6` | `nw64-pair-card active:opacity-70` | Paired story card | 64 | Pass | Pass | Existing kicker, headline and metadata text unchanged |
| `src/features/tourhub/news/NewsEventGlass.tsx:49` | `nw64-glass` | News/story event leaderboard door | 64; story variant 64B | Pass | Pass | `aria-label="${displayEventName(tm.name)} leaderboard"`; existing glass content unchanged |
| `src/features/tourhub/news/StoryBody.tsx:347` | `ov48-card st64-player` | Hybrid player card | 64B; same file touched 64C | Pass | Pass | Existing player name, subline and optional event score/position text unchanged |
| `src/features/tourhub/components/overview-v3/OverviewHybridSections.tsx:65` | `st64-full-board` | Embedded full-board footer only | 64B | Pass | Pass | `news.hybrid.story.fullBoard` text unchanged; default board rows untouched |
| `src/components/explore-tab-new/courseled/ReactionAction.tsx:84` | `st64-eng-action` | Story-card Like, cardLabel branch only | 64B | Pass | Pass | Existing dynamic `aria-label={label}`, `aria-pressed={reacted}`, cardLabel and optional count retained |
| `src/features/stories/StoryEngagementBlock.tsx:83` | `st64-eng-action` | Story-card Comment | 64B | Pass | Pass | Existing `story.cards.comment` text and optional positive count retained |
| `src/features/stories/StoryEngagementBlock.tsx:85` | `ov48-card st64-discussion` | Member discussion door | 64B | Pass | Pass | Existing `t(discussion.key, discussion.values)` zero/one/many text retained |

The two `lb63-chip` sites are the original authorised fix, not part of these eleven. Their JSX/container and `liveTab63.css` remain unchanged. The guard and its KNOWN set remain unchanged. Cancel remains a shared Button as previously ruled.

### Close-out corrections and verification

**B needed correction:** native controls lacked a guaranteed 120ms opacity transition after removing Button's base styles. Existing .7 active feedback was present through scoped CSS or `active:opacity-70`; the new shared scoped rule explicitly guarantees it for every audited native control.

**C needed correction:** no News-local keyboard focus rule guaranteed a clearly visible ring after conversion; the global app-shell rule is a faint border-token outline. Added the visible semantic ring under `.nw64`, without changing geometry. **D needed no change:** every original label/text survives byte-for-byte; no JSX changes made.

All corrections are the three appended scoped rules in `src/features/tourhub/news/news64.css:84–86`, owned by its adjacent module comment. They target ten unique class names for eleven sites (Like and Comment share `st64-eng-action`), use `transition:opacity 120ms ease`, `:active { opacity:.7; }`, and `:focus-visible { outline:2px solid hsl(var(--ring)); outline-offset:-2px; }`. No transform, scale, sizing, layout, shared tokens or default branch changes.

Command after completed CSS edit:
`bunx vitest run src/test/brief64News.test.tsx src/test/brief64Story.test.tsx src/test/newsIslands.test.tsx src/test/noPressScale.test.ts src/test/buttonBaseClassGuard.test.ts --maxWorkers=2`

| Affected file | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| `src/test/brief64News.test.tsx` | 36 | 0 | 0 |
| `src/test/brief64Story.test.tsx` | 39 | 0 | 0 |
| `src/test/newsIslands.test.tsx` | 11 | 0 | 0 |
| `src/test/noPressScale.test.ts` | 2 | 0 | 0 |
| `src/test/buttonBaseClassGuard.test.ts` | 2 | 0 | 0 |
| Focused total | **90 / 5 files** | **0** | **0** |

Focused inventory before/after: **90/5 → 90/5**, no delta. NoPressScale source scan passed in 8.035s, unchanged. Evidence: `.lovable/reports/brief64c-fix/closeout-focused.log`.

Browser at 438×970: real published News search and result have visibly inspected inset rings; query Tiger yields the published result `Tiger is back, and golf's quiet month just got loud`, and Cancel restores News. Separately, explicitly labelled inert browser-only DOM probes (not authenticated controls, not production data) checked all ten unique CSS classes: computed focus-visible 2px ring, opacity transition 0.12s, pressed opacity 0.7, identical pressed/unpressed width and height, transform none. Like/Comment use the same verified class. No runtime errors. Evidence: `.lovable/reports/brief64c-fix/closeout-browser.log`; temporary inspected screenshots under `/tmp/browser/brief64-closeout/`. This verifies CSS material, not signed-in production persistence.

Latest available automatic preview build: **build OK, 2026-11-30T13:32:52Z** after the completed CSS edit. `git diff --check` passed. Signed-in member production likes/comments persistence remains unverified and non-blocking, as in the accepted briefs. No SQL, migration, feed_config or round_pool_cap changes.
