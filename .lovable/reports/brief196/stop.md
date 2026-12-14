# Brief 196 — STOP: one existing test fails (not edited)

Build state: all three fixes applied; `src/test/brief196.test.tsx` 16/16; typecheck exit 0.
Focused run (29 Your courses and Insights test files): 400 of 401 pass.

## The failing test

- File: `src/test/cb94CardAgainstCourse.test.tsx`, line 30
- Test: `CB94 Card against course > renders the brief-provided Sundridge result in harder/easier rank order without reading raw rows`
- The tool's words: `AssertionError: expected 'Hole 18 plays hardestYour card makes …' to contain 'Hole 18 plays 1st hardestYour card ma…'`
- Why: the test encodes the wording Brief 196 §3 replaces. Hole 18 has measuredRank 1, so its line now reads "Hole 18 plays hardest". The other three rows (7th, 8th, 12th) still match.

## Exact proposed edit (two lines, nothing else in the file)

```diff
-    const expected = [['18', '1st', '5'], ['15', '7th', '11'], ['4', '8th', '4'], ['10', '12th', '7']];
+    const expected = [['18', 'hardest', '5'], ['15', '7th hardest', '11'], ['4', '8th hardest', '4'], ['10', '12th hardest', '7']];
     screen.getAllByTestId('card-against-row').forEach((el, i) => {
       const [hole, rank, index] = expected[i];
-      expect(el.textContent).toContain(`Hole ${hole} plays ${rank} hardestYour card makes it ${index}`);
+      expect(el.textContent).toContain(`Hole ${hole} plays ${rank}Your card makes it ${index}`);
```

The case keeps its name and still checks all four rows' full line and card index.

## Resolved

Ben approved exactly the two proposed lines. Applied in `271120189f`; related checks and four quarters now pass. The original failure above is retained as historical evidence; see `report.md` for final results.
