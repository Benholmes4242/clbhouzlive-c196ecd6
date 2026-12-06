# Roadmap

- [x] Brief 114: Ben ruled proportional points bars; OWGR country remains verbatim, with no parser fix, payload test or changed-event list.
- [x] Brief 114: golfer-owned tour-pro hero, analytical Overview, Tour/Courses changes and country-payload audit; no SQL/migrations/feed_config.
- [x] Brief 114: approved Ask selector correction passes 35/35; shard 4 rerun 3,169/3,169. Accepted four sequential shards pass 12,336/12,336 across 1,064 files, solely tourPro114 +51/+1 against 8dc89ea1ea (12,285/1,063); every file reconciled, historical failures retained, final report complete. Signed-in device check accepted as Ben-owned after publishing.

- [x] Brief 113: periods built (picker, rules, naming/past/change dates, manage sheet, coach waiting list, golfer rows, results/guests, notifications); coach113 76/76.
- [x] Brief 113: Ben ruled owner lead per mock state (waiting / none waiting / hidden; former 0 falls back to 108/109).
- [x] Brief 113: focused files individually, final 694/694 across 29 files; only explicitly approved existing-test changes, with old assertions recorded.
- [x] Brief 113: approved app-only scroll method guard; cb112 38/38 with exit 0/no unhandled errors; shard 2 rerun and shards 3–4 pass; original stopped-run evidence retained.
- [x] Brief 113 17:14 ruling: all remaining shards finished, no further app/test fixes; historical errors and approved resolutions consolidated in the final report.
- [x] Brief 113: four sequential JSON shards against 9597689bd4 (12,209 / 1,062); 12,285/1,063, solely coach113 +76/+1; every file reconciled; report includes 320/390 auth-barrier screenshots, not signed-in verification.
- [x] Coach hero tiles full shards: completed through Brief 113's full run (includes 3e04966b2a); original interrupted shard is not counted as a completed run.

- [x] Coach hero tiles: change only the doubled coach tile rule to shared flex-column layout, 78px minimum height and Posts padding; preserve arrow and wrapping (3e04966b2a).
- [x] Coach hero tiles: isolated 320/390 browser layout probes pass; unchanged coach108/coach109/profile98 individually passed 139/139; full coverage completed through Brief 113's four accepted shards.

- [x] Brief 112: cause confirmed; move business styles unchanged and add import-order guard.
- [x] Brief 112: computed-style/screenshots, isolated guard and hero tests, four sequential JSON shards against 8a4e5e75bd (12,205 / 1,061); final 12,209/1,062 solely cssImportOrder +4/+1; per-file reconciliation/report committed at 9597689bd4, signed-in profile remains unverified.

- [x] Brief 111: confirmed partial tournament upsert failure; diffed update-by-id, December 4 writer audit and named existing-run errors implemented; tournament-live-sync deployed on 6 Dec at Ben's request.
- [x] Brief 111: new sync/real-board fixtures individually, four sequential JSON shards against Brief 110 0992620fa1 (12,181 / 1,059), per-file reconciliation and committed report; no SQL/migrations/feed_config.

- [x] Brief 110: non-club app draft and new test file written; club hero untouched, no SQL/migrations or existing test edits; baseline d56659bfa3 is 12,055 tests / 1,058 files. Draft remains incomplete pending ruling and verification.
- [x] Brief 110: Ben ruled built golfer hero dimensions win older mock measurements; ProfileCoverBand and pf98 geometry stay unchanged, including 56px avatar, cover, kicker, name and 44px/radius14 actions.
- [x] Brief 110: seven unchanged non-club files each ran once: 105 passed / 63 failed / 168 cases; all failures, exact errors and proposals recorded together, including one section-9 club-loading assertion and Router errors. Planned single stop reached.
- [x] Brief 110: exact 63-case ruling received and applied; seven existing file counts must remain 38/20/19/16/22/37/16, with app-only mention/Verified-row/fallback/team-title preservation.
- [x] Brief 110: approved app-only followSince short-month normalization applied in both short-month branches; full September unchanged and no test edit; businessProfile110 passes 126/126.
- [x] Brief 110: approved case-13 test-only selector correction recorded and cb112 passes 38/38; other six non-club files pass with unchanged counts (20/19/16/22/37/16).
- [x] Brief 110: public business-action APP fix approved; cb103 passes unchanged 24/24. Approved cb107 selectors only, 22/22; all 43 focused files pass 781/781.
- [x] Brief 110: exact heading corrections pass 1/1 and 11/11; shard 3 passes 3,102/3,102 (d9b0ae07f5). No app/colour change; shards 1–2 stand.
- [x] Brief 110: APP-only canonical seal fix (73aa40a91d), 309/309 final focused cases, one shard-4 rerun passes 3,164/3,164 (0b5e411314); accepted shards total 12,181/12,181 in 1,059 files. Sole +126/+1 businessProfile110, all existing counts unchanged; every-file reconciliation and final report complete. No final test edits; do not publish.
- [ ] Brief 110: signed-in 320/390 business layout and live readback remain unavailable because user-managed Supabase session minting was refused; no live verification claimed.

