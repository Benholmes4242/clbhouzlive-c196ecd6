# Brief 255 — Close this season's Tour overview review

- [x] Add the one-off 26 December cutoff to the shared review set; future-season rules and all existing tests stay untouched
- [x] New cutoff and rendered overview tests: brief255.test.tsx, 14 passed; platform build-errors.log reports build OK
- [ ] STOP: changed-file lint fails at seasonRecapRules.ts:182:10 (existing fmtPoints toLocaleString; brief forbids changing any existing function)
- [ ] Held at the required stop: full suite in four sequential shards and explicit production build
- [ ] Held at the required stop: preview PGA, LPGA, Champions and Korn Ferry at 390px and unchanged DP World; no screenshots captured
- [x] Stop report with every changed-file diff and actual versus expected suite totals

# Brief 249 — Admin invitation sender checks, two findings to ignore

- [x] `accept_invite` refuses with 410 when the invitation is not pending, or its sender is no longer a full admin or is suspended
- [x] Deployed `admin-invite-manage` only
- [x] Cloudflare finding ignored with Ben's reason
- [x] `brief249.test.ts` (16); suite 16,611 / 1,236 / 0, each part saved before the next
- [x] `user_season_stats` Error ignored with Ben's reason
- [x] `resend_invite` refuses a non-pending invitation (Brief 250 Part 6)

# Handicap sync — one fetch per member per day (23 Dec 2026)

- [x] Release: stale-index guard; still sends the date so the claim's signature holds
- [x] Enqueue closes rows an earlier run left open
- [x] Worker: hand back, 30-minute token pause, paced catch-up, one further try after 6 hours
- [x] Refresh on opening the handicap screen (function-enforced hour, parked and deleted excluded)
- [x] Wording: once a day (manage, disconnect, consent)
- [x] Deployed whs-release, whs-sync-enqueue, whs-sync-worker, sync-whs-one; suite 16,637 / 1,237 / 0
- [ ] Waits on Ben: remove the date filter in the release claim, then change the enqueue schedule
- [ ] Waits on Ben: publish the wording when the schedule changes

# sync-whs-one — operator secret (23 Dec 2026)

- [x] Vault-only secret, session precedence, existing sync reuse and audit-before-fetch
- [x] Deployed sync-whs-one only; invalid-secret live recheck returns 401
- [x] Full suite 16,671 / 1,238 / 0; +34 syncWhsOperator.test.ts only; build and independent review clean
- [x] Final report records recovered sequential suite commits and history-persistence gap
- [ ] Malformed-input detail currently caps at 200 characters rather than preserving the full raw input; reported departure
- [ ] Waits on Ben's shell: successful operator sync and real audit-row check
- [ ] Waits on Ben: nightly sensitive_source re-baseline

# Brief 250 — liquid glass badges and the admin resend fix (23 Dec 2026)

- [x] Parts 1–5: PRO, status, Top coach and review tags in the A1 glass, identical to the mock's CSS; old plate tokens removed
- [x] Part 6: resend refuses a non-pending invitation; deployed admin-invite-manage only
- [x] Part 7 test lines; brief250.test.tsx (24) and brief250AdminResend.test.ts (6)
- [x] Typecheck 0; build 0; suite 16,701 / 1,240 / 0, each part saved before the next; lint backlog unchanged
- [ ] Waits on Ben: check the badges on a real iPhone (mask rim, scrolling with the blur)

## Brief 251 — honour medals in liquid glass (M1)
- [x] honours.css medal rules identical to the mock; HonourMedal passes --lg-h, CSS colours the figure
- [x] Two authorised test lines; brief251.test.tsx (36)
- [x] Typecheck 0; build 0; suite 16,737 / 1,241 / 0, each part saved before the next; lint backlog unchanged
- [ ] Waits on Ben: check the medals on a real iPhone (mask rim, blur)

## Brief 252 — seven changes (24 Dec 2026)
- [x] Seven app changes saved; authorised test edits only; new brief252.test.tsx passes 29/29
- [x] Full-suite part 1 saved: 4,051 tests / 311 files / 16 expected failures
- [x] Full-suite parts 2 and 3 saved before the next: 4,108 / 8 failed; 4,293 / 2 failed
- [x] Full-suite part 4 saved: 4,301 / 35 failed; total 16,753 / 1,242 / 61 failed; +29 new minus 13 authorised replacement
- [x] Stop report: all 61 assertions and proposals, before/after totals, Part 1c and 6f inventory
- [x] Lint checked: exit 1, 3,537 errors / 3,340 warnings; increased, not an unchanged backlog. Production build exit 0
- [x] Rulings R1–R6 applied (24 Dec): tests on the stat line and two tiers, course-list mark files deleted, hole marks in scorecard colours, new lint findings cleared
- [x] Typecheck 0; lint 3,533 / 3,329; suite 16,751 / 1,242 / 0 failed, each part saved before the next; build exit 0
- [x] R7 browser look at 375px on the app's components (not the signed-in app); report in .lovable/reports/brief252/rulings/report.md
- [x] Follow-up 1: text-flow status badge matches PRO; browser box height 15px for both
- [x] Follow-ups 2–5: badge outside the name clamp, key colours matched, leftovers removed, attached-round date formatted
- [ ] Not checked: a real phone, Safari, a real feed post beside its scorecard sheet

