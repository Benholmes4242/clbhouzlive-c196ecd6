# Briefs 63–63D — full-suite reconciliation

Baseline: **11,150 tests / 994 files**, accepted Brief 62 commit `5269c844db`.

## Named inventory changes

| File | Before | After | Delta |
|---|---:|---:|---:|
| `src/test/brief63LiveTab.test.tsx` | 0 | 12 | +12 tests / +1 file |
| `src/test/brief63aBetween.test.tsx` | 0 | 4 | +4 tests / +1 file |
| `src/test/brief63bStartsToday.test.tsx` | 0 | 3 | +3 tests / +1 file |
| `src/test/brief63cSuspended.test.tsx` | 0 | 4 | +4 tests / +1 file |
| `src/test/brief63dSearch.test.tsx` | 0 | 4 | +4 tests / +1 file |
| `src/test/brief63Rulings.test.tsx` | 0 | 3 | +3 tests / +1 file |
| `src/test/brief63CutBoundary.test.tsx` | 0 | 1 | +1 test / +1 file |
| `src/test/leaderboardsPage.test.tsx` | 22 | 19 | −3 tests / 0 files |
| `src/test/removeBoardHoleMarks.test.tsx` | 6 | 6 | 0 |
| `src/test/tourDockCorrections.test.tsx` | 6 | 6 | 0 |

Seven new files add 31 tests; three authorized retirements subtract 3: **net +28 tests / +7 files**, yielding **11,178 / 1,001** if all shards pass. Brief 63E's test file was created then removed under ruling 12; it is absent both from the baseline and final suite (net zero). No surviving test case was renamed.

## New cases (quoted names)

### `src/test/brief63LiveTab.test.tsx`
- "the hero is the shared OverviewHybridPhoto with live state and no height override"
- "chips render only with more than one live event, under the hero, and set ?event="
- "tiles render from the board data: finished ring and low today; field average absent below the gate"
- "Your players renders only when someone in the field is followed"
- "Your players title: best placed first, plus the wrong side of the cut"
- "round columns: previous plus current, R1 alone in round one, previous dropped at ≤340"
- "movement marks: up, down, unchanged, and dashes before round 2"
- "leader wash, projected cut row position and copy, and opacity below the cut"
- "actual cut: first missed-cut row starts below the line and never projected once past the cut round"
- "the footnote drops clauses whose marks are absent"
- "a row tap opens the existing ScorecardSheet"
- "the redirect to Overview when nothing is live is unchanged, and FullBoardSheet keeps LiveBoard"

### `src/test/brief63aBetween.test.tsx`
- "switches the hero, tiles, TEE column, title and MC rows after the cut"
- "before any cut the ring becomes Under par"
- "tee times use the course time zone, not the device"
- "leader sub-line reads lead words after the holes played"

### `src/test/brief63bStartsToday.test.tsx`
- "shows the starts-today kicker, first-tee glass card, upcoming tiles and the tee sheet"
- "omits a tile with no value"
- "a single score flips the page to the board"

### `src/test/brief63cSuspended.test.tsx`
- "shows the suspended hero, the note card and no board live dot"
- "clearing the flag returns the page to the live state"
- "leader sub-line reads lead words when play stopped"
- "amber suspended kicker with no live dot"

### `src/test/brief63dSearch.test.tsx`
- "opens, filters and clears"
- "hides the cut line while searching"
- "footnote count, including the singular"
- "shows the no-match state inside the card"

### `src/test/brief63Rulings.test.tsx`
- "item 4: completed cut round with null cutline uses the projection as the actual cut in the between tab only"
- "item 3: every followed player below the cut"
- "item 5: the ring label matches its visible label in every state"

## Authorized legacy edits and retirements

Ruling 1 authorized the following changes; none was made during this shard-4 request. Every removed case and its assertions appears verbatim in the diff below.

