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

## Departures resolved / accepted
- Resolved: awaiting-playoff events now take the live hybrid and shared overview PLAYOFF state line, not Final. All 18 tourPlayoffShortenedEvents tests passed unchanged.
- Overview / Last year have no start date: weekday counts back from end date (else Sunday finish).
- Resolved: positionWord/positionNumber read numberLanguage entries in all six tourhub locales; words one–ten are locale-owned.
- holeDetail key is not rendered anywhere today; helper added and tested.
- Live finished Australian PGA had no picks (DP World picks off) and no moments, so those aren't in captures.

## Screenshots (real finished Australian PGA, public)
screenshots/final_390_*.png, final_320_*.png, overview_won_390.png ("Led from Friday, never caught"). No horizontal overflow at 390/320.

No SQL, no migrations, feed_config untouched, round_pool_cap 30. No security scan run.

## Named historical title rewrites (assertion details)
All are the authorised Brief 57A champion-path change; no further existing test rewrite in the ruling pass.
| File / old case → new case | Old expected assertion → new expected assertion | Why |
|---|---|---|
| heroHeadRules.test.ts / mock: got within one after round three → wire to wire | `toBe('Herbert got within one after round three')` → `expect(w([1,1,1,1])).toBe('Led from start to finish')` | Champion path replaces chaser gap. |
| heroHeadRules.test.ts / a chaser led: the latest such round → mock: led from Friday, never caught | `toBe('Lee led after round two')` → `expect(w([3,1,1,1])).toBe('Led from Friday, never caught')` | Champion’s first sustained lead. |
| heroHeadRules.test.ts / level, ties go to the latest round → came from fourth on Sunday | `toBe('Lee was level after round two')` → `expect(w([6,5,4,1])).toBe('Came from fourth on Sunday')` | Champion comeback position. |
| heroHeadRules.test.ts / final round excluded → back in front | `toBe('Nobody got closer than five')` → `expect(w([1,2,1,1])).toBe('Back in front on Saturday')` | Champion regains lead. |
| heroHeadRules.test.ts / four or more: nobody → playoff | `toBe('Nobody got closer than four')` → `expect(w([1,1,1,1],true)).toBe('Won in a playoff')` | Decided playoff outcome. |
The existing `m) last year, chart > mock: rule (g) on the prior edition` keeps its name: `toBe('Fleetwood got within two after round three')` → `wonTitle(t,{positions:[1,1,1,1],playoff:false,weekday:()=> 'Sunday'}).toBe('Led from start to finish')`; same champion-path rule.
`heroHeadRender.test.tsx > finished (CompletedWeekBlock) > four heads; top-three column row keeps R4/TOT under the title`: `expect(heads(v.container)).toEqual([['HOW IT WAS WON','Herbert got within one after round three'], ...])` → first pair `['HOW IT WAS WON','Led from start to finish']`; other three pairs unchanged. Fixture now supplies all four champion positions because the new title requires a complete path.

## Final combined acceptance — Briefs 57–57E
**CLOSED.** The final completed-source run used `bunx vitest run --shard=N/4 --maxWorkers=2`, N=1,2,3,4 sequentially, once; exit 0 for every shard. Logs: `../brief57-rulings/logs/shard1.log` through `shard4.log`.

| Shard | Passed tests | Passed files |
|---|---:|---:|
| 1 | 2,616 | 246 |
| 2 | 2,636 | 246 |
| 3 | 2,811 | 246 |
| 4 | 2,991 | 243 |
| Total | **11,054** | **981** |

**Before → after:** last passing full-suite baseline **11,005 tests / 977 files** (corrected Brief 57B) → **11,054 / 981**, **+49 tests / +4 files**, zero failures and no unhandled runner errors.
Delta by name: `brief57cTournamentSkins.test.tsx` +9/+1; `brief57dTournamentCup.test.tsx` +11/+1; `brief57eHolesSheet.test.tsx` +13/+1; `brief57Rulings.test.ts` +16/+1. No existing test deleted, renamed or rewritten during the ruling pass. Historical authorised rewrites and their reasons remain above; exact assertions/mock diffs are retained in `../brief57-rulings/historical-assertion-diffs.md`.

Required captures are retained with real/illustrative labels above. The real Farmers page/course/scorecard/holes flow is now verified end-to-end; no threshold blocker remains. Pending-playoff checks passed unchanged. Latest observed preview signal before the sandbox resumed was `build OK` at 2026-11-29T21:10:20Z; observability logs are unavailable after resume, and no app source changed during this report-only closeout.
No SQL, migrations, deployment, feed_config change or round_pool_cap change (30). Implementation/evidence commit: `80a074c1b5`; Brief 57B report-first commit: `9704a2f1e8`.