## Brief 252 follow-up — four rulings and one line
- [x] Five changes saved; five new tests in brief252.test.tsx, no test removed
- [x] Four suite parts passed and committed sequentially: 16,756 tests / 1,242 files / 0 failed
- [x] Browser measurements at 375px: badges whole and bottom-aligned; text-flow PRO and status both 15px
- [x] Final report: typecheck/build exit 0; lint exit 1 at unchanged 3,533 errors / 3,329 warnings

## Brief 253 — Content brand
- [x] Seventh Golf tile, canonical Creator value, category label/subtitle/icon and hero fallback
- [x] Authorised test edits and six new checks; 16,762 / 1,243 / 0, each part saved before the next
- [x] Typecheck, touched-file lint and production build pass; 375px tile/selection browser evidence
- [x] Final report and every source-file diff; history-persistence gap recorded

## Security brief, 24 Dec 2026
- [x] App search for items 1, 2, 3, 6, 7 reported (.lovable/reports/security-24dec/report.md)
- [x] Item 4 redaction and item 5 reason built; sync-whs-one and generate-handicap-insights deployed
- [ ] Items 1 and 2 replacement statements: waiting on the live definitions from Ben
- [ ] Ben's word on: the nightly snapshot job's path, deleting approve-join, deleting the unused Top 100 friends hook

- [x] Security suite: 16,787 tests / 1,244 files / 0 failed (+25 new checks only); typecheck clean; independent review 0 critical / 0 high
- [x] Final report includes sequential save commits and recovered summaries

## Brief 254 — Clubhouse first load
- [x] One first-paint gate, later-page release, held card shapes/removals, measured rail reserves and both housekeeping items
- [x] 34 new checks; suite 16,821 / 1,245 / 0; each part saved before the next
- [x] Typecheck/build pass; touched-file lint remains 20 errors / 20 warnings (baseline totals unchanged)
- [x] Controlled before/after browser evidence and full report/diffs saved
- [ ] Live signed-in Fast 3G and real-phone/Safari proof waits on a suitable member session/device; pending round geometry is measured for the eighteen-hole case only

## Security and messaging follow-up, 24 Dec 2026
- [x] Removed unused Top 100 friends hook (debug-only shapes retained), approve-join source and client passport payloads
- [x] Messaging block sheet stays open when the block write fails
- [x] Removed deployed approve-join; HTTP probe returns 404 NOT_FOUND
- [x] Current block/error, read-cache and passport omission tests: focused 61/61; independent review clean
- [x] Full suite completed in four sequentially saved parts: 16,829 tests / 1,246 files / 0 failed; +8/+1 in securityMessaging24Dec.test.tsx
- [ ] One-to-one block archive repair and legacy drops: typing table has zero rows; all three typing function names have no repository callers; Ben may drop those functions, table without CASCADE, then legacy helper; execution unconfirmed
- [ ] Member leaderboard output and dedicated service-role snapshot path: runtime caller compatibility resolved; wait for statement 5 confirmation, then switch/test/deploy the nightly caller before Ben runs statement 6
- [x] Nearby drop decision and rename-dating closure recorded; no nearby rewrite or further dating investigation
- [x] Job 83 open-to-play cron unscheduled and verified gone by Ben
- [x] Course-history read list and typing broadcast audit reported in report-4.md; four caller-filtered views need no change on Ben's evidence
- [ ] user_course_activity: live function classification supplied; function fixes come first, view visibility fix remains deferred; preserve all joined history branches and public-history-only geocoding
- [ ] Remaining missing-object and fourteen-view report-only coverage: live definitions still needed; onboarding-nudge-sequence public anon literal centralisation remains outstanding in the separate 29-cron maintenance pass
- [ ] Dead open-to-play endpoint and matrix-test cleanup: awaiting explicit approval
- [ ] Separate later brief: get_friend_rounds_since_last_visit LIMIT caps aggregate output, not input rounds; move the limit inside an ordered input subquery only when briefed

