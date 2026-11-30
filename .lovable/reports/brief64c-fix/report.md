# Brief 64C fix — By event chips and batch 64–64C acceptance

Status: native-button fix and focused/browser checks complete. Four sequential shards running on **6cba82ed21**, from shard 1. Batch remains open until all four pass.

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