- [x] Brief 109: visibility controls, hidden-result protection and shared golfer removal sheet built; one authorised cb116 case update retained 44 tests. Focused 515/515; four sequential shards passed 12,055/12,055 across 1,058 files against 12,003/1,057, sole +52/+1 coach109. Full report and per-file reconciliation complete; no SQL, deployment or publish.
- [ ] Brief 109: Ben's signed-in 320/390 control layout/focus and live switch/removal readback remain unverified; preview captures are signed out.

- [x] Brief 108: approved brief60CoachPros invalidation assertions updated with four seeded target-kind caches; all eight cases retained; no app invalidations changed.
- [x] Brief 108: 04:51 ruling isolated coach sentence/gender read into CoachActivityBody; no test edits, non-coach LedgerRow does not call coach hooks.
- [x] Brief 108: 05:00 ruling separated request hooks/helpers through canonical coachRpc, compatibility re-exports retained; YourCoachRow treats unsettled/error/null requests as absent and never waits on them. No tests edited.
- [x] Brief 108: 06:48 fixture-only ruling updates two cb112BusinessHero coachState payloads; 38 cases and all assertions/names retained. Existing coach108 covers coached ≥ 1 with absent average; no new cases needed.
- [x] Brief 108: 06:55 native-button ruling applied to coach tiles and add-golfer results; no test edits or KNOWN additions; guard 2/2, coach108 67/67, profile98 20/20; isolated 320/390 control presses preserve size and use opacity only.
- [x] Brief 108: 07:02 optional-data guards complete without test edits; seven named files 227/227, 37 remaining focused files 435/435. Four sequential shards pass 2,934 + 2,938 + 2,988 + 3,143 = 12,003/12,003 across 1,057 files; baseline 11,936/1,056, sole +67/+1 coach108, every-file reconciliation and all seven rulings recorded in final report. Shard 3 evidence 5699b2ac5e; shard 4 a887c1d9ed. Do not publish.
- [ ] Brief 108: Ben's signed-in 320/390 full-layout/focus and live confirmation checks remain unverified; isolated native-control checks are not live-flow evidence.
- [x] Brief 108 ruling: compose Activity coach lines from actor/data and coach gender (business = their); preserve neutral stored push copy; report records Ben's 04:36 ruling.

- [x] Brief 95: restore GuestJoinCard as a static import; remove only its contrary speed95 assertion.
- [x] Rerun all four Brief 95 after-shards sequentially: 11,734 tests / 1,043 files, +8 / +1 solely speed95.
- [x] Refresh Brief 95 measurements and report the guest-card scope change and clean after-total.
- [x] Brief 96: revert StoryEngagementBlock to static comments; keep launch-reachable TenRail lazy; make only the approved awaited-dialog edits in brief31TopTen and brief34ProfileTenRail.
- [x] Brief 96: rerun the original focused set; limit speed96 test 3 to launch-reachable callers and document every static caller and reason.
- [x] Brief 96: use the clean 11,734 / 1,043 baseline; finish speed96, typecheck, four sequential shards, MEASURE and the full report, including Brief 95 report commit b6c1d253e3.
- [x] Brief 98: rebuild the personal golfer hero, actions, tiles, slim rows and switcher from mock95.
- [x] Brief 98: add the Overview tab with Form, Top 10 and Home club sections; preserve deep links and pro/business siblings.
- [x] Brief 98: apply approved compatibility fixes and assertions; retain Hide and test member pluralisation.
- [x] Brief 98: resolve allHeroesMatch:76 and linkedHandicapProfile:28; focused 217/217 passed.
- [x] Brief 98: convert approved profileHeroClubWhite inline weight, tracking and line-height checks to class/CSS-source checks; focused 2/2 passed.
- [x] Brief 98: apply approved HH3 Overview prop assertions and sweep every other page render without an Overview mock; HH3 3/3 and proResultsSwitchPage 2/2 pass with clean logs.
- [x] Brief 98: sequential shards 5–8 passed and committed; reconciled with accepted 1–2 at 11,758 tests / 1,046 files, sole +17/+1 profile98; report complete.
- [x] Brief 98 coach-row fix: gate the page prop on a successful coach read, remove CSS display gates, add three tests, and reconcile four shards against 11,758 / 1,046.
- [x] Brief 99: golfer Posts tab built; full suite 11,790 tests / 1,047 files, all passing.
- [ ] Signed-in 320px/390px states: Ben's device check; unavailable here.
- [x] Brief 100: brief wins for visitor rating kicker and filtered year counts; Recent uses real rowDate.
- [x] Brief 100: export the new visible share-card design through unchanged cardRef/helper/path; verify PNG at device pixel ratio and attach exported-image evidence before implementing the rest.
- [x] Brief 100: rounded PNG corners approved; only pixels outside the rounded card may be transparent.
- [x] Brief 100: profile100 tests added (20), four sequential shards passed, reconciled against 11,806 / 1,048; final 11,826 / 1,049 all passing; report committed f97126871a.
- [x] Brief 100: eight approved voice assertions applied (44 uses How they rate; 45 unchanged), Courses-only they/their fallback; voice plus ten remaining files passed individually, 191/191.
- [x] Brief 101: isolated row-diff, 500-row chunk and missing-player ordering checks pass 9/9; production writes unchanged.
- [x] Brief 101: separate player/team batches approved, existing conflict keys and source order retained, each chunked at 500.
- [x] Brief 101: complete reads approved in conflict-key-ordered 1,000-row pages; any page failure disables diff for that table/tournament and logs the failure; shared-helper move approved.
- [x] Brief 101: exclude thru_updated_at from leaderboard comparison only; preserve payloads and stamp last_live_sync on every pass.
- [x] Brief 101: leaderboard diffing, complete reads, 500-row batches and per-row fallback integrated in both functions; focused rules 12/12.
- [x] Brief 101: remaining writers done (87a802027c); shared closeStale (5e12d44a6a); authorised tourCloseOnlyWhenFinal edit (3347b708a0).
- [x] Brief 101: final four shards passed and committed; final 11,806 / 1,048 all passing; report committed 2c878fa738.
- [x] Brief 100: signed() rounds symmetrically away from zero (52f2b68b40); profile100 20/20.
- [ ] WITHDRAWN 4 Dec 17:00 — do not build any part, including the investigation; files kept as archived reference only; Ben will issue a new brief. Brief 102 (replaces held version; mock102 signed off 4 Dec): was to start only after Brief 101 and Brief 100 reports are committed. Remove band breakdown, 20px centred overall, under-mosaic band, broken Vale do Lobo tile investigation (read-only), profile102 tests, shards, report.