- [ ] Non-urgent reported grants: anon arwdDxtm on course_ratings and gam_round_stats; unchanged, no live action
- [ ] Thirteen member repairs remain: session-owned subject and msg_can_act_as for actor pairs; per-member visibility, names without a floor and rating averages from three distinct eligible members. Whole-function get_user_course_anchored_content gate includes course_shortlists. Watch leaves the repair list (28 Dec retirement ruling).
- [x] CANCELLED by Ben, 28 Dec: editorial selector, wrapper switch, weekly-pick visibility filter, calibration, course-review gate removal and video slot. Ben runs job 53 unschedule, wrapper drop, dependency checks and verification; execution not confirmed here.
- [x] Credential-body evidence: report-13 records Notify's trigger return type, refresher's queued-count behaviour and metadata's path/setting literals (not credentials); direct-anon HTTP inference withdrawn
- [ ] Credential follow-up: Notify dropped and verified. Metadata 23a dependency/drop remains with Ben; job 52/receiver frozen. Single-body Vault pass now covers refresh_expired_course_mood_blurbs only. Course/member post_id carry-through is unnecessary in the current receiver (always null outside retired moods). Statement 25, agreed-not-live 03:26 refresh and separately briefed bounded pacing remain open.
- [ ] Vault inventory: report-28 extends the saved-source creator scan (unnamed connect-whs RPC and direct-insert fallback; historical named creators); live inventory still needed. 88 unnamed described rows, provenance/references unverified; connect-whs stores unnamed member passwords. Obtain live database writer inventory and privately match descriptions/references before any separate deletion step; delete nothing now
- [ ] Report only: PUBLIC grants on business team functions; upsert_business_team_member(uuid,uuid,business_team_role) relies on RLS alone; brief later
- [ ] Credential work: key scheme with Ben; no rotation; validate-prediction-field-status first, gam-course-mapping-echo later. Only refresh_expired_course_mood_blurbs moves its anon Bearer to Vault in the function-body pass; queued count remains distinct from completed. Weekly wrapper retired, not vaulted.
- [x] Cron sweep correction recorded: 29 live anon literals, all with Vault INTERNAL_FN_SECRET; public-key maintenance liability, not privileged-key exposure
- [ ] Separate proposed brief: centralise the 29 cron anon Bearers in Vault anon_key; preserve schedules, payloads, internal-secret checks; not part of selector pass

- [x] Report-16 corrected and report-17 added: missing post_id belongs to refresher, not weekly wrapper. Ben’s supplied funnel shows zero recent candidates above ten likes; receiver investigation stood down, not a receiver defect; no lifetime claim
- [ ] Ben-run metadata dependency pre-check, non-CASCADE drop and verification (statement 23); no live SQL here
- [ ] Weekly-pick drop compatibility: saved code offers a dismissible update, not a mandatory minimum version. Ben confirms external wrapper enforcement or accepts version-aware retirement evidence; zero calls alone do not prove dormant old builds gone.
- [x] CANCELLED by Ben, 28 Dec: like-floor, editorial course-review gate and video-slot decisions; no selector built. Image normalisation/backfill approved separately; activity/shortlist security repair remains independent.
- [ ] Grants rescope: seven authenticated-only member functions plus three v1 compatibility candidates remain; no source-only drop. Weekly Watch is retired, not repaired; Clip/Video no longer need editorial replacements. Ben retains authenticated on all three weekly picks while revoking PUBLIC/anon and verifies privileges; execution unconfirmed.

## Brief 256 — Tour News retirement, The big ones and venue mapping
- [ ] Remove member Tour News entrypoints and make Newsroom amateur-only; retain all shared files
- [ ] Add lens-driven photo rail, readiness and both v5 skeletons; shared heading ruling received
- [ ] Correct venue status and protect deliberate tournament links
- [x] Applied exactly E1–E9; brief256 now has 40 tests (38 original plus 2 authorised continuation checks); only authorised new-test corrections
- [x] Ben authorised the gate, geography warning, query/skeleton lint corrections and new-test fixture/assertion/type repairs; E9 stays unchanged
- [x] Continuation 2 corrects only the stylesheet assertion; typecheck build OK and focused 211/211 across 12 files, committed before the full suite
- [x] Continue 3 authorises the exact present-nonboolean guard in both skeleton readers; applied without any test changes, keeping missing bigOnes false, v5 key and flags arrays unchanged
- [x] Continue 3 full suite passed 16,877 tests / 1,248 files / 0 failed; lint 23 errors / 28 warnings versus base 23 / 26, three new and one removed warning named in report
- [ ] STOP at preview check.py:41: expected four menu buttons, actual three. Existing rule is four with live events / three otherwise; Ben must accept three-item evidence or authorise a labelled live fixture. No changes or rerun after failure.
- [x] Continue 3 typecheck build OK 22:08:06 UTC; focused 233/233 across 13 files, 0 failures and 0 database attempts; saved before starting the full suite
- [x] Ben dropped the admin Stonebridge screenshot and will check Venue mapping himself
- [x] Continuation typecheck build OK; gate, three readiness checks and new geography confirmation pass; continuation stop report saved
- [x] Full-suite inventory reconciled: 16,877 / 1,248 = baseline 16,829 / 1,246 plus Brief255 14 / 1 plus Brief256 (40 − 6) / 1; full-suite stop report saved
- [ ] Three signed-out lens captures and geometry/image checks passed, but rail bottoms are clipped; final fully scrolled screenshots and four-item menu evidence remain blocked by preview stop. Report and actual three-item capture saved.
- [x] Stop report records all changed files, exact E diffs, six removed assertions, counts and checks not run

