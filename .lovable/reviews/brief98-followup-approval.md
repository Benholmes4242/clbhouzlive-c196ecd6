# Brief 98 — approved edits, focused stop

## Status

Stopped after the first focused run: **213 executed, 211 passed, 2 failed**, in **20 files**. No rerun, no four-shard run, no new existing-test edits following the failures. This is not a finished Brief 98 report.

Full-suite baseline remains **11,741 tests / 1,045 files** at `9473e2d0a7ded9545146250882f4cd1f3d8f3672`; no after-suite total has been measured. The new `profile98.test.tsx` is **17/17 passed**: the original 15 plus two specifically requested pluralisation tests. The projected inventory delta against baseline is +17 tests / +1 file, solely `src/test/profile98.test.tsx`; existing test counts are unchanged. Its 15 → 17 change this turn is `pluralises one other member` and `pluralises two other members`.

## Applied ruling

- LinkedHandicapNotice restores its original Rounds notice by default; ProfileHero opts into glass. Both frozen Rounds tests passed unchanged.
- The standalone pro descriptor is restored. Both professional descriptor cases passed unchanged.
- ProfileTabSwitcher now belongs to ProfilePageV2; six page-test files carry whole-module Overview mocks for the twelve listed cases. All those cases passed.
- Overview chart retains `profile_index_chart_tap` and the Handicap action.
- Visible **Hide** remains beside Connect, calling the existing decline hook, with no optimistic removal. Its accessible name remains **Hide this**, so the protected decline test is byte-for-byte unchanged and passed. Height 36px, size 13px, weight 600, no background, 60% ink, opacity-only press.
- Home club member grammar now lives in profile98Rules: **1 other member on clbhouz**, **2 other members on clbhouz**; both concrete-value tests passed.
- No SQL, migrations, feed_config, cap, engine/audio, business hero or tour-pro module changes.

## Exact stop errors

1. `src/test/allHeroesMatch.test.tsx:76:20`

```text
Error: expect(element).toHaveClass("ov48-kicker")

Expected the element to have class:
  ov48-kicker
Received:
```

The approved replacement targeted the inner text span, while the actual `ov48-kicker` class belongs to its parent. Proposed correction, requiring approval after this failure:

```ts
// old (currently failed)
expect(kicker).toHaveClass('ov48-kicker');
// new
expect(kickerRow).toHaveClass('ov48-kicker');
```

2. `src/test/linkedHandicapProfile.test.tsx:28:418`

```text
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "England Golf ›"
```

The earlier review incorrectly claimed the app-only legacy default would fix this unchanged Hero test. It fixes the Rounds caller, but ProfileHero intentionally opts into the new glass card without the old management action. No change to this test was approved or made.

Proposed old → new for this one Hero case (all its other assertions remain):

```ts
// old
fireEvent.click(screen.getByRole('button', { name: 'England Golf ›' }));
expect(screen.getByTestId('path')).toHaveTextContent('/manage/handicap');
// new
expect(r.container.querySelector('.pf98-linked-title')).toHaveTextContent('England Golf linked');
expect(screen.queryByRole('button', { name: 'England Golf ›' })).toBeNull();
expect(screen.getByTestId('path')).toHaveTextContent('/');
```

Alternatively Ben can rule that the glass card retains the management action; no such app change has been made.