- [x] Brief 103 closed 4 Dec 19:30 — profile Posts Feed review cards match the Clubhouse card from the media down. Four shards passed (73ce4fa275, 9bcae62eac, 9f1773ae9e, 9343040187); final 11,831 / 1,050 all passing; report committed 607fd15d06. profile99.test.tsx changes accepted as ruled: the approved avatar check (773a69aa6d) plus the two section-3 rewrites in 7c0f5b390b, renamed titles included.
- [x] Brief 105 plus accepted profile scroll stage 2: combined four-shard suite against 11,835 / 1,051; ruled predicate fix 8e3d50f79a; all four shards passed (347c13b587, 1274c16466, 5d0ac13485, cddaa863b1), final 11,866 / 1,053; per-file reconciliation and both reports complete.
- [ ] After Brief 105 closes only: replace ProfileHero's inline full-18 expression with isFullEighteen(round), no behaviour change; inspect useProfileRounds mocks first and run hero/profile tests separately.
- [ ] WHS daily fetch-and-release brief: Phase 0 complete with ordering and BATCH_SIZE 25 unchanged because production per-member logs were unavailable. Addendum 3 authorises expanded Phase 1 staging for every stored score-derived value, with data-level gates and untouched readers. Produce the complete blast-radius report before application edits or schema handover; no SQL or migrations.
- [ ] WHS daily queue/worker/07:00 release brief: preflight stopped before application edits. Scores table is public.whs_scores with no visibility column in the generated contract. Deferred writes cannot be certified while live whs_scores trigger/function definitions are absent; unchanged 07:00 evaluation also drops the 08:00–20:59 rate-course prompt. Await Ben's trigger export/deferral and rate-prompt rulings; own-versus-social reader audit and Phase E remain blocked. No schema, migrations or deployment.
- [x] Brief 107 original scope: review posts included in the personal POSTS count; focused checks 56/56 and four shards passed; final 11,910 / 1,052; report committed 426df0ec18.
- [x] Brief 107 Addendum A (f40ad06649, 11,912 / 1,053): shared NULL-safe non-round filter in all six named queries, two authorised regression files, focused files individually, four sequential shards against 11,908 / 1,051, full reconciliation and combined report.
- [x] Brief 106: conversion, three conflict rulings and approved dedicated figure selector complete; focused 160/160; four sequential shards 11,908/11,908 across 1,051 files against 11,866 / 1,053 (+42/−2), all paths/cases reconciled. Final report: .lovable/reports/brief106/report.md; signed-in 320/390 device checks remain with Ben.
- [x] WHS addendum 6: shared release stamp, shared single-connection sync, enqueue/worker/release/prune functions deployed, two social readers filtered; 17 new tests.
- [ ] WHS: rulings pending — rate-prompt push/in-app split (stopped), release notification type, claim contract, Health 30h (SQL), Health pipeline card (needs view), server readers (awaiting definitions), sync-whs-one/connect-whs onto shared sync, full-suite shards.