## Brief 257 — No tile touch feedback
- [x] Remove Big ones press state/layer and override shared active opacity locally; preserve pointer tracking
- [x] Remove clbhouz Ten tile/row fade and tap highlight; Full chart remains unchanged
- [x] Add five new brief257 tests only; brief257 5/5, brief222 115/115, brief223 57/57, brief256 40/40; 217/217 across four files
- [x] Typecheck build OK; changed-file ESLint before 0 errors / 0 warnings, after 0 / 0; CSS is not covered by ESLint
- [x] Running-app held-press checks show identical opacity, colour and dimensions on Big ones, Ten #1 and rows; Full chart retains .7 opacity. Swipe suppression and course taps pass. No physical-device check
- [x] Full suite with two workers passed: 16,882 tests / 1,249 files / 0 failed (baseline 16,877 / 1,248 plus brief257 five / one). Database guard refused 1,861 requests and one realtime connection across 139 files

## Brief 258 — Whole-season Big ones
- [x] Remove the big-one cap and retain only the first photo-qualified remaining season; road-ahead unchanged
- [x] Make only the authorised brief256 title/count edit; add five brief258 season tests; live dots and skeleton unchanged
- [x] brief256 40/40, brief257 5/5, brief258 5/5; typecheck build OK; changed-file lint 0 errors/0 warnings before and after; focused work committed before full suite
- [x] Full suite passed with two workers: 16,887 tests / 1,250 files / 0 failed; baseline 16,882 / 1,249 plus five brief258 tests in one file. Database guard refused 1,861 requests and one realtime connection across 139 files

## Brief 259 — GB&I Top 100 collection
- [x] Add the full-screen collection passport, typed read/marking paths, GB&I-only honour routing and named z-layer
- [x] Add 20 new tests in two files; new suites 20/20; latest typecheck build OK
- [x] Ben authorised exactly E1/E2 in honoursPhase2.test.tsx; applied only those edits. Focused run: 156/156 across six files, zero database requests; typecheck build OK 15:40:38 UTC
- [x] Changed-file ESLint: 0 errors / 27 warnings (25 literal-string warnings, one hook dependency warning, one Fast Refresh export warning); no app or test changes followed
- [x] Real-component browser fixture captured ten requested states; screenshots and contact sheet saved in Files collection Brief 259 collection screenshots. No signed-in session was available; RPC responses were browser-mocked and no live writes occurred
- [x] Ben authorised E3 only in brief237.test.tsx; committed c0124a893a before the full suite. Targeted Brief 237: 33/33. Extra test reconciled: weightCanonSweep generates `src/features/top100-collection uses only 400, 500, 600 and 700 in all five forms` for the new source folder (guard 184/184).
- [x] Final full suite: 1,252 files / 16,908 tests / zero failures, 622.64s from 16:43:31 UTC. Baseline 16,887 / 1,250 + 20 new tests / two files + one generated guard case. Typecheck build OK 16:42:03 UTC; ten browser-fixture screenshots retained. See final-verification-report.md.

## Brief 259B — Six collection fixes
- [x] Separate count animation, pin overlays outside inner scroller, start spotlight on Recent, fix display name and fade; retain sheet-owned history
- [x] Added eight tests; collection files pass 28/28; original tests unchanged
- [x] Corrected seven new-test matcher options to anchored names; latest typecheck build OK 18:33:15 UTC; focused collection tests 28/28 again, test count unchanged
- [x] Final full suite: 16,916 tests / 1,252 files / zero failures, 632.51s from 18:33:59 UTC. Baseline 16,908 plus eight added tests in brief259.test.tsx; no file-count change. Lint 0 errors / 20 warnings; six browser-fixture captures retained. See .lovable/reports/brief259b/final-verification-report.md.

## Brief 260 — Header, collection tabs and notch bleed
- [x] Saved signed-off header, independent Collected/All tabs and fullscreen paper chrome.
- [x] Ben authorised R1/R2 in application code only; committed ab088dc986. Empty own grid is ranked and best-effort restore catch has a comment. Tests unchanged; focused 36/36, lint 0 errors / 21 warnings, typecheck build OK 20:28:24 UTC. Stop report retained as history.
- [x] Final full suite: 16,924 tests / 1,252 files / zero failures, 611.27s from 20:32:13 UTC. Baseline 16,916 plus eight named tests in brief259.test.tsx; no file-count change. Six browser-fixture screenshots and contact sheet saved; live authentication, seen writes and physical-device notch remain unverified. See .lovable/reports/brief260/final-verification-report.md.

## Brief 261 — Collection Back chevron
- [x] Replace the collection X with the specified Back chevron, preserving the control and close action; committed 103934d04d. Logo sheet untouched.
- [x] Add one chevron/close test; no existing tests changed. Focused 37/37; lint zero errors / 21 warnings; last platform typecheck build OK 22:10:46 UTC.
- [x] Full suite 16,925 tests / 1,252 files / zero failures, 621.74s from 22:11:52 UTC. Baseline 16,924 plus one named test, no file delta. Browser fixture verified geometry and close action; top-left screenshot saved. See .lovable/reports/brief261/final-verification-report.md.

