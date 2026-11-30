# Brief 67C — All players, plus batch closeout (67–67C and rulings)

## 67C build
Commit `6bdb1331fa`.
- `players-v2/field/FullField.tsx` — hybrid All players page: back/eyebrow/title head, always-visible board search, selected lens chip (aria-selected, white fill), new pill skin (Yours not amber), header rows per lens, standings/form/stats lists through `PlayersRow`/`RowFace`/`RowWho`/`FormTiles size={22}`, inline stake lines after their row, captions.
- `players-v2/front/FrontPage.tsx` — `SearchButton` removed (no remaining user after FullField moved to the board field).
- `players-v2/players67.css` — All players selectors under `.pl67`.
- `src/test/brief67Players.test.tsx` — +6 tests.

Helpers removed: `Rank` and `Cols` (FullField.tsx, replaced by PlayersRow and the new header row), `SearchButton` (FrontPage.tsx).

Clauses not met: none reported by tools. Browser/phone widths (320/390) not checked.

## Rulings 67–67B
Commit `f5b9ae3d1c`. HeroSectionHead note `maxWidth` '45%' → '45vw' (CanonSectionHead unchanged); titleAttrs header comment line; stat tiles case now asserts `expected > 0` and `tiles.length === expected` (expected = PGA_TILE_KEYS with a statList leader in the fixture) before checking material; +1 note-width case.

## Shards (`bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json`, sequential, foreground, at f5b9ae3d1c)
| Shard | Passed | Failed | Skipped | Files |
|---|---|---|---|---|
| 1 | 2,718 | 0 | 0 | 253 |
| 2 | 2,717 | 0 | 0 | 253 |
| 3 | 2,852 | 0 | 0 | 253 |
| 4 | 3,105 | 0 | 0 | 253 |
| **Total** | **11,392** | 0 | 0 | 1,012 |

JSON: `shard1.json`–`shard4.json` in this folder.

## Reconciliation
Before the batch: 11,360 tests / 1,011 files (`.lovable/reports/viewer-fixes`, after `39faa0cef6`). After: 11,392 / 1,012. Delta +32 tests, +1 file, computed by name from the two JSON sets. Only two files differ:

### `src/test/brief67Players.test.tsx` (new file, +32)
- 67 (+12): HybridPhotoFrame draws the backdrop without a band fade; HybridPhotoFrame without a backdrop is unchanged; HybridHead renders the note only without an action; the kicker reads final, live phase and no race; tiles are two without scoring and three with it; the search row opens the full field with search; lineHead for side set, side null and gap null; the section has six rows, the drawn line fourth, and the foot; white star, sub and bar slots, movement tones; the star is white and the separator rule skips first, after-line and after-label rows; final shows no situation sentence or clock; live with a phase shows the sentence then the clock.
- 67A (+7): splitFirstSentence, settledTitle and raceTitle; no group with no follows or only top-five follows; group with behind sub otherwise; there is no Your players card; open: title, lede and closes note; closed: title, lede and Picks closed note; settled for a picker: verdicts, then the group label, then callers; settled for a non-picker: callers directly, no label.
- 67B (+6): the you tone colours the eyebrow amber; the default does not; the you card has no amber border and its head reads the total and rounds; formTitle and statLeadersTitle; In form rows use 22px tiles with labels; FormTiles default unchanged; stat tiles carry the tile material (tightened by ruling 4, same name); All players is a card and the caption follows.
- 67C (+6): head: back, eyebrow, title; the board field always shows and clears; the selected lens chip carries aria-selected and the white fill; pills take the new skin and Yours is not amber; the header row for each lens; the drawn line label follows its stake row; form list rows use FormTiles at 22.
- Rulings (+1): the note span is capped at 45vw and keeps nowrap and ellipsis.

### `src/test/playersIslands.test.tsx` (9 → 9, three renames authorised in 67; assertions quoted in `brief67/report.md`)
- "the hero is the first child of the front page, 420 tall with no top margin" → "the hero is the first child of the front page and holds the photo band"
- "the title and search button sit inside the hero under the islands" → "the headline sits in the hero h1, the title in the kicker and search follows the tiles"
- "the hero wash carries the top shade for the status bar and title" → "the hero backdrop carries the Players gradient"

### Authorised changes with no count effect (names unchanged; quoted in their reports)
- 67: `tourDockCorrections.test.tsx` "HeroImg constrains height…"; `seasonRollover.test.tsx` "2027 standings all zero…" situation line.
- 67A: `playersPage.test.tsx` "hides Your players with no follows and shows it with one" and "sits after Your players and before In form…"; `linePicks.test.tsx` closed state and settled verdicts selector; `fixtures/brief18EyebrowSites.json` LinePicksCard site removed, `brief18EyebrowInk.test.tsx` length 111 → 110.
- 67B, 67C: no existing test changed.

12 + 7 + 6 + 6 + 1 = 32 = 11,392 − 11,360. The earlier background run on 6bdb1331fa was cancelled unfinished (its partial shards 1–2 showed 2,717 each before the ruling case landed).
