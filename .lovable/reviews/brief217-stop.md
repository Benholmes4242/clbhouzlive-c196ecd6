# Brief 217: stop after the build, 18 Dec 2026

The build is finished and compiles. The suite then fails in 8 files, 23 checks. Every one pins the old start line or the old padding text that Brief 217 replaces. No check outside that group fails. Nothing in `src/test` has been edited; the edits below are proposals in `.lovable/reviews/brief217/proposed-test-edits.diff`.

Command per quarter: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`.
Total 15,379 checks, 1,193 files, 23 failing.

## Two things that differ from the brief's list

1. `tourOverviewMergedAiry.test.tsx` fails (3 checks) and is NOT on the brief's stale list. It asserts the live band's text has `bottom: 14px`, which section 2 replaces with a top anchor. It is a direct result of the brief, but it was not predicted, so it is called out here.
2. `brief177.test.tsx` IS on the brief's list and does not fail. It only imports the two constants and never asserts on them.

The 14 consent-screen checks named in the brief no longer fail. They were conformed to their brief earlier today and pass.

## A type error in a protected check file

`src/test/heroStartLine.test.tsx(14,23)` and `(16,21)`: `error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.` The file subtracts a number from `HERO_CONTENT_TOP`, which section 1 makes a CSS length. No app file has a type error. The proposed edit clears it; with the proposed edits applied the typecheck is clean.

## Why mounted padding assertions cannot simply take the new value

The test environment's style parser drops a `max(calc(env(...)))` length, so `element.style.paddingTop` reads `''` there. A real browser keeps it (measured: 108px with no notch). So each mounted padding assertion is proposed as either the hero marker (`data-hero-band`) or a source assertion, never the computed string.

## Every failing check

| File | Check | Why it fails | Proposed edit |
|---|---|---|---|
| heroStartLine | derives the reference and matches the measured live three-face text top within 0.5px | Compares `HERO_CONTENT_TOP` to 193.9; it is now a CSS length | Assert the same formula and measurements on `HERO_LEGACY_LINE` |
| heroStartLine | keeps the review offset measured, with the first-paint fallback | Source no longer contains `paddingTop: HERO_CONTENT_TOP` | Expect `heroBandSpacing()` |
| heroStartLine | shares the reference across every converted hero and named skeleton | Same, in nine files, plus the tournament string | Expect `heroBandSpacing()` and `style={heroBandSpacing()}` |
| allHeroesMatch | review wizard step 1: the photo header flows from the shared reference | Old padding text | Expect `heroBandSpacing()` |
| allHeroesMatch | pro profile shell: replaces the wash, ramp and top guard with the shared fade | Mounted `paddingTop` reads the dropped value | Expect `...heroBandSpacing(),` in source and the hero marker on the section |
| allHeroesMatch | the Courses page, amateur and course-detail heroes read the shared reference | Old padding text, both lines | Expect `heroBandSpacing()` and `{...HERO_BAND_ATTR}` |
| allHeroesMatch | the tournament hero flows without a safe-area term | Old style text | Expect `style={heroBandSpacing()}` |
| allHeroesMatch | the review photo header flows with no safe-area term | Old padding text | Expect `heroBandSpacing()` |
| allHeroesMatch | the golfer cover band flows with no safe-area term | Old padding text | Expect `heroBandSpacing()` |
| allHeroesMatch | the business cover flows with or without a photo | Old padding text | Expect `heroBandSpacing()` |
| allHeroesMatch | the pro hero carries a derived minHeight floor with a cover, none without | Pins the old `HERO_CONTENT_TOP + HERO_TALLEST_CONTENT` | Expect the `max()` form from section 2, and that the tallest content is still 295 |
| allHeroesMatch | the profile skeleton starts at the shared reference | Old padding text | Expect `heroBandSpacing()` |
| brief68News | stacked renders one in-flow photo before its content, without a fade over it | Pins the old one-line ternary | Expect the new stacked/overlay style expression; the stacked layout still pads with `CHROME_CLEARANCE` |
| tourOverviewMergedAiry (x3: upcoming, live, results) | puts the sentence and note on the photo at the derived height | Expects `bottom` or `paddingBottom` of 14px; in play the text is now top-anchored and the bottom padding carries the overhang | Expect no `bottom`; the anchor itself is pinned from source in brief217.test.tsx |
| tournamentNotch | tournament photo flows from the notch-inclusive reference | Old style text | Expect `style={heroBandSpacing()}` |
| courseHeroesMatch (x4: record/modal) | keeps detail flow reference and one canonical fade | Mounted `paddingTop` reads the dropped value | Expect the hero marker on the fade's parent |
| reviewReceiptHero | receipt hero uses Step 1 geometry | Mounted `paddingTop` / `paddingBottom` | Expect the hero marker |
| reviewConfirmationRedesign | receipt hero reuses the photo block but omits its reference line | Mounted `paddingTop` / `paddingBottom` | Expect the hero marker |

No check is deleted or renamed. 23 checks are rewritten in place, in 8 files; four unused imports go with them.

With the proposed edits applied in a scratch state (then restored): the 9 files plus brief217 run 157 of 157, and the typecheck is clean.