## Brief 262 — Worldwide collection
- [x] Generalise collection and entrypoints; Worldwide header/skeleton; remove tier bars. Committed 552609cb38.
- [x] E1–E5 and exactly twelve tests: 48/48 collection plus 184/184 weight guard; typecheck OK; lint 0 errors / 28 warnings. Browser states checked with mocked RPCs.
- [x] Full suite after implementation commit: 16,936 tests / 1,253 files / zero failures, 659.96s. Exact reconciliation: 16,925 − one E3 case + twelve new cases; no extra guard cases.
- [x] World outline: world.svg live at the brief's exact URL (200, viewBox 0 0 350 120); fixture re-run passed with the outline drawn; URL unchanged. Logos read only from logo_url. See .lovable/reports/brief262/verification-status.md.

## Weekly editorial retirement and image completion — 28 Dec 2026
- [x] Record cancellations; no selector, wrapper switch, calibration or weekly visibility filter built.
- [x] Image-only complete writes in composer, restored uploads and legacy retry paths; four new tests, focused 34/34; typecheck build OK.
- [x] Ben completed and verified derived_format image backfill: 752 exactly. No SQL committed or executed here.
- [x] Ben confirms job 53 gone, wrapper dropped (remaining zero), PUBLIC/anon closed and authenticated retained on all three picks. Retirement closed.
- [ ] Statement 25, metadata dependency check, one-body Vault pass, key scheme, 88 unnamed rows, daily refresh, bounded worker and statement 5/nightly/6 await existing evidence or separate briefs.
- [x] Historical part-3 notch failure resolved by Brief 263; all four parts restarted and pass 16,943 tests / 1,255 files / zero failures. No existing tests changed.

- [ ] Cron receiver audit: target mapping resolved by Ben (129 onboarding-nudges; 125/126 verification-document-purge). Onboarding/poster accept CRON_SECRET or INTERNAL_FN_SECRET; verification purge and five WHS receivers require CRON_SECRET. Vault-to-deployed-environment equality remains unverified; historical hardcoded-command finding superseded.

## Brief 263 — Collection chrome claim
- [x] Claim/release collection chrome only, preserving restoration; exactly three new tests pass 3/3; no existing tests edited. Typecheck clean, lint 0 errors / 21 warnings.
- [x] Ten isolated brief259 runs each pass 29/29; report-only exposure for FullscreenFeedOverlay and MediaPreviewViewer; cron targets corrected.
- [x] All four suite parts restarted and committed in order; verified 16,943 tests / 1,255 files / zero failures, matching 16,936 + four image tests + three Brief 263 tests. See .lovable/reports/brief263/report.md.

## Brief 264 — Europe collection and country rail
- [x] Europe config/projection/map/skeleton and shared country rail; three-scope routing uses the existing HonoursSection helper, no entrypoint fork. Exactly E1–E5 edits and eight new tests.
- [x] Focused collection/weight regressions 242/242 across six files; typecheck OK; touched-file lint 0 errors / 21 warnings. Europe 390/320 and touch-swiped rail screenshots checked with mocked RPCs.
- [x] Full suite four sequential parts committed in order: 16,950 tests / 1,256 files / zero failures (16,943 − one authorised E3 case + eight new cases). No extra guard case. Report quotes E1–E5 and records browser screenshots; Brief 264 complete.

## Pending from Ben's 28 Dec replies
- [ ] Own brief (not started, awaits Ben): FullscreenFeedOverlay and MediaPreviewViewer claim/release chrome, preserving existing restoration.
- [x] Jobs 125/126 investigation closed by Ben, 29 Dec: daily retention job 125 succeeded seven days/seven runs; weekly orphan purge 126 (45 3 * * 0) succeeded 27 Dec at 03:45 UTC. No overdue-document investigation needed.
- [x] Receiver mapping supplied by Ben: 125/126 verification-document-purge; 129 onboarding-nudges; 135 pick-video-poster; 162 whs-sync-enqueue; 163 whs-sync-worker; 164 whs-release; 165 whs-sync-prune; 189 whs-connect-sweep.
- [ ] Separate hourly failure-history brief proposed in security-messaging-28dec/hourly-failure-history-proposal.md; not implemented. Ben must verify source/correlation and approve bounded retention/access before any schema or job change.
- [x] Backfill done by Ben: 752 exactly; images 1,159 all complete; clip/video untouched.
- [x] Seven 503s explained by Ben: expired pre-auth token, known gap; worker hands back without spending attempts. No worker fix.
- [x] Ben's global stored-URL check: zero secret query parameters, zero distinct endpoints; no rotation or cron command change needed.
- [x] Removed URL-secret fallback from both auth blocks; six receivers deployed and accepted by Ben. Eight new auth tests pass; latest full suite includes them: 16,965 / 1,258 / zero failures. Ben reports no 401s in six hours; jobs 125/126 remain outside that observation window. No secrets read or changed.

