# Brief 90 — Champions tab completion

## Result
Converted empty, field, projected, posted, loading and error states into the shared Course/You presentation. Cabinet selection, existing ranks, ties, projection insertion, posted reach, full-board sheets and server reads retain their owners. Defence tile labels use the rival’s first name, per Ben’s §4.5 ruling; never He/She. Loading omits the window switch deliberately.

## Full-suite verification
Baseline: **11,643 tests / 1,037 files**. Final: **11,671 tests / 1,038 files**, all passed. Sole delta: **+28 tests / +1 file**, `src/test/champions90.test.tsx`. No deleted or renamed tests; existing test counts unchanged.

Executed sequentially, one foreground call each:
```text
bunx vitest run --shard=1/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief90-shard1.json
bunx vitest run --shard=2/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief90-shard2.json
bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief90-shard3.json
bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=json --outputFile=/tmp/brief90-shard4.json
```
Shards 1–2 were retained from the preceding turn, before the app-only Button correction; shards 3–4 ran sequentially after that correction. Shard 3’s stopped result is retained separately and excluded from the passing aggregate.

| Shard | Files | Executed | Passed | Failed |
|---|---:|---:|---:|---:|
| 1 | 260 | 2,884 | 2,884 | 0 |
| 2 | 260 | 2,784 | 2,784 | 0 |
| 3 rerun | 260 | 2,886 | 2,886 | 0 |
| 4 | 258 | 3,117 | 3,117 | 0 |
| Total | 1,038 | 11,671 | 11,671 | 0 |

Focused final coverage previously passed 92/92. Preview build log: `build OK` (2026-12-03T10:59:51Z).

### Per-file reconciliation
`reconciliation-per-file.md` and `.json` list all 1,038 files individually. Baseline reconstruction uses the retained Brief 88A four JSON reports (11,624 / 1,036) plus Brief 89’s 19-test `youTab89.test.ts` addition, reconciled to the accepted 11,643 / 1,037 baseline. No historical Brief 89 JSON reports were available; this is not claimed as a fresh baseline run. Source comparison with baseline commit `504b698e79` confirms only the three authorised existing test files changed; all their case counts remain unchanged. The only new file is Champions 90.

## Four pre-authorised assertion/fixture changes — old → new
1. `src/test/championsState2.test.tsx`, window-control test:
   - Old: `const recent = screen.getByRole('button', { name: '90 days' });`
   - New: `const recent = screen.getByRole('button', { name: 'Last 90 days' });`
   - Reason: Brief 90 names the switch Last 90 days. Retained assertion: `expect(input.onWindowChange).toHaveBeenCalledWith('90d');`.
2. `src/test/championsState3.test.tsx`, missing projection fallback:
   - Old: `rerender(<FieldChampions {...p} />);`
   - New: `rerender(<FieldChampions {...p} connectCard="none" noProjection="rounds" />);`
   - Reason: connected fallback must not invite reconnect and must identify unavailable rounds. Retained assertion: `expect(container.innerHTML).toBe(fallback);`.
3. `src/test/championsState3.test.tsx`, missing tee inputs fallback:
   - Old: `rerender(<FieldChampions {...p} />);`
   - New: `rerender(<FieldChampions {...p} connectCard="none" noProjection="rating" />);`
   - Reason: connected missing-rating fallback must not invite reconnect. Retained assertion: `expect(container.innerHTML).toBe(fallback);`.
4. `src/test/eyebrowColourCanon.test.tsx`, course-wide cabinet kicker:
   - Old: `expect(colour(container, '.champions-empty-kicker')).toBe('rgb(248, 250, 252)');`
   - New: `expect(container.querySelector('.ov48-kicker')?.classList.contains('ov48-kicker')).toBe(true);`
   - Reason: Brief 90 replaces the old kicker with canonical ov48-kicker; this exact expectation change was pre-authorised.

Items 1–3 are changed query/fixture statements around retained assertions, not rewritten assertions. The exact diff is retained in `authorised-test-changes.diff`. No other existing tests changed.

## Shard 3 stop and authorised app-only correction
Failure: `src/test/buttonBaseClassGuard.test.ts:115:56` — `AssertionError: expected [ …(2) ] to deeply equal []`.
The guard’s exact two file:class entries, reproduced using its unchanged scan:
```text
src/components/profile/handicap/whs/sections/course-legends/flat/PostedChampions.tsx:cp86-lk
src/components/profile/handicap/whs/sections/course-legends/flat/BoardSection.tsx:cp86-link
```
Removed cp86-link from the All-N Button, retaining ch90-link only; merged the complete link look into `.ch90-link.ch90-link`, with opacity-only active feedback. Replaced cp86-lk on the You-tab Button with ch90-you-door and carried its full layout/appearance through `.ch90-you-door.ch90-you-door`. Neither `buttonBaseClassGuard.test.ts`, its KNOWN list nor `lower86.css` was edited. The guard passed on the shard 3 rerun.

## 28 new tests — src/test/champions90.test.tsx
1. `field window is first and disappears without 90-day rows`
2. `projected window is first and disappears without 90-day rows`
3. `posted window is first and disappears without 90-day rows`
4. `Nobody, Loading and Error have no window controls`
5. `posted grammar for 0 held boards`
6. `posted grammar for 1 held boards`
7. `posted grammar for 2 held boards`
8. `business never enters projected or posted branches`
9. `signed-out members select field`
10. `pending WHS read selects loading before populated or error branches`
11. `settled error wins over empty, and empty wins over business`
12. `only played connected members select posted`
13. `projection requires inputs and a computed projection`
14. `business field has no invitation and signed-out field has a sign-in action`
15. `connected rating fallback never offers connect`
16. `connected index fallback never offers connect`
17. `connected rounds fallback never offers connect`
18. `reason precedence is missing rating, then index, then finite-round availability`
19. `Projected internal fallback is connected field without a card`
20. `field never-claimed selection has a message and no All-N link`
21. `posted never-claimed selection has a message and no All-N link`
22. `in-list self row has the same band as a pinned self row`
23. `ghost uses the existing insertion index and the following row has no top rule`
24. `board titles cover all ten canonical bases without changing category identity`
25. `defence tiles use the rival’s first name, never He or She`
26. `women’s board adds the tenth tile with the short Women’s label`
27. `scale domain includes all marks with three strokes at either end`
28. `retired kicker and side-rule presentation and rank crown are absent`

## 320px / 390px check
Signed-out real course navigation repeated at 320×970 and 390×970: Tralee Champions cabinet rendered; no horizontal overflow on document, #root or Champions root; never-claimed aces showed their message with no All-N link; Sign in reached `/auth`; zero page errors at both widths. Screenshots and browser log retained here. Board titles/cabinet labels retain their specified wrapping/ellipsis limits. Authenticated member/business/projected/posted 320/390 device checks were **not run**; they remain Ben’s device check, not asserted as verified.

## Protected scope
No SQL, migrations, feed_config, round_pool_cap, hooks/RPCs, shared reach/rank arithmetic, page top, full-board sheet or Champions Elsewhere files changed. Default cabinet appearance remains opt-in for the course tab. Unreferenced legacy section files remain present.
