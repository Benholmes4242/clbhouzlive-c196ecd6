# Brief 198 — Your courses redesign (phase two)

## Result

The Your courses page is rebuilt to the signed-off mock (build `c1da1e789a`): a hero with the Early data pill and four figures, What stands out, and every card on the shared Insights styles, with local course chips, the mock's loading shapes, notice cards and the slim "Missing a course?" row. Front end only: no SQL, no migration, no server change, `feed_config` and `round_pool_cap` untouched.

## Suite totals

| | Tests | Files | Failing |
|---|---|---|---|
| Baseline (after Briefs 196/197) | 14,374 | 1,153 | 0 |
| After Brief 198 | **14,442** | **1,153** | **0** |

This matches Ben's expected 14,442 / 1,153 / 0. Delta +68 = 76 new − 8 removed. Files: +1 (`src/test/brief198.test.tsx`) −1 (`src/test/cb971TitleTracking.test.ts`).

Command, per quarter: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`. Each JSON was committed alone before the next quarter started.

| Quarter | Tests | Files | Commit |
|---|---|---|---|
| s1 | 3,423 / 3,423 | 289 | `d9be949d81` |
| s2 | 3,604 / 3,604 | 289 | `ea815b708f` |
| s3 | 3,653 / 3,653 | 289 | `7abfe3e669` |
| s4 | 3,762 / 3,762 | 286 | `4a2b7ca782` |

Related checks (changed test files plus the club analytics, CB91–CB100, Briefs 194–198, heading canon and no-press-scale files): **344/344 across 23 files** (`related.json`). Type check exit 0. Preview build OK 17:19:06Z.

## Reconciliation by name (`reconciliation.json`)

Compared every (file, test name) pair in the baseline's four JSONs with this brief's four. Apart from the lists below, every file and name is unchanged.

**New (76):** all in `src/test/brief198.test.tsx`.

**Removed (8), approved by Ben:**

- `cb92HowItPlays.test.tsx` (item 26): 'stroke index 1 reads as your card says'; 'null stroke index reads plain hardest hole'; 'no full rounds gives a dash and the once-a-full-round label'; 'no rank-1 hole gives the same dash'; 'null avg_gross gives a dash'. Why: §5 removes the How it plays tiles these five read; the hero's figures are covered in brief198.
- `businessHeadingCanon.test.tsx` (item 14): 'a club analytics sibling (Records) eyebrow and title sit at canon with the 5px gap'. Why: Records now draws the shared Insights kicker and 20px title.
- `cb98Sample.test.tsx` (item 59): 'one round singular forms'. Why: the sentence it read is replaced by tiles.
- `cb971TitleTracking.test.ts` (item 62, whole file, 1 case): 'tee sheet title letter spacing equals the other section titles'. Why: `teeSheet.css` is deleted; the title is the shared Insights one.

**Renamed (15), each because its old name would be false:**

- `brief197.test.tsx`: 'the other two tiles are unchanged' → 'the figures beside it in the hero are par or better, rounds and golfers'
- `brief197.test.tsx`: 'with a figure the tile reads "average 18-hole score"' → 'with a figure the hero reads "average 18-hole score"'
- `brief197.test.tsx`: 'without a figure the tile reads "average 18-hole score, once a full round is in"' → 'without a figure the hero reads "average 18-hole score, once a full round is in"'
- `cb91CoursesTop.test.tsx`: 'unchanged chips switch the selected lead and all existing lower sections in order' → 'chips switch the selected hero and all lower sections in order'
- `cb92HowItPlays.test.tsx`: 'Sundridge East reads its tiles, rows, note and kicker' → 'Sundridge East reads its title, rows, note and kicker'
- `cb92HowItPlays.test.tsx`: 'outcomes_total 0 draws tiles only with a dash for tile 2' → 'outcomes_total 0 draws the kicker only'
- `cb93HoleByHole.test.tsx`: 'no hole rows removes controls even when complete_rounds is positive and uses the within-club label' → 'no hole rows removes controls even when complete_rounds is positive'
- `cb93HoleByHole.test.tsx`: 'opening another hole closes the previous one and omits absent yards' → 'opening another hole closes the previous one'
- `cb93HoleByHole.test.tsx`: 'opens one inset with known yards, four counts and denominator-based shares' → 'opens one inset with its split bar, four shares and their labels'
- `cb93HoleByHole.test.tsx`: 'zero full rounds removes controls and rows, using the single-course business label and singular round' → 'zero full rounds removes controls and rows and says the table needs full rounds'
- `cb95TeeSheet.test.tsx`: 'week and year mark only the shared busiest and quiet choices' → 'week and year mark only the shared busiest choice'
- `cb96WhoPlays.test.tsx`: 'no golfer counts or old paragraph' → 'no old paragraph'
- `cb96WhoPlays.test.tsx`: 'renders title, line, few rows and "and up"' → 'renders title, line, few rows and the band label as sent'
- `cb98Sample.test.tsx`: 'no competition sentence without competition' → 'no competition or social tile without competition'
- `cb98Sample.test.tsx`: 'null first_round gives a dash and no date part' → 'null first_round gives no date part'

Correction to the stop review: its heading said "Cases renamed (13)" while the items it listed beneath (3+1+2+4+1+2+2) total 15. The list was right and the heading's sum was wrong; nothing beyond the listed items was changed.

**Rewritten assertions:** all 65 approved items, quoted before and after with one line of why each, are in `approved-edits.md`; the exact diff is `test-edits.diff`. Items 64–65 remove the six `sections.tsx` entries from `src/test/fixtures/brief18EyebrowSites.json` and change `expect(sites).toHaveLength(90)` to `84`. Item 63 is the one code change: `tiles` and its `courseKpis` import deleted from `howItPlaysModel`. Applied in `b0ff4b923d`; no other existing test changed.

## Rulings (all confirm what was built)

1. Hole by hole fine print ends ", as listed in Card against course." (brief).
2. Scoring colours: today's `SC_*` dark tokens unchanged; the brief's hexes were approximations.
3. Chart bars are proportional to the tallest, which fills 80%; the mock's cap was a fault.
4. Early data with no full rounds keeps "Every figure firms up as more of your members connect." after the too-few clause.

## Differences from the mock, kept because the brief marks them "as today"

- "August is your busiest month… your quietest" (mock: "August is busiest… quietest").
- Notice bodies, and the When they play and Card against course fine prints.
- "No hole in one, albatross or eagle" (mock orders the words differently).

## Behaviour to know

- Tee shares total 100% by the Brief 196 rule, so a tee can read a point different from the title's own rounded figure.
- Who plays here under 30 rounds shows the waiting panel, which also hides the What stands out "Who" row.

## Not checked

The side-by-side comparison of nine mock states used sample figures in a test browser. Nothing was checked signed in or on a phone. Nothing was published.