## Brief 265 — USA collection
- [x] Add USA config/projection and world-layout map/skeleton; only two USA-specific stroke CSS rules.
- [x] Exactly seven new tests and enumerated existing-test edits only; Ben authorised the T7 USA-heading wait and it is applied.
- [x] Seven new tests 7/7; focused six files 64 passed / one held T7 (65 inventory); platform typecheck clean, lint 0 errors / 21 warnings. Browser desktop, 390/320, 32-state touch swipe and intro pass with mocked reads. Complete focused run awaits T7 ruling.
- [x] Full suite four sequential committed parts: 16,965 tests / 1,258 files / zero failures (16,950 + 8 cron + 7 Brief 265). Ruled T7 USA wait applied; focused six files 65/65. Brief 265 complete.
- [x] Report all changed files, quote exact before/after test edits, counts and checks not exercised.

## Polling flag closed — Ben's final ruling, 28 Dec 2026
- [x] Pro confirmed by Ben; 1,770 empty scheduled outcomes in six hours extrapolate to about 212,000/month, not measured month-to-date usage. Tournament-live-sync remains per minute; live-window gating permanently withdrawn, no further timing evidence needed.
- [x] Full-suite requirement already satisfied: 16,965 / 1,258 / zero failures includes eight cron tests and seven USA tests; no new rerun required by this report-only closure.
- [x] Record enabled spend cap and pre-build quota-risk warnings; no cap change. Push polling per minute and video reconciliation every fifteen minutes remain unchanged.

## 2027 venues — Ben’s live checks, 28 Dec 2026, 20:16 UTC
- [x] Query A withdrawn: catalogue coverage is the principal blocker; no auto-link eligibility implementation is authorised.
- [x] Six manual 1.00/null-course rows are deliberate no-match markers; preserve them.
- [x] Saved photo matcher writes sr_course_map.confidence with source fuzzy. No separate persistent match table in this hook; absence of zero-confidence live rows remains unexplained.
- [ ] Mapping-only 0.5 floor approved in principle: inspect references to the 0.17/0.33 rows before a scoped change. Photo floor remains unapproved and unmeasured.
- [x] Stonebridge/Aurora: Ben established both named candidates are wrong; the earlier linkable-today claim is withdrawn. No further investigation requested.
- [x] Propagation-defect claim withdrawn on Ben’s resolver evidence; no propagation repair proposed.
- [ ] Ben: Broken Sound map row, Oak Tree National identification, seventeen catalogue decisions including Royal Mayfair; Royal Ottawa also missing. No catalogue implementation requested.
- [ ] Flagged only, outside this scope: duplicate courses including Grand Reserve, and mixed country/region data.
- [ ] Logged, not urgent: suspended hero reads `current_round_status`, which nothing writes as suspended.
- [x] Closure/source corrections in .lovable/reports/venue-mapping-2027/closure-28dec.md; all other security, cron, overlay, repair, Vault and pacing holds unchanged.

## Venue repairs confirmed by Ben — 29 Dec 2026, 08:23 UTC
- [x] Ben verified Memorial Park five event-row repairs, Pinnacle one and Heritage one; Birkdale/Porthcawl/Riyadh coordinate corrections and Bedminster/La Paloma/Riyadh location corrections. Heritage coordinates added only after identity/link repair. No independent live check here.
- [x] Supplied contradiction audit reduced from ten to five rows: Turkish National two, Hong Kong three. No new investigation requested.
- [ ] Writer brief awaits Ben: qualified names retained as candidates; correct geography beats wrong bare exact name; uniqueness and ordering replace .limit(1) arbitrariness.
- [ ] Ben: Turkish National three-row duplicate merge; Hong Kong known-exception suppression; Royal Mayfair addition/2026 wrong Mayfair link; Intercontinental Riyadh Palms Qatar misfiling.
- [ ] Safeguards await Ben: coarse gate-three contradiction veto (not 5 km), manual-contradiction admin report, daily exhaustive audit with unverifiable bucket, atomic photo upsert protection for exact/manual; mapping-only 0.5 floor then two bad fuzzy rows.
- [ ] Backfill tooling, if separately approved, must verify identity before copying coordinates; coordinate coverage is regionally absent, so sub_country checks remain independent.
- [ ] Existing catalogue/duplicate, security, hourly failure-history, overlay, grant, member-repair, Vault, key, blurb-refresh, pacing and statement 5 → nightly switch → statement 6 holds remain unchanged.