- `leaderboardsPage.test.tsx`: retired "live below the field gate shows ON COURSE and LOW TODAY, no lead and no average" — replaced by the Brief 63 finished-ring/low-today/field-gate case.
- `leaderboardsPage.test.tsx`: retired "(a) between rounds: AFTER ROUND 1 kicker, no LIVE marker, no figure row, no legend" — replaced by Brief 63A's between-round hero/tiles/TEE/MC case.
- `leaderboardsPage.test.tsx`: retired "(e) the movement legend renders only when a movement mark exists" — replaced by Brief 63's movement and conditional-footnote cases.
- `leaderboardsPage.test.tsx`: repointed "the title wraps with no nowrap or ellipsis", "live at the gate adds FIELD AVERAGE TODAY as the third cell", "LEADERBOARD is ink, not amber", "the search button toggles the SearchFieldBox row above the column-header row", "(b) between rounds with tee times: venue-zone time in THRU; a started row shows thru", and "(c) mid round: started shows thru, unstarted shows tee time, kicker ROUND 2 with LIVE" to the replacement tab selectors; removed superseded POS-header/kicker/live-marker assertions. Exact case name for (c) and exact old/new statements are quoted below. The retired marker assertions are covered by the shared-hero test.
- `removeBoardHoleMarks.test.tsx`: repointed "Space opens the sheet and a row without player id is not tappable" to the new inert row; interaction assertions unchanged. Rewrote the row-size assertion in "leaderboard is single-line at the overview board sizes, no marks/key and no board hole read" from 31px inline dimensions to the Brief 63 42px CSS rule, preserving the no-marks/no-hole-read checks.
- `tourDockCorrections.test.tsx`: repointed "LeaderboardTab opts its real BoardTable into page frost and reports measured header height" to the new sticky head; frost assertions unchanged.

### Exact legacy diff: every changed or retired assertion quoted

