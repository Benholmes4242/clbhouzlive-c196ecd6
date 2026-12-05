# Profile scroll — stage 2 (approved fix, AF–AI)

Changes
- AF: `defaultProfileTab()` in profile98Rules.ts is the one default source; `resolveProfileTab` uses it for its fallback, and the page passes it to the hook. The hard-coded 'activity' skip is gone.
- AG: useDeepLinkTabScroll's comment ("?tab= naming a non-default tab") now matches the code. The hook takes the raw mount-time ?tab= and the default, and returns before any work when ?tab= is absent or resolves to the default.
- AI: the ResizeObserver, rAF and 1.5s window are created only after that check, so a default-tab mount creates none of them (tested: observer count 0).
- 2: ProfileTabSwitcher (6+ tabs) now sets the strip's scrollLeft only; scrollIntoView is gone, so the page never moves vertically.
- 3: the profile-identity effect (the same one that resets the starting tab) sets the page scroller to top. Guards: not on the first id arrival (initial load), and not on Back/POP, so restored positions survive.

Before → after
- Cold open, golfer (overview) / creator (videos): jumped to the tab bar, re-asserted for 1.5s → opens at top, nothing runs.
- Cold open, tour-pro member (activity): already skipped → unchanged, top.
- Cold open, 6+ tabs: could nudge the page vertically to the active tab → strip scrolls sideways only.
- Profile → profile: instance reused, kept the old scroll position → resets to top together with the tab. Back still restores.
- ?tab=<non-default> deep link: scrolls the tab bar to the top → unchanged (tested). ?tab=<default>: scrolled → no longer scrolls.
- Tab switching mid-page: the 6+ strip could move the page → page stays put.
- Unchanged: the explicit "See all results"/"Open ranking" taps still scroll to the tab bar by design.

Known gap: the hook's one-shot ref isn't reset on profile → profile, so a ?tab= deep link arriving on an already-mounted profile does not scroll (as before).

Tests: new src/test/profileScrollStage2.test.tsx (7) — hook-level for the three profile-type defaults (no scrollIntoView, no observer, scroll 0), ?tab=default no-op, ?tab=courses still scrolls, single default source, 6+ strip never calls scrollIntoView. Pre-existing ProfilePageV2 page suites: 146/146 across 11 files. Hook-level AH coverage accepted; no full-page version required. Ben's device check still open. The known already-mounted-profile deep-link gap is explicitly out of scope.

## Combined full suite — complete

One run covers Brief 105 including addendum E, the ruled predicate extraction (8e3d50f79a), and this accepted scroll fix (85f328931e).

Command per sequential shard N: `bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/final4-N.json`.

- Shard 1: 2,905/2,905 tests, 264 files; 347c13b587. Slowest test noPressScale, 8.554s.
- Shard 2: 2,884/2,884 tests, 264 files; 1274c16466. Slowest test pf3aVideoComposerMounted, 2.523s.
- Shard 3: 2,936/2,936 tests, 264 files; 5d0ac13485. Slowest test fixOverflowSource, 3.432s.
- Shard 4: 3,141/3,141 tests, 261 files; cddaa863b1. Slowest test holePhotoFastPaths, 1.937s.

Baseline Brief 104: **11,835 / 1,051**. Final **11,866/11,866 passing tests / 1,053 files**. Added files: profile101.test.tsx (+24) and profileScrollStage2.test.tsx (+7), total +31 tests / +2 files. Every baseline file retained, no case-count losses; the two authorized existing-file rewrites retain counts and are named/quoted in the Brief 105 report. Complete file-by-file reconciliation: `.lovable/reports/brief105/combined-suite/reconciliation.csv`. No tests changed for the scroll fix or this final verification. All shard exits 0; no eight-way fallback. Original failed pre-fix shard excluded from totals.

## Requested continuation recheck

The original suite was already complete; the requested repeat of shards 3 and 4 ran separately and sequentially on unchanged application/test code, preserving all earlier evidence.

- Command: `bunx vitest run --shard=3/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/recheck4-3.json` — **2,936/2,936 tests / 264 files**, exit 0; evidence **e815300781**.
- Command: `bunx vitest run --shard=4/4 --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief105/combined-suite/recheck4-4.json` — **3,141/3,141 tests / 261 files**, exit 0; evidence **8646f41577**.

With the retained passing shards 1/2, total remains **11,866/11,866 / 1,053**, versus Brief 104 **11,835 / 1,051**: **+31 / +2**, solely `src/test/profile101.test.tsx` (+24) and `src/test/profileScrollStage2.test.tsx` (+7). Every CSV row was checked against the baseline and recheck JSON; no missing files or count losses. Other added source files are `profileRounds101.css`, `roundsTab101Rules.ts`, and `roundPredicates.ts` under `src/components/profile/rounds/`; these are application code, not test files, and add zero tests. Existing authorized count-preserving rewrites remain quoted in the Brief 105 report; no tests changed in this request. No failures or fallback. This recheck does not claim a second full four-shard execution. Device checks and the accepted already-mounted-profile gap remain unchanged.
