# Brief 98 — profileHeroClubWhite ruling: focused stop

## Result

Command: `bunx vitest run src/test/profileHeroClubWhite.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/profile98-club-white.json`

Executed **2 tests / 1 file**: **1 passed, 1 failed**. Stopped immediately; no rerun and no full-suite shards started. Full-suite baseline remains **11,741 tests / 1,045 files**; no new after-total is claimed. This edit keeps this file at **2 → 2 tests**. The previously added `profile98.test.tsx` remains the sole projected inventory addition (+17 tests / +1 file), pending full reconciliation.

## Approved edits — old → new

Only `src/test/profileHeroClubWhite.test.tsx` was edited this turn; no app files or other tests were changed.

1. **“paints the home club as the amber kicker above the name” → “puts the home club in the ov48 kicker above the name”.** Removed the kicker's inline colour, size, weight, tracking, case and ellipsis assertions; replaced them with the row's `ov48-kicker` class, contained club name, and DOM ordering before the name. These replacement assertions passed before the later failure.
2. **`expect(name.style.fontSize).toBe('26px')` → `expect(name).toHaveClass('pf98-name')` plus a source assertion that `.pf98-name` sets `font-size:28px` in `profile98.css`.** These assertions passed. The other name assertions were not authorised for change and remain intact.
3. **“keeps the add-home-club prompt at W_55” → “shows the add-home-club prompt in full white”.** Replaced inline colour assertions with button presence, `pf98-add-home`, CSS source colour binding to `--ov48-ink`, the shared token's concrete `#F8FAFC` definition, and an `onAddHomeClub` click assertion. This test passed. The class uses the shared token rather than duplicating a literal colour in profile98.css.

Removed only the obsolete colour imports/helper and updated this test file's header to describe the approved retirement; the react-i18next mock remains unchanged.

## Surviving failure — tool output

`src/test/profileHeroClubWhite.test.tsx:46:35`

Test: **BRIEF_PROFILE_HERO_CLUB_WHITE > puts the home club in the ov48 kicker above the name**

```text
AssertionError: expected '' to be '700' // Object.is equality
```

The unchanged assertion is `expect(name.style.fontWeight).toBe('700')`. The name's weight is now in `.pf98-name`, not inline. Later untouched assertions still read inline tracking and line height; `.pf98-name` currently declares tracking `-.04em` and line height `1.04`, whereas the old test expects `0` and `1.1`. They were not reached and are not reported as executed failures. No additional test or app edits were made to work around this stop.

## Verification limits

No fresh full-suite, build, typecheck, or browser check was run in this focused-test-only turn. The prior completed focused run was 217/217; the prior shard 1 stop is not a clean after-suite. Further changes to the remaining name assertions require Ben's ruling.