```diff
diff --git a/src/test/leaderboardsPage.test.tsx b/src/test/leaderboardsPage.test.tsx
index dafb1d7c26..8eea79330a 100644
--- a/src/test/leaderboardsPage.test.tsx
+++ b/src/test/leaderboardsPage.test.tsx
@@ -61,7 +61,8 @@ describe('Leaderboards page — top block', () => {
   it('the title wraps with no nowrap or ellipsis', () => {
     f.entries = [entry('a')];
     const v = mountTab();
-    const h1 = v.container.querySelector<HTMLElement>('.tour-board-title');
+    // Rulings 63–63E item 1: repointed at the Brief 63 board head title.
+    const h1 = v.container.querySelector<HTMLElement>('[data-lb63-board] [data-hero-head-title]');
     expect(h1).not.toBeNull();
     expect(h1?.style.whiteSpace).not.toBe('nowrap');
     expect(h1?.style.textOverflow).not.toBe('ellipsis');
@@ -72,23 +73,14 @@ describe('Leaderboards page — top block', () => {
     expect(v.container.querySelector('.tour-event-title-line')).toBeNull();
     expect(v.container.querySelector('.tour-board-stats')).toBeNull();
   });
-  it('live below the field gate shows ON COURSE and LOW TODAY, no lead and no average', () => {
-    f.entries = Array.from({ length: 19 }, (_, i) => ({ ...entry(`p${i}`, i + 1), thru: 18 }));
-    f.entries.push({ ...entry('out', 20), thru: 3 });
-    const v = mountTab();
-    expect(v.container.querySelector('[data-stat="lead"]')).toBeNull();
-    expect(v.container.querySelector('[data-stat="oncourse"]')).not.toBeNull();
-    const low = v.container.querySelector<HTMLElement>('[data-stat="low"]');
-    expect(low).not.toBeNull();
-    expect(low?.querySelector('b')?.firstChild?.textContent).toBe('−2');
-    expect(v.container.querySelector('[data-stat="average"]')).toBeNull();
-  });
+  // Rulings 63–63E item 1: 'live below the field gate shows ON COURSE and LOW TODAY…' retired; covered by brief63LiveTab 'tiles render from the board data: finished ring and low today; field average absent below the gate'.
   it('live at the gate adds FIELD AVERAGE TODAY as the third cell', () => {
     f.entries = Array.from({ length: 20 }, (_, i) => ({ ...entry(`p${i}`, i + 1), thru: 18 }));
     f.entries.push({ ...entry('out', 21), thru: 3 });
     const v = mountTab();
-    const cells = v.container.querySelectorAll('.tour-board-figures > div[data-stat]');
-    expect(v.container.querySelector('[data-stat="average"]')).not.toBeNull();
+    // Rulings 63–63E item 1: repointed at the Brief 63 tiles (Finished today, Low today, Field today).
+    const cells = v.container.querySelectorAll('[data-overview-hybrid-tiles] > [data-hybrid-tile]');
+    expect(v.container.querySelector('[data-hybrid-tile="field"]')).not.toBeNull();
     expect(cells.length).toBe(3);
   });
   it('finished shows WON BY / FIELD, ROUND n / LOW ROUND', () => {
@@ -111,21 +103,22 @@ describe('Leaderboards page — section head and search', () => {
   it('LEADERBOARD is ink, not amber', () => {
     f.entries = [entry('a')];
     const v = mountTab();
-    expect(v.container.querySelector('.tour-board-section-title')).not.toBeNull();
+    // Rulings 63–63E item 1: repointed at the Brief 63 HybridHead eyebrow in the board section.
+    expect(v.container.querySelector('[data-lb63-board] [data-hero-head-eyebrow]')).not.toBeNull();
     const css = source('src/features/tourhub/leaderboard/leaderboard.css');
-    expect(v.container.querySelector('[data-board-pos-header] .tour-board-section-title')).not.toBeNull();
     expect(css).toContain('.tour-board-section-title { margin:0; font-size:10px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; color:var(--tour-board-ink); white-space:nowrap; }');
   });
   it('the search button toggles the SearchFieldBox row above the column-header row', () => {
     f.entries = [entry('a')];
     const v = mountTab();
     expect(v.container.querySelector('input')).toBeNull();
-    fireEvent.click(v.container.querySelector('.tour-board-search-btn') as HTMLElement);
+    // Rulings 63–63E item 1: repointed at the Brief 63 search button and sticky head.
+    fireEvent.click(v.container.querySelector('[data-lb63-board] .lb63-search') as HTMLElement);
     const input = v.container.querySelector('input');
     expect(input).not.toBeNull();
-    const header = v.container.querySelector('[data-board-sticky-header]') as HTMLElement;
+    const header = v.container.querySelector('[data-lb63-head]') as HTMLElement;
     expect(input!.compareDocumentPosition(header) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
-    fireEvent.click(v.container.querySelector('.tour-board-search-btn') as HTMLElement);
+    fireEvent.click(v.container.querySelector('[data-lb63-board] .lb63-search') as HTMLElement);
     expect(v.container.querySelector('input')).toBeNull();
   });
 });
@@ -178,22 +171,14 @@ describe('Leaderboards page — the board at the overview board sizes', () => {
 describe('Leaderboards page — between rounds and not-yet-started rounds', () => {
   const r1Only = (id: string, position: number): BoardEntry => ({ id, position, score: -2, thru: null, today: null, today_round: null, round_1: -2, round_2: null, player: { id, full_name: `Player ${id}` } });
   const legend = (c: HTMLElement) => c.querySelector('.tour-board-legend-caption');
-  it('(a) between rounds: AFTER ROUND 1 kicker, no LIVE marker, no figure row, no legend', () => {
-    f.meta = { current_round: 2, status: 'inprogress', start_date: '2026-11-19', end_date: '2026-11-22' };
-    f.entries = [r1Only('a', 1), { ...r1Only('b', 2), round_1: -1, score: -1 }];
-    const v = mountTab();
-    expect(v.container.querySelectorAll('.tour-board-movement').length).toBe(0);
-    expect(v.container.querySelector('.tour-board-kicker-row')?.textContent).toContain('STATE:live:2:1');
-    expect(v.container.querySelector('.tour-board-live')).toBeNull();
-    expect(v.container.querySelector('.tour-board-figures')).toBeNull();
-    expect(legend(v.container)).toBeNull();
-  });
+  // Rulings 63–63E item 1: '(a) between rounds: AFTER ROUND 1 kicker…' retired; covered by brief63aBetween 'switches the hero, tiles, TEE column, title and MC rows after the cut'.
   it('(b) between rounds with tee times: venue-zone time in THRU; a started row shows thru', () => {
     f.meta = { current_round: 2, status: 'inprogress', start_date: '2026-11-19', end_date: '2026-11-22', course_timezone: 'America/New_York' };
     f.entries = [r1Only('a', 1), { ...r1Only('b', 2), today: -1, today_round: 2, thru: 4 }];
     f.tees = [{ tee_time: '2026-11-20T17:10:00Z', players: [{ player: { id: 'a' } }] }];
     const v = mountTab();
-    const cells = Array.from(v.container.querySelectorAll<HTMLElement>('[data-board-thru-cell]')).map(c => c.textContent);
+    // Rulings 63–63E item 1: repointed at the Brief 63 THRU cells.
+    const cells = Array.from(v.container.querySelectorAll<HTMLElement>('[data-lb63-row] .lb63-thru')).map(c => c.textContent);
     expect(cells).toContain('12:10');
     expect(cells).toContain('4');
   });
@@ -202,32 +187,17 @@ describe('Leaderboards page — between rounds and not-yet-started rounds', () =
     f.entries = [{ ...entry('a'), thru: 9 }, r1Only('b', 2)];
     f.tees = [{ tee_time: '2026-11-20T18:30:00Z', players: [{ player: { id: 'b' } }] }];
     const v = mountTab();
-    const cells = Array.from(v.container.querySelectorAll<HTMLElement>('[data-board-thru-cell]')).map(c => c.textContent);
+    // Rulings 63–63E item 1: repointed at the Brief 63 THRU cells; the kicker/LIVE assertions are
+    // retired, covered by brief63LiveTab 'the hero is the shared OverviewHybridPhoto with live state and no height override'.
+    const cells = Array.from(v.container.querySelectorAll<HTMLElement>('[data-lb63-row] .lb63-thru')).map(c => c.textContent);
     expect(cells).toEqual(expect.arrayContaining(['9', '13:30']));
-    expect(v.container.querySelector('.tour-board-kicker-row')?.textContent).toContain('STATE:live:2:');
-    expect(v.container.querySelector('.tour-board-kicker-row')?.textContent).not.toContain('STATE:live:2:1');
-    expect(v.container.querySelector('.tour-board-live')).not.toBeNull();
   });
   it('(d) WON BY unit is singular at one shot, plural otherwise', () => {
     expect(wonByUnitKey(1)).toBe('rebuilt.shot');
     expect(wonByUnitKey(3)).toBe('rebuilt.shots');
     expect(source('src/features/tourhub/leaderboard/LeaderboardTab.tsx')).toContain('small: t(wonByUnitKey(lead.lead))');
   });
-  it('(e) the movement legend renders only when a movement mark exists', () => {
-    const moved = [{ ...entry('a', 1), round_1: 2, round_2: -8, score: -6 }, { ...entry('b', 2), round_1: -4, round_2: 0, score: -4 }];
-    expect(boardHasMovementMark(moved, 2)).toBe(true);
-    f.entries = moved;
-    const v = mountTab();
-    expect(v.container.querySelectorAll('.tour-board-movement').length).toBeGreaterThan(0);
-    expect(legend(v.container)).not.toBeNull();
-    cleanup();
-    const still = [{ ...entry('a', 1), round_1: -4, round_2: -2 }, { ...entry('b', 2), round_1: -2, round_2: -2, score: -4 }];
-    expect(boardHasMovementMark(still, 2)).toBe(false);
-    f.entries = still;
-    const w = mountTab();
-    expect(w.container.querySelectorAll('.tour-board-movement').length).toBe(0);
-    expect(legend(w.container)).toBeNull();
-  });
+  // Rulings 63–63E item 1: '(e) the movement legend renders only when a movement mark exists' retired; covered by brief63LiveTab 'the footnote drops clauses whose marks are absent' and 'movement marks: up, down, unchanged, and dashes before round 2'.
 });
 
 describe('Leaderboards page — top spacing and title in the board header', () => {
diff --git a/src/test/removeBoardHoleMarks.test.tsx b/src/test/removeBoardHoleMarks.test.tsx
index f1d0815463..ede548ea7b 100644
--- a/src/test/removeBoardHoleMarks.test.tsx
+++ b/src/test/removeBoardHoleMarks.test.tsx
@@ -1,3 +1,4 @@
+import fs from 'node:fs';
 import { afterEach, describe, expect, it, vi } from 'vitest';
 import { cleanup, fireEvent, render, screen } from '@testing-library/react';
 import { MemoryRouter } from 'react-router-dom';
@@ -42,7 +43,8 @@ describe('boards without hole marks', () => {
   });
   it('Space opens the sheet and a row without player id is not tappable', () => {
     f.entries = [entry, { ...entry, id: 'team', player: null }]; const v = mount(<LeaderboardTab />);
-    const inert = v.container.querySelector('[data-board-row="team"]');
+    // Rulings 63–63E item 1: repointed at the Brief 63 row.
+    const inert = v.container.querySelector('[data-lb63-row="team"]');
     expect(inert).not.toHaveAttribute('role', 'button'); expect(inert).not.toHaveAttribute('tabindex');
     if (!inert) throw new Error('Missing inert row'); fireEvent.click(inert);
     expect(screen.queryByRole('dialog')).toBeNull();
@@ -51,11 +53,10 @@ describe('boards without hole marks', () => {
   });
   it('leaderboard is single-line at the overview board sizes, no marks/key and no board hole read', () => {
     f.entries = [entry]; const v = mount(<LeaderboardTab />);
-    const row = v.container.querySelector<HTMLElement>('[data-board-row]');
+    // Rulings 63–63E item 1: repointed at the Brief 63 row — single line, 42px from liveTab63.css.
+    const row = v.container.querySelector<HTMLElement>('[data-lb63-row]');
     expect(row?.style.gridTemplateRows).toBe(''); expect(row?.style.rowGap).toBe('');
-    // LEADERBOARDS PAGE (8 Nov 2026): rows take the overview board's sizes —
-    // min-height 31 with 4px vertical padding (was 12px).
-    expect(row?.style.minHeight).toBe('31px'); expect(row?.style.paddingTop).toBe('4px'); expect(row?.style.paddingBottom).toBe('4px');
+    expect(fs.readFileSync('src/features/tourhub/leaderboard/liveTab63.css', 'utf8')).toContain('.lb63-row { display:grid; gap:4px; align-items:center; height:42px;');
     expect(v.container.querySelector('[data-hole-marks], [data-hole-marks-key]')).toBeNull();
     expect(f.holes).not.toHaveBeenCalled();
   });
diff --git a/src/test/tourDockCorrections.test.tsx b/src/test/tourDockCorrections.test.tsx
index 2243c2bf68..ff43570088 100644
--- a/src/test/tourDockCorrections.test.tsx
+++ b/src/test/tourDockCorrections.test.tsx
@@ -101,7 +101,8 @@ describe('Tour dock frost corrections', () => {
 
   it('LeaderboardTab opts its real BoardTable into page frost and reports measured header height', () => {
     const card = mount(<LeaderboardTab />);
-    const header = card.container.querySelector('[data-board-sticky-header]');
+    // Rulings 63–63E item 1: repointed at the Brief 63 sticky board head (§5.2 keeps DockBlur).
+    const header = card.container.querySelector('[data-lb63-head]');
     expect(header).toHaveAttribute('data-dock-blur-enabled', 'true');
     const blur = card.container.querySelector('[data-dock-blur]');
     expect(card.container.querySelectorAll('[data-dock-blur]')).toHaveLength(1);
```

