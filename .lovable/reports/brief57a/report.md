# Brief 57A — Tournament page, final: the hybrid layout

## Files changed
- tournament-v2/TournamentPage.tsx — finished stroke/team page (not awaiting a playoff) renders OverviewHybridPhoto (results state) + HeroBoardSection final slots; ChampionStrip, TournamentHero, CompletedWeekBlock, NumbersSection, MiniBoard no longer render on it.
- tournament-v2/sections/TournamentLiveHybrid.tsx — HybridWonSection (heading, championNarrative lead, unchanged WonChart + lead tiles R1..n−1 in one card), HybridHoleTypes.
- tournament-v2/data/finalHybridRules.ts (new) — finalPageTiles.
- HybridHeroBands/HeroBoardBand.tsx — slots won / afterWon / finalTiles; movers omitted on the page's final.
- OverviewHybridSections.tsx — HybridBoard head without action falls back to "All <n>"; HybridCourse optional `lead`.
- heroHeadRules.ts — new wonTitle (champion path), wonWeekday, wonPositions, wonTitleFromFacts; callers: overview final band, CompletedWeekBlock, both Last year blocks.
- tournamentRules.ts — yardage-free easiest clause; holeDetail helper. TournamentHoleRow — yards shown only when non-zero.
- Locales (6): overview.heroHead.won.{playoff,wire,ledFrom,cameFrom,backInFront}; old led/level/within/nobody retired. tournament.v3 easiestPlayed/PlayingNoYards, holeDetailNoYards (en, en-XA).
- tournamentPage.css; tournament-v2/AGENTS.md.

## Rewritten tests (authorized: old wonTitle variants / old completed page)
- heroHeadRules.test.ts "g) how it was won": 5 tests ("got within one…", "Lee led after round two", "was level…", "Nobody got closer than five/four") replaced by 5 (wire, Led from Friday, came from fourth, back in front, playoff).
- heroHeadRules.test.ts "m) last year, chart": `…toBe('Fleetwood got within two after round three')` → path [1,1,1,1] `toBe('Led from start to finish')`.
- heroHeadRender.test.tsx "finished (CompletedWeekBlock)": fixture path extended to four rounds; `'Herbert got within one after round three'` → `'Led from start to finish'`.
- tournamentV3Page.test.tsx completed order `['hero','champion','completed-week','picks','course','moments']` → `['hero','board','won','hole-types','picks','moments']`; stub renders won/afterWon slots, TournamentLiveHybrid mock adds the two new sections.

## Tests
Four sequential shards: 2,614 + 2,599 + 2,794 + 2,992 = **10,999 tests / 976 files**, zero failures (before 10,991 / 975). +8/+1 = new brief57aTournamentFinal.test.tsx (8 tests). Rewrites kept counts equal.

## Departures
- Awaiting-playoff events keep the existing page (it must not say "Final"; tourPlayoffShortenedEvents protects this).
- Overview / Last year have no start date: weekday counts back from end date (else Sunday finish).
- Position words are English (one–ten words, else ordinals) in all locales.
- holeDetail key is not rendered anywhere today; helper added and tested.
- Live finished Australian PGA had no picks (DP World picks off) and no moments, so those aren't in captures.

## Screenshots (real finished Australian PGA, public)
screenshots/final_390_*.png, final_320_*.png, overview_won_390.png ("Led from Friday, never caught"). No horizontal overflow at 390/320.

No SQL, no migrations, feed_config untouched, round_pool_cap 30. No security scan run.
