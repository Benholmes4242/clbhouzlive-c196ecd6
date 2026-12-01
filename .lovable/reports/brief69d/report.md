# Brief 69D — Tour player page, in our picks and results

Status: built; focused checks pass. Shards NOT run (brief: after 69F).

## Files touched
- `src/features/tourhub/player-v2/sections/PlayerSeasonDetails.tsx` — PlayerPicks: hybrid head (title "We picked {him} {line.bold}", lede `line.rest`, action "Our record" → same `onRecord`/sheet); tiles under the head, `repeat(min(n,3),1fr)`, won pick `b[data-won]`. `.pv-ours` box removed. pickHistoryLine untouched.
- `src/features/tourhub/player-v2/sections/TournamentsSection.tsx` — Results: hybrid head with `resultsTitle(rows)`, action "Full season" when > 8 rows (same `show`, same analytics); rows inside one `.pv9-results-card`, "All {n} starts ›" as its last row. Sheet className `player-season-sheet pv9`; title/structure unchanged. PlayerResultRow markup/data untouched.
- `src/features/tourhub/player-v2/playerRules.ts` — new helper `resultsTitle`.
- `src/features/tourhub/player-v2/playerHybrid.css` — `.pv9`-scoped picks/results rules (row wash removed, white WIN chip and position tile, MC/WD .45, round chips, last row). Results rows also get opacity-only press feedback.
- `src/locales/en/tourhub.json` — keys `player.v3.hybrid.pickedTitle` "We picked {{object}} {{times}}", `hybrid.ourRecord` "Our record", `hybrid.fullSeason` "Full season". Old `ourRecord`/`fullSeason` keys kept.
- Tests below.

## New helper
`resultsTitle(rows)`: wins (is_winner) → "{Two} win(s) from {n} start(s)"; every start MC → "{Two} starts, {two} missed cuts"; top 10s → "{n} top 10(s) from {n} starts"; else "Best finish {pos} from {n} starts" (bestFinish). Counts use the shared `wordNumber`; singular only for one.

## Authorised test changes (playerRebuildPage.test.tsx)
- "full season opens all returned starts using shared rows": old `screen.findByRole('button',{name:'FULL SEASON ›'})` → `{name:/full season/i}`.
- "our record gets header tour and year": old `screen.findByRole('button',{name:'Our record ›'})` → `{name:/our record/i}`.
Case count unchanged.

## New tests (+4, brief69Player.test.tsx)
Picks head, no `.pv-ours`, one white won tile; resultsTitle for wins, all missed cuts, top 10s and neither; under `.pv9` a win row computes `background: none`, margin 0, white position tile (real playerPage.css + playerHybrid.css injected); ProfileTourTab source has no `pv9`, its row has no `.pv9` ancestor and keeps margin -20px and its wash.

## Checks
Focused: brief69Player, playerRebuild*, brief18EyebrowInk, brief21PlayerEyebrows, noPressScale, brief37ProfileSectionTitles and all six pro/ProfileTourTab files — 13 files, 188 passed (incl. "Travelers corrected2 is not a win", "recorded winner is flagged"). Build OK. Chromium Matt Wallace 390/320: no overflow. He has no wins, so the white WIN chip/position tile were checked by test only.

Projected suite: 11,425/1,014 → 11,429/1,014 (+4).

## Clauses not met
None.