## Final item 4 fixture correction (no assertion change)

In `brief63LiveTab.test.tsx`, "leader wash, projected cut row position and copy, and opacity below the cut", the owner authorized only the fixture correction below. It keeps the round live by setting two rows to thru 12/15 with today −5/−1; every assertion is unchanged.

```diff
diff --git a/src/test/brief63LiveTab.test.tsx b/src/test/brief63LiveTab.test.tsx
index 4f72445e53..c5d449e7e0 100644
--- a/src/test/brief63LiveTab.test.tsx
+++ b/src/test/brief63LiveTab.test.tsx
@@ -98,7 +98,8 @@ describe('Brief 63 live tab', () => {
     expect(liveTabMovement(4, 1)).toEqual({ text: '–', tone: 'none' });
   });
   it('leader wash, projected cut row position and copy, and opacity below the cut', () => {
-    f.live = [event('a')]; f.entries = [row('p1', 1, -5), row('p2', 2, -1), row('p3', 3, 2)];
+    // Item 4 final ruling: this is live, not a completed cut round; assertions unchanged.
+    f.live = [event('a')]; f.entries = [row('p1', 1, -5, { thru: 12, today: -5 }), row('p2', 2, -1, { thru: 15, today: -1 }), row('p3', 3, 2)];
     const v = mount();
     const board = v.container.querySelector('[data-lb63-board]')!;
     const rows = board.querySelectorAll('[data-lb63-row]');
```