## Brief 278 — course hero and feed stamps
- [x] Hero bracket typography; restored original title size/weight/tracking/wrapping at every width per Ben’s 19:00 ruling; requested vertical margins only.
- [x] Stamp top-left placement and 80% dimensions; absolute inset, rotation, radius and shadow retained.
- [x] Corrected title, stamp geometry and both in-place passport entries checked at 1280/390/320px: 30 browser scenarios, including unchanged route and scroll 500 restoration; 51 focused tests pass. T11-only diff verified, 3 → 9 assertion sites.
- [x] Pre-rank corrected full suite passed: 1,270 files / 17,095 tests / 0 failures; T11 updated in place.
- [x] Rank line built from list memberships with stored labels (Ben 19:35); no course on two regional lists (400 memberships / 329 courses checked). 6 new tests in brief278HeroRank.test.ts; 12 browser scenarios at 390/320px, longest line holds on one line. Screenshots sent; subsequent fallback ruling and final suite completed below.
- [x] Corrected full suite, four parts: 1,270 files / 17,095 tests / 0 failures; equals the baseline. Rank source report in .lovable/reports/brief278/rank-source.md; subsequent source and label rulings applied.
- [x] In-place passport reuses existing collection history/chrome, with caller scroll restoration; T11 explicitly authorised and rewritten with positive/negative/closing assertions.

- [x] Two-regional fallback: keep Global alone when held, otherwise no line; existing test updated in place with both literal branches, six tests unchanged. Commit 260a9e38e8.
- [x] Final suite: 1,271 files / 17,101 tests / 0 failures / 0 skipped; exact +1 file / +6 tests versus 1,270 / 17,095. Typecheck exit 0. See final-suite.md.
- [x] Stopped as requested: no deployment, SQL, migrations, generated-type changes or orphaned-rank edits.

## Brief 279 — logos, round strip and Played with
- [x] Exact six-file supplied patch committed as 6464b22008; SHA-256 confirmed; requested commit diff check empty; build OK.
- [x] Full suite passed: 1,272 files / 17,111 tests / 0 failures / 0 skipped. Each part committed before starting the next; exact +1 file / +10 tests versus baseline 1,271 / 17,101.
- [x] Final reconciliation saved; empty exact-patch diff rechecked; typecheck exit 0; no existing-test edits, SQL, migrations, generated types or deployment.

## Brief 280 — pinned feed stamp
- [x] Reproduce the exact five-file supplied patch; only authorised existing-test edits.
- [x] Exact patch committed as 537c1e2b71; requested diff empty; build OK.
- [x] Full suite passed: 1,273 files / 17,117 tests / 0 failures / 0 skipped. Each part committed before starting the next. Exact +1 file / +6 tests versus 1,272 / 17,111.
- [x] Final reconciliation and authorised test edits recorded; exact patch diff empty; typecheck exit 0; no deployment, SQL, migrations or generated-type changes.

## Brief 281 — same-day passport stamp order
- [x] Exact two-file supplied patch committed as cc47176b11; SHA-256 confirmed; requested commit diff check empty; build OK.
- [x] Full suite passed: 1,274 files / 17,120 tests / 0 failures / 0 skipped; each part committed before the next started.
- [x] Final reconciliation saved; exact +1 file / +3 supplied tests; patch diff empty; typecheck exit 0; no existing-test edits, SQL, migrations, generated types or deployment.

## Brief 282 — still feed stamp
- [x] Exact seven-file patch committed as c0554d716b; checksum confirmed; required diff empty; build OK.
- [x] Full suite passed: 1,275 files / 17,120 tests / 0 failures / 0 skipped; each part committed before the next.
- [x] Authorised test changes quoted and totals reconciled: +1 file / 0 tests; exact patch diff empty; typecheck exit 0; no deployment, SQL, migrations or generated-type changes.


## Phase 4 close-out — 31 Dec 2026
- [x] Section E answered first with confirmed public reads plus conservative source inventory; no function/grant changes.
- [x] Conservative inventory includes every discovered RPC/helper site, with uncertain reachability explicit; it is not blanket grant clearance.
- [x] A1/A2 authorised: generic Share and WHS invite reads/cleanup removed; three revised tests and existing member-contact sends pass mocked checks.
- [x] A3/A4/A5 and F caller/retention/reporting answers recorded in phase4-closeout audit.
- [ ] B deletion blocked by live imports of useCircleLatestRounds and Discover’s lazy declaration; no listed file deleted.
- [x] C authorised: incoming Hide for me wired with actor-local optimistic filtering; actor isolation, refetch, single tap and error recovery pass mocked checks. Ben confirms msg_hide deployed with the exact signature and get_thread hidden-message filtering (10:03 UTC); Section C deployment hold cleared. Independent signed-in live check remains unavailable.
- [x] D retains shared-round-count sorting and changes heading/documentation to “Most shared rounds first”; no existing test edits.

- [x] Continuation: 6 focused files / 157 tests passed; four authorised existing-test edits preserve counts, eight new tests are named/reconciled. Full suite not rerun (expected 1,276 / 17,128). Signed-in browser checks unavailable on user-managed backend.

## Brief 283 — steady momentum scrolling
- [x] Exact twelve-file patch committed as 99c3b4220a; SHA-256 confirmed; required diff empty; build OK.
- [x] Ben ruled honoursStageB.test.ts:135:71 the single inherited failure; leave all erasure code/tests untouched.
- [x] All four suite parts rerun and committed sequentially; only the ruled inherited failure, no others.
- [x] Verified 1,277 files / 17,140 tests: 17,139 passed, one inherited failure, zero skipped. Exact +1 file / +12 tests; all twelve Brief 283 tests pass; patch diff remains empty.

