# Brief 57 — Tournament page, live: the hybrid layout

## Result
Four sequential shards: 2,614/244 · 2,594/244 · 2,792/244 · 2,991/243 = **10,991 tests / 975 files, zero failures** (baseline 10,985/974; +6/+1 = new `src/test/brief57TournamentLive.test.tsx`, six tests). Typecheck clean, build OK. No SQL, no migrations, feed_config untouched, round_pool_cap 30.

## Files changed
- `components/overview-v3/HybridPhotoFrame.tsx` — opt-in `facts`, `titleRef`; `onOpen` optional (absent = inert band). Overview passes none.
- `components/overview-v3/OverviewHybridPhoto.tsx` — passes `facts`/`titleRef`, optional `onOpen`.
- `components/overview-v3/OverviewHybridSections.tsx` — HybridBoard opt-in `head`; HybridCourse opt-in `head`, `shares`, `labels`.
- `components/overview-v3/HybridHeroBands/HeroBoardBand.tsx` — opt-in `tournamentPage` slots (beforeBoard, boardHead, afterMovers, afterPicks, course); picks read this tournament id in that mode.
- `tournament-v2/TournamentPage.tsx` — live stroke/team page: hybrid photo + facts line, then HeroBoardSection (tiles → situation → board → movers → unfolding → picks → tee times → course), then moments. Live no longer renders TournamentHero figures, NumbersSection, MiniBoard section or picksOnly band.
- `tournament-v2/sections/TournamentLiveHybrid.tsx` (new) — HybridRaceSection, HybridTeeSection.
- `tournament-v2/sections/TournamentV3Sections.tsx` — RaceSection drawing extracted into `RaceChart`/`RaceLeadTiles` (same output) for reuse.
- `tournament-v2/sections/MomentsSection.tsx` — opt-in `hybrid` 150×190 cards.
- `tournament-v2/data/liveHybridRules.ts` (new) — facts line.
- `components/skeletons/TournamentPageSkeleton.tsx` — `live` geometry.
- CSS: `styles/tour-overview-hybrid.css`, `tournament-v2/tournamentPage.css`; `tournament-v2/AGENTS.md` note.

## Rewritten tests (old live layout)
- `tournamentV3Page.test.tsx` "live keeps the signed-off order": `['hero','board','picks','race','tees','numbers','course','moments']` → `['hero','board','race','picks','tees','moments']`; HeroBoardSection stub now renders the slots; TournamentLiveHybrid mocked.
- `brief47SkinsGame.test.tsx` "5. a standard event renders exactly as before": same old order → `['hero','race','tees','moments']`; MiniBoard mock now spreads the real module (HybridBoard imports `thruLabel`); TournamentLiveHybrid mocked.
- `tourPlayoffShortenedEvents.test.tsx`: MiniBoard-on-tournament-page mock spreads the real module; no assertion changed.

## Departures resolved by Ben’s 29 November rulings
- Weights: Ben confirmed the 700 cap; tee time, live total and split percentages remain 700. No weight declaration changed in this ruling pass.
- Moments have no photo field; cover is the player's canonical headshot. Line 1 = headline, line 2 = player name (existing order).
- Tee eyebrow keeps the existing copy "SUNDAY'S TEE TIMES" (brief example omits the 's).
- Existing negative historical lead is corrected: leadPhrase takes the absolute margin, spells one–ten from locale files and uses tied-for-the-lead at zero. Regression added.

## Screenshots (`screenshots/`)
No event was live at capture time. Captures use the latest live event, BMW Australian PGA Championship (finished today), with real data and its status rewritten to in-progress in the browser only (no code or data change) — illustrative of the live state. 390 and 320: no horizontal overflow. `overview_live_390*.png`: overview live slide, course card still "The course / Guide", no facts line. Picks did not show for this DP World event (no picks data), and it has no moments; both are covered by tests.

## Security
Fix all not tapped; no scan run this brief.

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