## Ruling 4 regression assertions

`brief63Rulings.test.tsx`, "item 4: completed cut round with null cutline uses the projection as the actual cut in the between tab only", was extended before these shards to verify the tab-only override and preserve the shared helper. Exact assertions:

```tsx
  it('item 4: completed cut round with null cutline uses the projection as the actual cut in the between tab only', () => {
    f.meta = { ...base, cutline: null, projected_cutline: -1 };
    f.entries = [row('p1', 1, -13), row('p2', 2, -10), row('p3', null, 0, { status: 'MC' })];
    const input = { status: 'inprogress', currentRound: 2, cutRound: 2, cutline: null, projectedCutline: -1 };
    expect(resolveCutDisplay(input)).toEqual({ kind: 'projected', cutline: -1 });
    expect(hybridCutFooter(liveTabCutInput(input, 2), f.entries)).toEqual({ kind: 'actual', line: '−1', count: 2 });
    expect(liveTabCutInput(input, null)).toEqual(input);
    expect(liveTabCutInput(input, 1)).toEqual(input);
    const v = mount();
    const board = v.container.querySelector('[data-lb63-board]');
    const cut = board?.querySelector('[data-lb63-cut="actual"]');
    expect(cut).not.toBeNull();
    expect(cut?.nextElementSibling?.getAttribute('data-lb63-row')).toBe('p3');
    expect(board?.querySelector('[data-lb63-cut="projected"]')).toBeNull();
    expect(v.container.querySelector('[data-hybrid-tile="madeCut"] b')?.textContent).toBe('2/3');
  });
```