## Brief 284 — top post no-bounce (31 Dec 2026)
- [x] Exact four-file patch committed as 18f7f1992a; SHA-256 confirmed; required diff empty.
- [x] Focused 51/51 across Briefs 284/283/254; platform compilation clean; four-file lint clean.
- [x] Full suite: four sequentially committed parts; 1,278 unique files / 17,145 tests / 17,144 passed / the one inherited erasure failure / zero skipped.
- [x] Reconciled every part and every file-count delta; final report saved. No existing tests or erasure code changed. Signed-in live scrolling unavailable; Chromium served-module fixture passes.

## Native score sharing — 31 Dec 2026
- [x] Read build brief and confirm existing source contracts; paste fallback removed from scope.
- [x] Part A: Median documentation confirms containing-app launch with URL/subject callback; this app’s entitlement and actual MyEG payload remain unverified.
- [ ] Part A waits on Ben: Median licence/plugin panel and device-captured MyEG payload; no native binary work.
- [ ] Part B STOP: existing whs_scores writes require connection_id; evaluator resolves member through whs_connections. Need approved connection-independent storage/write contract and actual score-response structure; no invented connection or new migration.
- [ ] Part C waits on Part A confirmation and completed ingestion; existing credential connection remains untouched.

# Year boundary — Brief 245 clock freeze and the suite behind it (1 Jan 2027)

- [x] Confirmed the formatter's current-year branch: `monthOnly` (honourRules.ts:372-377) drops the year only for the current year
- [x] brief245.test.tsx:309 fixed by freezing the clock to a 2026 date in the test; expectation untouched; file passes 38/38 (`b2af925535`)
- [x] Full suite in four parts, each recorded before the next: 321/4,154 (1 inherited), 321/4,242 (11), 321/4,418 (2), 318/4,377 (3)
- [x] Totals 1,281 files / 17,191 tests / 17,174 passed / 17 failed / 0 skipped; report `.lovable/reports/shared-round-suite/year-boundary.md`
- [x] Ben authorised the other six clock freezes: fixture-matched dates, both deliberate year-shown branches preserved, no assertion edited; focused 6 files / 109 tests pass (`8d623d8862`)
- [x] All four suite parts after the six freezes completed, each result committed before the next: 1,281 files / 17,191 tests / 17,190 passed / 1 inherited erasure-guard failure / 0 skipped; counts unchanged, 16 year-boundary failures cleared; report `.lovable/reports/year-boundary-freeze/report.md`
- [x] Ben authorised the Phase 4 erasure reconciliation: exact expected-only set is the two retired WHS invite stores (31 → 29); guard now passes, with whsErasure.ts untouched
- [x] Phase 5 settles identity (no name check), matched-course allocation, explicit pending_course_match and retained raw course/marker; native receiver remains held
- [ ] Awaits Ben: the storage statements, then the sync writer and the connection-keyed readers

# Phase 4 erasure guard and member invites — 1 Jan 2027
- [x] Printed exact set difference before editing; whole-file retired references removed, every other handicap entry retained
- [x] Fixed explicit member_invites account erasure: sent rows deleted, joined rows retained and anonymised before profile/auth deletion (ea2132b74f); handicap-only path unchanged
- [x] Focused 4 files / 61 tests pass; two new local-row cases, no live requests; build OK, test lint clean, independent review clean
- [x] Full suite in four sequentially committed parts: 1,282 files / 17,193 tests / 17,193 passed / 0 failed / 0 skipped; baseline 1,281 / 17,191, delta exactly accountInviteErasure.test.ts (+2); Phase 4 guard failure cleared
- [x] Confirmed delete-account source unchanged from ea2132b74f; redeployed fixed function and checked non-destructive ping (200)
- [x] Reran all four suite parts, sequentially committed: 1,283 files / 17,232 tests / 17,232 passed / 0 failed / 0 skipped; counts unchanged from Brief 288
- [ ] Belt-and-braces live account-deletion verification waits for Ben to set up throwaways; no account deleted

## Phase 5 — share-link ingestion (2 Jan 2027)
- [x] Compare the existing disabled endpoint/write with the new brief; identify connection-keyed sync/evaluator and missing mapping-time payload retention
- [ ] Step 1 waits on Ben: vet the proposed SQL and return current column/constraint/trigger/policy and null/duplicate checks; no live SQL run here
- [ ] After storage confirmation: explicit course hold, retained parsed holes, mapping completion, owner-scoped sync conflict handling and connection-independent readers
- [ ] Verify immediate posting and other-member quiet-hour notifications through the existing mechanisms; endpoint/session/state/race tests and four sequential suite parts
- [ ] Native receiver intentionally held until endpoint/write verified and Median configuration ready
