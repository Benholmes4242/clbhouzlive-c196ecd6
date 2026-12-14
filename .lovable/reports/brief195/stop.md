# Brief 195 — STOP: one existing test fails

Built: `splitShares` (largest remainder) in `insightsUi.tsx`, used by both split bars; `.ins-linkr` padding `12px 0 0`; new `src/test/brief195.test.tsx` (13 cases, all pass). Typecheck exit 0.

## The one failing existing test (not edited)

- File: `src/test/brief194.test.tsx`, line 460
- Test: `Brief 194 §7 On the course > the split: members and visitors always, no-home-club only above 0, with shares`
- Tool's words: `AssertionError: expected [ '97', '1', '2' ] to deeply equal [ '97', '1', '3' ]`
- Why: the fixture is 147 members, 1 visitor, 4 no home club of 152. Rounded one by one that reads 97 + 1 + 3 = 101, the very fault §1 removes. Worked out together it reads 97, 1, 2 (= 100).

Proposed exact edit, that line only:

```diff
-    expect(all(c, '[data-card="course"] [data-share]').map(s => s.getAttribute('data-share'))).toEqual(['97', '1', '3']);
+    expect(all(c, '[data-card="course"] [data-share]').map(s => s.getAttribute('data-share'))).toEqual(['97', '1', '2']);
```

Nothing else in that file changes; its other 65 cases pass.