## New completed-cut regression and authorized search-fixture correction

## Two-step shard-4 ruling — implemented; four-shard rerun pending

1. Rendered the exact original `brief63dSearch` fixture without opening search: current_round 2, cut_round 2, projected_cutline 0, all three rows thru 18. The tab was between rounds (`betweenTab` present), but no `.lb63-cut` or `[data-lb63-cut]` rendered. The actual cut index relied only on provider MC/inactive status, so the +2 active row did not establish a boundary; the shared actual count also counted all three unflagged rows.
2. Fixed only the tab's completed-cut-round calculation: score-above-line rows are represented as MC in temporary calculation copies for the cut boundary/count and Made-the-cut ring. Stored/source rows and shared `resolveCutDisplay`/`hybridCutFooter` are unchanged; later rounds retain provider-status authority. The existing cut row carries `data-lb63-cut="actual"`. The original fixture now produces `{kind: 'actual', line: 'E', count: 2}` and a cut row before p3, with ring 2/3.
3. Before altering the search fixture, ran its original four tests plus the existing three ruling tests and the new regression: **8/8 passed across 3 files**.
4. Then changed only shared `setup()` in `brief63dSearch.test.tsx`: p1 thru 12/today −13; p2 thru 15/today −10. This corrects all three setup-using cases ("opens, filters and clears", "hides the cut line while searching", "shows the no-match state inside the card"). Every assertion is unchanged; the fourth pure-footnote case does not use setup and is untouched. Exact quote:

```diff
diff --git a/src/test/brief63dSearch.test.tsx b/src/test/brief63dSearch.test.tsx
index 48afc53850..00b1b7610a 100644
--- a/src/test/brief63dSearch.test.tsx
+++ b/src/test/brief63dSearch.test.tsx
@@ -35,7 +35,8 @@ const mount = () => render(<QueryClientProvider client={new QueryClient({ defaul
 afterEach(() => cleanup());
 const setup = () => {
   f.meta = { current_round: 2, status: 'inprogress', cut_round: 2, projected_cutline: 0, start_date: '2026-11-26', end_date: '2026-11-29', course_timezone: 'Australia/Sydney', venue_city: 'Sydney' };
-  f.entries = [row('p1', 1, -13, 'Jordan Smith'), row('p2', 2, -10, 'Adam Scott'), row('p3', 3, 2, 'Cam Smith')];
+  // Live-state search fixture: the cut round is still in progress; assertions unchanged.
+  f.entries = [{ ...row('p1', 1, -13, 'Jordan Smith'), thru: 12, today: -13 }, { ...row('p2', 2, -10, 'Adam Scott'), thru: 15, today: -10 }, row('p3', 3, 2, 'Cam Smith')];
 };
 const open = (v: ReturnType<typeof mount>) => fireEvent.click(v.container.querySelector('[data-lb63-search]')!);
 const type = (v: ReturnType<typeof mount>, q: string) => fireEvent.change(v.container.querySelector('.lb63-search-field input')!, { target: { value: q } });
```

New `src/test/brief63CutBoundary.test.tsx`: one regression, "renders the actual even-par cut with two made it for the original search fixture", preserving the original all-thru-18 fixture. It asserts the actual E/count-2 calculation, between view, actual-kind attribute, boundary before p3, ring 2/3, source-row immutability, and unchanged behavior outside the completed cut round.

Final focused command: `bunx vitest run src/test/brief63LiveTab.test.tsx src/test/brief63aBetween.test.tsx src/test/brief63bStartsToday.test.tsx src/test/brief63cSuspended.test.tsx src/test/brief63dSearch.test.tsx src/test/brief63Rulings.test.tsx src/test/brief63CutBoundary.test.tsx --maxWorkers=2`: **31 tests / 7 files passed**. Latest build log: build OK.

Inventory: previous attempt executed 11,177/1,000; this request adds only the one named regression (+1/+1), with no retirement or assertion change. From Brief 62 baseline 11,150/994: seven new files +31 tests, authorized legacy retirements −3 tests = **+28 tests/+7 files**, expected inventory **11,178/1,001**, not yet a passing full-suite claim. Reports stay OPEN until the four new sequential shards pass.

